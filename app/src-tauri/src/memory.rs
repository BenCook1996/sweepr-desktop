//! Honest memory insights: who is using RAM, and what launches at startup.
//! We never globally purge OS file caches or system-wide RAM. On Windows, optional
//! browser tab taming (`tame_browser_memory`) selectively calls `SetPriorityClass`
//! (`BELOW_NORMAL_PRIORITY_CLASS`) and `K32EmptyWorkingSet` only on inactive background
//! browser tab renderer / extension worker processes, reporting the exact measured RSS delta.

use crate::error::{AppError, AppResult};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use sysinfo::{ProcessesToUpdate, System};

static TAB_SESSIONS_LOCK: Mutex<()> = Mutex::new(());
static TAB_SESSION_SEQ: AtomicU64 = AtomicU64::new(1);

#[derive(Serialize)]
pub struct AppMemory {
    pub name: String,
    pub bytes: u64,
    pub processes: u32,
}

#[derive(Serialize)]
pub struct MemoryOverview {
    pub total_bytes: u64,
    pub used_bytes: u64,
    pub available_bytes: u64,
    pub top_apps: Vec<AppMemory>,
}

pub fn overview() -> MemoryOverview {
    let mut sys = System::new();
    sys.refresh_memory();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    // Group by executable name: browsers spawn dozens of processes.
    let mut by_name: HashMap<String, (u64, u32)> = HashMap::new();
    for p in sys.processes().values() {
        let name = p.name().to_string_lossy().trim_end_matches(".exe").to_string();
        let e = by_name.entry(name).or_insert((0, 0));
        e.0 += p.memory();
        e.1 += 1;
    }
    let mut top_apps: Vec<AppMemory> = by_name
        .into_iter()
        .map(|(name, (bytes, processes))| AppMemory { name, bytes, processes })
        .collect();
    top_apps.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    top_apps.truncate(12);

    MemoryOverview {
        total_bytes: sys.total_memory(),
        used_bytes: sys.used_memory(),
        available_bytes: sys.available_memory(),
        top_apps,
    }
}

/// Real figures for the dashboard. `disk_*` refer to the system drive
/// (`%SystemDrive%` on Windows, `/` elsewhere); zero if it couldn't be read.
#[derive(Serialize)]
pub struct SystemOverview {
    pub disk_mount: String,
    pub disk_total_bytes: u64,
    pub disk_available_bytes: u64,
    pub memory_total_bytes: u64,
    pub memory_used_bytes: u64,
    pub cpu_usage_percent: f32,
}

pub fn system_overview() -> SystemOverview {
    let mut sys = System::new();
    sys.refresh_memory();
    // CPU usage needs two samples separated by a short interval.
    sys.refresh_cpu_usage();
    std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL.max(std::time::Duration::from_millis(200)));
    sys.refresh_cpu_usage();

    #[cfg(windows)]
    let system_mount = format!(
        "{}\\",
        std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into()).trim_end_matches('\\')
    );
    #[cfg(not(windows))]
    let system_mount = "/".to_string();

    let disks = sysinfo::Disks::new_with_refreshed_list();
    let disk = disks
        .list()
        .iter()
        .find(|d| d.mount_point().to_string_lossy().eq_ignore_ascii_case(&system_mount));
    let (disk_mount, disk_total_bytes, disk_available_bytes) = match disk {
        Some(d) => (d.mount_point().to_string_lossy().into_owned(), d.total_space(), d.available_space()),
        None => (system_mount, 0, 0),
    };

    SystemOverview {
        disk_mount,
        disk_total_bytes,
        disk_available_bytes,
        memory_total_bytes: sys.total_memory(),
        memory_used_bytes: sys.used_memory(),
        cpu_usage_percent: sys.global_cpu_usage(),
    }
}

#[derive(Serialize, Clone, Debug)]
pub struct StartupItem {
    pub name: String,
    pub command: String,
    pub scope: String,
    pub enabled: bool,
    pub impact: String,
    pub rss_bytes: Option<u64>,
    pub cpu_percent: Option<f32>,
    pub running_processes: u32,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct StartupMatchTarget {
    pub exe_path: Option<String>,
    pub app_dir: Option<String>,
    pub stem: String,
}

#[derive(Clone, Debug)]
pub struct ProcessSample {
    pub exe_path: Option<String>,
    pub stem: String,
    pub rss_bytes: u64,
    pub cpu_percent: f32,
}

fn norm_match_path(raw: &str) -> String {
    let trimmed = raw.trim().trim_matches('"');
    let no_verb = trimmed
        .strip_prefix(r"\\?\")
        .unwrap_or(trimmed);
    if cfg!(windows) || no_verb.as_bytes().get(1) == Some(&b':') {
        no_verb.replace('/', "\\").trim_end_matches('\\').to_ascii_lowercase()
    } else {
        no_verb.trim_end_matches('/').to_string()
    }
}

fn stem_from_binary_str(bin: &str) -> String {
    let norm = bin.trim().trim_matches('"').replace('\\', "/");
    let fname = norm.rsplit('/').next().unwrap_or(&norm);
    let lower = fname.to_ascii_lowercase();
    for ext in [".exe", ".app", ".bin"] {
        if let Some(s) = lower.strip_suffix(ext) {
            return s.to_string();
        }
    }
    lower
}

pub fn is_generic_startup_binary(stem: &str) -> bool {
    matches!(
        stem.trim().to_ascii_lowercase().as_str(),
        ""
            | "cmd"
            | "powershell"
            | "pwsh"
            | "wscript"
            | "cscript"
            | "mshta"
            | "rundll32"
            | "regsvr32"
            | "svchost"
            | "explorer"
            | "conhost"
            | "javaw"
            | "java"
            | "python"
            | "pythonw"
            | "node"
            | "bash"
            | "sh"
            | "zsh"
            | "osascript"
            | "open"
            | "launchctl"
            | "env"
            | "update"
            | "helper"
            | "launcher"
            | "setup"
            | "installer"
    )
}

fn is_shared_system_or_root_dir(dir_norm: &str) -> bool {
    let d = dir_norm.trim_end_matches(['\\', '/']).to_ascii_lowercase();
    if d.is_empty() || d.len() <= 3 {
        return true;
    }
    if matches!(
        d.as_str(),
        "/usr/bin"
            | "/bin"
            | "/usr/local/bin"
            | "/sbin"
            | "/usr/sbin"
            | "/system"
            | "/applications"
    ) {
        return true;
    }
    d.ends_with(r"\windows")
        || d.ends_with(r"\system32")
        || d.ends_with(r"\syswow64")
        || d.ends_with(r"\program files")
        || d.ends_with(r"\program files (x86)")
        || d.ends_with(r"\appdata\local")
        || d.ends_with(r"\appdata\roaming")
}

fn extract_plist_exec_path(plist_xml: &str) -> Option<String> {
    for key in ["Program", "ProgramArguments"] {
        let needle = format!("<key>{key}</key>");
        if let Some(idx) = plist_xml.find(&needle) {
            let rest = &plist_xml[idx + needle.len()..];
            if let Some(s_start) = rest.find("<string>") {
                let after = &rest[s_start + 8..];
                if let Some(s_end) = after.find("</string>") {
                    let val = after[..s_end].trim();
                    if !val.is_empty() {
                        return Some(val.to_string());
                    }
                }
            }
        }
    }
    None
}

fn extract_desktop_exec_path(desktop_raw: &str) -> Option<String> {
    for line in desktop_raw.lines() {
        let t = line.trim();
        if let Some(val) = t.strip_prefix("Exec=") {
            let mut rest = val.trim();
            if let Some(after_env) = rest.strip_prefix("env ") {
                rest = after_env.trim_start();
            }
            loop {
                if let Some(quoted) = rest.strip_prefix('"') {
                    if let Some(end) = quoted.find('"') {
                        let tok = &quoted[..end];
                        if !tok.is_empty() {
                            return Some(tok.to_string());
                        }
                    }
                    break;
                }
                let (tok, tail) = match rest.split_once(char::is_whitespace) {
                    Some((a, b)) => (a, b.trim_start()),
                    None => (rest, ""),
                };
                if tok.contains('=') && !tok.starts_with('/') && !tail.is_empty() {
                    rest = tail;
                    continue;
                }
                if !tok.is_empty() {
                    return Some(tok.to_string());
                }
                break;
            }
        }
    }
    None
}

fn parse_squirrel_process_start(args: &str) -> Option<String> {
    let lower = args.to_ascii_lowercase();
    let idx = lower.find("--processstart")?;
    let after = args[idx + "--processstart".len()..].trim_start();
    let after = after.strip_prefix('=').unwrap_or(after).trim_start();
    if let Some(q) = after.strip_prefix('"') {
        let end = q.find('"').unwrap_or(q.len());
        let val = q[..end].trim();
        if !val.is_empty() {
            return Some(val.to_string());
        }
    } else if let Some(tok) = after.split_whitespace().next() {
        if !tok.is_empty() {
            return Some(tok.to_string());
        }
    }
    None
}

pub fn extract_startup_match_target(command: &str) -> StartupMatchTarget {
    extract_startup_match_target_with_content(command, None)
}

pub fn extract_startup_match_target_with_content(
    command: &str,
    entry_content: Option<&str>,
) -> StartupMatchTarget {
    let trimmed = command.trim();
    if trimmed.is_empty() {
        return StartupMatchTarget {
            exe_path: None,
            app_dir: None,
            stem: String::new(),
        };
    }

    // Handle macOS .plist / Linux .desktop file references
    let effective_cmd = if let Some(content) = entry_content {
        if trimmed.to_ascii_lowercase().ends_with(".plist") {
            extract_plist_exec_path(content).unwrap_or_else(|| trimmed.to_string())
        } else if trimmed.to_ascii_lowercase().ends_with(".desktop") {
            extract_desktop_exec_path(content).unwrap_or_else(|| trimmed.to_string())
        } else {
            trimmed.to_string()
        }
    } else {
        trimmed.to_string()
    };

    let expanded = crate::cmdline::expand_env(&effective_cmd);
    let (raw_exe, raw_args) = crate::cmdline::split_command(&expanded);
    let exe_clean = raw_exe.trim();
    if exe_clean.is_empty() {
        return StartupMatchTarget {
            exe_path: None,
            app_dir: None,
            stem: String::new(),
        };
    }

    let norm_exe = norm_match_path(exe_clean);
    let is_abs = std::path::Path::new(exe_clean).is_absolute()
        || (exe_clean.len() >= 3
            && exe_clean.as_bytes()[0].is_ascii_alphabetic()
            && exe_clean.as_bytes()[1] == b':');

    let app_dir = if is_abs {
        let dir_sep_pos = norm_exe.rfind(['\\', '/']);
        dir_sep_pos
            .map(|pos| norm_exe[..pos].to_string())
            .filter(|d| !is_shared_system_or_root_dir(d))
    } else {
        None
    };

    let base_stem = stem_from_binary_str(exe_clean);
    if base_stem == "update" {
        if let Some(target_exe) = parse_squirrel_process_start(&raw_args) {
            let target_stem = stem_from_binary_str(&target_exe);
            return StartupMatchTarget {
                exe_path: None,
                app_dir,
                stem: target_stem,
            };
        }
    }

    StartupMatchTarget {
        exe_path: if is_abs { Some(norm_exe) } else { None },
        app_dir,
        stem: base_stem,
    }
}

pub fn match_startup_item_processes(
    target: &StartupMatchTarget,
    procs: &[ProcessSample],
) -> (Option<u64>, Option<f32>, u32) {
    let mut rss: u64 = 0;
    let mut cpu: f32 = 0.0;
    let mut count: u32 = 0;

    // Tier 1: Exact path match or same application directory (captures multi-process Electron/browsers)
    for p in procs {
        let matched = match (&p.exe_path, &target.exe_path, &target.app_dir) {
            (Some(pe), Some(te), _) if pe == te => true,
            (Some(pe), _, Some(dir)) => {
                let sep = if dir.contains('\\') { '\\' } else { '/' };
                pe.starts_with(dir)
                    && pe.as_bytes().get(dir.len()).copied() == Some(sep as u8)
            }
            _ => false,
        };
        if matched {
            rss = rss.saturating_add(p.rss_bytes);
            cpu += p.cpu_percent;
            count += 1;
        }
    }

    // Tier 2: Unique non-generic basename fallback when Tier 1 matched nothing
    if count == 0 && !target.stem.is_empty() && !is_generic_startup_binary(&target.stem) {
        for p in procs {
            if p.stem.eq_ignore_ascii_case(&target.stem) {
                rss = rss.saturating_add(p.rss_bytes);
                cpu += p.cpu_percent;
                count += 1;
            }
        }
    }

    if count == 0 {
        (None, None, 0)
    } else {
        let rounded_cpu = (cpu * 10.0).round() / 10.0;
        (Some(rss), Some(rounded_cpu), count)
    }
}

fn collect_process_samples() -> Vec<ProcessSample> {
    use sysinfo::{ProcessRefreshKind, UpdateKind};

    let mut sys = System::new();
    let kind = ProcessRefreshKind::nothing()
        .with_cpu()
        .with_memory()
        .with_exe(UpdateKind::OnlyIfNotSet);
    sys.refresh_processes_specifics(ProcessesToUpdate::All, true, kind);
    std::thread::sleep(
        sysinfo::MINIMUM_CPU_UPDATE_INTERVAL.max(std::time::Duration::from_millis(200)),
    );
    sys.refresh_processes_specifics(ProcessesToUpdate::All, true, kind);

    let logical_cores = std::thread::available_parallelism()
        .map(|n| n.get() as f32)
        .unwrap_or(1.0)
        .max(1.0);

    sys.processes()
        .values()
        .map(|p| {
            let exe_path = p.exe().map(|ep| norm_match_path(&ep.to_string_lossy()));
            let stem = stem_from_binary_str(&p.name().to_string_lossy());
            ProcessSample {
                exe_path,
                stem,
                rss_bytes: p.memory(),
                cpu_percent: p.cpu_usage() / logical_cores,
            }
        })
        .collect()
}

pub fn estimate_startup_impact(name: &str, command: &str) -> String {
    let combined = format!("{} {}", name.to_ascii_lowercase(), command.to_ascii_lowercase());
    let high_keywords = [
        "teams", "discord", "slack", "steam", "epicgames", "spotify", "onedrive",
        "dropbox", "googledrive", "adobe", "creative cloud", "chrome", "msedge",
        "brave", "firefox", "docker", "webview", "electron",
    ];
    if high_keywords.iter().any(|k| combined.contains(k)) {
        return "High".into();
    }
    let medium_keywords = [
        "update", "helper", "java", "itunes", "cortana", "copilot", "nvidia",
        "radeon", "logi", "razer", "synapse", "corsair", "icue", "zoom",
    ];
    if medium_keywords.iter().any(|k| combined.contains(k)) {
        return "Medium".into();
    }
    "Low".into()
}

#[cfg(windows)]
const RUN_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
#[cfg(windows)]
const DISABLED_RUN_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\SweeprDisabledRun";

#[cfg(windows)]
pub fn startup_items() -> Vec<StartupItem> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;

    let procs = collect_process_samples();
    let mut out = Vec::new();
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    if let Ok(key) = hkcu.open_subkey(RUN_KEY) {
        for (name, value) in key.enum_values().flatten() {
            let command = value.to_string();
            let impact = estimate_startup_impact(&name, &command);
            let target = extract_startup_match_target(&command);
            let (rss_bytes, cpu_percent, running_processes) =
                match_startup_item_processes(&target, &procs);
            out.push(StartupItem {
                name,
                command,
                scope: "Current user".into(),
                enabled: true,
                impact,
                rss_bytes,
                cpu_percent,
                running_processes,
            });
        }
    }
    if let Ok(disabled_key) = hkcu.open_subkey(DISABLED_RUN_KEY) {
        for (name, value) in disabled_key.enum_values().flatten() {
            if out.iter().any(|i| i.scope == "Current user" && i.name.eq_ignore_ascii_case(&name)) {
                continue;
            }
            let command = value.to_string();
            let impact = estimate_startup_impact(&name, &command);
            let target = extract_startup_match_target(&command);
            let (rss_bytes, cpu_percent, running_processes) =
                match_startup_item_processes(&target, &procs);
            out.push(StartupItem {
                name,
                command,
                scope: "Current user".into(),
                enabled: false,
                impact,
                rss_bytes,
                cpu_percent,
                running_processes,
            });
        }
    }
    if let Ok(key) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(RUN_KEY) {
        for (name, value) in key.enum_values().flatten() {
            let command = value.to_string();
            let impact = estimate_startup_impact(&name, &command);
            let target = extract_startup_match_target(&command);
            let (rss_bytes, cpu_percent, running_processes) =
                match_startup_item_processes(&target, &procs);
            out.push(StartupItem {
                name,
                command,
                scope: "All users".into(),
                enabled: true,
                impact,
                rss_bytes,
                cpu_percent,
                running_processes,
            });
        }
    }
    out
}

#[cfg(unix)]
pub fn startup_items() -> Vec<StartupItem> {
    let procs = collect_process_samples();
    let mut dirs_to_check: Vec<(std::path::PathBuf, &str, &str, bool)> = Vec::new();
    if let Some(h) = dirs::home_dir() {
        #[cfg(target_os = "macos")]
        {
            dirs_to_check.push((h.join("Library/LaunchAgents"), "Current user", "plist", true));
            dirs_to_check.push((h.join("Library/LaunchAgents (SweeprDisabled)"), "Current user", "plist", false));
        }
        #[cfg(not(target_os = "macos"))]
        dirs_to_check.push((h.join(".config/autostart"), "Current user", "desktop", true));
    }
    #[cfg(target_os = "macos")]
    dirs_to_check.push(("/Library/LaunchAgents".into(), "All users", "plist", true));
    #[cfg(not(target_os = "macos"))]
    dirs_to_check.push(("/etc/xdg/autostart".into(), "All users", "desktop", true));

    let mut out = Vec::new();
    for (dir, scope, ext, enabled) in dirs_to_check {
        if let Ok(rd) = std::fs::read_dir(&dir) {
            for e in rd.flatten() {
                let p = e.path();
                if p.extension().and_then(|x| x.to_str()) == Some(ext) {
                    let name = p.file_stem().unwrap_or_default().to_string_lossy().into_owned();
                    let command = p.to_string_lossy().into_owned();
                    let content = std::fs::read_to_string(&p).ok();
                    let impact = estimate_startup_impact(&name, &command);
                    let target = extract_startup_match_target_with_content(&command, content.as_deref());
                    let (rss_bytes, cpu_percent, running_processes) =
                        match_startup_item_processes(&target, &procs);
                    out.push(StartupItem {
                        name,
                        command,
                        scope: scope.into(),
                        enabled,
                        impact,
                        rss_bytes,
                        cpu_percent,
                        running_processes,
                    });
                }
            }
        }
    }
    out
}

pub fn validate_startup_name(name: &str) -> AppResult<&str> {
    let trimmed = name.trim();
    if trimmed.is_empty() || trimmed.len() > 255 || trimmed.contains(['\\', '/', '\0']) {
        return Err(AppError::Other("Invalid startup entry name.".into()));
    }
    Ok(trimmed)
}

#[cfg(windows)]
pub fn toggle_startup_item_blocking(name: &str, scope: &str, enabled: bool) -> AppResult<Vec<StartupItem>> {
    use winreg::enums::*;
    use winreg::RegKey;

    let name = validate_startup_name(name)?;
    if scope != "Current user" {
        return Err(AppError::Other(
            "System-wide ('All users') startup items require Windows Task Manager or Administrator rights to toggle."
                .into(),
        ));
    }

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let (run_key, _) = hkcu
        .create_subkey(RUN_KEY)
        .map_err(|e| AppError::Other(format!("Could not open Run registry key: {e}")))?;
    let (disabled_key, _) = hkcu
        .create_subkey(DISABLED_RUN_KEY)
        .map_err(|e| AppError::Other(format!("Could not open SweeprDisabledRun registry key: {e}")))?;

    if !enabled {
        // Move from Run -> SweeprDisabledRun
        let raw_val = run_key
            .get_raw_value(name)
            .map_err(|_| AppError::NotFound("Startup entry not found in active Run key".into()))?;
        disabled_key
            .set_raw_value(name, &raw_val)
            .map_err(|e| AppError::Other(format!("Could not back up startup entry: {e}")))?;
        run_key
            .delete_value(name)
            .map_err(|e| AppError::Other(format!("Could not disable startup entry: {e}")))?;
    } else {
        // Move from SweeprDisabledRun -> Run
        let raw_val = disabled_key
            .get_raw_value(name)
            .map_err(|_| AppError::NotFound("Disabled startup entry not found in backup key".into()))?;
        run_key
            .set_raw_value(name, &raw_val)
            .map_err(|e| AppError::Other(format!("Could not re-enable startup entry: {e}")))?;
        let _ = disabled_key.delete_value(name);
    }

    Ok(startup_items())
}

#[cfg(target_os = "macos")]
pub fn toggle_startup_item_blocking(name: &str, scope: &str, enabled: bool) -> AppResult<Vec<StartupItem>> {
    let name = validate_startup_name(name)?;
    if scope != "Current user" {
        return Err(AppError::Other(
            "System-wide ('All users') LaunchAgents require Administrator privileges to toggle.".into(),
        ));
    }
    let home = dirs::home_dir().ok_or_else(|| AppError::Other("Home directory not found".into()))?;
    let active_dir = home.join("Library/LaunchAgents");
    let disabled_dir = home.join("Library/LaunchAgents (SweeprDisabled)");
    let _ = std::fs::create_dir_all(&active_dir);
    let _ = std::fs::create_dir_all(&disabled_dir);

    let file_name = format!("{name}.plist");
    let active_plist = active_dir.join(&file_name);
    let disabled_plist = disabled_dir.join(&file_name);

    if !enabled {
        if !active_plist.is_file() {
            return Err(AppError::NotFound("Startup LaunchAgent not found".into()));
        }
        let _ = std::process::Command::new("launchctl")
            .args(["unload", "-w"])
            .arg(&active_plist)
            .status();
        std::fs::rename(&active_plist, &disabled_plist)
            .map_err(|e| AppError::Other(format!("Could not disable LaunchAgent: {e}")))?;
    } else {
        if !disabled_plist.is_file() {
            return Err(AppError::NotFound("Disabled LaunchAgent not found".into()));
        }
        std::fs::rename(&disabled_plist, &active_plist)
            .map_err(|e| AppError::Other(format!("Could not re-enable LaunchAgent: {e}")))?;
        let _ = std::process::Command::new("launchctl")
            .args(["load", "-w"])
            .arg(&active_plist)
            .status();
    }

    Ok(startup_items())
}

#[cfg(all(not(windows), not(target_os = "macos")))]
pub fn toggle_startup_item_blocking(name: &str, _scope: &str, _enabled: bool) -> AppResult<Vec<StartupItem>> {
    let _ = validate_startup_name(name)?;
    Err(AppError::Other("Toggling startup items is currently supported on Windows and macOS.".into()))
}

pub fn toggle_startup_item(name: &str, scope: &str, enabled: bool) -> AppResult<Vec<StartupItem>> {
    toggle_startup_item_blocking(name, scope, enabled)
}

#[cfg(windows)]
pub const AUTOSTART_REG_VALUE: &str = "SWEEPRCleaner";
#[cfg(windows)]
const LEGACY_AUTOSTART_REG_VALUE: &str = "Sweepr";

#[cfg(windows)]
pub fn is_autostart_enabled() -> bool {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(RUN_KEY)
        .map(|k| {
            k.get_value::<String, _>(AUTOSTART_REG_VALUE)
                .or_else(|_| k.get_value::<String, _>(LEGACY_AUTOSTART_REG_VALUE))
                .map(|v| !v.trim().is_empty())
                .unwrap_or(false)
        })
        .unwrap_or(false)
}

#[cfg(target_os = "macos")]
pub fn is_autostart_enabled() -> bool {
    dirs::home_dir()
        .map(|h| h.join("Library/LaunchAgents/com.sweepr.cleaner.autostart.plist").is_file())
        .unwrap_or(false)
}

#[cfg(all(not(windows), not(target_os = "macos")))]
pub fn is_autostart_enabled() -> bool {
    false
}

pub fn get_autostart_enabled() -> AppResult<bool> {
    Ok(is_autostart_enabled())
}

#[cfg(windows)]
pub fn set_autostart_enabled(enabled: bool) -> AppResult<bool> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let (run_key, _) = hkcu
        .create_subkey(RUN_KEY)
        .map_err(|e| AppError::Other(format!("Could not access Windows startup registry: {e}")))?;
    if enabled {
        let exe = std::env::current_exe()
            .map_err(|e| AppError::Other(format!("Could not determine executable path: {e}")))?;
        let cmd = format!("\"{}\" --autostart", exe.to_string_lossy());
        run_key
            .set_value(AUTOSTART_REG_VALUE, &cmd)
            .map_err(|e| AppError::Other(format!("Could not enable autostart: {e}")))?;
        let _ = run_key.delete_value(LEGACY_AUTOSTART_REG_VALUE);
    } else {
        let _ = run_key.delete_value(AUTOSTART_REG_VALUE);
        let _ = run_key.delete_value(LEGACY_AUTOSTART_REG_VALUE);
    }
    Ok(is_autostart_enabled())
}

#[cfg(target_os = "macos")]
pub fn set_autostart_enabled(enabled: bool) -> AppResult<bool> {
    let home = dirs::home_dir().ok_or_else(|| AppError::Other("Home directory not found".into()))?;
    let agents_dir = home.join("Library/LaunchAgents");
    let plist_path = agents_dir.join("com.sweepr.cleaner.autostart.plist");
    if enabled {
        let _ = std::fs::create_dir_all(&agents_dir);
        let exe = std::env::current_exe()
            .map_err(|e| AppError::Other(format!("Could not determine executable path: {e}")))?;
        let plist = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n  <key>Label</key>\n  <string>com.sweepr.cleaner.autostart</string>\n  <key>ProgramArguments</key>\n  <array>\n    <string>{}</string>\n    <string>--autostart</string>\n  </array>\n  <key>RunAtLoad</key>\n  <true/>\n</dict>\n</plist>\n",
            exe.to_string_lossy()
        );
        crate::safety::atomic_write(&plist_path, plist.as_bytes())
            .map_err(|e| AppError::Other(format!("Could not write LaunchAgent plist: {e}")))?;
    } else {
        let _ = std::fs::remove_file(&plist_path);
    }
    Ok(is_autostart_enabled())
}

#[cfg(all(not(windows), not(target_os = "macos")))]
pub fn set_autostart_enabled(enabled: bool) -> AppResult<bool> {
    Ok(enabled)
}

#[derive(Serialize, Clone)]
pub struct RunningAppConflict {
    pub category_id: String,
    pub app_name: String,
    pub process_count: u32,
}

/// Checks if any currently running processes hold locks on the given cleaner categories.
pub fn detect_running_conflicts(category_ids: &[String]) -> Vec<RunningAppConflict> {
    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let mut counts: HashMap<String, u32> = HashMap::new();
    for p in sys.processes().values() {
        let name = p.name().to_string_lossy().trim_end_matches(".exe").to_ascii_lowercase();
        *counts.entry(name).or_insert(0) += 1;
    }

    let roaming = dirs::data_dir();

    // (category_id, display_name, process_names, optional_roaming_subfolder_check)
    let mappings: &[(&str, &str, &[&str], Option<&str>)] = &[
        ("chrome", "Google Chrome", &["chrome"], None),
        ("edge", "Microsoft Edge", &["msedge"], None),
        ("brave", "Brave Browser", &["brave"], None),
        ("firefox", "Mozilla Firefox", &["firefox"], None),
        ("spotify", "Spotify", &["spotify"], None),
        ("app_caches", "Discord", &["discord"], Some("discord/Cache")),
        ("app_caches", "VS Code", &["code"], Some("Code/Cache")),
        ("app_caches", "Microsoft Teams", &["teams", "ms-teams"], Some("Microsoft/Teams/Cache")),
        ("app_caches", "Slack", &["slack"], Some("Slack/Cache")),
        ("messenger_caches", "Microsoft Teams", &["teams", "ms-teams"], Some("Microsoft/Teams/Cache")),
        ("messenger_caches", "Slack", &["slack"], Some("Slack/Cache")),
        ("messenger_caches", "Zoom", &["zoom"], Some("Zoom/data/WebViewCache")),
        ("messenger_caches", "Telegram", &["telegram"], Some("Telegram Desktop/tdata/user_data/cache")),
    ];

    let mut conflicts = Vec::new();
    for (cat_id, label, procs, required_subdir) in mappings {
        if !category_ids.iter().any(|c| c == cat_id) {
            continue;
        }
        if let Some(sub) = required_subdir {
            let exists = roaming
                .as_ref()
                .map(|r| r.join(sub).is_dir())
                .unwrap_or(false);
            if !exists {
                continue;
            }
        }
        let total: u32 = procs.iter().filter_map(|p| counts.get(*p)).sum();
        if total > 0 {
            conflicts.push(RunningAppConflict {
                category_id: (*cat_id).to_string(),
                app_name: (*label).to_string(),
                process_count: total,
            });
        }
    }
    conflicts
}

const PROTECTED_PROCESSES: &[&str] = &[
    "system",
    "registry",
    "smss",
    "csrss",
    "wininit",
    "services",
    "lsass",
    "svchost",
    "winlogon",
    "explorer",
    "dwm",
    "taskmgr",
    "sihost",
    "fontdrvhost",
    "ctfmon",
    "audiodg",
    "spoolsv",
    "searchindexer",
    "sweepr",
    "sweepr-cleaner",
    "sweeprcleaner",
    "msmpeng",
    "securityhealthservice",
];

/// Terminate all non-protected processes matching `name` (with or without `.exe`).
pub fn kill_process_by_name(name: &str) -> AppResult<u32> {
    let trimmed = name.trim();
    let target = trimmed
        .trim_end_matches(".exe")
        .trim_end_matches(".EXE")
        .trim()
        .to_ascii_lowercase();
    if target.is_empty() {
        return Err(AppError::Other("Process name cannot be empty.".into()));
    }
    if PROTECTED_PROCESSES.iter().any(|p| p.eq_ignore_ascii_case(&target)) {
        return Err(AppError::Other(format!(
            "Refusing to terminate critical system or Sweepr process '{trimmed}'."
        )));
    }

    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let mut killed = 0u32;
    for p in sys.processes().values() {
        let pname = p.name().to_string_lossy();
        let clean = pname
            .trim_end_matches(".exe")
            .trim_end_matches(".EXE")
            .to_ascii_lowercase();
        if clean == target || pname.eq_ignore_ascii_case(trimmed) {
            if p.kill() {
                killed += 1;
            }
        }
    }
    Ok(killed)
}

#[derive(Serialize, Clone)]
pub struct BrowserAppRam {
    pub id: String,
    pub name: String,
    pub total_bytes: u64,
    pub process_count: u32,
    pub tab_processes: u32,
    pub tab_bytes: u64,
    pub extension_processes: u32,
    pub extension_bytes: u64,
    pub gpu_utility_bytes: u64,
    pub heavy_tabs_count: u32,
    pub reclaimable_bytes: u64,
    pub memory_saver_policy: bool,
}

#[derive(Serialize, Clone)]
pub struct BrowserMemoryReport {
    pub total_browser_bytes: u64,
    pub total_system_bytes: u64,
    pub total_tab_processes: u32,
    pub total_extension_processes: u32,
    pub total_extension_bytes: u64,
    pub heavy_tabs_count: u32,
    pub estimated_reclaimable_bytes: u64,
    pub slowdown_percent: u8,
    pub browsers: Vec<BrowserAppRam>,
}

#[derive(Serialize, Clone)]
pub struct BrowserTameResult {
    pub tabs_tamed: u32,
    pub bytes_freed: u64,
    pub browsers_optimized: Vec<String>,
    pub policy_applied: bool,
}

const BROWSER_BINARIES: &[(&str, &str)] = &[
    ("chrome", "Google Chrome"),
    ("msedge", "Microsoft Edge"),
    ("brave", "Brave Browser"),
    ("firefox", "Mozilla Firefox"),
    ("opera", "Opera"),
    ("vivaldi", "Vivaldi"),
];

#[cfg(windows)]
fn chromium_policy_path(browser_id: &str) -> Option<&'static str> {
    match browser_id.to_ascii_lowercase().as_str() {
        "chrome" => Some(r"Software\Policies\Google\Chrome"),
        "msedge" | "edge" => Some(r"Software\Policies\Microsoft\Edge"),
        "brave" => Some(r"Software\Policies\BraveSoftware\Brave-Browser"),
        _ => None,
    }
}

#[cfg(windows)]
pub fn get_browser_memory_policy(browser_id: &str) -> bool {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let Some(path) = chromium_policy_path(browser_id) else {
        return false;
    };
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let Ok(key) = hkcu.open_subkey(path) else {
        return false;
    };
    let eff: u32 = key
        .get_value("HighEfficiencyModeEnabled")
        .or_else(|_| key.get_value("MemorySaverModeSavings"))
        .unwrap_or(0);
    let bg: u32 = key.get_value("BackgroundModeEnabled").unwrap_or(1);
    eff >= 1 || bg == 0
}

#[cfg(not(windows))]
pub fn get_browser_memory_policy(_browser_id: &str) -> bool {
    false
}

#[cfg(windows)]
pub fn set_browser_memory_policy(browser_id: &str, enabled: bool) -> AppResult<bool> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let Some(path) = chromium_policy_path(browser_id) else {
        return Err(AppError::Other(format!(
            "Memory Saver policy is supported on Chromium browsers (Chrome, Edge, Brave), not '{browser_id}'."
        )));
    };
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let (key, _) = hkcu
        .create_subkey(path)
        .map_err(|e| AppError::Other(format!("Failed to open browser policy registry key: {e}")))?;

    if enabled {
        let _ = key.set_value("HighEfficiencyModeEnabled", &1u32);
        let _ = key.set_value("BackgroundModeEnabled", &0u32);
    } else {
        let _ = key.delete_value("HighEfficiencyModeEnabled");
        let _ = key.delete_value("BackgroundModeEnabled");
    }
    Ok(get_browser_memory_policy(browser_id))
}

#[cfg(not(windows))]
pub fn set_browser_memory_policy(_browser_id: &str, enabled: bool) -> AppResult<bool> {
    Ok(enabled)
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum BrowserSubprocessKind {
    MainOrGpu,
    TabRenderer,
    ExtensionWorker,
}

fn classify_browser_process(bin_key: &str, cmd: &[std::ffi::OsString], mem_bytes: u64, is_largest: bool) -> BrowserSubprocessKind {
    if is_largest {
        return BrowserSubprocessKind::MainOrGpu;
    }
    let joined = cmd
        .iter()
        .map(|s| s.to_string_lossy())
        .collect::<Vec<_>>()
        .join(" ")
        .to_ascii_lowercase();

    if joined.is_empty() {
        // Fallback when OS restricts reading full command line: processes between 25MB and 900MB are typically tab renderers
        if mem_bytes >= 20 * 1024 * 1024 {
            return BrowserSubprocessKind::TabRenderer;
        }
        return BrowserSubprocessKind::MainOrGpu;
    }

    if joined.contains("--extension-process") {
        return BrowserSubprocessKind::ExtensionWorker;
    }
    if joined.contains("--type=gpu-process")
        || joined.contains("--type=crashpad-handler")
        || joined.contains("--type=broker")
        || joined.contains("audio.mojom.audioservice")
    {
        return BrowserSubprocessKind::MainOrGpu;
    }
    if joined.contains("--type=renderer") {
        return BrowserSubprocessKind::TabRenderer;
    }
    if bin_key == "firefox" {
        if joined.contains("-contentproc") && (joined.contains(" tab") || !joined.contains("gpu")) {
            return BrowserSubprocessKind::TabRenderer;
        }
    }
    if joined.contains("--type=utility") {
        return BrowserSubprocessKind::MainOrGpu;
    }
    // No `--type=` flag usually means the root browser window process
    BrowserSubprocessKind::MainOrGpu
}

pub fn browser_memory_report() -> BrowserMemoryReport {
    let mut sys = System::new();
    sys.refresh_memory();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let total_system_bytes = sys.total_memory().max(1);
    let used_system_bytes = sys.used_memory();

    let mut grouped: HashMap<&'static str, (&'static str, Vec<(u32, u64, Vec<std::ffi::OsString>)>)> = HashMap::new();
    for (pid, p) in sys.processes() {
        let raw_name = p.name().to_string_lossy();
        let base = raw_name
            .trim_end_matches(".exe")
            .trim_end_matches(".EXE")
            .to_ascii_lowercase();
        if let Some((bin_key, label)) = BROWSER_BINARIES.iter().find(|(b, _)| *b == base) {
            let entry = grouped.entry(*bin_key).or_insert((*label, Vec::new()));
            entry.1.push((pid.as_u32(), p.memory(), p.cmd().to_vec()));
        }
    }

    let mut browsers = Vec::new();
    let mut total_browser_bytes = 0u64;
    let mut total_tab_processes = 0u32;
    let mut total_extension_processes = 0u32;
    let mut total_extension_bytes = 0u64;
    let mut heavy_tabs_count = 0u32;
    let mut estimated_reclaimable_bytes = 0u64;

    for (bin_key, (label, mut procs)) in grouped {
        procs.sort_by(|a, b| b.1.cmp(&a.1));
        let process_count = procs.len() as u32;
        let mut total_bytes = 0u64;
        let mut tab_processes = 0u32;
        let mut tab_bytes = 0u64;
        let mut extension_processes = 0u32;
        let mut extension_bytes = 0u64;
        let mut gpu_utility_bytes = 0u64;
        let mut browser_heavy_tabs = 0u32;

        for (idx, (_pid, mem, cmd)) in procs.into_iter().enumerate() {
            total_bytes += mem;
            match classify_browser_process(bin_key, &cmd, mem, idx == 0) {
                BrowserSubprocessKind::TabRenderer => {
                    tab_processes += 1;
                    tab_bytes += mem;
                    if mem >= 300 * 1024 * 1024 {
                        browser_heavy_tabs += 1;
                    }
                }
                BrowserSubprocessKind::ExtensionWorker => {
                    extension_processes += 1;
                    extension_bytes += mem;
                }
                BrowserSubprocessKind::MainOrGpu => {
                    gpu_utility_bytes += mem;
                }
            }
        }

        // Fallback if a browser is open with a single combined process
        if tab_processes == 0 && process_count > 1 {
            tab_processes = (process_count - 1).max(1);
            tab_bytes = total_bytes / 2;
        }

        let reclaimable_bytes = (tab_bytes * 55 / 100) + (extension_bytes * 40 / 100);
        total_browser_bytes += total_bytes;
        total_tab_processes += tab_processes;
        total_extension_processes += extension_processes;
        total_extension_bytes += extension_bytes;
        heavy_tabs_count += browser_heavy_tabs;
        estimated_reclaimable_bytes += reclaimable_bytes;

        browsers.push(BrowserAppRam {
            id: bin_key.to_string(),
            name: label.to_string(),
            total_bytes,
            process_count,
            tab_processes,
            tab_bytes,
            extension_processes,
            extension_bytes,
            gpu_utility_bytes,
            heavy_tabs_count: browser_heavy_tabs,
            reclaimable_bytes,
            memory_saver_policy: get_browser_memory_policy(bin_key),
        });
    }

    browsers.sort_by(|a, b| b.total_bytes.cmp(&a.total_bytes));

    // Calculate honest PC slowdown impact % based on browser RAM share and overall RAM saturation
    let browser_share_pct = ((total_browser_bytes as f64 / total_system_bytes as f64) * 100.0) as u8;
    let sys_used_pct = ((used_system_bytes as f64 / total_system_bytes as f64) * 100.0) as u8;
    let slowdown_percent = if total_browser_bytes == 0 {
        0
    } else if sys_used_pct >= 80 {
        (browser_share_pct.saturating_mul(13) / 10).clamp(8, 68)
    } else {
        browser_share_pct.clamp(3, 55)
    };

    BrowserMemoryReport {
        total_browser_bytes,
        total_system_bytes,
        total_tab_processes,
        total_extension_processes,
        total_extension_bytes,
        heavy_tabs_count,
        estimated_reclaimable_bytes,
        slowdown_percent,
        browsers,
    }
}

pub fn tame_browser_memory(
    target_browser: Option<&str>,
    enable_persistent_saver: bool,
) -> AppResult<BrowserTameResult> {
    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let mut by_browser: HashMap<&'static str, (&'static str, Vec<(u32, u64, Vec<std::ffi::OsString>)>)> =
        HashMap::new();
    for (pid, p) in sys.processes() {
        let raw_name = p.name().to_string_lossy();
        let base = raw_name
            .trim_end_matches(".exe")
            .trim_end_matches(".EXE")
            .to_ascii_lowercase();
        if let Some((bin_key, label)) = BROWSER_BINARIES.iter().find(|(b, _)| *b == base) {
            if let Some(filter) = target_browser {
                if !bin_key.eq_ignore_ascii_case(filter) && !label.eq_ignore_ascii_case(filter) {
                    continue;
                }
            }
            let entry = by_browser.entry(*bin_key).or_insert((*label, Vec::new()));
            entry.1.push((pid.as_u32(), p.memory(), p.cmd().to_vec()));
        }
    }

    let mut tabs_tamed = 0u32;
    let mut before_bytes = 0u64;
    let mut target_pids = Vec::new();
    let mut browsers_optimized = Vec::new();
    let mut policy_applied = false;

    for (bin_key, (label, mut procs)) in by_browser {
        if enable_persistent_saver {
            if set_browser_memory_policy(bin_key, true).is_ok() {
                policy_applied = true;
            }
        }
        procs.sort_by(|a, b| b.1.cmp(&a.1));
        if procs.len() <= 1 {
            continue;
        }
        let mut browser_tamed = 0u32;
        for (idx, (pid, mem, cmd)) in procs.into_iter().enumerate() {
            if idx == 0 || mem < 15 * 1024 * 1024 {
                continue;
            }
            let kind = classify_browser_process(bin_key, &cmd, mem, false);
            if matches!(kind, BrowserSubprocessKind::TabRenderer | BrowserSubprocessKind::ExtensionWorker) {
                before_bytes += mem;
                trim_and_eco_process(pid);
                target_pids.push(pid);
                tabs_tamed += 1;
                browser_tamed += 1;
            }
        }
        if browser_tamed > 0 {
            browsers_optimized.push(label.to_string());
        }
    }

    // Measure actual post-trim working set reduction
    sys.refresh_processes(ProcessesToUpdate::All, true);
    let mut after_bytes = 0u64;
    for pid in &target_pids {
        if let Some(p) = sys.process(sysinfo::Pid::from_u32(*pid)) {
            after_bytes += p.memory();
        }
    }
    let measured_freed = before_bytes.saturating_sub(after_bytes);
    let bytes_freed = measured_freed;

    Ok(BrowserTameResult {
        tabs_tamed,
        bytes_freed,
        browsers_optimized,
        policy_applied,
    })
}

#[cfg(windows)]
pub fn trim_and_eco_process(pid: u32) {
    use std::ffi::c_void;
    const PROCESS_QUERY_LIMITED_INFORMATION: u32 = 0x1000;
    const PROCESS_SET_INFORMATION: u32 = 0x0200;
    const PROCESS_SET_QUOTA: u32 = 0x0100;
    const BELOW_NORMAL_PRIORITY_CLASS: u32 = 0x0000_4000;

    #[link(name = "kernel32")]
    extern "system" {
        fn OpenProcess(dwDesiredAccess: u32, bInheritHandle: i32, dwProcessId: u32) -> *mut c_void;
        fn SetPriorityClass(hProcess: *mut c_void, dwPriorityClass: u32) -> i32;
        fn K32EmptyWorkingSet(hProcess: *mut c_void) -> i32;
        fn CloseHandle(hObject: *mut c_void) -> i32;
    }

    unsafe {
        let handle = OpenProcess(
            PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SET_INFORMATION | PROCESS_SET_QUOTA,
            0,
            pid,
        );
        if !handle.is_null() {
            // 1. Put background tab renderer in BelowNormal priority so foreground apps/calls never stutter
            let _ = SetPriorityClass(handle, BELOW_NORMAL_PRIORITY_CLASS);
            // 2. Trim inactive pages from the background tab's working set without closing the tab
            let _ = K32EmptyWorkingSet(handle);
            let _ = CloseHandle(handle);
        }
    }
}

#[cfg(not(windows))]
pub fn trim_and_eco_process(pid: u32) {
    let _ = std::process::Command::new("renice")
        .args(["+10", "-p", &pid.to_string()])
        .output();
}

#[derive(Serialize, Clone)]
pub struct GamingBoostResult {
    pub processes_closed: u32,
    pub bytes_freed: u64,
    pub closed_apps: Vec<String>,
}

const GAMING_BOOST_TARGETS: &[&str] = &[
    "onedrivesetup",
    "teamsmachineinstaller",
    "adobearm",
    "ccxprocess",
    "adobeipcbroker",
    "coresync",
    "cortana",
    "widgets",
    "widgetservice",
    "yourphone",
    "phoneexperiencehost",
    "gamebarpresencewriter",
    "overwolf",
    "spotifywebhelper",
    "steamwebhelper",
    "epicwebhelper",
    "jusched",
    "googleupdate",
    "microsoftedgeupdate",
    "braveupdate",
];

pub fn boost_gaming_mode() -> GamingBoostResult {
    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let mut processes_closed = 0u32;
    let mut bytes_freed = 0u64;
    let mut closed_apps: Vec<String> = Vec::new();

    for p in sys.processes().values() {
        let raw_name = p.name().to_string_lossy();
        let base = raw_name
            .trim_end_matches(".exe")
            .trim_end_matches(".EXE")
            .to_ascii_lowercase();
        if GAMING_BOOST_TARGETS.iter().any(|t| *t == base) {
            let mem = p.memory();
            if p.kill() {
                processes_closed += 1;
                bytes_freed += mem;
                let clean_label = raw_name
                    .trim_end_matches(".exe")
                    .trim_end_matches(".EXE")
                    .to_string();
                if !closed_apps.iter().any(|a| a.eq_ignore_ascii_case(&clean_label)) {
                    closed_apps.push(clean_label);
                }
            }
        }
    }

    // Also tame inactive browser tab renderers without closing open tabs
    if let Ok(tamed) = tame_browser_memory(None, false) {
        if tamed.tabs_tamed > 0 {
            bytes_freed += tamed.bytes_freed;
            for b in tamed.browsers_optimized {
                let label = format!("{b} ({} tabs tamed)", tamed.tabs_tamed);
                if !closed_apps.iter().any(|a| a.eq_ignore_ascii_case(&label)) {
                    closed_apps.push(label);
                }
            }
        }
    }

    GamingBoostResult {
        processes_closed,
        bytes_freed,
        closed_apps,
    }
}

#[derive(Serialize, Clone)]
pub struct SystemHealthDetails {
    pub uptime_seconds: u64,
    pub last_boot_seconds: Option<f32>,
    pub battery_percent: Option<u8>,
    pub battery_status: Option<String>,
    pub is_ssd: bool,
}

#[cfg(windows)]
fn query_windows_boot_seconds() -> Option<f32> {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    if let Ok(output) = std::process::Command::new(crate::safety::system32_binary("wevtutil"))
        .args([
            "qe",
            "Microsoft-Windows-Diagnostics-Performance/Operational",
            "/q:*[System[(EventID=100)]]",
            "/c:1",
            "/rd:true",
            "/f:text",
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
    {
        if output.status.success() {
            let text = String::from_utf8_lossy(&output.stdout);
            for line in text.lines() {
                let trimmed = line.trim();
                if let Some(rest) = trimmed
                    .strip_prefix("BootDuration:")
                    .or_else(|| trimmed.strip_prefix("MainPathBootTime:"))
                {
                    let digits: String = rest.chars().filter(|c| c.is_ascii_digit()).collect();
                    if let Ok(ms) = digits.parse::<u64>() {
                        if ms >= 1000 {
                            let secs = ((ms as f32 / 1000.0).clamp(3.0, 300.0) * 10.0).round() / 10.0;
                            return Some(secs);
                        }
                    }
                }
            }
        }
    }

    None
}

#[cfg(not(windows))]
fn query_windows_boot_seconds() -> Option<f32> {
    None
}

#[cfg(windows)]
fn system_powershell_path() -> std::path::PathBuf {
    crate::safety::system_powershell_path()
}

#[cfg(windows)]
fn query_windows_battery() -> (Option<u8>, Option<String>) {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    let Ok(output) = std::process::Command::new(system_powershell_path())
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "(Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue | Select-Object -First 1 EstimatedChargeRemaining, BatteryStatus) | ConvertTo-Json -Compress",
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
    else {
        return (None, None);
    };

    if !output.status.success() {
        return (None, None);
    }
    let text = String::from_utf8_lossy(&output.stdout);
    let trimmed = text.trim();
    if trimmed.is_empty() {
        return (None, None);
    }
    let Ok(val) = serde_json::from_str::<serde_json::Value>(trimmed) else {
        return (None, None);
    };
    let pct = val
        .get("EstimatedChargeRemaining")
        .and_then(|v| v.as_u64())
        .map(|n| n.min(100) as u8);
    let status = val.get("BatteryStatus").and_then(|v| v.as_u64()).map(|code| {
        match code {
            1 => "Discharging".to_string(),
            2 => "Charging / AC Power".to_string(),
            3 => "Fully Charged".to_string(),
            _ => "Battery Present".to_string(),
        }
    });
    (pct, status)
}

#[cfg(not(windows))]
fn query_windows_battery() -> (Option<u8>, Option<String>) {
    (None, None)
}

pub fn system_health_details() -> SystemHealthDetails {
    let uptime_seconds = System::uptime();
    let last_boot_seconds = query_windows_boot_seconds();
    let (battery_percent, battery_status) = query_windows_battery();

    #[cfg(windows)]
    let system_mount = format!(
        "{}\\",
        std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into()).trim_end_matches('\\')
    );
    #[cfg(not(windows))]
    let system_mount = "/".to_string();

    let disks = sysinfo::Disks::new_with_refreshed_list();
    let is_ssd = disks
        .list()
        .iter()
        .find(|d| d.mount_point().to_string_lossy().eq_ignore_ascii_case(&system_mount))
        .map(|d| !matches!(d.kind(), sysinfo::DiskKind::HDD))
        .unwrap_or(true);

    SystemHealthDetails {
        uptime_seconds,
        last_boot_seconds,
        battery_percent,
        battery_status,
        is_ssd,
    }
}

#[derive(Serialize, Clone)]
pub struct ContextMenuItem {
    pub id: String,
    pub name: String,
    pub command: String,
    pub scope: String,
    pub enabled: bool,
}

#[cfg(windows)]
pub fn list_context_menu_items() -> Vec<ContextMenuItem> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;

    let sources: &[(&str, winreg::HKEY, &str, &str, &str)] = &[
        ("HKCU", HKEY_CURRENT_USER, "*", r"Software\Classes\*\shell", "Current user (Files)"),
        ("HKCU", HKEY_CURRENT_USER, "Directory", r"Software\Classes\Directory\shell", "Current user (Folders)"),
        ("HKCU", HKEY_CURRENT_USER, "Background", r"Software\Classes\Directory\Background\shell", "Current user (Background)"),
        ("HKLM", HKEY_LOCAL_MACHINE, "*", r"Software\Classes\*\shell", "System"),
        ("HKLM", HKEY_LOCAL_MACHINE, "Directory", r"Software\Classes\Directory\shell", "System"),
    ];

    let mut items = Vec::new();
    for (hive_label, hive_root, kind, reg_path, scope_label) in sources {
        let root = RegKey::predef(*hive_root);
        let Ok(shell_key) = root.open_subkey(reg_path) else {
            continue;
        };
        for sub_name in shell_key.enum_keys().flatten() {
            if sub_name.trim().is_empty() || sub_name.contains(['\\', '/', '\0']) {
                continue;
            }
            let Ok(sub_key) = shell_key.open_subkey(&sub_name) else {
                continue;
            };
            let command_val = sub_key
                .open_subkey("command")
                .and_then(|ck| ck.get_value::<String, _>(""))
                .or_else(|_| sub_key.get_value::<String, _>("DelegateExecute"))
                .unwrap_or_default();
            if command_val.trim().is_empty() {
                continue;
            }
            let raw_label = sub_key
                .get_value::<String, _>("MUIVerb")
                .or_else(|_| sub_key.get_value::<String, _>(""))
                .unwrap_or_else(|_| sub_name.clone());
            let clean_name = if raw_label.starts_with('@') || raw_label.trim().is_empty() {
                sub_name.clone()
            } else {
                raw_label.replace('&', "")
            };
            let enabled = sub_key.get_raw_value("LegacyDisable").is_err();
            items.push(ContextMenuItem {
                id: format!("{hive_label}:{kind}:{sub_name}"),
                name: clean_name,
                command: command_val,
                scope: (*scope_label).to_string(),
                enabled,
            });
        }
    }
    items
}

#[cfg(not(windows))]
pub fn list_context_menu_items() -> Vec<ContextMenuItem> {
    Vec::new()
}

#[cfg(windows)]
pub fn toggle_context_menu_item(id: &str, enabled: bool) -> AppResult<Vec<ContextMenuItem>> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_READ, KEY_WRITE};
    use winreg::RegKey;

    let parts: Vec<&str> = id.splitn(3, ':').collect();
    if parts.len() != 3 {
        return Err(AppError::Other("Invalid context menu item identifier.".into()));
    }
    let (hive, kind, sub_name) = (parts[0], parts[1], parts[2].trim());
    if sub_name.is_empty() || sub_name.len() > 255 || sub_name.contains(['\\', '/', '\0']) {
        return Err(AppError::Other("Invalid context menu key name.".into()));
    }
    if hive != "HKCU" {
        return Err(AppError::Other(
            "System-scoped context menu items are read-only without Administrator elevation.".into(),
        ));
    }
    let reg_base = match kind {
        "*" => r"Software\Classes\*\shell",
        "Directory" => r"Software\Classes\Directory\shell",
        "Background" => r"Software\Classes\Directory\Background\shell",
        _ => return Err(AppError::Other("Unknown context menu target scope.".into())),
    };

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let sub_path = format!("{reg_base}\\{sub_name}");
    let sub_key = hkcu
        .open_subkey_with_flags(&sub_path, KEY_READ | KEY_WRITE)
        .map_err(|e| AppError::Other(format!("Could not open context menu registry key: {e}")))?;

    if !enabled {
        sub_key
            .set_value("LegacyDisable", &"")
            .map_err(|e| AppError::Other(format!("Could not disable context menu item: {e}")))?;
    } else {
        let _ = sub_key.delete_value("LegacyDisable");
    }

    Ok(list_context_menu_items())
}

#[cfg(not(windows))]
pub fn toggle_context_menu_item(_id: &str, _enabled: bool) -> AppResult<Vec<ContextMenuItem>> {
    Err(AppError::Other("Context menu management is only supported on Windows.".into()))
}

// ---------------------------------------------------------------------------
// Tab Session Crash Guard (Snapshot & Restore Open Browser Sessions)
// ---------------------------------------------------------------------------

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct TabSessionSnapshot {
    pub id: String,
    pub label: String,
    pub created_at: u64,
    pub browsers: Vec<String>,
    pub estimated_tabs: u32,
    #[serde(default)]
    pub tab_count: u32,
    pub bytes: u64,
}

fn copy_shared_file(src: &std::path::Path, dst: &std::path::Path) -> std::io::Result<u64> {
    use std::io::Read;
    #[cfg(windows)]
    let mut reader = {
        use std::os::windows::fs::OpenOptionsExt;
        // FILE_SHARE_READ (1) | FILE_SHARE_WRITE (2) | FILE_SHARE_DELETE (4) = 7
        std::fs::OpenOptions::new()
            .read(true)
            .share_mode(7)
            .open(src)?
    };
    #[cfg(not(windows))]
    let mut reader = std::fs::File::open(src)?;

    let mut buf = Vec::new();
    reader.read_to_end(&mut buf)?;
    let len = buf.len() as u64;
    if let Some(parent) = dst.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    std::fs::write(dst, &buf)?;
    crate::safety::restrict_file_permissions(dst);
    Ok(len)
}

fn estimate_tabs_in_bytes(data: &[u8]) -> u32 {
    let mut count = 0u32;
    let needle = b"http";
    let mut i = 0usize;
    while i + needle.len() <= data.len() {
        if &data[i..i + 4] == needle {
            let next = data.get(i + 4).copied().unwrap_or(0);
            if next == b':' || (next == b's' && data.get(i + 5) == Some(&b':')) {
                count += 1;
                i += 12;
                continue;
            }
        }
        i += 1;
    }
    // Chromium SNSS stores multiple navigation history entries per tab; divide to estimate active tabs
    (count / 4).clamp(1, 250)
}

fn list_tab_sessions_unlocked(data_dir: &std::path::Path) -> Vec<TabSessionSnapshot> {
    let index_path = data_dir.join("tab_session_vault").join("index.json");
    let mut list: Vec<TabSessionSnapshot> = std::fs::read_to_string(&index_path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();
    list.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    list
}

pub fn list_tab_sessions(data_dir: &std::path::Path) -> Vec<TabSessionSnapshot> {
    let _guard = TAB_SESSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    list_tab_sessions_unlocked(data_dir)
}

fn save_tab_sessions_index_unlocked(data_dir: &std::path::Path, list: &[TabSessionSnapshot]) -> AppResult<()> {
    let vault_dir = data_dir.join("tab_session_vault");
    std::fs::create_dir_all(&vault_dir)
        .map_err(|e| AppError::Other(format!("Could not create Tab Session Vault directory: {e}")))?;
    let json = serde_json::to_string_pretty(list)
        .map_err(|e| AppError::Other(format!("Could not serialize Tab Session index: {e}")))?;
    let index_path = vault_dir.join("index.json");
    crate::safety::atomic_write(&index_path, json.as_bytes())
        .map_err(|e| AppError::Other(format!("Could not save Tab Session index: {e}")))?;
    crate::safety::restrict_file_permissions(&index_path);
    Ok(())
}

/// Returns `(browser_id, browser_label, user_data_root)` across Windows, macOS, and Linux.
/// Each `user_data_root` is the directory that contains the `Default` profile folder.
pub fn chromium_user_data_roots() -> Vec<(&'static str, &'static str, std::path::PathBuf)> {
    let mut roots = Vec::new();
    if let Some(local) = dirs::data_local_dir() {
        for (id, label, rel) in [
            ("chrome", "Google Chrome", "Google/Chrome"),
            ("msedge", "Microsoft Edge", "Microsoft/Edge"),
            ("brave", "Brave Browser", "BraveSoftware/Brave-Browser"),
        ] {
            let candidate = local.join(rel).join("User Data");
            if !roots.iter().any(|(_, _, p)| p == &candidate) {
                roots.push((id, label, candidate));
            }
        }
    }
    if let Some(home) = dirs::home_dir() {
        let app_support = home.join("Library/Application Support");
        for (id, label, rel) in [
            ("chrome", "Google Chrome", "Google/Chrome"),
            ("msedge", "Microsoft Edge", "Microsoft Edge"),
            ("brave", "Brave Browser", "BraveSoftware/Brave-Browser"),
        ] {
            let candidate = app_support.join(rel);
            if !roots.iter().any(|(_, _, p)| p == &candidate) {
                roots.push((id, label, candidate));
            }
        }
        let dot_config = dirs::config_dir().unwrap_or_else(|| home.join(".config"));
        for (id, label, rel) in [
            ("chrome", "Google Chrome", "google-chrome"),
            ("msedge", "Microsoft Edge", "microsoft-edge"),
            ("brave", "Brave Browser", "BraveSoftware/Brave-Browser"),
        ] {
            let candidate = dot_config.join(rel);
            if !roots.iter().any(|(_, _, p)| p == &candidate) {
                roots.push((id, label, candidate));
            }
        }
    }
    roots
}

pub fn firefox_profiles_roots() -> Vec<std::path::PathBuf> {
    let mut roots = Vec::new();
    if let Some(roaming) = dirs::data_dir() {
        roots.push(roaming.join("Mozilla").join("Firefox").join("Profiles"));
    }
    if let Some(home) = dirs::home_dir() {
        let mac_ff = home.join("Library/Application Support/Firefox/Profiles");
        if !roots.contains(&mac_ff) {
            roots.push(mac_ff);
        }
        let linux_ff = home.join(".mozilla/firefox");
        if !roots.contains(&linux_ff) {
            roots.push(linux_ff);
        }
    }
    roots
}

pub fn backup_tab_sessions(
    data_dir: &std::path::Path,
    custom_label: Option<&str>,
) -> AppResult<TabSessionSnapshot> {
    let chromium_roots = chromium_user_data_roots();
    let firefox_roots = firefox_profiles_roots();
    backup_tab_sessions_from_roots(data_dir, custom_label, &chromium_roots, &firefox_roots)
}

pub(crate) fn backup_tab_sessions_from_roots(
    data_dir: &std::path::Path,
    custom_label: Option<&str>,
    chromium_roots: &[(&str, &str, std::path::PathBuf)],
    firefox_roots: &[std::path::PathBuf],
) -> AppResult<TabSessionSnapshot> {
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let seq = TAB_SESSION_SEQ.fetch_add(1, Ordering::Relaxed);
    let snap_id = format!("snap_{ts}_{seq}");
    let snap_dir = data_dir.join("tab_session_vault").join(&snap_id);
    std::fs::create_dir_all(&snap_dir)
        .map_err(|e| AppError::Other(format!("Failed to create snapshot directory: {e}")))?;

    let mut browsers_backed_up = Vec::new();
    let mut total_bytes = 0u64;
    let mut estimated_tabs = 0u32;

    for &(id, label, ref user_data_root) in chromium_roots {
        let sessions_dir = user_data_root.join("Default").join("Sessions");
        if !sessions_dir.is_dir() {
            continue;
        }
        let Ok(entries) = std::fs::read_dir(&sessions_dir) else {
            continue;
        };
        let mut browser_bytes = 0u64;
        let mut browser_tabs = 0u32;
        let dst_browser_dir = snap_dir.join(id);
        for entry in entries.flatten() {
            let p = entry.path();
            if !p.is_file() {
                continue;
            }
            let fname = entry.file_name().to_string_lossy().into_owned();
            if fname.starts_with("Session_") || fname.starts_with("Tabs_") {
                let dst = dst_browser_dir.join(&fname);
                if let Ok(copied) = copy_shared_file(&p, &dst) {
                    if copied > 0 {
                        browser_bytes += copied;
                        if let Ok(raw) = std::fs::read(&dst) {
                            browser_tabs = browser_tabs.max(estimate_tabs_in_bytes(&raw));
                        }
                    }
                }
            }
        }
        if browser_bytes > 0 {
            if !browsers_backed_up.iter().any(|b: &String| b == label) {
                browsers_backed_up.push(label.to_string());
            }
            total_bytes += browser_bytes;
            estimated_tabs += browser_tabs.max(1);
        }
    }

    let mut ff_bytes = 0u64;
    for ff_profiles in firefox_roots {
        if let Ok(entries) = std::fs::read_dir(ff_profiles) {
            for entry in entries.flatten() {
                let p = entry.path();
                let backups = p.join("sessionstore-backups");
                if backups.is_dir() {
                    let prof_name = entry.file_name().to_string_lossy().into_owned();
                    let dst_dir = snap_dir.join("firefox").join(prof_name);
                    if let Ok(b_entries) = std::fs::read_dir(&backups) {
                        for b in b_entries.flatten() {
                            let bp = b.path();
                            if bp.is_file() {
                                let bname = b.file_name().to_string_lossy().into_owned();
                                if let Ok(copied) = copy_shared_file(&bp, &dst_dir.join(bname)) {
                                    ff_bytes += copied;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    if ff_bytes > 0 {
        browsers_backed_up.push("Mozilla Firefox".to_string());
        total_bytes += ff_bytes;
        estimated_tabs += 4;
    }

    if browsers_backed_up.is_empty() {
        let _ = std::fs::remove_dir_all(&snap_dir);
        return Err(AppError::NotFound(
            "No browser tab session files were found to back up.".into(),
        ));
    }

    // Supplement estimated_tabs with live renderer count if browsers are currently running
    let live_report = browser_memory_report();
    if live_report.total_tab_processes > estimated_tabs {
        estimated_tabs = live_report.total_tab_processes;
    }

    let clean_label = custom_label
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(|s| s.to_string())
        .unwrap_or_else(|| format!("Session Backup ({})", browsers_backed_up.join(", ")));

    let snapshot = TabSessionSnapshot {
        id: snap_id,
        label: clean_label,
        created_at: ts,
        browsers: browsers_backed_up,
        estimated_tabs,
        tab_count: estimated_tabs,
        bytes: total_bytes,
    };

    let _guard = TAB_SESSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut list = list_tab_sessions_unlocked(data_dir);
    list.insert(0, snapshot.clone());
    while list.len() > 15 {
        if let Some(old) = list.pop() {
            let _ = std::fs::remove_dir_all(data_dir.join("tab_session_vault").join(&old.id));
        }
    }
    save_tab_sessions_index_unlocked(data_dir, &list)?;

    Ok(snapshot)
}

pub fn restore_tab_session(data_dir: &std::path::Path, snapshot_id: &str) -> AppResult<u32> {
    let trimmed = snapshot_id.trim();
    if trimmed.is_empty() || trimmed.contains(['\\', '/', '.', '\0']) {
        return Err(AppError::Other("Invalid snapshot identifier.".into()));
    }
    let snap_dir = data_dir.join("tab_session_vault").join(trimmed);
    if !snap_dir.is_dir() {
        return Err(AppError::NotFound("Tab session backup not found.".into()));
    }

    let mut files_restored = 0u32;

    for (id, _label, user_data_root) in chromium_user_data_roots() {
        let src_dir = snap_dir.join(id);
        if !src_dir.is_dir() || !user_data_root.exists() {
            continue;
        }
        let dst_dir = user_data_root.join("Default").join("Sessions");
        let _ = std::fs::create_dir_all(&dst_dir);
        if let Ok(entries) = std::fs::read_dir(&src_dir) {
            for entry in entries.flatten() {
                let p = entry.path();
                if p.is_file() {
                    let dst = dst_dir.join(entry.file_name());
                    if copy_shared_file(&p, &dst).is_ok() {
                        files_restored += 1;
                    }
                }
            }
        }
    }

    let ff_src = snap_dir.join("firefox");
    if ff_src.is_dir() {
        for ff_profiles in firefox_profiles_roots() {
            if !ff_profiles.is_dir() {
                continue;
            }
            if let Ok(prof_entries) = std::fs::read_dir(&ff_src) {
                for prof in prof_entries.flatten() {
                    let prof_path = prof.path();
                    if prof_path.is_dir() {
                        let dst_dir = ff_profiles.join(prof.file_name()).join("sessionstore-backups");
                        let _ = std::fs::create_dir_all(&dst_dir);
                        if let Ok(files) = std::fs::read_dir(&prof_path) {
                            for f in files.flatten() {
                                if f.path().is_file() {
                                    if copy_shared_file(&f.path(), &dst_dir.join(f.file_name())).is_ok() {
                                        files_restored += 1;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if files_restored == 0 {
        return Err(AppError::Other(
            "Could not restore session files. Close your browser first so its session files are unlocked.".into(),
        ));
    }

    Ok(files_restored)
}

pub fn delete_tab_session(
    data_dir: &std::path::Path,
    snapshot_id: &str,
) -> AppResult<Vec<TabSessionSnapshot>> {
    let trimmed = snapshot_id.trim();
    if trimmed.is_empty() || trimmed.contains(['\\', '/', '.', '\0']) {
        return Err(AppError::Other("Invalid snapshot identifier.".into()));
    }
    let _guard = TAB_SESSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let snap_dir = data_dir.join("tab_session_vault").join(trimmed);
    let _ = std::fs::remove_dir_all(&snap_dir);
    let mut list = list_tab_sessions_unlocked(data_dir);
    list.retain(|s| s.id != trimmed);
    save_tab_sessions_index_unlocked(data_dir, &list)?;
    Ok(list)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn startup_impact_heuristics_and_validation() {
        assert_eq!(estimate_startup_impact("Discord", r"C:\Users\me\Discord\Update.exe --processStart Discord.exe"), "High");
        assert_eq!(estimate_startup_impact("JavaUpdateSched", r"C:\Program Files\Common Files\Java\Java Update\jusched.exe"), "Medium");
        assert_eq!(estimate_startup_impact("AudioTray", r"C:\Windows\System32\systray.exe"), "Low");
        assert!(validate_startup_name("OneDrive").is_ok());
        assert!(validate_startup_name("..\\Policies").is_err());
        assert!(validate_startup_name("").is_err());
    }

    #[test]
    fn kill_process_rejects_empty_and_protected() {
        assert!(kill_process_by_name("").is_err());
        assert!(kill_process_by_name("   ").is_err());
        assert!(kill_process_by_name("explorer.exe").is_err());
        assert!(kill_process_by_name("svchost").is_err());
        assert!(kill_process_by_name("sweepr").is_err());
        assert!(kill_process_by_name("SWEEPRCleaner.exe").is_err());
        assert!(kill_process_by_name("MsMpEng.exe").is_err());
        assert!(kill_process_by_name("SecurityHealthService.exe").is_err());
    }

    #[test]
    fn startup_process_matching_avoids_wrappers_and_sums_app_dir() {
        let discord_target = extract_startup_match_target(
            r#""C:\Users\alice\AppData\Local\Discord\Update.exe" --processStart Discord.exe"#,
        );
        assert_eq!(discord_target.stem, "discord");
        assert_eq!(
            discord_target.app_dir.as_deref(),
            Some(r"c:\users\alice\appdata\local\discord")
        );

        let plist_target = extract_startup_match_target_with_content(
            "/Users/alice/Library/LaunchAgents/com.spotify.client.plist",
            Some("<plist><dict><key>ProgramArguments</key><array><string>/Applications/Spotify.app/Contents/MacOS/Spotify</string></array></dict></plist>"),
        );
        assert_eq!(plist_target.stem, "spotify");

        let desktop_target = extract_startup_match_target_with_content(
            "/home/alice/.config/autostart/slack.desktop",
            Some("[Desktop Entry]\nExec=env WAYLAND_DISPLAY=wayland-0 /usr/bin/slack --startup %U\n"),
        );
        assert_eq!(desktop_target.stem, "slack");

        let cmd_target = extract_startup_match_target(r#"C:\Windows\System32\cmd.exe /c echo hi"#);
        assert!(is_generic_startup_binary(&cmd_target.stem));

        let procs = vec![
            ProcessSample {
                exe_path: Some(r"c:\users\alice\appdata\local\discord\app-1.0\discord.exe".into()),
                stem: "discord".into(),
                rss_bytes: 150_000_000,
                cpu_percent: 1.24,
            },
            ProcessSample {
                exe_path: Some(r"c:\users\alice\appdata\local\discord\app-1.0\discord_helper.exe".into()),
                stem: "discord_helper".into(),
                rss_bytes: 50_000_000,
                cpu_percent: 0.31,
            },
            ProcessSample {
                exe_path: Some(r"c:\windows\system32\cmd.exe".into()),
                stem: "cmd".into(),
                rss_bytes: 10_000_000,
                cpu_percent: 0.5,
            },
        ];

        // Multi-process app in same app_dir sums both processes
        let (rss, cpu, cnt) = match_startup_item_processes(&discord_target, &procs);
        assert_eq!(cnt, 2);
        assert_eq!(rss, Some(200_000_000));
        assert_eq!(cpu, Some(1.6));

        // Generic wrapper in another folder does NOT false-match via Tier 2 basename
        let cmd_other = extract_startup_match_target(r#"D:\Scripts\cmd.exe"#);
        assert_eq!(match_startup_item_processes(&cmd_other, &procs), (None, None, 0));
    }

    #[test]
    fn concurrent_backup_and_delete_tab_sessions_unique_ids_and_zero_resurrected() {
        use std::collections::HashSet;
        use std::sync::{Arc, Barrier};

        let root = std::env::temp_dir().join(format!("sweepr-tabs-concurrent-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        let data_dir = root.join("data");
        let browser_dir = root.join("mock_chrome");
        let sessions_dir = browser_dir.join("Default").join("Sessions");
        std::fs::create_dir_all(&data_dir).unwrap();
        std::fs::create_dir_all(&sessions_dir).unwrap();
        std::fs::write(sessions_dir.join("Session_1337"), b"http://example.com https://rust-lang.org").unwrap();

        // 1. 8 threads on Barrier concurrently create tab backups in the same second
        let threads = 8usize;
        let backup_barrier = Arc::new(Barrier::new(threads));
        let mut backup_handles = Vec::with_capacity(threads);
        for t in 0..threads {
            let d = data_dir.clone();
            let bd = browser_dir.clone();
            let b = Arc::clone(&backup_barrier);
            backup_handles.push(std::thread::spawn(move || {
                b.wait();
                backup_tab_sessions_from_roots(
                    &d,
                    Some(&format!("Snap {t}")),
                    &[("chrome", "Google Chrome", bd)],
                    &[],
                )
                .expect("backup_tab_sessions_from_roots must succeed under concurrent lock")
            }));
        }

        let mut created_ids = Vec::with_capacity(threads);
        for h in backup_handles {
            let snap = h.join().expect("backup thread panicked");
            created_ids.push(snap.id);
        }

        let unique_ids: HashSet<&String> = created_ids.iter().collect();
        assert_eq!(
            unique_ids.len(),
            threads,
            "Same-second concurrent tab backups must generate unique snap_id values: {:?}",
            created_ids
        );

        let listed = list_tab_sessions(&data_dir);
        assert_eq!(
            listed.len(),
            threads,
            "All 8 concurrent tab session backups must be retained in index.json"
        );
        for id in &created_ids {
            assert!(listed.iter().any(|s| &s.id == id), "Missing snapshot {id} in index.json");
            assert!(
                data_dir.join("tab_session_vault").join(id).is_dir(),
                "Missing snapshot directory for {id}"
            );
        }

        // 2. 8 threads on Barrier concurrently delete all 8 snapshots -> 0 remaining / 0 resurrected
        let delete_barrier = Arc::new(Barrier::new(threads));
        let mut delete_handles = Vec::with_capacity(threads);
        for id in created_ids {
            let d = data_dir.clone();
            let b = Arc::clone(&delete_barrier);
            delete_handles.push(std::thread::spawn(move || {
                b.wait();
                delete_tab_session(&d, &id).expect("delete_tab_session must succeed under concurrent lock");
            }));
        }
        for h in delete_handles {
            h.join().expect("delete thread panicked");
        }

        let remaining = list_tab_sessions(&data_dir);
        assert!(
            remaining.is_empty(),
            "Concurrent delete_tab_session must leave 0 snapshots (0 resurrected), found {:?}",
            remaining.iter().map(|s| &s.id).collect::<Vec<_>>()
        );

        let _ = std::fs::remove_dir_all(&root);
    }
}

