//! Background Scheduled Scan & Clean manager.
//! Registers a native OS scheduled task (`schtasks` on Windows) that invokes
//! `sweepr.exe --scheduled-clean` headlessly at the user's chosen schedule
//! without requiring the SWEEPR Cleaner GUI to be open.

use crate::cleaner;
use crate::commands::{append_cleaning_history_pub, CleanHistoryEntry};
use crate::error::{AppError, AppResult};
use crate::licensing::Licensing;
use crate::rules;
use crate::safety;
use crate::scanner;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

const TASK_NAME: &str = "SweeprScheduledClean";
static SCHEDULE_CONFIG_LOCK: Mutex<()> = Mutex::new(());

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct ScheduleConfig {
    pub enabled: bool,
    /// "daily" | "weekly" | "monthly"
    pub frequency: String,
    /// "HH:MM" in 24-hour time (e.g. "09:00", "18:30")
    pub time: String,
    /// "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN"
    pub day_of_week: String,
    /// 1..=28
    pub day_of_month: u8,
    /// "scan_and_clean" | "scan_only"
    pub action: String,
    /// Category IDs to include in scheduled runs
    pub categories: Vec<String>,
    /// Also run configured Cloud Backup Sync folder pairs during scheduled runs
    #[serde(default)]
    pub sync_cloud_backups: bool,
    /// Whether the native OS scheduled task is currently active
    #[serde(default)]
    pub os_task_registered: bool,
    pub last_run_at: Option<u64>,
    pub last_bytes_found: Option<u64>,
    pub last_bytes_freed: Option<u64>,
    pub last_files_removed: Option<u64>,
    #[serde(default)]
    pub last_cloud_files_synced: Option<u64>,
    #[serde(default)]
    pub last_cloud_bytes_synced: Option<u64>,
}

impl Default for ScheduleConfig {
    fn default() -> Self {
        let categories = rules::all().into_iter().map(|r| r.id.to_string()).collect();
        Self {
            enabled: false,
            frequency: "daily".into(),
            time: "12:00".into(),
            day_of_week: "MON".into(),
            day_of_month: 1,
            action: "scan_and_clean".into(),
            categories,
            sync_cloud_backups: false,
            os_task_registered: false,
            last_run_at: None,
            last_bytes_found: None,
            last_bytes_freed: None,
            last_files_removed: None,
            last_cloud_files_synced: None,
            last_cloud_bytes_synced: None,
        }
    }
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn config_path(data_dir: &Path) -> PathBuf {
    data_dir.join("schedule_config.json")
}

fn normalize_time(raw: &str) -> String {
    let parts: Vec<&str> = raw.trim().split(':').collect();
    if parts.len() >= 2 {
        let h = parts[0].parse::<u32>().unwrap_or(12).min(23);
        let m = parts[1].parse::<u32>().unwrap_or(0).min(59);
        format!("{h:02}:{m:02}")
    } else {
        "12:00".into()
    }
}

fn normalize_day_of_week(raw: &str) -> String {
    match raw.trim().to_ascii_uppercase().as_str() {
        "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN" => raw.trim().to_ascii_uppercase(),
        _ => "MON".into(),
    }
}

pub(crate) fn apply_enterprise_policy_to_schedule_config(
    cfg: &mut ScheduleConfig,
    policy: &crate::licensing::EnterprisePolicy,
) {
    if policy.disable_scheduled_clean == Some(true) {
        cfg.enabled = false;
    }
}

pub(crate) fn ensure_scheduled_clean_allowed_with(
    policy: &crate::licensing::EnterprisePolicy,
) -> AppResult<()> {
    if policy.disable_scheduled_clean == Some(true) {
        Err(AppError::Other(
            "Scheduled cleaning is disabled by enterprise policy.".into(),
        ))
    } else {
        Ok(())
    }
}

pub(crate) fn scheduled_clean_use_trash(
    policy: &crate::licensing::EnterprisePolicy,
    quarantine_budget_bytes: u64,
) -> bool {
    policy.quarantine_budget_gb == Some(0) || quarantine_budget_bytes == 0
}

fn load_config_unlocked(data_dir: &Path) -> ScheduleConfig {
    let path = config_path(data_dir);
    let mut cfg: ScheduleConfig = std::fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();
    if cfg.categories.is_empty() {
        cfg.categories = rules::all_with_custom(data_dir)
            .into_iter()
            .map(|r| r.id)
            .collect();
    }
    cfg.time = normalize_time(&cfg.time);
    cfg.day_of_week = normalize_day_of_week(&cfg.day_of_week);
    cfg.day_of_month = cfg.day_of_month.clamp(1, 28);
    cfg.os_task_registered = is_os_task_registered();
    let policy = crate::licensing::read_enterprise_policy();
    apply_enterprise_policy_to_schedule_config(&mut cfg, &policy);
    cfg
}

pub fn load_config(data_dir: &Path) -> ScheduleConfig {
    let _guard = SCHEDULE_CONFIG_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    load_config_unlocked(data_dir)
}

fn save_config_inner_with_policy(
    data_dir: &Path,
    mut cfg: ScheduleConfig,
    sync_os: bool,
    policy: &crate::licensing::EnterprisePolicy,
) -> AppResult<ScheduleConfig> {
    if cfg.enabled {
        ensure_scheduled_clean_allowed_with(policy)?;
    }
    cfg.frequency = match cfg.frequency.trim().to_ascii_lowercase().as_str() {
        "weekly" => "weekly".into(),
        "monthly" => "monthly".into(),
        _ => "daily".into(),
    };
    cfg.action = match cfg.action.trim().to_ascii_lowercase().as_str() {
        "scan_only" => "scan_only".into(),
        _ => "scan_and_clean".into(),
    };
    cfg.time = normalize_time(&cfg.time);
    cfg.day_of_week = normalize_day_of_week(&cfg.day_of_week);
    cfg.day_of_month = cfg.day_of_month.clamp(1, 28);

    let _guard = SCHEDULE_CONFIG_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let _ = std::fs::create_dir_all(data_dir);

    if sync_os {
        // Sync with OS Task Scheduler
        sync_os_task(&cfg, data_dir)?;
        cfg.os_task_registered = is_os_task_registered();
    }

    let json = serde_json::to_string_pretty(&cfg)
        .map_err(|e| AppError::Other(format!("Failed to serialize schedule config: {e}")))?;
    crate::safety::atomic_write(&config_path(data_dir), json.as_bytes())
        .map_err(|e| AppError::Other(format!("Failed to save schedule config: {e}")))?;
    Ok(cfg)
}

fn save_config_inner(
    data_dir: &Path,
    cfg: ScheduleConfig,
    sync_os: bool,
) -> AppResult<ScheduleConfig> {
    let policy = crate::licensing::read_enterprise_policy();
    save_config_inner_with_policy(data_dir, cfg, sync_os, &policy)
}

pub fn save_config(data_dir: &Path, cfg: ScheduleConfig) -> AppResult<ScheduleConfig> {
    save_config_inner(data_dir, cfg, true)
}

fn apply_scheduled_run_status(
    data_dir: &Path,
    run_at: u64,
    bytes_found: u64,
    bytes_freed: u64,
    files_removed: u64,
    cloud_synced: Option<(u64, u64)>,
    os_task_registered: bool,
) -> ScheduleConfig {
    let _guard = SCHEDULE_CONFIG_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let _ = std::fs::create_dir_all(data_dir);
    // Reload latest config from disk so user edits made mid-run are never overwritten.
    let mut latest = load_config_unlocked(data_dir);
    latest.last_run_at = Some(run_at);
    latest.last_bytes_found = Some(bytes_found);
    latest.last_bytes_freed = Some(bytes_freed);
    latest.last_files_removed = Some(files_removed);
    if let Some((copied, bytes)) = cloud_synced {
        latest.last_cloud_files_synced = Some(copied);
        latest.last_cloud_bytes_synced = Some(bytes);
    }
    latest.os_task_registered = os_task_registered;

    if let Ok(json) = serde_json::to_string_pretty(&latest) {
        let _ = crate::safety::atomic_write(&config_path(data_dir), json.as_bytes());
    }
    latest
}

#[cfg(target_os = "windows")]
fn is_os_task_registered() -> bool {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    std::process::Command::new(crate::safety::system32_binary("schtasks"))
        .args(["/Query", "/TN", TASK_NAME])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

#[cfg(target_os = "macos")]
fn is_os_task_registered() -> bool {
    dirs::home_dir()
        .map(|h| h.join("Library/LaunchAgents/com.sweepr.cleaner.scheduled-clean.plist").is_file())
        .unwrap_or(false)
}

#[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
fn is_os_task_registered() -> bool {
    false
}

#[cfg(target_os = "windows")]
fn sync_os_task(cfg: &ScheduleConfig, data_dir: &Path) -> AppResult<()> {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x08000000;

    if !cfg.enabled {
        let _ = std::process::Command::new(crate::safety::system32_binary("schtasks"))
            .args(["/Delete", "/F", "/TN", TASK_NAME])
            .creation_flags(CREATE_NO_WINDOW)
            .output();
        return Ok(());
    }

    if data_dir.to_string_lossy().contains('"') {
        return Err(AppError::Other("Invalid data_dir path".into()));
    }

    let exe = std::env::current_exe()
        .map_err(|e| AppError::Other(format!("Could not determine application executable path: {e}")))?;
    if exe.to_string_lossy().contains('"') {
        return Err(AppError::Other("Invalid executable path".into()));
    }
    let tr = format!(
        "\"{}\" --scheduled-clean --data-dir \"{}\"",
        exe.display(),
        data_dir.display()
    );

    let mut cmd = std::process::Command::new(crate::safety::system32_binary("schtasks"));
    cmd.creation_flags(CREATE_NO_WINDOW);
    cmd.args(["/Create", "/F", "/TN", TASK_NAME, "/TR", &tr]);

    match cfg.frequency.as_str() {
        "weekly" => {
            cmd.args(["/SC", "WEEKLY", "/D", &cfg.day_of_week, "/ST", &cfg.time]);
        }
        "monthly" => {
            let dom = cfg.day_of_month.clamp(1, 28).to_string();
            cmd.args(["/SC", "MONTHLY", "/D", &dom, "/ST", &cfg.time]);
        }
        _ => {
            cmd.args(["/SC", "DAILY", "/ST", &cfg.time]);
        }
    }

    let output = cmd
        .output()
        .map_err(|e| AppError::Other(format!("Failed to launch Windows Task Scheduler (schtasks): {e}")))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        let stdout = String::from_utf8_lossy(&output.stdout);
        return Err(AppError::Other(format!(
            "Windows Task Scheduler could not register schedule: {} {}",
            stderr.trim(),
            stdout.trim()
        )));
    }
    Ok(())
}

#[cfg(target_os = "macos")]
fn sync_os_task(cfg: &ScheduleConfig, data_dir: &Path) -> AppResult<()> {
    let home = dirs::home_dir().ok_or_else(|| AppError::Other("Home directory not found".into()))?;
    let agents_dir = home.join("Library/LaunchAgents");
    let plist_path = agents_dir.join("com.sweepr.cleaner.scheduled-clean.plist");

    if !cfg.enabled {
        let _ = std::process::Command::new("launchctl")
            .args(["unload", "-w"])
            .arg(&plist_path)
            .output();
        let _ = std::fs::remove_file(&plist_path);
        return Ok(());
    }

    let _ = std::fs::create_dir_all(&agents_dir);
    let exe = std::env::current_exe()
        .map_err(|e| AppError::Other(format!("Could not determine application executable path: {e}")))?;

    let mut parts = cfg.time.split(':');
    let hour: u32 = parts.next().and_then(|s| s.parse().ok()).unwrap_or(11).min(23);
    let minute: u32 = parts.next().and_then(|s| s.parse().ok()).unwrap_or(0).min(59);

    let extra_calendar = match cfg.frequency.as_str() {
        "weekly" => {
            let weekday = match cfg.day_of_week.as_str() {
                "SUN" => 0,
                "MON" => 1,
                "TUE" => 2,
                "WED" => 3,
                "THU" => 4,
                "FRI" => 5,
                "SAT" => 6,
                _ => 1,
            };
            format!("    <key>Weekday</key>\n    <integer>{weekday}</integer>\n")
        }
        "monthly" => {
            let day = cfg.day_of_month.clamp(1, 28);
            format!("    <key>Day</key>\n    <integer>{day}</integer>\n")
        }
        _ => String::new(),
    };

    let plist = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n  <key>Label</key>\n  <string>com.sweepr.cleaner.scheduled-clean</string>\n  <key>ProgramArguments</key>\n  <array>\n    <string>{}</string>\n    <string>--scheduled-clean</string>\n    <string>--data-dir</string>\n    <string>{}</string>\n  </array>\n  <key>StartCalendarInterval</key>\n  <dict>\n{}    <key>Hour</key>\n    <integer>{hour}</integer>\n    <key>Minute</key>\n    <integer>{minute}</integer>\n  </dict>\n</dict>\n</plist>\n",
        exe.display(),
        data_dir.display(),
        extra_calendar
    );

    crate::safety::atomic_write(&plist_path, plist.as_bytes())
        .map_err(|e| AppError::Other(format!("Could not write LaunchAgent schedule plist: {e}")))?;

    let _ = std::process::Command::new("launchctl")
        .args(["unload", "-w"])
        .arg(&plist_path)
        .output();
    let _ = std::process::Command::new("launchctl")
        .args(["load", "-w"])
        .arg(&plist_path)
        .output();

    Ok(())
}

#[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
fn sync_os_task(_cfg: &ScheduleConfig, _data_dir: &Path) -> AppResult<()> {
    Ok(())
}

pub async fn execute_scheduled_run(data_dir: &Path, licensing: &Licensing) -> AppResult<ScheduleConfig> {
    let policy = crate::licensing::read_enterprise_policy();
    ensure_scheduled_clean_allowed_with(&policy)?;
    licensing.require_active().await?;
    let cfg = load_config(data_dir);
    let exclusions = safety::load_exclusions(data_dir);
    let all_rules = rules::all_with_custom(data_dir);

    let selected_rules: Vec<rules::Rule> = if cfg.categories.is_empty() {
        all_rules
    } else {
        all_rules
            .into_iter()
            .filter(|r| cfg.categories.iter().any(|id| id == &r.id))
            .collect()
    };

    let exclusions_scan = exclusions.clone();
    let rules_scan = selected_rules.clone();
    let report = tokio::task::spawn_blocking(move || {
        scanner::scan_all_with_exclusions(&rules_scan, &exclusions_scan, |_| {})
    })
    .await
    .map_err(|e| AppError::Other(format!("Scheduled scan task failed: {e}")))?;

    let mut total_freed = 0u64;
    let mut total_removed = 0u64;

    if cfg.action == "scan_and_clean" {
        let cleanable_rules = selected_rules;

        let clean_ids: Vec<String> = cleanable_rules.iter().map(|r| r.id.to_string()).collect();
        let data_dir_clean = data_dir.to_path_buf();
        let q_budget = crate::commands::load_ui_preferences(&data_dir_clean).quarantine_budget_bytes;
        let use_trash = scheduled_clean_use_trash(&policy, q_budget);
        let reports = tokio::task::spawn_blocking(move || {
            cleanable_rules
                .iter()
                .map(|r| {
                    cleaner::clean_with_exclusions_quarantine_and_options(
                        r,
                        use_trash,
                        &exclusions,
                        Some(&data_dir_clean),
                        None,
                        q_budget,
                    )
                })
                .collect::<Vec<_>>()
        })
        .await
        .map_err(|e| AppError::Other(format!("Scheduled clean task failed: {e}")))?;

        total_freed = reports.iter().map(|r| r.bytes_freed).sum();
        total_removed = reports.iter().map(|r| r.files_removed).sum();

        let entry = CleanHistoryEntry {
            id: format!("sched_{}", now_secs()),
            timestamp: now_secs(),
            bytes_freed: total_freed,
            files_removed: total_removed,
            categories: clean_ids,
            mode: "Scheduled Auto-Clean".into(),
        };
        let _ = append_cleaning_history_pub(data_dir, entry);
    } else {
        let entry = CleanHistoryEntry {
            id: format!("sched_scan_{}", now_secs()),
            timestamp: now_secs(),
            bytes_freed: 0,
            files_removed: 0,
            categories: cfg.categories.clone(),
            mode: format!("Scheduled Scan ({} found)", report.total_bytes),
        };
        let _ = append_cleaning_history_pub(data_dir, entry);
    }

    let mut cloud_synced: Option<(u64, u64)> = None;
    if cfg.sync_cloud_backups && licensing.require_addon(crate::cloud_commands::CLOUD_BUNDLE_ADDON).await.is_ok() {
        let data_dir_sync = data_dir.to_path_buf();
        if let Ok(Ok(reps)) = tokio::task::spawn_blocking(move || {
            crate::cloud_sync::run_pairs(&data_dir_sync, None, false)
        })
        .await
        {
            let copied: u64 = reps.iter().map(|r| r.files_copied).sum();
            let bytes: u64 = reps.iter().map(|r| r.bytes_copied).sum();
            cloud_synced = Some((copied, bytes));
        }
    }

    let updated = apply_scheduled_run_status(
        data_dir,
        now_secs(),
        report.total_bytes,
        total_freed,
        total_removed,
        cloud_synced,
        is_os_task_registered(),
    );

    Ok(updated)
}

pub fn resolve_validated_data_dir(args: &[String]) -> PathBuf {
    let mut data_dir = crate::resolve_cli_data_dir(args);
    let mut custom_val: Option<String> = None;
    for i in 0..args.len() {
        if args[i] == "--data-dir" {
            if let Some(custom) = args.get(i + 1) {
                custom_val = Some(custom.clone());
            }
        } else if let Some(val) = args[i].strip_prefix("--data-dir=") {
            custom_val = Some(val.to_string());
        }
    }
    if let Some(custom) = custom_val {
        let candidate = PathBuf::from(custom.trim());
        let is_symlink = std::fs::symlink_metadata(&candidate)
            .map(|m| m.file_type().is_symlink() || safety::metadata_is_link_like(&m))
            .unwrap_or(false);
        let ends_with_valid = candidate
            .file_name()
            .and_then(|n| n.to_str())
            .map(|n| {
                n.eq_ignore_ascii_case("com.sweepr.cleaner")
                    || n.eq_ignore_ascii_case("com.sweepr.app")
                    || n.eq_ignore_ascii_case("sweepr")
                    || n.eq_ignore_ascii_case("portable_data")
            })
            .unwrap_or(false)
            || dirs::config_dir()
                .map(|cfg| safety::is_within(&candidate, &cfg))
                .unwrap_or(false)
            || safety::is_within(&candidate, &std::env::temp_dir());
        if candidate.is_absolute() && !is_symlink && ends_with_valid {
            data_dir = candidate;
        }
    }
    data_dir
}

pub fn run_headless_with_args(args: &[String]) {
    let data_dir = resolve_validated_data_dir(args);
    let _ = std::fs::create_dir_all(&data_dir);
    cleaner::purge_expired_quarantine_in(&data_dir);

    if let Ok(rt) = tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()
    {
        let licensing = Licensing::new(data_dir.clone());
        let _ = rt.block_on(execute_scheduled_run(&data_dir, &licensing));
    }
}

/// Check CLI arguments on process start. If `--scheduled-clean` was passed by
/// the OS Task Scheduler, run the scheduled scan/clean headlessly without
/// opening a GUI window and return `true`.
#[allow(dead_code)]
pub fn run_headless_if_requested() -> bool {
    let args: Vec<String> = std::env::args().collect();
    if !args.iter().any(|a| a == "--scheduled-clean") {
        return false;
    }
    run_headless_with_args(&args);
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn schedule_config_normalizes_and_loads() {
        assert_eq!(normalize_time("9:5"), "09:05");
        assert_eq!(normalize_time("29:99"), "23:59");
        assert_eq!(normalize_time("invalid"), "12:00");
        assert_eq!(normalize_day_of_week("fri"), "FRI");
        assert_eq!(normalize_day_of_week("invalid"), "MON");

        let dir = std::env::temp_dir().join(format!("sweepr-sched-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let defaults = load_config(&dir);
        assert!(!defaults.enabled);
        assert_eq!(defaults.frequency, "daily");
        assert!(!defaults.categories.is_empty());

        // Write a custom config with out-of-range fields and verify load_config normalizes them
        let raw = serde_json::json!({
            "enabled": false,
            "frequency": "weekly",
            "time": "7:3",
            "day_of_week": "wed",
            "day_of_month": 99,
            "action": "scan_and_clean",
            "categories": ["system_temp"],
            "sync_cloud_backups": true
        });
        std::fs::write(config_path(&dir), serde_json::to_string_pretty(&raw).unwrap()).unwrap();
        let loaded = load_config(&dir);
        assert_eq!(loaded.time, "07:03");
        assert_eq!(loaded.day_of_week, "WED");
        assert_eq!(loaded.day_of_month, 28);
        assert_eq!(loaded.categories, vec!["system_temp".to_string()]);
        assert!(loaded.sync_cloud_backups);

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn concurrent_save_config_and_run_status_merge_preserves_user_edits() {
        use std::sync::{Arc, Barrier};

        let dir = std::env::temp_dir().join(format!(
            "sweepr-sched-concurrent-test-{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // 1. Mid-run user edit simulation: run starts with initial snapshot (`enabled: true, daily`),
        // user updates config mid-run (`enabled: false, weekly, 21:15`), then run finishes and calls
        // `apply_scheduled_run_status`.
        let initial = ScheduleConfig {
            enabled: true,
            frequency: "daily".into(),
            time: "03:00".into(),
            categories: vec!["system_temp".into()],
            ..ScheduleConfig::default()
        };
        save_config_inner(&dir, initial, false).unwrap();

        let _run_started_snapshot = load_config(&dir);

        let user_edit = ScheduleConfig {
            enabled: false,
            frequency: "weekly".into(),
            time: "21:15".into(),
            day_of_week: "FRI".into(),
            categories: vec!["chrome".into()],
            sync_cloud_backups: true,
            ..ScheduleConfig::default()
        };
        save_config_inner(&dir, user_edit, false).unwrap();

        let merged = apply_scheduled_run_status(
            &dir,
            1764000123,
            4096,
            2048,
            3,
            Some((5, 10240)),
            false,
        );
        assert!(!merged.enabled, "mid-run user disable must be preserved");
        assert_eq!(merged.frequency, "weekly");
        assert_eq!(merged.time, "21:15");
        assert_eq!(merged.day_of_week, "FRI");
        assert_eq!(merged.categories, vec!["chrome".to_string()]);
        assert!(merged.sync_cloud_backups);
        assert_eq!(merged.last_run_at, Some(1764000123));
        assert_eq!(merged.last_bytes_found, Some(4096));
        assert_eq!(merged.last_bytes_freed, Some(2048));
        assert_eq!(merged.last_files_removed, Some(3));
        assert_eq!(merged.last_cloud_files_synced, Some(5));
        assert_eq!(merged.last_cloud_bytes_synced, Some(10240));

        // 2. Multi-threaded Barrier stress test: concurrent save_config_inner + apply_scheduled_run_status
        // must serialize cleanly via SCHEDULE_CONFIG_LOCK + safety::atomic_write with zero parse errors.
        let rounds = 10usize;
        for r in 0..rounds {
            let barrier = Arc::new(Barrier::new(6));
            let mut handles = Vec::with_capacity(6);
            for t in 0..4 {
                let d = dir.clone();
                let b = Arc::clone(&barrier);
                handles.push(std::thread::spawn(move || {
                    b.wait();
                    let cfg = ScheduleConfig {
                        enabled: false,
                        frequency: if t % 2 == 0 { "weekly".into() } else { "monthly".into() },
                        time: format!("{:02}:30", 8 + t),
                        day_of_month: (t as u8) + 1,
                        categories: vec![format!("cat_{t}")],
                        ..ScheduleConfig::default()
                    };
                    save_config_inner(&d, cfg, false).expect("save_config_inner must not fail under contention");
                }));
            }
            for s in 0..2 {
                let d = dir.clone();
                let b = Arc::clone(&barrier);
                handles.push(std::thread::spawn(move || {
                    b.wait();
                    let _ = apply_scheduled_run_status(
                        &d,
                        1764001000 + (r as u64) * 10 + (s as u64),
                        8192,
                        4096,
                        7,
                        None,
                        false,
                    );
                }));
            }
            for h in handles {
                h.join().expect("scheduler concurrency thread panicked");
            }

            let raw = std::fs::read_to_string(config_path(&dir)).expect("schedule_config.json must exist");
            let parsed: ScheduleConfig =
                serde_json::from_str(&raw).expect("schedule_config.json must remain valid JSON");
            assert!(
                parsed.frequency == "weekly" || parsed.frequency == "monthly",
                "unexpected frequency: {}",
                parsed.frequency
            );
        }

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn enterprise_policy_blocks_scheduled_clean_and_honors_zero_quarantine() {
        use crate::licensing::EnterprisePolicy;

        let dir = std::env::temp_dir().join(format!("sweepr-sched-policy-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let blocked = EnterprisePolicy {
            disable_scheduled_clean: Some(true),
            quarantine_budget_gb: Some(0),
            ..EnterprisePolicy::default()
        };
        let allowed = EnterprisePolicy {
            disable_scheduled_clean: Some(false),
            quarantine_budget_gb: Some(5),
            ..EnterprisePolicy::default()
        };

        // 1. Load helper forces cfg.enabled = false when policy disables scheduled clean
        let mut cfg = ScheduleConfig {
            enabled: true,
            ..ScheduleConfig::default()
        };
        apply_enterprise_policy_to_schedule_config(&mut cfg, &allowed);
        assert!(cfg.enabled);
        apply_enterprise_policy_to_schedule_config(&mut cfg, &blocked);
        assert!(!cfg.enabled);

        // 2. Save with enabled=true under blocked policy returns Err; enabled=false still saves cleanly
        let enabled_cfg = ScheduleConfig {
            enabled: true,
            ..ScheduleConfig::default()
        };
        let err = save_config_inner_with_policy(&dir, enabled_cfg.clone(), false, &blocked)
            .expect_err("enabling schedule must fail under DisableScheduledClean=1");
        assert_eq!(
            err.to_string(),
            "Scheduled cleaning is disabled by enterprise policy."
        );

        let disabled_cfg = ScheduleConfig {
            enabled: false,
            ..ScheduleConfig::default()
        };
        let saved_disabled = save_config_inner_with_policy(&dir, disabled_cfg, false, &blocked)
            .expect("disabling schedule must still succeed under policy");
        assert!(!saved_disabled.enabled);

        let saved_allowed = save_config_inner_with_policy(&dir, enabled_cfg, false, &allowed)
            .expect("saving enabled schedule must succeed when policy allows");
        assert!(saved_allowed.enabled);

        // 3. Execution guard rejects blocked policy
        let exec_err = ensure_scheduled_clean_allowed_with(&blocked)
            .expect_err("execute_scheduled_run guard must reject blocked policy");
        assert_eq!(
            exec_err.to_string(),
            "Scheduled cleaning is disabled by enterprise policy."
        );
        assert!(ensure_scheduled_clean_allowed_with(&allowed).is_ok());

        // 4. QuarantineBudgetGB=0 routes scheduled clean to OS Trash
        assert!(scheduled_clean_use_trash(&blocked, 0));
        assert!(scheduled_clean_use_trash(&blocked, 5 * 1024 * 1024 * 1024));
        assert!(scheduled_clean_use_trash(&allowed, 0));
        assert!(!scheduled_clean_use_trash(&allowed, 5 * 1024 * 1024 * 1024));

        let _ = std::fs::remove_dir_all(&dir);
    }
}
