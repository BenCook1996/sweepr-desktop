//! IPC command layer. All decisions (paths, entitlement) live in Rust modules.

use crate::battery::{self, BatteryCareConfig, BatteryDiagnostics, HibernateTabsResult, ThermalThrottleResult};
use crate::cleaner::{self, CleanReport, QuarantineEntry};
use crate::error::{AppError, AppResult};
use crate::licensing::{
    LicenseStatus, Licensing, QrChallengeResponse, QrCreateTokenResponse, QrPollResult,
};
use crate::memory::{
    self, BrowserMemoryReport, BrowserTameResult, ContextMenuItem, GamingBoostResult,
    MemoryOverview, RunningAppConflict, StartupItem, SystemHealthDetails, SystemOverview,
    TabSessionSnapshot,
};
use crate::rules;
use crate::safety;
use crate::scanner::{self, ScanReport};
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter, State};
use tauri_plugin_opener::OpenerExt;

pub struct AppState {
    pub data_dir: PathBuf,
    pub local_data_dir: PathBuf,
    pub licensing: Licensing,
    pub wipe_running: std::sync::Arc<std::sync::atomic::AtomicBool>,
    pub wipe_cancel: std::sync::Arc<std::sync::atomic::AtomicBool>,
    pub initial_scan_dir: std::sync::Mutex<Option<String>>,
}

const FREE_ALLOWANCE_FILENAME: &str = "free_allowance.json";
static FREE_ALLOWANCE_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());
static CLEANING_HISTORY_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());
static EXCLUSIONS_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());
static UI_PREFERENCES_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());
static COOKIE_ALLOWLIST_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

#[derive(Serialize, Deserialize, Clone, Debug, Default, PartialEq)]
pub struct FreeAllowanceRecord {
    pub used_bytes: u64,
    #[serde(default)]
    pub files_cleaned: u64,
    #[serde(default)]
    pub updated_at: u64,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct FreeAllowanceStatus {
    pub used_bytes: u64,
    pub limit_bytes: u64,
    pub remaining_bytes: u64,
    pub files_cleaned: u64,
    pub exhausted: bool,
    #[serde(default)]
    pub unlimited: bool,
    pub updated_at: u64,
}

pub fn load_free_allowance(local_data_dir: &Path) -> FreeAllowanceRecord {
    let path = local_data_dir.join(FREE_ALLOWANCE_FILENAME);
    std::fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

pub fn save_free_allowance(local_data_dir: &Path, rec: &FreeAllowanceRecord) -> std::io::Result<()> {
    std::fs::create_dir_all(local_data_dir)?;
    let path = local_data_dir.join(FREE_ALLOWANCE_FILENAME);
    let json = serde_json::to_string_pretty(rec)?;
    safety::atomic_write(&path, json.as_bytes())?;
    safety::restrict_file_permissions(&path);
    Ok(())
}

pub fn compute_free_allowance_status(rec: &FreeAllowanceRecord) -> FreeAllowanceStatus {
    FreeAllowanceStatus {
        used_bytes: rec.used_bytes,
        limit_bytes: 0,
        remaining_bytes: 0,
        files_cleaned: rec.files_cleaned,
        exhausted: false,
        unlimited: true,
        updated_at: rec.updated_at,
    }
}

#[tauri::command]
pub fn get_free_allowance(state: State<'_, AppState>) -> FreeAllowanceStatus {
    let _guard = FREE_ALLOWANCE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let rec = load_free_allowance(&state.local_data_dir);
    compute_free_allowance_status(&rec)
}

pub(crate) fn execute_free_clean(
    selected: &[rules::Rule],
    category_ids: Vec<String>,
    data_dir: &Path,
    local_data_dir: &Path,
) -> AppResult<Vec<CleanReport>> {
    if selected.is_empty() || selected.iter().any(|r| !r.free) {
        return Err(AppError::PaymentRequired);
    }

    let _guard = FREE_ALLOWANCE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut rec = load_free_allowance(local_data_dir);

    let exclusions = safety::load_exclusions(data_dir);
    let mut reports = Vec::with_capacity(selected.len());
    for rule in selected {
        // Free tier cleans unlimited temp & standard browser caches to OS Recycle Bin/Trash (`use_trash = true`),
        // keeping 7-Day Undo Quarantine and deep categories Pro-only.
        let rep = cleaner::clean_with_exclusions_quarantine_and_options(
            rule,
            true,
            &exclusions,
            Some(data_dir),
            None,
            cleaner::QUARANTINE_DEFAULT_BUDGET_BYTES,
        );
        reports.push(rep);
    }

    let total_freed: u64 = reports.iter().map(|r| r.bytes_freed).sum();
    let total_removed: u64 = reports.iter().map(|r| r.files_removed).sum();

    if total_freed > 0 || total_removed > 0 {
        rec.used_bytes = rec.used_bytes.saturating_add(total_freed);
        rec.files_cleaned = rec.files_cleaned.saturating_add(total_removed);
        rec.updated_at = now_secs();
        let _ = save_free_allowance(local_data_dir, &rec);

        let entry = CleanHistoryEntry {
            id: format!("h_{}", now_secs()),
            timestamp: now_secs(),
            bytes_freed: total_freed,
            files_removed: total_removed,
            categories: category_ids,
            mode: "Recycle Bin".into(),
        };
        let _ = append_cleaning_history(data_dir, entry);
    }

    Ok(reports)
}

fn join_err(e: impl std::fmt::Display) -> AppError {
    AppError::Other(format!("background task failed: {e}"))
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct CleanHistoryEntry {
    pub id: String,
    pub timestamp: u64,
    pub bytes_freed: u64,
    pub files_removed: u64,
    pub categories: Vec<String>,
    pub mode: String,
}

fn load_cleaning_history_unlocked(data_dir: &Path) -> Vec<CleanHistoryEntry> {
    let path = data_dir.join("cleaning_history.json");
    std::fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

pub(crate) fn load_cleaning_history(data_dir: &Path) -> Vec<CleanHistoryEntry> {
    let _guard = CLEANING_HISTORY_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    load_cleaning_history_unlocked(data_dir)
}

pub fn append_cleaning_history_pub(data_dir: &Path, entry: CleanHistoryEntry) -> std::io::Result<()> {
    append_cleaning_history(data_dir, entry)
}

fn append_cleaning_history(data_dir: &Path, entry: CleanHistoryEntry) -> std::io::Result<()> {
    let _guard = CLEANING_HISTORY_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut list = load_cleaning_history_unlocked(data_dir);
    list.insert(0, entry);
    if list.len() > 100 {
        list.truncate(100);
    }
    let json = serde_json::to_string_pretty(&list)?;
    safety::atomic_write(&data_dir.join("cleaning_history.json"), json.as_bytes())
}

#[tauri::command]
pub async fn scan_start(app: AppHandle, state: State<'_, AppState>) -> AppResult<ScanReport> {
    let data_dir = state.data_dir.clone();
    let exclusions = safety::load_exclusions(&data_dir);
    let disabled = safety::load_disabled_rules(&data_dir);
    tauri::async_runtime::spawn_blocking(move || {
        let rules: Vec<rules::Rule> = rules::all_with_custom(&data_dir)
            .into_iter()
            .filter(|r| !disabled.contains(&r.id.to_ascii_lowercase()))
            .collect();
        scanner::scan_all_with_exclusions(&rules, &exclusions, |p| {
            let _ = app.emit("scan://progress", p);
        })
    })
    .await
    .map_err(join_err)
}

pub(crate) async fn resolve_clean_is_licensed(
    licensing: &crate::licensing::Licensing,
    data_dir: &Path,
    all_free: bool,
) -> AppResult<bool> {
    if !all_free {
        licensing.require_active().await?;
        Ok(true)
    } else if licensing.has_cached_active_token().await {
        Ok(true)
    } else if is_telemetry_enabled(data_dir) && licensing.has_local_account().await {
        Ok(matches!(
            tokio::time::timeout(
                std::time::Duration::from_millis(1500),
                licensing.require_active(),
            )
            .await,
            Ok(Ok(()))
        ))
    } else {
        Ok(false)
    }
}

#[tauri::command]
pub async fn clean_categories(
    state: State<'_, AppState>,
    ids: Vec<String>,
    use_trash: bool,
) -> AppResult<Vec<CleanReport>> {
    let disabled = safety::load_disabled_rules(&state.data_dir);
    let mut selected = Vec::new();
    for id in &ids {
        if disabled.contains(&id.trim().to_ascii_lowercase()) {
            continue;
        }
        let rule = rules::find_with_custom(&state.data_dir, id)
            .ok_or_else(|| AppError::NotFound(id.clone()))?;
        selected.push(rule);
    }

    let all_free = !selected.is_empty() && selected.iter().all(|r| r.free);
    let is_licensed = resolve_clean_is_licensed(&state.licensing, &state.data_dir, all_free).await?;

    if !is_licensed {
        let data_dir_clone = state.data_dir.clone();
        let local_data_dir_clone = state.local_data_dir.clone();
        return tauri::async_runtime::spawn_blocking(move || {
            execute_free_clean(&selected, ids, &data_dir_clone, &local_data_dir_clone)
        })
        .await
        .map_err(join_err)?;
    }

    let policy = crate::licensing::read_enterprise_policy();
    let q_budget = load_ui_preferences_with_policy(&state.data_dir, &policy).quarantine_budget_bytes;
    let effective_use_trash = effective_clean_use_trash(use_trash, &policy) || q_budget == 0;
    let exclusions = safety::load_exclusions(&state.data_dir);
    let data_dir_clone = state.data_dir.clone();
    let reports = tauri::async_runtime::spawn_blocking(move || {
        selected
            .iter()
            .map(|r| {
                cleaner::clean_with_exclusions_quarantine_and_options(
                    r,
                    effective_use_trash,
                    &exclusions,
                    Some(&data_dir_clone),
                    None,
                    q_budget,
                )
            })
            .collect::<Vec<CleanReport>>()
    })
    .await
    .map_err(join_err)?;

    let total_freed: u64 = reports.iter().map(|r| r.bytes_freed).sum();
    let total_removed: u64 = reports.iter().map(|r| r.files_removed).sum();
    if total_freed > 0 || total_removed > 0 {
        let entry = CleanHistoryEntry {
            id: format!("h_{}", now_secs()),
            timestamp: now_secs(),
            bytes_freed: total_freed,
            files_removed: total_removed,
            categories: ids,
            mode: if effective_use_trash { "Recycle Bin".into() } else { "Sweepr Quarantine (7d undo)".into() },
        };
        let _ = append_cleaning_history(&state.data_dir, entry);
    }

    Ok(reports)
}

#[tauri::command]
pub async fn list_quarantine(state: State<'_, AppState>) -> AppResult<Vec<QuarantineEntry>> {
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || cleaner::list_quarantine_entries(&data_dir))
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn get_quarantine_status(state: State<'_, AppState>) -> AppResult<cleaner::QuarantineStatus> {
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let budget = load_ui_preferences(&data_dir).quarantine_budget_bytes;
        cleaner::quarantine_status(&data_dir, budget)
    })
    .await
    .map_err(join_err)
}

#[tauri::command]
pub async fn restore_quarantine_item(state: State<'_, AppState>, id: String) -> AppResult<String> {
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || cleaner::restore_quarantine_entry(&data_dir, &id))
        .await
        .map_err(join_err)?
}

#[tauri::command]
pub fn get_cleaning_history(state: State<'_, AppState>) -> Vec<CleanHistoryEntry> {
    load_cleaning_history(&state.data_dir)
}

#[tauri::command]
pub fn record_cleaning_history(
    state: State<'_, AppState>,
    bytes_freed: u64,
    files_removed: u64,
    categories: Vec<String>,
    mode: String,
) -> AppResult<Vec<CleanHistoryEntry>> {
    if bytes_freed > 0 || files_removed > 0 {
        let entry = CleanHistoryEntry {
            id: format!("h_{}", now_secs()),
            timestamp: now_secs(),
            bytes_freed,
            files_removed,
            categories,
            mode,
        };
        let _ = append_cleaning_history(&state.data_dir, entry);
    }
    Ok(load_cleaning_history(&state.data_dir))
}

pub fn list_exclusions_from(data_dir: &Path) -> Vec<String> {
    let _guard = EXCLUSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    safety::load_exclusions(data_dir)
        .into_iter()
        .map(|p| p.to_string_lossy().into_owned())
        .collect()
}

pub fn add_exclusion_to(data_dir: &Path, path: &str) -> AppResult<Vec<String>> {
    let trimmed = path.trim();
    let candidate = PathBuf::from(trimmed);
    if !candidate.is_absolute() {
        return Err(AppError::Other("Exclusion path must be an absolute path.".into()));
    }
    let _guard = EXCLUSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut list = safety::load_exclusions(data_dir);
    if !safety::is_excluded(&candidate, &list) {
        list.push(candidate);
        safety::save_exclusions(data_dir, &list)
            .map_err(|e| AppError::Other(format!("Could not save exclusion list: {e}")))?;
    }
    Ok(list.into_iter().map(|p| p.to_string_lossy().into_owned()).collect())
}

pub fn remove_exclusion_from(data_dir: &Path, path: &str) -> AppResult<Vec<String>> {
    let trimmed = path.trim();
    let target = PathBuf::from(trimmed);
    let _guard = EXCLUSIONS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut list = safety::load_exclusions(data_dir);
    list.retain(|p| p != &target && !p.to_string_lossy().eq_ignore_ascii_case(trimmed));
    safety::save_exclusions(data_dir, &list)
        .map_err(|e| AppError::Other(format!("Could not save exclusion list: {e}")))?;
    Ok(list.into_iter().map(|p| p.to_string_lossy().into_owned()).collect())
}

#[tauri::command]
pub fn list_exclusions(state: State<'_, AppState>) -> Vec<String> {
    list_exclusions_from(&state.data_dir)
}

#[tauri::command]
pub async fn add_exclusion(state: State<'_, AppState>, path: String) -> AppResult<Vec<String>> {
    add_exclusion_to(&state.data_dir, &path)
}

#[tauri::command]
pub async fn remove_exclusion(state: State<'_, AppState>, path: String) -> AppResult<Vec<String>> {
    remove_exclusion_from(&state.data_dir, &path)
}

#[tauri::command]
pub async fn check_running_apps(category_ids: Vec<String>) -> AppResult<Vec<RunningAppConflict>> {
    tauri::async_runtime::spawn_blocking(move || memory::detect_running_conflicts(&category_ids))
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn license_status(state: State<'_, AppState>, force: bool) -> AppResult<LicenseStatus> {
    state.licensing.status(force).await
}

#[tauri::command]
pub async fn start_checkout(
    app: AppHandle,
    state: State<'_, AppState>,
    email: Option<String>,
    plan: Option<String>,
    coupon: Option<String>,
) -> AppResult<bool> {
    match state
        .licensing
        .checkout_url_with_options(email.as_deref(), plan.as_deref(), None, coupon.as_deref())
        .await?
    {
        None => Ok(true),
        Some(url) => {
            app.opener().open_url(url, None::<&str>).map_err(|e| AppError::Other(e.to_string()))?;
            Ok(false)
        }
    }
}

#[tauri::command]
pub async fn start_addon_checkout(
    app: AppHandle,
    state: State<'_, AppState>,
    addon: String,
    email: Option<String>,
    plan: Option<String>,
    coupon: Option<String>,
) -> AppResult<bool> {
    match state
        .licensing
        .checkout_url_with_options(
            email.as_deref(),
            plan.as_deref(),
            Some(addon.as_str()),
            coupon.as_deref(),
        )
        .await?
    {
        None => Ok(true),
        Some(url) => {
            app.opener().open_url(url, None::<&str>).map_err(|e| AppError::Other(e.to_string()))?;
            Ok(false)
        }
    }
}

// ---------------------------------------------------------------------------
// Total Battery & Mac/Phone Care add-on
// ---------------------------------------------------------------------------

const BATTERY_CARE_ADDON: &str = "battery_care";

/// Free diagnostic hook — available to every user.
#[tauri::command]
pub async fn battery_diagnostics(state: State<'_, AppState>) -> AppResult<BatteryDiagnostics> {
    let dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || battery::battery_diagnostics(&dir))
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn set_battery_charge_limit(
    app: AppHandle,
    state: State<'_, AppState>,
    enabled: bool,
    limit_percent: u8,
) -> AppResult<BatteryCareConfig> {
    if enabled {
        state.licensing.require_addon(BATTERY_CARE_ADDON).await?;
    }
    let dir = state.data_dir.clone();
    let cfg = tauri::async_runtime::spawn_blocking(move || battery::set_charge_limit(&dir, enabled, limit_percent))
        .await
        .map_err(join_err)??;
    battery::refresh_tray(&app, &state.data_dir);
    Ok(cfg)
}

#[tauri::command]
pub async fn set_battery_thermal_throttling(
    app: AppHandle,
    state: State<'_, AppState>,
    enabled: bool,
) -> AppResult<ThermalThrottleResult> {
    if enabled {
        state.licensing.require_addon(BATTERY_CARE_ADDON).await?;
    }
    let dir = state.data_dir.clone();
    let res = tauri::async_runtime::spawn_blocking(move || battery::set_thermal_throttling(&dir, enabled))
        .await
        .map_err(join_err)??;
    battery::refresh_tray(&app, &state.data_dir);
    Ok(res)
}

#[tauri::command]
pub async fn hibernate_browser_tabs(
    state: State<'_, AppState>,
    auto_enabled: Option<bool>,
) -> AppResult<HibernateTabsResult> {
    state.licensing.require_addon(BATTERY_CARE_ADDON).await?;
    let dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || battery::hibernate_browser_tabs(&dir, auto_enabled))
        .await
        .map_err(join_err)?
}

#[tauri::command]
pub async fn request_login_otp(state: State<'_, AppState>, email: String) -> AppResult<()> {
    state.licensing.request_email_otp(&email).await
}

#[tauri::command]
pub async fn verify_login_otp(state: State<'_, AppState>, email: String, code: String) -> AppResult<LicenseStatus> {
    state.licensing.verify_email_otp(&email, &code).await
}

#[tauri::command]
pub async fn redeem_pairing_token(state: State<'_, AppState>, token: String) -> AppResult<LicenseStatus> {
    state.licensing.redeem_pairing_token(&token).await
}

#[tauri::command]
pub async fn start_qr_challenge(state: State<'_, AppState>) -> AppResult<QrChallengeResponse> {
    state.licensing.start_qr_challenge().await
}

#[tauri::command]
pub async fn poll_qr_challenge(
    state: State<'_, AppState>,
    challenge_id: String,
    poll_secret: String,
) -> AppResult<QrPollResult> {
    state.licensing.poll_qr_challenge(&challenge_id, &poll_secret).await
}

#[tauri::command]
pub async fn create_qr_link_token(state: State<'_, AppState>) -> AppResult<QrCreateTokenResponse> {
    state.licensing.create_qr_link_token().await
}

#[tauri::command]
pub async fn memory_overview() -> AppResult<MemoryOverview> {
    tauri::async_runtime::spawn_blocking(memory::overview).await.map_err(join_err)
}

#[tauri::command]
pub async fn startup_items() -> AppResult<Vec<StartupItem>> {
    tauri::async_runtime::spawn_blocking(memory::startup_items).await.map_err(join_err)
}

#[tauri::command]
pub async fn toggle_startup_item(
    state: State<'_, AppState>,
    name: String,
    scope: String,
    enabled: bool,
) -> AppResult<Vec<StartupItem>> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(move || memory::toggle_startup_item(&name, &scope, enabled))
        .await
        .map_err(join_err)?
}

#[tauri::command]
pub fn get_autostart() -> AppResult<bool> {
    memory::get_autostart_enabled()
}

#[tauri::command]
pub async fn set_autostart(state: State<'_, AppState>, enabled: bool) -> AppResult<bool> {
    state.licensing.require_active().await?;
    memory::set_autostart_enabled(enabled)
}

#[tauri::command]
pub fn get_schedule_settings(state: State<'_, AppState>) -> String {
    let cfg = crate::scheduler::load_config(&state.data_dir);
    if !cfg.enabled {
        "off".into()
    } else {
        cfg.frequency
    }
}

#[tauri::command]
pub async fn set_schedule_settings(state: State<'_, AppState>, schedule: String) -> AppResult<String> {
    state.licensing.require_active().await?;
    let mut cfg = crate::scheduler::load_config(&state.data_dir);
    match schedule.trim().to_ascii_lowercase().as_str() {
        "daily" => {
            cfg.enabled = true;
            cfg.frequency = "daily".into();
        }
        "weekly" => {
            cfg.enabled = true;
            cfg.frequency = "weekly".into();
        }
        "monthly" => {
            cfg.enabled = true;
            cfg.frequency = "monthly".into();
        }
        _ => {
            cfg.enabled = false;
        }
    }
    let saved = crate::scheduler::save_config(&state.data_dir, cfg)?;
    Ok(if saved.enabled { saved.frequency } else { "off".into() })
}

#[derive(Serialize, Clone)]
pub struct RuleDefinitionInfo {
    pub id: String,
    pub name: String,
    pub description: String,
    pub free: bool,
}

#[tauri::command]
pub fn list_rule_definitions(state: State<'_, AppState>) -> Vec<RuleDefinitionInfo> {
    rules::all_with_custom(&state.data_dir)
        .into_iter()
        .map(|r| RuleDefinitionInfo {
            id: r.id,
            name: r.name,
            description: r.description,
            free: r.free,
        })
        .collect()
}

#[tauri::command]
pub fn list_custom_rules(state: State<'_, AppState>) -> AppResult<Vec<rules::CustomRuleView>> {
    Ok(rules::list_custom_rules_in(&state.data_dir))
}

#[tauri::command]
pub fn validate_custom_rule(
    state: State<'_, AppState>,
    rule: rules::CustomRuleInput,
) -> AppResult<rules::CustomRuleValidation> {
    Ok(rules::validate_custom_rule_in(&state.data_dir, &rule))
}

#[tauri::command]
pub fn import_custom_rules(
    state: State<'_, AppState>,
    json: String,
    replace: Option<bool>,
) -> AppResult<Vec<rules::CustomRuleView>> {
    rules::import_custom_rules_in(&state.data_dir, &json, replace.unwrap_or(false))
        .map_err(AppError::Other)
}

#[tauri::command]
pub fn remove_custom_rule(
    state: State<'_, AppState>,
    id: String,
) -> AppResult<Vec<rules::CustomRuleView>> {
    rules::remove_custom_rule_in(&state.data_dir, &id).map_err(AppError::Other)
}

#[tauri::command]
pub fn get_schedule_config(state: State<'_, AppState>) -> crate::scheduler::ScheduleConfig {
    crate::scheduler::load_config(&state.data_dir)
}

#[tauri::command]
pub async fn save_schedule_config(
    state: State<'_, AppState>,
    config: crate::scheduler::ScheduleConfig,
) -> AppResult<crate::scheduler::ScheduleConfig> {
    state.licensing.require_active().await?;
    crate::scheduler::save_config(&state.data_dir, config)
}

#[tauri::command]
pub async fn run_scheduled_clean_now(
    state: State<'_, AppState>,
) -> AppResult<crate::scheduler::ScheduleConfig> {
    state.licensing.require_active().await?;
    crate::scheduler::execute_scheduled_run(&state.data_dir, &state.licensing).await
}

#[tauri::command]
pub async fn system_overview() -> AppResult<SystemOverview> {
    tauri::async_runtime::spawn_blocking(memory::system_overview).await.map_err(join_err)
}

#[tauri::command]
pub fn open_breach_check(app: AppHandle) -> AppResult<()> {
    app.opener()
        .open_url("https://haveibeenpwned.com/", None::<&str>)
        .map_err(|e| AppError::Other(e.to_string()))
}

// ---------------------------------------------------------------------------
// Browser Privacy Scanner & Cleaner (#11)
// ---------------------------------------------------------------------------

#[derive(Serialize, Clone, Debug)]
pub struct BrowserPrivacyItem {
    pub id: String,
    pub browser: String,
    pub name: String,
    pub cache_bytes: u64,
    pub cookies_bytes: u64,
    pub history_bytes: u64,
    pub total_bytes: u64,
    pub installed: bool,
}

fn dir_size(dir: &Path) -> u64 {
    let mut total = 0u64;
    if let Ok(entries) = std::fs::read_dir(dir) {
        for e in entries.flatten() {
            let p = e.path();
            if let Ok(md) = std::fs::symlink_metadata(&p) {
                if crate::safety::metadata_is_link_like(&md) {
                    continue;
                }
                if md.is_file() {
                    total += md.len();
                } else if md.is_dir() {
                    total += dir_size(&p);
                }
            }
        }
    }
    total
}

fn file_size(p: &Path) -> u64 {
    std::fs::metadata(p).map(|m| m.len()).unwrap_or(0)
}

fn scan_chromium_browser(name: &str, id: &str, relative_path: &str) -> BrowserPrivacyItem {
    let mut item = BrowserPrivacyItem {
        id: id.into(),
        browser: id.into(),
        name: name.into(),
        cache_bytes: 0,
        cookies_bytes: 0,
        history_bytes: 0,
        total_bytes: 0,
        installed: false,
    };

    #[cfg(target_os = "windows")]
    if let Some(local_app_data) = dirs::data_local_dir() {
        let user_data = local_app_data.join(relative_path).join("User Data");
        if user_data.exists() {
            item.installed = true;
            let default_profile = user_data.join("Default");
            if default_profile.exists() {
                item.cache_bytes += dir_size(&default_profile.join("Cache"));
                item.cache_bytes += dir_size(&default_profile.join("Code Cache"));
                item.cache_bytes += dir_size(&default_profile.join("GPUCache"));
                item.cookies_bytes += file_size(&default_profile.join("Network").join("Cookies"));
                item.cookies_bytes += file_size(&default_profile.join("Cookies"));
                item.history_bytes += file_size(&default_profile.join("History"));
                item.history_bytes += file_size(&default_profile.join("History-journal"));
            }
        }
    }

    #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
    if let Some(home) = dirs::home_dir() {
        let linux_rel = match id {
            "chrome" => "google-chrome",
            "edge" => "microsoft-edge",
            _ => "BraveSoftware/Brave-Browser",
        };
        let config_root = dirs::config_dir().unwrap_or_else(|| home.join(".config"));
        let cache_root = dirs::cache_dir().unwrap_or_else(|| home.join(".cache"));
        let user_data = config_root.join(linux_rel);
        let cache_dir = cache_root.join(linux_rel);
        if user_data.exists() || cache_dir.exists() {
            item.installed = true;
            item.cache_bytes += dir_size(&cache_dir);
            let default_profile = user_data.join("Default");
            if default_profile.exists() {
                item.cache_bytes += dir_size(&default_profile.join("Cache"));
                item.cache_bytes += dir_size(&default_profile.join("Code Cache"));
                item.cache_bytes += dir_size(&default_profile.join("GPUCache"));
                item.cookies_bytes += file_size(&default_profile.join("Network").join("Cookies"));
                item.cookies_bytes += file_size(&default_profile.join("Cookies"));
                item.history_bytes += file_size(&default_profile.join("History"));
                item.history_bytes += file_size(&default_profile.join("History-journal"));
            }
        }
    }

    #[cfg(target_os = "macos")]
    if let Some(home) = dirs::home_dir() {
        let mac_rel = match id {
            "chrome" => "Google/Chrome",
            "edge" => "Microsoft Edge",
            _ => "BraveSoftware/Brave-Browser",
        };
        let app_support = home.join("Library/Application Support").join(mac_rel);
        let cache_dir = home.join("Library/Caches").join(mac_rel);
        if app_support.exists() || cache_dir.exists() {
            item.installed = true;
            item.cache_bytes += dir_size(&cache_dir);
            let default_profile = app_support.join("Default");
            if default_profile.exists() {
                item.cache_bytes += dir_size(&default_profile.join("Code Cache"));
                item.cache_bytes += dir_size(&default_profile.join("GPUCache"));
                item.cookies_bytes += file_size(&default_profile.join("Network").join("Cookies"));
                item.cookies_bytes += file_size(&default_profile.join("Cookies"));
                item.history_bytes += file_size(&default_profile.join("History"));
                item.history_bytes += file_size(&default_profile.join("History-journal"));
            }
        }
    }

    item.total_bytes = item.cache_bytes + item.cookies_bytes + item.history_bytes;
    item
}

#[cfg(target_os = "macos")]
fn scan_safari_browser() -> BrowserPrivacyItem {
    let mut item = BrowserPrivacyItem {
        id: "safari".into(),
        browser: "safari".into(),
        name: "Apple Safari".into(),
        cache_bytes: 0,
        cookies_bytes: 0,
        history_bytes: 0,
        total_bytes: 0,
        installed: true,
    };
    if let Some(home) = dirs::home_dir() {
        item.cache_bytes += dir_size(&home.join("Library/Caches/com.apple.Safari"));
        item.cache_bytes += dir_size(&home.join("Library/Safari/Touch Icons Cache"));
        item.cookies_bytes += dir_size(&home.join("Library/Safari/LocalStorage"));
        item.history_bytes += file_size(&home.join("Library/Safari/History.db"));
        item.history_bytes += file_size(&home.join("Library/Safari/History.db-wal"));
    }
    item.total_bytes = item.cache_bytes + item.cookies_bytes + item.history_bytes;
    item
}

fn scan_firefox_browser() -> BrowserPrivacyItem {
    let mut item = BrowserPrivacyItem {
        id: "firefox".into(),
        browser: "firefox".into(),
        name: "Mozilla Firefox".into(),
        cache_bytes: 0,
        cookies_bytes: 0,
        history_bytes: 0,
        total_bytes: 0,
        installed: false,
    };

    if let Some(roaming) = dirs::data_dir() {
        let profiles = if cfg!(target_os = "macos") {
            roaming.join("Firefox").join("Profiles")
        } else {
            roaming.join("Mozilla").join("Firefox").join("Profiles")
        };
        if profiles.exists() {
            item.installed = true;
            if let Ok(entries) = std::fs::read_dir(&profiles) {
                for e in entries.flatten() {
                    let p = e.path();
                    if p.is_dir() {
                        item.cookies_bytes += file_size(&p.join("cookies.sqlite"));
                        item.history_bytes += file_size(&p.join("places.sqlite"));
                    }
                }
            }
        }
    }

    if let Some(local) = dirs::cache_dir().or_else(dirs::data_local_dir) {
        let cache_profiles = if cfg!(target_os = "macos") {
            local.join("Firefox").join("Profiles")
        } else {
            local.join("Mozilla").join("Firefox").join("Profiles")
        };
        if cache_profiles.exists() {
            if let Ok(entries) = std::fs::read_dir(&cache_profiles) {
                for e in entries.flatten() {
                    let p = e.path();
                    if p.is_dir() {
                        item.cache_bytes += dir_size(&p.join("cache2"));
                    }
                }
            }
        }
    }

    item.total_bytes = item.cache_bytes + item.cookies_bytes + item.history_bytes;
    item
}

#[tauri::command]
pub async fn scan_browser_privacy() -> AppResult<Vec<BrowserPrivacyItem>> {
    tauri::async_runtime::spawn_blocking(|| {
        #[allow(unused_mut)]
        let mut list = vec![
            scan_chromium_browser("Google Chrome", "chrome", "Google/Chrome"),
            scan_chromium_browser("Microsoft Edge", "edge", "Microsoft/Edge"),
            scan_chromium_browser("Brave Browser", "brave", "BraveSoftware/Brave-Browser"),
            scan_firefox_browser(),
        ];
        #[cfg(target_os = "macos")]
        list.insert(1, scan_safari_browser());
        list
    })
    .await
    .map_err(join_err)
}

fn clean_file_or_dir(p: &Path) -> u64 {
    let Ok(meta) = std::fs::symlink_metadata(p) else {
        return 0;
    };
    if crate::safety::metadata_is_link_like(&meta) {
        return 0;
    }
    if meta.is_file() {
        let len = meta.len();
        if std::fs::remove_file(p).is_ok() {
            return len;
        }
    } else if meta.is_dir() {
        let size = dir_size(p);
        if std::fs::remove_dir_all(p).is_ok() {
            return size;
        }
    }
    0
}

#[cfg(windows)]
fn exec_sqlite_on_file(db_path: &Path, sql: &str) -> bool {
    use std::ffi::{c_char, c_int, c_void, CString};
    use std::sync::OnceLock;

    #[link(name = "kernel32")]
    extern "system" {
        fn LoadLibraryExW(
            lpLibFileName: *const u16,
            hFile: *mut c_void,
            dwFlags: u32,
        ) -> *mut c_void;
        fn GetProcAddress(hModule: *mut c_void, lpProcName: *const u8) -> *mut c_void;
    }

    const LOAD_LIBRARY_SEARCH_SYSTEM32: u32 = 0x0000_0800;
    const SQLITE_OPEN_READWRITE: c_int = 0x0000_0002;

    type SqliteOpenV2Fn =
        unsafe extern "system" fn(*const c_char, *mut *mut c_void, c_int, *const c_char) -> c_int;
    type SqliteExecFn = unsafe extern "system" fn(
        *mut c_void,
        *const c_char,
        *const c_void,
        *mut c_void,
        *mut *mut c_char,
    ) -> c_int;
    type SqliteCloseFn = unsafe extern "system" fn(*mut c_void) -> c_int;

    struct WinSqliteFns {
        open_v2: SqliteOpenV2Fn,
        exec: SqliteExecFn,
        close: SqliteCloseFn,
    }

    static SQLITE_FNS: OnceLock<Option<WinSqliteFns>> = OnceLock::new();

    let Some(fns) = SQLITE_FNS.get_or_init(|| unsafe {
        let dll_name: Vec<u16> = "winsqlite3.dll\0".encode_utf16().collect();
        let h_mod = LoadLibraryExW(
            dll_name.as_ptr(),
            std::ptr::null_mut(),
            LOAD_LIBRARY_SEARCH_SYSTEM32,
        );
        if h_mod.is_null() {
            return None;
        }
        let open_ptr = GetProcAddress(h_mod, b"sqlite3_open_v2\0".as_ptr());
        let exec_ptr = GetProcAddress(h_mod, b"sqlite3_exec\0".as_ptr());
        let close_ptr = GetProcAddress(h_mod, b"sqlite3_close\0".as_ptr());
        if open_ptr.is_null() || exec_ptr.is_null() || close_ptr.is_null() {
            return None;
        }
        Some(WinSqliteFns {
            open_v2: std::mem::transmute(open_ptr),
            exec: std::mem::transmute(exec_ptr),
            close: std::mem::transmute(close_ptr),
        })
    }) else {
        return false;
    };

    let Ok(c_path) = CString::new(db_path.to_string_lossy().as_bytes()) else {
        return false;
    };
    let full_sql = format!("PRAGMA busy_timeout = 1500;\n{sql}");
    let Ok(c_sql) = CString::new(full_sql.as_bytes()) else {
        return false;
    };

    unsafe {
        let mut db: *mut c_void = std::ptr::null_mut();
        let rc_open = (fns.open_v2)(
            c_path.as_ptr(),
            &mut db,
            SQLITE_OPEN_READWRITE,
            std::ptr::null(),
        );
        if rc_open != 0 || db.is_null() {
            if !db.is_null() {
                let _ = (fns.close)(db);
            }
            return false;
        }
        let rc_exec = (fns.exec)(
            db,
            c_sql.as_ptr(),
            std::ptr::null(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
        );
        let _ = (fns.close)(db);
        rc_exec == 0
    }
}

#[cfg(not(windows))]
fn exec_sqlite_on_file(db_path: &Path, sql: &str) -> bool {
    let full_sql = format!("PRAGMA busy_timeout = 1500;\n{sql}");
    std::process::Command::new("sqlite3")
        .arg(db_path)
        .arg(&full_sql)
        .status()
        .map(|s| s.success())
        .unwrap_or(false)
}

fn clean_cookie_sqlite_file(path: &Path, table: &str, col: &str, allowlist: &[String]) -> u64 {
    if !path.exists() {
        return 0;
    }
    let clauses: Vec<String> = allowlist
        .iter()
        .filter_map(|d| normalize_domain(d))
        .map(|d| {
            let escaped = d.replace('\'', "''");
            format!("LOWER(LTRIM({col}, '.')) = '{escaped}' OR LOWER({col}) LIKE '%.{escaped}'")
        })
        .collect();
    if clauses.is_empty() {
        let mut freed = clean_file_or_dir(path);
        if let Some(parent) = path.parent() {
            let fname = path.file_name().unwrap_or_default().to_string_lossy();
            freed += clean_file_or_dir(&parent.join(format!("{fname}-wal")));
            freed += clean_file_or_dir(&parent.join(format!("{fname}-shm")));
            freed += clean_file_or_dir(&parent.join(format!("{fname}-journal")));
        }
        return freed;
    }
    let before = std::fs::metadata(path).map(|m| m.len()).unwrap_or(0);
    let sql = format!(
        "PRAGMA wal_checkpoint(TRUNCATE); DELETE FROM {table} WHERE NOT ({}); VACUUM;",
        clauses.join(" OR ")
    );
    if exec_sqlite_on_file(path, &sql) {
        let after = std::fs::metadata(path).map(|m| m.len()).unwrap_or(before);
        before.saturating_sub(after)
    } else {
        0
    }
}

#[cfg(target_os = "macos")]
fn clean_cookie_storage_dir(dir: &Path, allowlist: &[String]) -> u64 {
    if !dir.is_dir() {
        return 0;
    }
    if allowlist.is_empty() {
        return clean_file_or_dir(dir);
    }
    let mut freed = 0u64;
    if let Ok(entries) = std::fs::read_dir(dir) {
        for e in entries.flatten() {
            let p = e.path();
            let name = e.file_name().to_string_lossy().to_ascii_lowercase();
            let is_allowed = allowlist
                .iter()
                .filter_map(|d| normalize_domain(d))
                .any(|d| name.contains(&d));
            if !is_allowed {
                freed += clean_file_or_dir(&p);
            }
        }
    }
    freed
}

#[tauri::command]
pub async fn clean_browser_privacy(
    state: State<'_, AppState>,
    browsers: Vec<String>,
    clear_cache: bool,
    clear_cookies: bool,
    clear_history: bool,
) -> AppResult<u64> {
    state.licensing.require_active().await?;
    let allowlist = load_cookie_allowlist_from(&state.data_dir);

    tauri::async_runtime::spawn_blocking(move || {
        let mut total_freed = 0u64;

        for b in &browsers {
            match b.as_str() {
                "chrome" | "edge" | "brave" => {
                    #[cfg(target_os = "windows")]
                    {
                        let rel = match b.as_str() {
                            "chrome" => "Google/Chrome",
                            "edge" => "Microsoft/Edge",
                            _ => "BraveSoftware/Brave-Browser",
                        };
                        if let Some(local_app_data) = dirs::data_local_dir() {
                            let default_profile = local_app_data.join(rel).join("User Data").join("Default");
                            if default_profile.exists() {
                                if clear_cache {
                                    total_freed += clean_file_or_dir(&default_profile.join("Cache"));
                                    total_freed += clean_file_or_dir(&default_profile.join("Code Cache"));
                                    total_freed += clean_file_or_dir(&default_profile.join("GPUCache"));
                                }
                                if clear_cookies {
                                    total_freed += clean_cookie_sqlite_file(
                                        &default_profile.join("Network").join("Cookies"),
                                        "cookies",
                                        "host_key",
                                        &allowlist,
                                    );
                                    total_freed += clean_cookie_sqlite_file(
                                        &default_profile.join("Cookies"),
                                        "cookies",
                                        "host_key",
                                        &allowlist,
                                    );
                                }
                                if clear_history {
                                    total_freed += clean_file_or_dir(&default_profile.join("History"));
                                    total_freed += clean_file_or_dir(&default_profile.join("History-journal"));
                                }
                            }
                        }
                    }
                    #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
                    if let Some(home) = dirs::home_dir() {
                        let linux_rel = match b.as_str() {
                            "chrome" => "google-chrome",
                            "edge" => "microsoft-edge",
                            _ => "BraveSoftware/Brave-Browser",
                        };
                        let config_root = dirs::config_dir().unwrap_or_else(|| home.join(".config"));
                        let cache_root = dirs::cache_dir().unwrap_or_else(|| home.join(".cache"));
                        if clear_cache {
                            total_freed += clean_file_or_dir(&cache_root.join(linux_rel));
                        }
                        let default_profile = config_root.join(linux_rel).join("Default");
                        if default_profile.exists() {
                            if clear_cache {
                                total_freed += clean_file_or_dir(&default_profile.join("Cache"));
                                total_freed += clean_file_or_dir(&default_profile.join("Code Cache"));
                                total_freed += clean_file_or_dir(&default_profile.join("GPUCache"));
                            }
                            if clear_cookies {
                                total_freed += clean_cookie_sqlite_file(
                                    &default_profile.join("Network").join("Cookies"),
                                    "cookies",
                                    "host_key",
                                    &allowlist,
                                );
                                total_freed += clean_cookie_sqlite_file(
                                    &default_profile.join("Cookies"),
                                    "cookies",
                                    "host_key",
                                    &allowlist,
                                );
                            }
                            if clear_history {
                                total_freed += clean_file_or_dir(&default_profile.join("History"));
                                total_freed += clean_file_or_dir(&default_profile.join("History-journal"));
                            }
                        }
                    }
                    #[cfg(target_os = "macos")]
                    if let Some(home) = dirs::home_dir() {
                        let mac_rel = match b.as_str() {
                            "chrome" => "Google/Chrome",
                            "edge" => "Microsoft Edge",
                            _ => "BraveSoftware/Brave-Browser",
                        };
                        if clear_cache {
                            total_freed += clean_file_or_dir(&home.join("Library/Caches").join(mac_rel));
                        }
                        let default_profile = home.join("Library/Application Support").join(mac_rel).join("Default");
                        if default_profile.exists() {
                            if clear_cache {
                                total_freed += clean_file_or_dir(&default_profile.join("Code Cache"));
                                total_freed += clean_file_or_dir(&default_profile.join("GPUCache"));
                            }
                            if clear_cookies {
                                total_freed += clean_cookie_sqlite_file(
                                    &default_profile.join("Network").join("Cookies"),
                                    "cookies",
                                    "host_key",
                                    &allowlist,
                                );
                                total_freed += clean_cookie_sqlite_file(
                                    &default_profile.join("Cookies"),
                                    "cookies",
                                    "host_key",
                                    &allowlist,
                                );
                            }
                            if clear_history {
                                total_freed += clean_file_or_dir(&default_profile.join("History"));
                                total_freed += clean_file_or_dir(&default_profile.join("History-journal"));
                            }
                        }
                    }
                }
                "safari" => {
                    #[cfg(target_os = "macos")]
                    if let Some(home) = dirs::home_dir() {
                        if clear_cache {
                            total_freed += clean_file_or_dir(&home.join("Library/Caches/com.apple.Safari"));
                            total_freed += clean_file_or_dir(&home.join("Library/Safari/Touch Icons Cache"));
                        }
                        if clear_cookies {
                            total_freed += clean_cookie_storage_dir(&home.join("Library/Safari/LocalStorage"), &allowlist);
                        }
                        if clear_history {
                            total_freed += clean_file_or_dir(&home.join("Library/Safari/History.db"));
                            total_freed += clean_file_or_dir(&home.join("Library/Safari/History.db-wal"));
                            total_freed += clean_file_or_dir(&home.join("Library/Safari/History.db-shm"));
                        }
                    }
                }
                "firefox" => {
                    if let Some(roaming) = dirs::data_dir() {
                        let profiles = if cfg!(target_os = "macos") {
                            roaming.join("Firefox").join("Profiles")
                        } else {
                            roaming.join("Mozilla").join("Firefox").join("Profiles")
                        };
                        if let Ok(entries) = std::fs::read_dir(&profiles) {
                            for e in entries.flatten() {
                                let p = e.path();
                                if p.is_dir() {
                                    if clear_cookies {
                                        total_freed += clean_cookie_sqlite_file(
                                            &p.join("cookies.sqlite"),
                                            "moz_cookies",
                                            "host",
                                            &allowlist,
                                        );
                                    }
                                    if clear_history {
                                        total_freed += clean_file_or_dir(&p.join("places.sqlite"));
                                    }
                                }
                            }
                        }
                    }
                    if clear_cache {
                        if let Some(local) = dirs::cache_dir().or_else(dirs::data_local_dir) {
                            let cache_profiles = if cfg!(target_os = "macos") {
                                local.join("Firefox").join("Profiles")
                            } else {
                                local.join("Mozilla").join("Firefox").join("Profiles")
                            };
                            if let Ok(entries) = std::fs::read_dir(&cache_profiles) {
                                for e in entries.flatten() {
                                    let p = e.path();
                                    if p.is_dir() {
                                        total_freed += clean_file_or_dir(&p.join("cache2"));
                                    }
                                }
                            }
                        }
                    }
                }
                _ => {}
            }
        }

        Ok(total_freed)
    })
    .await
    .map_err(join_err)?
}

// ---------------------------------------------------------------------------
// k-Anonymity Password Breach Check (#12)
// ---------------------------------------------------------------------------

fn sha1_digest(data: &[u8]) -> [u8; 20] {
    let mut h: [u32; 5] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([chunk[i * 4], chunk[i * 4 + 1], chunk[i * 4 + 2], chunk[i * 4 + 3]]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h[0], h[1], h[2], h[3], h[4]);
        for (i, &wi) in w.iter().enumerate() {
            let (f, k) = match i {
                0..=19 => ((b & c) | (!b & d), 0x5A827999),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDC),
                _ => (b ^ c ^ d, 0xCA62C1D6),
            };
            let temp = a.rotate_left(5).wrapping_add(f).wrapping_add(e).wrapping_add(k).wrapping_add(wi);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = temp;
        }
        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
    }
    let mut out = [0u8; 20];
    for (i, &val) in h.iter().enumerate() {
        out[i * 4..i * 4 + 4].copy_from_slice(&val.to_be_bytes());
    }
    out
}

#[tauri::command]
pub async fn check_password_breach(password: String) -> AppResult<u64> {
    if password.is_empty() {
        return Ok(0);
    }
    let digest = sha1_digest(password.as_bytes());
    let hex_hash = digest.iter().map(|b| format!("{b:02X}")).collect::<String>();
    let prefix = &hex_hash[0..5];
    let suffix = &hex_hash[5..];

    let url = format!("https://api.pwnedpasswords.com/range/{prefix}");
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(6))
        .build()
        .map_err(|e| AppError::Other(e.to_string()))?;

    let res = client.get(&url).header("Add-Padding", "true").send().await;
    let Ok(resp) = res else {
        return Ok(0);
    };
    let Ok(body) = resp.text().await else {
        return Ok(0);
    };

    for line in body.lines() {
        let parts: Vec<&str> = line.trim().split(':').collect();
        if parts.len() == 2 && parts[0].eq_ignore_ascii_case(suffix) {
            let count: u64 = parts[1].trim().parse().unwrap_or(0);
            return Ok(count);
        }
    }

    Ok(0)
}

// ---------------------------------------------------------------------------
// App Update Checker (#2) & Support Reporter (#6)
// ---------------------------------------------------------------------------

#[derive(Serialize, Clone, Debug)]
pub struct AppUpdateInfo {
    pub update_available: bool,
    pub latest_version: String,
    pub current_version: String,
    pub min_version: String,
    pub force_update: bool,
    pub notes: String,
    pub url: String,
    pub source: String,
    pub sha256: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub signature: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub signature_url: Option<String>,
}

const GITHUB_RELEASES_LATEST_URL: &str =
    "https://api.github.com/repos/BenCook1996/sweepr-desktop/releases/latest";

fn is_newer_version(latest: &str, current: &str) -> bool {
    let max_parts = |s: &str| -> Vec<u32> {
        s.trim()
            .trim_start_matches(['v', 'V'])
            .split(['-', '+'])
            .next()
            .unwrap_or("")
            .split('.')
            .map(|p| p.parse::<u32>().unwrap_or(0))
            .collect()
    };
    let l = max_parts(latest);
    let c = max_parts(current);
    for i in 0..l.len().max(c.len()) {
        let lv = *l.get(i).unwrap_or(&0);
        let cv = *c.get(i).unwrap_or(&0);
        if lv > cv {
            return true;
        }
        if lv < cv {
            return false;
        }
    }
    false
}

fn is_trusted_update_url(url: &str, api_url: &str) -> bool {
    let Ok(parsed) = reqwest::Url::parse(url.trim()) else {
        return false;
    };
    if !parsed.username().is_empty() || parsed.password().is_some() {
        return false;
    }
    let Some(host) = parsed.host_str().map(|h| h.to_ascii_lowercase()) else {
        return false;
    };
    #[cfg(debug_assertions)]
    if parsed.scheme() == "http" && matches!(host.as_str(), "localhost" | "127.0.0.1" | "[::1]") {
        if let Ok(parsed_api) = reqwest::Url::parse(api_url.trim()) {
            if parsed_api.scheme() == "http"
                && parsed_api.username().is_empty()
                && parsed_api.password().is_none()
                && parsed_api.host_str().map(|h| h.to_ascii_lowercase()).as_deref()
                    == Some(host.as_str())
                && parsed_api.port_or_known_default() == parsed.port_or_known_default()
            {
                return true;
            }
        }
    }
    if parsed.scheme() != "https" {
        return false;
    }
    if matches!(
        host.as_str(),
        "sweeprcleaner.com" | "www.sweeprcleaner.com" | "sweepr.app" | "www.sweepr.app"
    ) {
        return true;
    }
    if host == "github.com" {
        return parsed
            .path()
            .to_ascii_lowercase()
            .starts_with("/bencook1996/sweepr-desktop/releases/download/");
    }
    if let Ok(parsed_api) = reqwest::Url::parse(api_url.trim()) {
        if parsed_api.scheme() == "https"
            && parsed_api.username().is_empty()
            && parsed_api.password().is_none()
            && parsed_api.host_str().map(|h| h.to_ascii_lowercase()).as_deref()
                == Some(host.as_str())
            && parsed_api.port_or_known_default() == parsed.port_or_known_default()
        {
            return true;
        }
    }
    false
}

fn normalize_sha256_hex(raw: &str) -> Option<String> {
    let trimmed = raw
        .trim()
        .strip_prefix("sha256:")
        .or_else(|| raw.trim().strip_prefix("SHA256:"))
        .unwrap_or(raw.trim())
        .trim();
    if trimmed.len() == 64 && trimmed.chars().all(|c| c.is_ascii_hexdigit()) {
        Some(trimmed.to_ascii_lowercase())
    } else {
        None
    }
}

async fn fetch_latest_update_manifest(
    client: &reqwest::Client,
    current: &str,
    api_url: &str,
) -> AppUpdateInfo {
    let user_agent = format!("SweeprCleaner/{current}");
    let platform = match std::env::consts::OS {
        "macos" => "macos",
        "linux" => "linux",
        _ => "windows",
    };

    // Fetch policy metadata (min_version, force_update, fallback manifest) from Sweepr Update Server
    let mut server_min_version = current.to_string();
    let mut server_force_update = false;
    let mut server_fallback: Option<AppUpdateInfo> = None;

    let server_manifest_url = format!(
        "{}/v1/updates/latest.json?platform={platform}&current_version={current}",
        api_url.trim_end_matches('/')
    );
    if let Ok(resp) = client
        .get(&server_manifest_url)
        .header("User-Agent", &user_agent)
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(info) = resp.json::<serde_json::Value>().await {
                let latest = info
                    .get("latest_version")
                    .or_else(|| info.get("version"))
                    .and_then(|v| v.as_str())
                    .unwrap_or(current)
                    .trim()
                    .trim_start_matches(['v', 'V'])
                    .to_string();
                let min_ver = info
                    .get("min_version")
                    .and_then(|v| v.as_str())
                    .unwrap_or(current)
                    .trim()
                    .trim_start_matches(['v', 'V'])
                    .to_string();
                let flag_force = info
                    .get("force_update")
                    .and_then(|v| v.as_bool())
                    .unwrap_or(false);
                let below_min = is_newer_version(&min_ver, current);
                server_min_version = min_ver.clone();
                server_force_update = flag_force || below_min;

                let notes = info
                    .get("notes")
                    .and_then(|v| v.as_str())
                    .unwrap_or("")
                    .to_string();
                let candidate_url = info
                    .get("url")
                    .and_then(|v| v.as_str())
                    .map(|s| s.to_string())
                    .unwrap_or_else(|| {
                        format!("{}/download?platform={platform}", api_url.trim_end_matches('/'))
                    });
                let sha256 = info
                    .get("sha256")
                    .and_then(|v| v.as_str())
                    .and_then(normalize_sha256_hex);
                let signature = info
                    .get("signature")
                    .and_then(|v| v.as_str())
                    .map(|s| s.trim().to_string())
                    .filter(|s| !s.is_empty());
                let url = if is_trusted_update_url(&candidate_url, api_url) {
                    candidate_url
                } else {
                    String::new()
                };
                let update_available = (!latest.is_empty()
                    && !url.is_empty()
                    && is_newer_version(&latest, current))
                    || below_min;
                server_fallback = Some(AppUpdateInfo {
                    update_available,
                    latest_version: if below_min && !is_newer_version(&latest, &min_ver) {
                        min_ver.clone()
                    } else {
                        latest
                    },
                    current_version: current.to_string(),
                    min_version: min_ver,
                    force_update: server_force_update && update_available,
                    notes: if notes.is_empty() {
                        "Verified against SWEEPR update server.".into()
                    } else {
                        notes
                    },
                    url,
                    source: "server".into(),
                    sha256,
                    signature,
                    signature_url: None,
                });
            }
        }
    }

    // 1. Check GitHub Releases (https://api.github.com/repos/BenCook1996/sweepr-desktop/releases/latest)
    if let Ok(resp) = client
        .get(GITHUB_RELEASES_LATEST_URL)
        .header("User-Agent", &user_agent)
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(release) = resp.json::<serde_json::Value>().await {
                let latest = release
                    .get("tag_name")
                    .and_then(|v| v.as_str())
                    .unwrap_or("")
                    .trim()
                    .trim_start_matches(['v', 'V'])
                    .to_string();

                if !latest.is_empty() {
                    let notes = release
                        .get("body")
                        .and_then(|v| v.as_str())
                        .unwrap_or("New GitHub release available.")
                        .trim()
                        .to_string();

                    let mut asset_name = String::new();
                    let mut asset_url = String::new();
                    let mut asset_sha256: Option<String> = None;
                    let mut asset_sig_url: Option<String> = None;

                    if let Some(assets) = release.get("assets").and_then(|a| a.as_array()) {
                        for asset in assets {
                            let raw_name = asset
                                .get("name")
                                .and_then(|v| v.as_str())
                                .unwrap_or("");
                            let name = raw_name.to_ascii_lowercase();
                            let dl = asset
                                .get("browser_download_url")
                                .and_then(|v| v.as_str())
                                .unwrap_or("");
                            if (name.ends_with(".exe") || name.ends_with(".msi"))
                                && is_trusted_update_url(dl, api_url)
                            {
                                asset_name = raw_name.to_string();
                                asset_url = dl.to_string();
                                asset_sha256 = asset
                                    .get("digest")
                                    .and_then(|v| v.as_str())
                                    .and_then(normalize_sha256_hex);
                                if name.contains("setup") || name.contains("sweepr") {
                                    break;
                                }
                            }
                        }

                        if !asset_name.is_empty() {
                            let expected_sig_name = format!("{asset_name}.sig").to_ascii_lowercase();
                            for asset in assets {
                                let name = asset
                                    .get("name")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("")
                                    .to_ascii_lowercase();
                                let dl = asset
                                    .get("browser_download_url")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("");
                                if (name == expected_sig_name
                                    || name.ends_with(".exe.sig")
                                    || name.ends_with(".msi.sig"))
                                    && is_trusted_update_url(dl, api_url)
                                {
                                    asset_sig_url = Some(dl.to_string());
                                    if name == expected_sig_name {
                                        break;
                                    }
                                }
                            }
                        }
                    }

                    let notes_upper = notes.to_ascii_uppercase();
                    let mandatory_tag = notes_upper.contains("[FORCE_UPDATE]")
                        || notes_upper.contains("[MANDATORY]");
                    let update_available = is_newer_version(&latest, current);
                    let force_update =
                        update_available && (server_force_update || mandatory_tag);
                    if update_available && !asset_url.is_empty() {
                        return AppUpdateInfo {
                            update_available: true,
                            latest_version: latest,
                            current_version: current.to_string(),
                            min_version: server_min_version,
                            force_update,
                            notes,
                            url: asset_url,
                            source: "github".into(),
                            sha256: asset_sha256,
                            signature: None,
                            signature_url: asset_sig_url,
                        };
                    } else if !update_available && !server_force_update {
                        return AppUpdateInfo {
                            update_available: false,
                            latest_version: latest,
                            current_version: current.to_string(),
                            min_version: server_min_version,
                            force_update: false,
                            notes: "Verified against GitHub Releases — SWEEPR Cleaner is up to date.".into(),
                            url: String::new(),
                            source: "github".into(),
                            sha256: asset_sha256,
                            signature: None,
                            signature_url: asset_sig_url,
                        };
                    }
                }
            }
        }
    }

    // 2. Fallback: Use Sweepr Update Server manifest if retrieved
    if let Some(info) = server_fallback {
        return info;
    }

    AppUpdateInfo {
        update_available: false,
        latest_version: current.to_string(),
        current_version: current.to_string(),
        min_version: current.to_string(),
        force_update: false,
        notes: "SWEEPR Cleaner is up to date.".into(),
        url: String::new(),
        source: "local".into(),
        sha256: None,
        signature: None,
        signature_url: None,
    }
}

pub(crate) fn policy_disabled_update_info(current: &str) -> AppUpdateInfo {
    AppUpdateInfo {
        update_available: false,
        latest_version: current.to_string(),
        current_version: current.to_string(),
        min_version: current.to_string(),
        force_update: false,
        notes: "In-app updates are disabled by enterprise policy.".into(),
        url: String::new(),
        source: "policy".into(),
        sha256: None,
        signature: None,
        signature_url: None,
    }
}

pub(crate) fn check_update_policy_with(
    current: &str,
    policy: &crate::licensing::EnterprisePolicy,
) -> Option<AppUpdateInfo> {
    if policy.disable_updates == Some(true) {
        Some(policy_disabled_update_info(current))
    } else {
        None
    }
}

pub(crate) fn ensure_updates_allowed_with(
    policy: &crate::licensing::EnterprisePolicy,
) -> AppResult<()> {
    if policy.disable_updates == Some(true) {
        Err(AppError::Other(
            "In-app updates are disabled by enterprise policy.".into(),
        ))
    } else {
        Ok(())
    }
}

#[tauri::command]
pub async fn check_app_update(app: AppHandle, state: State<'_, AppState>) -> AppResult<AppUpdateInfo> {
    let current = app.package_info().version.to_string();
    let policy = crate::licensing::read_enterprise_policy();
    if let Some(blocked) = check_update_policy_with(&current, &policy) {
        return Ok(blocked);
    }
    let api_url = state.licensing.api_url().to_string();
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|e| AppError::Other(e.to_string()))?;

    Ok(fetch_latest_update_manifest(&client, &current, &api_url).await)
}

const MAX_UPDATE_INSTALLER_BYTES: usize = 150 * 1024 * 1024;

fn generate_update_uuid() -> String {
    use rand::RngCore;
    use sha2::{Digest, Sha256};
    use std::collections::hash_map::RandomState;
    use std::hash::{BuildHasher, Hasher};

    let mut rand_bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut rand_bytes);
    let r1 = RandomState::new().build_hasher().finish();
    let r2 = RandomState::new().build_hasher().finish();
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let mut h = Sha256::new();
    h.update(b"sweepr-update-uuid-v1:");
    h.update(rand_bytes);
    h.update(r1.to_le_bytes());
    h.update(r2.to_le_bytes());
    h.update(nanos.to_le_bytes());
    h.update(std::process::id().to_le_bytes());
    let b = h.finalize();
    format!(
        "{:02x}{:02x}{:02x}{:02x}-{:02x}{:02x}-4{:01x}{:02x}-{:02x}{:02x}-{:02x}{:02x}{:02x}{:02x}{:02x}{:02x}",
        b[0], b[1], b[2], b[3],
        b[4], b[5],
        b[6] & 0x0f, b[7],
        (b[8] & 0x3f) | 0x80, b[9],
        b[10], b[11], b[12], b[13], b[14], b[15]
    )
}

async fn fetch_github_release_signature(
    client: &reqwest::Client,
    current: &str,
    api_url: &str,
    asset_url: &str,
    explicit_sig_url: Option<&str>,
) -> Option<String> {
    let user_agent = format!("SweeprCleaner/{current}");
    let mut candidate_urls: Vec<String> = Vec::new();
    if let Some(sig_url) = explicit_sig_url.filter(|u| !u.trim().is_empty()) {
        candidate_urls.push(sig_url.trim().to_string());
    }
    let derived_sig_url = format!("{}.sig", asset_url.trim());
    if !candidate_urls.iter().any(|u| u.eq_ignore_ascii_case(&derived_sig_url)) {
        candidate_urls.push(derived_sig_url);
    }

    for sig_url in candidate_urls {
        if !is_trusted_update_url(&sig_url, api_url) {
            continue;
        }
        let Ok(resp) = client
            .get(&sig_url)
            .header("User-Agent", &user_agent)
            .send()
            .await
        else {
            continue;
        };
        if !resp.status().is_success() {
            continue;
        }
        if let Some(cl) = resp.content_length() {
            if cl > 8192 {
                continue;
            }
        }
        if let Ok(bytes) = resp.bytes().await {
            if bytes.len() <= 8192 {
                if let Ok(text) = std::str::from_utf8(&bytes) {
                    let trimmed = text.trim();
                    if !trimmed.is_empty() {
                        return Some(trimmed.to_string());
                    }
                }
            }
        }
    }
    None
}

fn verify_installer_signature(
    licensing: &crate::licensing::Licensing,
    installer_path: &Path,
    expected_sha256_hex: &str,
    signature: &str,
) -> AppResult<()> {
    let sig = signature.trim();
    if sig.is_empty() {
        return Err(AppError::Other(
            "Update manifest is missing a cryptographic Ed25519 signature.".into(),
        ));
    }
    if licensing
        .verify_binary_signature(expected_sha256_hex.to_ascii_lowercase().as_bytes(), sig)
        .is_ok()
        || licensing
            .verify_binary_signature(expected_sha256_hex.to_ascii_uppercase().as_bytes(), sig)
            .is_ok()
    {
        return Ok(());
    }
    let meta = std::fs::metadata(installer_path)
        .map_err(|e| AppError::Other(format!("Failed reading update installer metadata: {e}")))?;
    if meta.len() as usize > MAX_UPDATE_INSTALLER_BYTES {
        return Err(AppError::Other(
            "Update package exceeds maximum allowed size (150 MB).".into(),
        ));
    }
    let bytes = std::fs::read(installer_path).map_err(|e| {
        AppError::Other(format!("Failed reading update installer for signature check: {e}"))
    })?;
    licensing.verify_binary_signature(&bytes, sig)
}

#[tauri::command]
pub async fn install_app_update(
    app: AppHandle,
    state: State<'_, AppState>,
) -> AppResult<String> {
    use sha2::{Digest, Sha256};

    ensure_updates_allowed_with(&crate::licensing::read_enterprise_policy())?;

    let current = app.package_info().version.to_string();
    let api_url = state.licensing.api_url().trim_end_matches('/').to_string();

    #[cfg(not(debug_assertions))]
    if !api_url.to_ascii_lowercase().starts_with("https://") {
        return Err(AppError::Other(
            "Refusing to fetch update over non-HTTPS connection.".into(),
        ));
    }
    #[cfg(debug_assertions)]
    if !crate::licensing::is_acceptable_api_url(&api_url) {
        return Err(AppError::Other(
            "Refusing to fetch update from untrusted API URL.".into(),
        ));
    }

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| AppError::Other(e.to_string()))?;

    let manifest_url = format!("{api_url}/v1/updates/latest.json");
    let server_manifest_opt: Option<serde_json::Value> = match client
        .get(&manifest_url)
        .header("User-Agent", format!("SweeprCleaner/{current}"))
        .send()
        .await
    {
        Ok(resp) if resp.status().is_success() => resp.json::<serde_json::Value>().await.ok(),
        _ => None,
    };

    let (download_url, signature_opt, expected_sha256) = if let Some(ref manifest) = server_manifest_opt {
        let latest = manifest
            .get("version")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .trim()
            .trim_start_matches(['v', 'V']);
        if latest.is_empty() || !is_newer_version(latest, &current) {
            return Err(AppError::Other(
                "No newer verified update is currently available.".into(),
            ));
        }
        let signature = manifest
            .get("signature")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .trim()
            .to_string();
        if signature.is_empty() {
            return Err(AppError::Other(
                "Update manifest is missing a cryptographic Ed25519 signature.".into(),
            ));
        }
        let dl_url = manifest
            .get("url")
            .and_then(|v| v.as_str())
            .filter(|u| is_trusted_update_url(u, &api_url))
            .map(|s| s.to_string())
            .unwrap_or_else(|| format!("{}/download?platform=windows", api_url.trim_end_matches('/')));
        let sha256 = manifest
            .get("sha256")
            .and_then(|v| v.as_str())
            .and_then(normalize_sha256_hex);
        (dl_url, Some(signature), sha256)
    } else {
        // Fallback: query GitHub Releases manifest via fetch_latest_update_manifest
        let gh_info = fetch_latest_update_manifest(&client, &current, &api_url).await;
        if !gh_info.update_available || gh_info.url.is_empty() {
            return Err(AppError::Other(
                "No newer verified update is currently available.".into(),
            ));
        }
        if !is_trusted_update_url(&gh_info.url, &api_url) {
            return Err(AppError::Other(
                "Update URL did not match trusted release host.".into(),
            ));
        }
        let signature_opt = match gh_info.signature.filter(|s| !s.trim().is_empty()) {
            Some(sig) => Some(sig),
            None => {
                fetch_github_release_signature(
                    &client,
                    &current,
                    &api_url,
                    &gh_info.url,
                    gh_info.signature_url.as_deref(),
                )
                .await
            }
        };
        (gh_info.url, signature_opt, gh_info.sha256)
    };

    let sig = signature_opt
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .ok_or_else(|| {
            AppError::Other("Update manifest is missing a cryptographic Ed25519 signature.".into())
        })?;
    let expected_sha256 = expected_sha256
        .filter(|s| !s.trim().is_empty())
        .ok_or_else(|| {
            AppError::Other("Update manifest is missing a SHA-256 digest.".into())
        })?;

    let mut resp = client
        .get(&download_url)
        .header("User-Agent", format!("SweeprCleaner/{current}"))
        .send()
        .await
        .map_err(|e| AppError::Other(format!("Failed to download update: {e}")))?;

    if !resp.status().is_success() {
        return Err(AppError::Other(format!(
            "Update server returned HTTP {}",
            resp.status()
        )));
    }

    if let Some(cl) = resp.content_length() {
        if cl as usize > MAX_UPDATE_INSTALLER_BYTES {
            return Err(AppError::Other(
                "Update package exceeds maximum allowed size (150 MB).".into(),
            ));
        }
    }

    let updates_dir = state.data_dir.join("updates");
    std::fs::create_dir_all(&updates_dir)
        .map_err(|e| AppError::Other(format!("Failed creating updates folder: {e}")))?;

    let uuid = generate_update_uuid();
    let temp_installer_path = updates_dir.join(format!("SWEEPRCleaner-{uuid}.exe.part"));
    let installer_path = updates_dir.join(format!("SWEEPRCleaner-{uuid}.exe"));

    let stream_res: AppResult<(usize, [u8; 2], String)> = async {
        use std::io::Write;
        let mut file = std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&temp_installer_path)
            .map_err(|e| {
                AppError::Other(format!("Failed creating temporary update installer file: {e}"))
            })?;
        let mut hasher = Sha256::new();
        let mut total_bytes: usize = 0;
        let mut header = [0u8; 2];

        while let Some(chunk) = resp
            .chunk()
            .await
            .map_err(|e| AppError::Other(format!("Failed reading update binary: {e}")))?
        {
            let next_total = total_bytes.saturating_add(chunk.len());
            if next_total > MAX_UPDATE_INSTALLER_BYTES {
                return Err(AppError::Other(
                    "Update package exceeds maximum allowed size (150 MB).".into(),
                ));
            }
            if total_bytes < 2 {
                let mut offset = total_bytes;
                for &b in chunk.iter() {
                    if offset < 2 {
                        header[offset] = b;
                        offset += 1;
                    } else {
                        break;
                    }
                }
            }
            total_bytes = next_total;
            hasher.update(&chunk);
            file.write_all(&chunk)
                .map_err(|e| AppError::Other(format!("Failed writing update installer chunk: {e}")))?;
        }
        file.sync_all()
            .map_err(|e| AppError::Other(format!("Failed syncing update installer: {e}")))?;
        let actual_hex: String = hasher
            .finalize()
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect();
        Ok((total_bytes, header, actual_hex))
    }
    .await;

    let (total_bytes, header, actual_hex) = match stream_res {
        Ok(v) => v,
        Err(err) => {
            let _ = std::fs::remove_file(&temp_installer_path);
            return Err(err);
        }
    };

    // Verify minimum installer size and Windows PE ('MZ') header
    if total_bytes < 64 * 1024 || &header != b"MZ" {
        let _ = std::fs::remove_file(&temp_installer_path);
        return Err(AppError::Other(
            "Downloaded update package is not a valid Windows executable.".into(),
        ));
    }

    // Mandatory SHA-256 digest verification
    if !actual_hex.eq_ignore_ascii_case(&expected_sha256) {
        let _ = std::fs::remove_file(&temp_installer_path);
        return Err(AppError::Other(
            "Update SHA-256 integrity check failed. Aborting installation.".into(),
        ));
    }

    // Mandatory Ed25519 signature verification over the downloaded installer
    if let Err(err) =
        verify_installer_signature(&state.licensing, &temp_installer_path, &actual_hex, sig)
    {
        let _ = std::fs::remove_file(&temp_installer_path);
        return Err(err);
    }

    std::fs::rename(&temp_installer_path, &installer_path).map_err(|e| {
        let _ = std::fs::remove_file(&temp_installer_path);
        AppError::Other(format!("Failed finalizing update installer file: {e}"))
    })?;

    let _lock_guard = std::fs::OpenOptions::new()
        .read(true)
        .open(&installer_path)
        .map_err(|e| AppError::Other(format!("Failed locking update installer: {e}")))?;

    std::process::Command::new(&installer_path)
        .args(["/S"])
        .spawn()
        .map_err(|e| AppError::Other(format!("Failed launching update installer: {e}")))?;

    let installer_str = installer_path.to_string_lossy().into_owned();
    app.exit(0);
    Ok(installer_str)
}

#[tauri::command]
pub async fn send_support_report(
    state: State<'_, AppState>,
    email: String,
    subject: String,
    message: String,
) -> AppResult<()> {
    let email = email.trim();
    if email.is_empty() || !email.contains('@') {
        return Err(AppError::Other("Please provide a valid email address".into()));
    }
    let crash_log = std::fs::read_to_string(state.data_dir.join("crash.log")).unwrap_or_default();
    let body = serde_json::json!({
        "project_id": "cleaner",
        "email": email,
        "subject": if subject.trim().is_empty() { "SWEEPR Cleaner Desktop Support" } else { subject.trim() },
        "message": message.trim(),
        "platform": std::env::consts::OS,
        "os": std::env::consts::OS,
        "logs": if crash_log.is_empty() { None } else { Some(crash_log) },
    });
    let api_url = state.licensing.api_url();
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| AppError::Other(e.to_string()))?;

    let endpoints = [
        format!("{api_url}/v1/support"),
        #[cfg(debug_assertions)]
        "http://127.0.0.1:8788/api/support/contact".to_string(),
        #[cfg(debug_assertions)]
        "http://localhost:8787/v1/support".to_string(),
        "https://sweeprcleaner.com/v1/support".to_string(),
    ];

    let mut last_err = String::from("Could not reach support server");
    for url in endpoints {
        match client
            .post(&url)
            .header("x-sweepr-project", "cleaner")
            .json(&body)
            .send()
            .await
        {
            Ok(resp) if resp.status().is_success() => return Ok(()),
            Ok(resp) => {
                last_err = format!("Server returned status {}", resp.status());
            }
            Err(e) => {
                last_err = e.to_string();
            }
        }
    }

    Err(AppError::Other(format!("Failed to send report: {last_err}")))
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
pub struct UiPreferences {
    #[serde(default = "default_theme_light")]
    pub theme: String,
    #[serde(default = "default_lang_en")]
    pub language: String,
    #[serde(default)]
    pub sidebar_collapsed: bool,
    #[serde(default = "default_quarantine_budget_bytes")]
    pub quarantine_budget_bytes: u64,
    #[serde(default)]
    pub telemetry_enabled: bool,
}

fn default_theme_light() -> String {
    "light".to_string()
}

fn default_lang_en() -> String {
    "en".to_string()
}

fn default_quarantine_budget_bytes() -> u64 {
    cleaner::QUARANTINE_DEFAULT_BUDGET_BYTES
}

impl Default for UiPreferences {
    fn default() -> Self {
        Self {
            theme: default_theme_light(),
            language: default_lang_en(),
            sidebar_collapsed: false,
            quarantine_budget_bytes: default_quarantine_budget_bytes(),
            telemetry_enabled: false,
        }
    }
}

fn ui_preferences_file(data_dir: &Path) -> PathBuf {
    data_dir.join("ui_preferences.json")
}

pub fn apply_enterprise_policy_to_prefs(
    prefs: &mut UiPreferences,
    policy: &crate::licensing::EnterprisePolicy,
) {
    if policy.disable_telemetry == Some(true) {
        prefs.telemetry_enabled = false;
    }
    if let Some(gb) = policy.quarantine_budget_gb {
        if gb == 0 {
            prefs.quarantine_budget_bytes = 0;
        } else {
            let clamped_gb = gb.clamp(2, 10);
            prefs.quarantine_budget_bytes =
                cleaner::clamp_quarantine_budget(clamped_gb.saturating_mul(1024 * 1024 * 1024));
        }
    }
}

pub(crate) fn effective_clean_use_trash(
    requested_use_trash: bool,
    policy: &crate::licensing::EnterprisePolicy,
) -> bool {
    requested_use_trash || policy.quarantine_budget_gb == Some(0)
}

pub fn is_telemetry_enabled(data_dir: &Path) -> bool {
    if crate::licensing::read_enterprise_policy().disable_telemetry == Some(true) {
        return false;
    }
    load_ui_preferences(data_dir).telemetry_enabled
}

fn load_ui_preferences_unlocked_with_policy(
    data_dir: &Path,
    policy: &crate::licensing::EnterprisePolicy,
) -> UiPreferences {
    let file = ui_preferences_file(data_dir);
    let mut prefs: UiPreferences = std::fs::read_to_string(&file)
        .ok()
        .and_then(|raw| serde_json::from_str(&raw).ok())
        .unwrap_or_default();
    prefs.theme = if prefs.theme.trim().eq_ignore_ascii_case("dark") {
        "dark".to_string()
    } else {
        "light".to_string()
    };
    let lang = prefs.language.trim().to_ascii_lowercase();
    prefs.language = if matches!(lang.as_str(), "en" | "de" | "fr" | "es" | "it" | "pt" | "nl") {
        lang
    } else {
        "en".to_string()
    };
    prefs.quarantine_budget_bytes = cleaner::clamp_quarantine_budget(prefs.quarantine_budget_bytes);
    apply_enterprise_policy_to_prefs(&mut prefs, policy);
    prefs
}

fn load_ui_preferences_unlocked(data_dir: &Path) -> UiPreferences {
    let policy = crate::licensing::read_enterprise_policy();
    load_ui_preferences_unlocked_with_policy(data_dir, &policy)
}

pub(crate) fn load_ui_preferences_with_policy(
    data_dir: &Path,
    policy: &crate::licensing::EnterprisePolicy,
) -> UiPreferences {
    let _guard = UI_PREFERENCES_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    load_ui_preferences_unlocked_with_policy(data_dir, policy)
}

pub fn load_ui_preferences(data_dir: &Path) -> UiPreferences {
    let _guard = UI_PREFERENCES_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    load_ui_preferences_unlocked(data_dir)
}

fn save_ui_preferences_unlocked(data_dir: &Path, prefs: &UiPreferences) -> AppResult<UiPreferences> {
    std::fs::create_dir_all(data_dir).map_err(|e| AppError::Other(e.to_string()))?;
    let mut normalized = UiPreferences {
        theme: if prefs.theme.trim().eq_ignore_ascii_case("dark") {
            "dark".to_string()
        } else {
            "light".to_string()
        },
        language: {
            let lang = prefs.language.trim().to_ascii_lowercase();
            if matches!(lang.as_str(), "en" | "de" | "fr" | "es" | "it" | "pt" | "nl") {
                lang
            } else {
                "en".to_string()
            }
        },
        sidebar_collapsed: prefs.sidebar_collapsed,
        quarantine_budget_bytes: cleaner::clamp_quarantine_budget(prefs.quarantine_budget_bytes),
        telemetry_enabled: prefs.telemetry_enabled,
    };
    let policy = crate::licensing::read_enterprise_policy();
    apply_enterprise_policy_to_prefs(&mut normalized, &policy);
    let json = serde_json::to_string_pretty(&normalized).map_err(|e| AppError::Other(e.to_string()))?;
    safety::atomic_write(&ui_preferences_file(data_dir), json.as_bytes())
        .map_err(|e| AppError::Other(e.to_string()))?;
    Ok(normalized)
}

pub fn save_ui_preferences_to(data_dir: &Path, prefs: &UiPreferences) -> AppResult<UiPreferences> {
    let _guard = UI_PREFERENCES_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    save_ui_preferences_unlocked(data_dir, prefs)
}

pub fn update_ui_preferences_in(
    data_dir: &Path,
    theme: Option<String>,
    language: Option<String>,
    sidebar_collapsed: Option<bool>,
    quarantine_budget_bytes: Option<u64>,
    telemetry_enabled: Option<bool>,
) -> AppResult<UiPreferences> {
    let _guard = UI_PREFERENCES_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut current = load_ui_preferences_unlocked(data_dir);
    if let Some(t) = theme {
        current.theme = t;
    }
    if let Some(l) = language {
        current.language = l;
    }
    if let Some(sc) = sidebar_collapsed {
        current.sidebar_collapsed = sc;
    }
    if let Some(qb) = quarantine_budget_bytes {
        current.quarantine_budget_bytes = qb;
    }
    if let Some(te) = telemetry_enabled {
        current.telemetry_enabled = te;
    }
    save_ui_preferences_unlocked(data_dir, &current)
}

#[tauri::command]
pub fn get_ui_preferences(state: State<'_, AppState>) -> UiPreferences {
    load_ui_preferences(&state.data_dir)
}

#[tauri::command]
pub fn save_ui_preferences(
    state: State<'_, AppState>,
    theme: Option<String>,
    language: Option<String>,
    sidebar_collapsed: Option<bool>,
    quarantine_budget_bytes: Option<u64>,
    telemetry_enabled: Option<bool>,
) -> AppResult<UiPreferences> {
    update_ui_preferences_in(
        &state.data_dir,
        theme,
        language,
        sidebar_collapsed,
        quarantine_budget_bytes,
        telemetry_enabled,
    )
}

#[derive(Serialize)]
pub struct AppInfo {
    pub version: String,
    pub platform: String,
    pub api_url: String,
    pub device_id: String,
    pub machine_id: String,
    pub installer_mode: bool,
    pub preferences: UiPreferences,
}

fn sanitize_attribution_token(raw: &str) -> Option<String> {
    let cleaned: String = raw
        .trim()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '.' | '-'))
        .take(80)
        .collect();
    if cleaned.len() >= 6 {
        Some(cleaned)
    } else {
        None
    }
}

pub fn load_or_detect_attribution_token(data_dir: &Path) -> Option<String> {
    let attr_file = data_dir.join("attribution_id.txt");
    if let Ok(raw) = std::fs::read_to_string(&attr_file) {
        if let Some(tok) = sanitize_attribution_token(&raw) {
            return Some(tok);
        }
    }
    if let Ok(env_val) = std::env::var("SWEEPR_ATTRIBUTION_ID") {
        if let Some(tok) = sanitize_attribution_token(&env_val) {
            let _ = std::fs::create_dir_all(data_dir);
            let _ = std::fs::write(&attr_file, &tok);
            return Some(tok);
        }
    }
    for arg in std::env::args() {
        if let Some(rest) = arg.strip_prefix("--attribution-id=") {
            if let Some(tok) = sanitize_attribution_token(rest) {
                let _ = std::fs::create_dir_all(data_dir);
                let _ = std::fs::write(&attr_file, &tok);
                return Some(tok);
            }
        }
    }
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(name) = exe_path.file_stem().and_then(|s| s.to_str()) {
            if let Some(idx) = name.find("attr_") {
                if let Some(tok) = sanitize_attribution_token(&name[idx..]) {
                    let _ = std::fs::create_dir_all(data_dir);
                    let _ = std::fs::write(&attr_file, &tok);
                    return Some(tok);
                }
            }
        }
    }
    None
}

#[tauri::command]
pub fn app_info(app: AppHandle, state: State<'_, AppState>) -> AppInfo {
    let installer_mode = std::env::args().any(|a| a == "--installer");
    if installer_mode && !ui_preferences_file(&state.data_dir).exists() {
        let _ = save_ui_preferences_to(&state.data_dir, &UiPreferences::default());
    }
    let preferences = load_ui_preferences(&state.data_dir);
    let flag_path = state.data_dir.join("installed_v1.flag");
    if !installer_mode && !flag_path.exists() {
        let _ = std::fs::create_dir_all(&state.data_dir);
        let _ = std::fs::write(&flag_path, b"1");
        if preferences.telemetry_enabled {
            let api_url = state.licensing.api_url().to_string();
            let device_id = state.licensing.device_id().to_string();
            let version = app.package_info().version.to_string();
            let data_dir = state.data_dir.clone();
            let props = serde_json::json!({
                "source": "first_run_launch",
            });
            tauri::async_runtime::spawn(async move {
                let _ = dispatch_telemetry_event_with_dir(
                    &api_url,
                    &device_id,
                    &version,
                    "app_installed",
                    Some(props),
                    Some(&data_dir),
                )
                .await;
            });
        }
    }
    AppInfo {
        version: app.package_info().version.to_string(),
        platform: std::env::consts::OS.to_string(),
        api_url: state.licensing.api_url().to_string(),
        device_id: state.licensing.device_id().to_string(),
        machine_id: state.licensing.device_id().to_string(),
        installer_mode,
        preferences,
    }
}

#[allow(dead_code)]
pub async fn dispatch_telemetry_event(
    api_url: &str,
    device_id: &str,
    app_version: &str,
    event_name: &str,
    properties: Option<serde_json::Value>,
) -> AppResult<serde_json::Value> {
    dispatch_telemetry_event_with_dir(api_url, device_id, app_version, event_name, properties, None).await
}

pub async fn dispatch_telemetry_event_with_dir(
    api_url: &str,
    device_id: &str,
    app_version: &str,
    event_name: &str,
    properties: Option<serde_json::Value>,
    data_dir: Option<&Path>,
) -> AppResult<serde_json::Value> {
    if let Some(dir) = data_dir {
        if !is_telemetry_enabled(dir) {
            return Ok(serde_json::json!({ "ok": false, "skipped": "zero_telemetry" }));
        }
    }
    let trimmed_event = event_name.trim();
    if trimmed_event.is_empty() {
        return Ok(serde_json::json!({ "ok": false, "error": "empty_event_name" }));
    }
    let base = api_url.trim_end_matches('/');
    let base_url = if base.is_empty() {
        "https://sweeprcleaner.com"
    } else {
        base
    };
    let platform = std::env::consts::OS;

    let mut meta_map = serde_json::Map::new();
    meta_map.insert(
        "app_version".to_string(),
        serde_json::Value::String(app_version.to_string()),
    );
    meta_map.insert(
        "device_id".to_string(),
        serde_json::Value::String(device_id.to_string()),
    );
    meta_map.insert(
        "hardware_id".to_string(),
        serde_json::Value::String(device_id.to_string()),
    );
    if let Some(serde_json::Value::Object(props)) = properties {
        for (k, v) in props {
            meta_map.insert(k, v);
        }
    }

    let disk_attr = data_dir.and_then(load_or_detect_attribution_token);
    let caller_attr = meta_map
        .get("attribution_id")
        .and_then(|v| v.as_str())
        .or_else(|| meta_map.get("client_id").and_then(|v| v.as_str()))
        .map(|s| s.to_string());

    let attribution_id = match (&disk_attr, &caller_attr) {
        (Some(d), Some(c)) if c.starts_with("dt_") => d.clone(),
        (_, Some(c)) if !c.trim().is_empty() => c.clone(),
        (Some(d), _) => d.clone(),
        _ => device_id.to_string(),
    };
    meta_map.insert(
        "attribution_id".to_string(),
        serde_json::Value::String(attribution_id.clone()),
    );

    let metadata_val = serde_json::Value::Object(meta_map);
    let body = serde_json::json!({
        "event_name": trimmed_event,
        "platform": platform,
        "attribution_id": attribution_id,
        "device_id": device_id,
        "hardware_id": device_id,
        "properties": &metadata_val,
        "metadata": metadata_val,
    });

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|e| AppError::Other(e.to_string()))?;

    let url = format!("{base_url}/v1/telemetry/event");
    match client
        .post(&url)
        .header("x-sweepr-project", "cleaner")
        .json(&body)
        .send()
        .await
    {
        Ok(resp) => {
            let status_ok = resp.status().is_success();
            let parsed = resp
                .json::<serde_json::Value>()
                .await
                .unwrap_or_else(|_| serde_json::json!({ "ok": status_ok }));
            if let (Some(dir), Some(resolved_attr)) = (
                data_dir,
                parsed.get("attribution_id").and_then(|v| v.as_str()),
            ) {
                if let Some(tok) = sanitize_attribution_token(resolved_attr) {
                    if tok.starts_with("attr_") {
                        let _ = std::fs::create_dir_all(dir);
                        let _ = std::fs::write(dir.join("attribution_id.txt"), &tok);
                    }
                }
            }
            Ok(parsed)
        }
        Err(_) => Ok(serde_json::json!({ "ok": false })),
    }
}

#[tauri::command]
pub async fn send_telemetry_event(
    app: AppHandle,
    state: State<'_, AppState>,
    event_name: String,
    properties: Option<serde_json::Value>,
) -> AppResult<serde_json::Value> {
    if !is_telemetry_enabled(&state.data_dir) {
        return Ok(serde_json::json!({ "ok": false, "skipped": "zero_telemetry" }));
    }
    let api_url = state.licensing.api_url().to_string();
    let device_id = state.licensing.device_id().to_string();
    let version = app.package_info().version.to_string();
    dispatch_telemetry_event_with_dir(
        &api_url,
        &device_id,
        &version,
        &event_name,
        properties,
        Some(&state.data_dir),
    )
    .await
}

#[tauri::command]
pub async fn finalize_install(
    app: AppHandle,
    state: State<'_, AppState>,
    source: Option<String>,
) -> AppResult<()> {
    let flag_path = state.data_dir.join("installed_v1.flag");
    let first_run = !flag_path.exists();
    let _ = std::fs::create_dir_all(&state.data_dir);
    let _ = std::fs::write(&flag_path, b"1");
    if first_run && is_telemetry_enabled(&state.data_dir) {
        let api_url = state.licensing.api_url().to_string();
        let device_id = state.licensing.device_id().to_string();
        let version = app.package_info().version.to_string();
        let props = serde_json::json!({
            "source": source.unwrap_or_else(|| "finalize_install".to_string()),
        });
        let _ = dispatch_telemetry_event_with_dir(
            &api_url,
            &device_id,
            &version,
            "app_installed",
            Some(props),
            Some(&state.data_dir),
        )
        .await;
    }
    Ok(())
}

#[tauri::command]
pub fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg(target_os = "windows")]
fn system_powershell_path() -> std::path::PathBuf {
    crate::safety::system_powershell_path()
}

#[cfg(target_os = "windows")]
fn create_windows_shortcut(lnk_path: &std::path::Path, target_exe: &str, working_dir: &str) {
    use std::os::windows::process::CommandExt;
    let script = "$s = (New-Object -ComObject WScript.Shell).CreateShortcut($env:SWEEPR_PS_TARGET); $s.TargetPath = $env:SWEEPR_EXE; $s.WorkingDirectory = $env:SWEEPR_DIR; $s.IconLocation = ($env:SWEEPR_EXE + ',0'); $s.Description = 'SWEEPR Cleaner'; $s.Save()";
    let _ = std::process::Command::new(system_powershell_path())
        .creation_flags(0x08000000)
        .env("SWEEPR_PS_TARGET", lnk_path.as_os_str())
        .env("SWEEPR_EXE", target_exe)
        .env("SWEEPR_DIR", working_dir)
        .args(["-NoProfile", "-NonInteractive", "-Command", script])
        .status();
}

#[tauri::command]
pub async fn complete_installation(
    app: AppHandle,
    state: State<'_, AppState>,
    desktop_shortcut: bool,
    start_menu_shortcut: bool,
    launch_on_startup: bool,
) -> AppResult<()> {
    use tauri::Manager;
    let flag_path = state.data_dir.join("installed_v1.flag");
    let first_run = !flag_path.exists();
    let _ = std::fs::create_dir_all(&state.data_dir);
    let _ = std::fs::write(&flag_path, b"1");
    let _ = memory::set_autostart_enabled(launch_on_startup);
    if first_run && is_telemetry_enabled(&state.data_dir) {
        let api_url = state.licensing.api_url().to_string();
        let device_id = state.licensing.device_id().to_string();
        let version = app.package_info().version.to_string();
        let data_dir = state.data_dir.clone();
        let props = serde_json::json!({
            "source": "finalize_install",
            "desktop_shortcut": desktop_shortcut,
            "start_menu_shortcut": start_menu_shortcut,
            "launch_on_startup": launch_on_startup,
        });
        tauri::async_runtime::spawn(async move {
            let _ = dispatch_telemetry_event_with_dir(
                &api_url,
                &device_id,
                &version,
                "app_installed",
                Some(props),
                Some(&data_dir),
            )
            .await;
        });
    }

    #[cfg(target_os = "windows")]
    {
        if let Ok(exe_path) = std::env::current_exe() {
            let exe_str = exe_path.to_string_lossy().to_string();
            let work_dir = exe_path
                .parent()
                .map(|p| p.to_string_lossy().to_string())
                .unwrap_or_default();

            if let Some(desktop) = dirs::desktop_dir() {
                let candidates = [
                    desktop.join("SWEEPR Cleaner.lnk"),
                    desktop.join("SWEEPRCleaner.lnk"),
                    desktop.join("Sweepr.lnk"),
                ];
                if desktop_shortcut {
                    let _ = std::fs::remove_file(&candidates[1]);
                    let _ = std::fs::remove_file(&candidates[2]);
                    if !candidates[0].exists() {
                        create_windows_shortcut(&candidates[0], &exe_str, &work_dir);
                    }
                } else {
                    for c in &candidates {
                        let _ = std::fs::remove_file(c);
                    }
                }
            }

            if let Some(appdata) = dirs::data_dir() {
                let programs = appdata.join("Microsoft\\Windows\\Start Menu\\Programs");
                let candidates = [
                    programs.join("SWEEPR Cleaner.lnk"),
                    programs.join("SWEEPRCleaner.lnk"),
                    programs.join("Sweepr.lnk"),
                    programs.join("SWEEPR Cleaner\\SWEEPR Cleaner.lnk"),
                    programs.join("SWEEPRCleaner\\SWEEPRCleaner.lnk"),
                    programs.join("Sweepr\\Sweepr.lnk"),
                ];
                if start_menu_shortcut {
                    let _ = std::fs::remove_file(&candidates[1]);
                    let _ = std::fs::remove_file(&candidates[2]);
                    if !candidates[0].exists() && !candidates[3].exists() {
                        create_windows_shortcut(&candidates[0], &exe_str, &work_dir);
                    }
                } else {
                    for c in &candidates {
                        let _ = std::fs::remove_file(c);
                    }
                }
            }
        }
    }

    if let Some(win) = app.get_webview_window("main") {
        let _ = win.hide();
        let win_clone = win.clone();
        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_millis(320));
            let _ = win_clone.show();
            let _ = win_clone.unminimize();
            let _ = win_clone.set_focus();
        });
    }

    Ok(())
}

#[tauri::command]
pub async fn uninstall_self(
    app: AppHandle,
    state: State<'_, AppState>,
    remove_app_data: bool,
) -> AppResult<()> {
    // 1. Remove Windows Autostart registry value
    let _ = memory::set_autostart_enabled(false);

    // 2. Disable & remove the Windows Scheduled Task ("SweeprScheduledClean")
    let mut sched_cfg = crate::scheduler::load_config(&state.data_dir);
    sched_cfg.enabled = false;
    let _ = crate::scheduler::save_config(&state.data_dir, sched_cfg);
    let _ = std::fs::remove_file(state.data_dir.join("schedule.txt"));

    // 3. Remove Desktop & Start Menu shortcuts
    #[cfg(target_os = "windows")]
    {
        if let Some(desktop) = dirs::desktop_dir() {
            for name in ["SWEEPR Cleaner.lnk", "SWEEPRCleaner.lnk", "Sweepr.lnk"] {
                let _ = std::fs::remove_file(desktop.join(name));
            }
        }
        if let Some(appdata) = dirs::data_dir() {
            let programs = appdata.join("Microsoft\\Windows\\Start Menu\\Programs");
            for rel in [
                "SWEEPR Cleaner.lnk",
                "SWEEPRCleaner.lnk",
                "Sweepr.lnk",
                "SWEEPR Cleaner\\SWEEPR Cleaner.lnk",
                "SWEEPRCleaner\\SWEEPRCleaner.lnk",
                "Sweepr\\Sweepr.lnk",
            ] {
                let _ = std::fs::remove_file(programs.join(rel));
            }
            for folder in ["SWEEPR Cleaner", "SWEEPRCleaner", "Sweepr"] {
                let _ = std::fs::remove_dir(programs.join(folder));
            }
        }
    }

    // 4. Optionally wipe local app data (settings, quarantine vault, logs, cached license)
    if remove_app_data {
        if let Ok(entries) = std::fs::read_dir(&state.data_dir) {
            for entry in entries.flatten() {
                let p = entry.path();
                if p.is_dir() {
                    let _ = std::fs::remove_dir_all(&p);
                } else {
                    let _ = std::fs::remove_file(&p);
                }
            }
        }
        let _ = std::fs::remove_dir_all(&state.data_dir);
    }

    // 5. Launch NSIS uninstaller if installed via setup, or schedule self-deletion for standalone exe
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;

        let mut launched_uninstaller = false;
        if let Ok(exe_path) = std::env::current_exe() {
            if let Some(parent) = exe_path.parent() {
                let nsis_uninst = parent.join("uninstall.exe");
                // Only spawn an uninstaller if it resides outside untrusted user directories
                // (Downloads, Desktop, Temp) where an attacker could drop a rogue uninstall.exe
                let in_untrusted_dir = [
                    dirs::download_dir(),
                    dirs::desktop_dir(),
                    Some(std::env::temp_dir()),
                ]
                .into_iter()
                .flatten()
                .any(|d| crate::safety::is_within(parent, &d));

                let not_link = std::fs::symlink_metadata(&nsis_uninst)
                    .map(|md| !crate::safety::metadata_is_link_like(&md))
                    .unwrap_or(false);

                if !in_untrusted_dir && nsis_uninst.is_file() && not_link {
                    if std::process::Command::new(&nsis_uninst).spawn().is_ok() {
                        launched_uninstaller = true;
                    }
                }
            }

            if !launched_uninstaller {
                // Schedule removal of the standalone executable on next reboot if no NSIS uninstaller is present
                let _ = std::process::Command::new(system_powershell_path())
                    .creation_flags(0x08000000)
                    .env("SWEEPR_SELF_EXE", exe_path.as_os_str())
                    .args([
                        "-NoProfile",
                        "-NonInteractive",
                        "-Command",
                        "Start-Sleep -Seconds 2; Remove-Item -LiteralPath $env:SWEEPR_SELF_EXE -Force -ErrorAction SilentlyContinue",
                    ])
                    .spawn();
            }
        }
    }

    app.exit(0);
    Ok(())
}

// ---------------------------------------------------------------------------
// Process Manager (#10), Gaming Boost (#16), System Health (#11), Context Menu (#15)
// ---------------------------------------------------------------------------

#[tauri::command]
pub async fn kill_process(state: State<'_, AppState>, name: String) -> AppResult<u32> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(move || memory::kill_process_by_name(&name))
        .await
        .map_err(join_err)?
}

#[tauri::command]
pub async fn boost_gaming_mode(state: State<'_, AppState>) -> AppResult<GamingBoostResult> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(memory::boost_gaming_mode)
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn system_health_details() -> AppResult<SystemHealthDetails> {
    tauri::async_runtime::spawn_blocking(memory::system_health_details)
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn list_context_menu_items() -> AppResult<Vec<ContextMenuItem>> {
    tauri::async_runtime::spawn_blocking(memory::list_context_menu_items)
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn toggle_context_menu_item(
    state: State<'_, AppState>,
    id: String,
    enabled: bool,
) -> AppResult<Vec<ContextMenuItem>> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(move || memory::toggle_context_menu_item(&id, enabled))
        .await
        .map_err(join_err)?
}

// ---------------------------------------------------------------------------
// Total Tab & RAM Tamer — Browser Memory Optimizer & Session Crash Guard
// ---------------------------------------------------------------------------

#[tauri::command]
pub async fn browser_memory_report() -> AppResult<BrowserMemoryReport> {
    tauri::async_runtime::spawn_blocking(memory::browser_memory_report)
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn tame_browser_memory(
    state: State<'_, AppState>,
    target_browser: Option<String>,
    enable_persistent_saver: Option<bool>,
) -> AppResult<BrowserTameResult> {
    state.licensing.require_active().await?;
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || {
        // Auto-snapshot open tab sessions before taming if no recent backup exists (< 30 mins)
        let existing = memory::list_tab_sessions(&data_dir);
        let now = now_secs();
        let has_recent = existing
            .first()
            .map(|s| now.saturating_sub(s.created_at) < 1800)
            .unwrap_or(false);
        if !has_recent {
            let _ = memory::backup_tab_sessions(&data_dir, Some("Auto-Saved Before RAM Tame"));
        }

        memory::tame_browser_memory(
            target_browser.as_deref(),
            enable_persistent_saver.unwrap_or(false),
        )
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn set_browser_memory_policy(
    state: State<'_, AppState>,
    browser_id: String,
    enabled: bool,
) -> AppResult<bool> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(move || {
        memory::set_browser_memory_policy(&browser_id, enabled)
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub fn list_tab_sessions(state: State<'_, AppState>) -> Vec<TabSessionSnapshot> {
    memory::list_tab_sessions(&state.data_dir)
}

#[tauri::command]
pub async fn backup_tab_sessions(
    state: State<'_, AppState>,
    label: Option<String>,
) -> AppResult<TabSessionSnapshot> {
    state.licensing.require_active().await?;
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || {
        memory::backup_tab_sessions(&data_dir, label.as_deref())
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn restore_tab_session(
    state: State<'_, AppState>,
    snapshot_id: String,
) -> AppResult<u32> {
    state.licensing.require_active().await?;
    let data_dir = state.data_dir.clone();
    tauri::async_runtime::spawn_blocking(move || {
        memory::restore_tab_session(&data_dir, &snapshot_id)
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn delete_tab_session(
    state: State<'_, AppState>,
    snapshot_id: String,
) -> AppResult<Vec<TabSessionSnapshot>> {
    state.licensing.require_active().await?;
    memory::delete_tab_session(&state.data_dir, &snapshot_id)
}

// ---------------------------------------------------------------------------
// Smart Cookie Allowlist (#6)
// ---------------------------------------------------------------------------

fn default_cookie_allowlist() -> Vec<String> {
    vec![
        "google.com".into(),
        "youtube.com".into(),
        "microsoft.com".into(),
        "github.com".into(),
        "apple.com".into(),
    ]
}

fn normalize_domain(raw: &str) -> Option<String> {
    let mut s = raw.trim().to_ascii_lowercase();
    if let Some(rest) = s.strip_prefix("https://").or_else(|| s.strip_prefix("http://")) {
        s = rest.to_string();
    }
    if let Some(idx) = s.find('/') {
        s.truncate(idx);
    }
    let s = s.trim().trim_start_matches('.').to_string();
    if s.is_empty() || !s.contains('.') || s.len() > 253 {
        return None;
    }
    for label in s.split('.') {
        if label.is_empty() || label.len() > 63 {
            return None;
        }
        if label.starts_with('-') || label.ends_with('-') {
            return None;
        }
        if !label.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
            return None;
        }
    }
    Some(s)
}

pub fn load_cookie_allowlist_from(data_dir: &Path) -> Vec<String> {
    let _guard = COOKIE_ALLOWLIST_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let path = data_dir.join("cookie_allowlist.json");
    if let Ok(raw) = std::fs::read_to_string(&path) {
        if let Ok(list) = serde_json::from_str::<Vec<String>>(&raw) {
            return list;
        }
    }
    default_cookie_allowlist()
}

pub fn save_cookie_allowlist_to(data_dir: &Path, domains: Vec<String>) -> AppResult<Vec<String>> {
    let mut normalized: Vec<String> = Vec::new();
    for d in domains {
        if let Some(clean) = normalize_domain(&d) {
            if !normalized.contains(&clean) {
                normalized.push(clean);
            }
        }
    }
    let _guard = COOKIE_ALLOWLIST_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let _ = std::fs::create_dir_all(data_dir);
    let json = serde_json::to_string_pretty(&normalized)
        .map_err(|e| AppError::Other(format!("Failed serializing cookie allowlist: {e}")))?;
    safety::atomic_write(&data_dir.join("cookie_allowlist.json"), json.as_bytes())
        .map_err(|e| AppError::Other(format!("Failed saving cookie allowlist: {e}")))?;
    Ok(normalized)
}

#[tauri::command]
pub fn get_cookie_allowlist(state: State<'_, AppState>) -> AppResult<Vec<String>> {
    Ok(load_cookie_allowlist_from(&state.data_dir))
}

#[tauri::command]
pub async fn set_cookie_allowlist(
    state: State<'_, AppState>,
    domains: Vec<String>,
) -> AppResult<Vec<String>> {
    save_cookie_allowlist_to(&state.data_dir, domains)
}

// ---------------------------------------------------------------------------
// Browser SQLite Database VACUUM / Journal Compactor (#7)
// ---------------------------------------------------------------------------

fn file_and_wal_len(base_db: &Path) -> u64 {
    let mut total = std::fs::metadata(base_db).map(|m| m.len()).unwrap_or(0);
    if let Some(parent) = base_db.parent() {
        let base_name = base_db.file_name().unwrap_or_default().to_string_lossy();
        for suffix in ["-wal", "-journal"] {
            let companion = parent.join(format!("{base_name}{suffix}"));
            total += std::fs::metadata(&companion).map(|m| m.len()).unwrap_or(0);
        }
    }
    total
}

fn compact_sqlite_dir(dir: &Path) -> u64 {
    let mut reclaimed = 0u64;
    let Ok(rd) = std::fs::read_dir(dir) else {
        return 0;
    };
    for entry in rd.flatten() {
        let p = entry.path();
        let Ok(md) = std::fs::symlink_metadata(&p) else { continue };
        if crate::safety::metadata_is_link_like(&md) || !md.is_file() {
            continue;
        }
        let raw_name = entry.file_name().to_string_lossy().to_string();
        let name = raw_name.to_ascii_lowercase();

        // Only remove -wal / -shm / -journal files if their parent database file no longer exists on disk
        let mut matched_companion_base: Option<&str> = None;
        for suffix in ["-journal", "-wal", "-shm"] {
            if name.ends_with(suffix) && raw_name.len() > suffix.len() {
                matched_companion_base = Some(&raw_name[..raw_name.len() - suffix.len()]);
                break;
            }
        }
        if let Some(base_name) = matched_companion_base {
            let base_db_path = dir.join(base_name);
            if !base_db_path.exists() {
                let len = md.len();
                if std::fs::remove_file(&p).is_ok() {
                    reclaimed += len;
                }
            }
            continue;
        }

        if name.ends_with(".tmp") || name == "visited links" {
            let len = md.len();
            if std::fs::remove_file(&p).is_ok() {
                reclaimed += len;
            }
            continue;
        }

        let is_sqlite_db = name == "history"
            || name == "cookies"
            || name == "web data"
            || name == "favicons"
            || name == "top sites"
            || name.ends_with(".sqlite");
        let has_sqlite_magic = is_sqlite_db && {
            use std::io::Read;
            let mut hdr = [0u8; 16];
            std::fs::File::open(&p)
                .and_then(|mut f| f.read_exact(&mut hdr))
                .map(|_| &hdr == b"SQLite format 3\0")
                .unwrap_or(false)
        };
        if has_sqlite_magic {
            let before = file_and_wal_len(&p);
            if exec_sqlite_on_file(&p, "PRAGMA wal_checkpoint(TRUNCATE); VACUUM;") {
                let after = file_and_wal_len(&p);
                reclaimed += before.saturating_sub(after);
            }
        }
    }
    reclaimed
}

#[tauri::command]
pub async fn compact_browser_databases(state: State<'_, AppState>) -> AppResult<u64> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(|| {
        let mut total = 0u64;
        for (_id, _label, user_data_root) in memory::chromium_user_data_roots() {
            let default_prof = user_data_root.join("Default");
            if default_prof.is_dir() {
                total += compact_sqlite_dir(&default_prof);
                let net_dir = default_prof.join("Network");
                if net_dir.is_dir() {
                    total += compact_sqlite_dir(&net_dir);
                }
            }
        }
        for ff_profiles in memory::firefox_profiles_roots() {
            if let Ok(rd) = std::fs::read_dir(ff_profiles) {
                for entry in rd.flatten() {
                    let p = entry.path();
                    if p.is_dir() {
                        total += compact_sqlite_dir(&p);
                    }
                }
            }
        }
        Ok(total)
    })
    .await
    .map_err(join_err)?
}

// ---------------------------------------------------------------------------
// Browser Extension Inspector (#13)
// ---------------------------------------------------------------------------

#[derive(Serialize, Clone, Debug)]
pub struct BrowserExtensionItem {
    pub id: String,
    pub browser: String,
    pub name: String,
    pub version: String,
    pub description: String,
    pub permissions_count: usize,
    pub path: String,
}

fn resolve_extension_msg(version_dir: &Path, raw: &str) -> Option<String> {
    let trimmed = raw.trim();
    let key = trimmed.strip_prefix("__MSG_")?.strip_suffix("__")?;
    if key.is_empty() {
        return None;
    }
    let locales_dir = version_dir.join("_locales");
    let mut candidate_files = vec![
        locales_dir.join("en").join("messages.json"),
        locales_dir.join("en_US").join("messages.json"),
        locales_dir.join("en_GB").join("messages.json"),
    ];
    if let Ok(rd) = std::fs::read_dir(&locales_dir) {
        for e in rd.flatten() {
            let p = e.path().join("messages.json");
            if !candidate_files.contains(&p) {
                candidate_files.push(p);
            }
        }
    }
    for msg_file in candidate_files {
        let Ok(content) = std::fs::read_to_string(&msg_file) else {
            continue;
        };
        let Ok(json) = serde_json::from_str::<serde_json::Value>(&content) else {
            continue;
        };
        let Some(obj) = json.as_object() else {
            continue;
        };
        for (k, v) in obj {
            if k.eq_ignore_ascii_case(key) {
                if let Some(m) = v.get("message").and_then(|m| m.as_str()) {
                    if !m.trim().is_empty() {
                        return Some(m.trim().to_string());
                    }
                }
            }
        }
    }
    None
}

fn collect_extensions_in_dir(
    ext_root: &Path,
    browser_label: &str,
    out: &mut Vec<BrowserExtensionItem>,
) {
    let Ok(ext_ids) = std::fs::read_dir(ext_root) else {
        return;
    };
    for id_entry in ext_ids.flatten() {
        let id_path = id_entry.path();
        if !id_path.is_dir() {
            continue;
        }
        let ext_id = id_entry.file_name().to_string_lossy().into_owned();
        if ext_id.eq_ignore_ascii_case("Temp") {
            continue;
        }
        let Ok(ver_dirs) = std::fs::read_dir(&id_path) else {
            continue;
        };
        // Pick the latest version directory that has a manifest.json
        let mut versions: Vec<PathBuf> = ver_dirs
            .flatten()
            .map(|e| e.path())
            .filter(|p| p.join("manifest.json").is_file())
            .collect();
        versions.sort();
        let Some(ver_dir) = versions.pop() else {
            continue;
        };
        let manifest_path = ver_dir.join("manifest.json");
        let Ok(raw) = std::fs::read_to_string(&manifest_path) else {
            continue;
        };
        let Ok(val) = serde_json::from_str::<serde_json::Value>(&raw) else {
            continue;
        };

        let raw_name = val.get("name").and_then(|v| v.as_str()).unwrap_or("");
        let short_name = val.get("short_name").and_then(|v| v.as_str()).unwrap_or("");
        let name = if raw_name.starts_with("__MSG_") {
            resolve_extension_msg(&ver_dir, raw_name)
                .or_else(|| {
                    if !short_name.is_empty() && !short_name.starts_with("__MSG_") {
                        Some(short_name.to_string())
                    } else {
                        resolve_extension_msg(&ver_dir, short_name)
                    }
                })
                .unwrap_or_else(|| {
                    let prefix: String = ext_id.chars().take(8).collect();
                    format!("Extension ({prefix})")
                })
        } else if !raw_name.trim().is_empty() {
            raw_name.trim().to_string()
        } else if !short_name.trim().is_empty() {
            short_name.trim().to_string()
        } else {
            ext_id.clone()
        };

        let version = val
            .get("version")
            .and_then(|v| v.as_str())
            .unwrap_or("1.0")
            .to_string();

        let raw_desc = val.get("description").and_then(|v| v.as_str()).unwrap_or("");
        let description = if raw_desc.starts_with("__MSG_") {
            resolve_extension_msg(&ver_dir, raw_desc).unwrap_or_default()
        } else {
            raw_desc.trim().to_string()
        };

        let perms = val
            .get("permissions")
            .and_then(|v| v.as_array())
            .map(|a| a.len())
            .unwrap_or(0);
        let host_perms = val
            .get("host_permissions")
            .and_then(|v| v.as_array())
            .map(|a| a.len())
            .unwrap_or(0);

        out.push(BrowserExtensionItem {
            id: ext_id,
            browser: browser_label.to_string(),
            name,
            version,
            description,
            permissions_count: perms + host_perms,
            path: ver_dir.to_string_lossy().into_owned(),
        });
    }
}

#[tauri::command]
pub async fn list_browser_extensions() -> AppResult<Vec<BrowserExtensionItem>> {
    tauri::async_runtime::spawn_blocking(|| {
        let mut out = Vec::new();
        for (_id, browser_label, user_data_root) in memory::chromium_user_data_roots() {
            let ext_root = user_data_root.join("Default").join("Extensions");
            collect_extensions_in_dir(&ext_root, browser_label, &mut out);
        }
        out
    })
    .await
    .map_err(join_err)
}

// ---------------------------------------------------------------------------
// Cryptographic Password Generator (#14)
// ---------------------------------------------------------------------------

#[tauri::command]
pub fn generate_strong_password(length: usize, include_symbols: bool) -> AppResult<String> {
    use rand::seq::SliceRandom;

    let len = length.clamp(8, 64);
    let upper = b"ABCDEFGHJKLMNPQRSTUVWXYZ";
    let lower = b"abcdefghijkmnopqrstuvwxyz";
    let digits = b"23456789";
    let symbols = b"!@#$%^&*()-_=+[]{}?";

    let mut pool: Vec<u8> = Vec::new();
    pool.extend_from_slice(upper);
    pool.extend_from_slice(lower);
    pool.extend_from_slice(digits);
    if include_symbols {
        pool.extend_from_slice(symbols);
    }

    let mut rng = rand::thread_rng();
    let mut chars: Vec<u8> = Vec::with_capacity(len);
    // Guarantee at least one character from each required class using unbiased SliceRandom::choose
    if let Some(&c) = upper.choose(&mut rng) {
        chars.push(c);
    }
    if let Some(&c) = lower.choose(&mut rng) {
        chars.push(c);
    }
    if let Some(&c) = digits.choose(&mut rng) {
        chars.push(c);
    }
    if include_symbols {
        if let Some(&c) = symbols.choose(&mut rng) {
            chars.push(c);
        }
    }

    while chars.len() < len {
        if let Some(&c) = pool.choose(&mut rng) {
            chars.push(c);
        }
    }

    chars.shuffle(&mut rng);

    Ok(String::from_utf8(chars).unwrap_or_default())
}

// ---------------------------------------------------------------------------
// Recycle Bin Inspector & Empty Action (#7)
// ---------------------------------------------------------------------------

#[derive(Serialize, Clone, Debug)]
pub struct RecycleBinInfo {
    pub bytes: u64,
    pub items: u64,
}

#[cfg(windows)]
fn recycle_bin_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();
    let sys_drive = std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into());
    let primary = PathBuf::from(format!("{}\\$Recycle.Bin", sys_drive.trim_end_matches('\\')));
    if primary.is_dir() {
        roots.push(primary);
    }
    let disks = sysinfo::Disks::new_with_refreshed_list();
    for d in disks.list() {
        let candidate = d.mount_point().join("$Recycle.Bin");
        if candidate.is_dir()
            && !roots
                .iter()
                .any(|r| r.to_string_lossy().eq_ignore_ascii_case(&candidate.to_string_lossy()))
        {
            roots.push(candidate);
        }
    }
    roots
}

#[cfg(not(windows))]
fn recycle_bin_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();
    if let Some(h) = dirs::home_dir() {
        let mac_trash = h.join(".Trash");
        if mac_trash.is_dir() {
            roots.push(mac_trash);
        }
        let linux_trash = h.join(".local/share/Trash/files");
        if linux_trash.is_dir() {
            roots.push(linux_trash);
        }
    }
    roots
}

pub fn scan_recycle_bin_blocking() -> RecycleBinInfo {
    let mut bytes = 0u64;
    let mut items = 0u64;

    for root in recycle_bin_roots() {
        for entry in walkdir::WalkDir::new(&root)
            .follow_links(false)
            .min_depth(1)
            .max_depth(6)
            .into_iter()
            .filter_entry(|e| !safety::is_link_like(e))
            .flatten()
        {
            let name = entry.file_name().to_string_lossy();
            if name.eq_ignore_ascii_case("desktop.ini") {
                continue;
            }
            if entry.file_type().is_file() {
                if let Ok(md) = entry.metadata() {
                    bytes += md.len();
                    if !name.starts_with("$I") {
                        items += 1;
                    }
                }
            } else if entry.file_type().is_dir() && name.starts_with("$R") {
                items += 1;
            }
        }
    }

    RecycleBinInfo { bytes, items }
}

#[tauri::command]
pub async fn recycle_bin_info() -> AppResult<RecycleBinInfo> {
    tauri::async_runtime::spawn_blocking(scan_recycle_bin_blocking)
        .await
        .map_err(join_err)
}

#[tauri::command]
pub async fn empty_recycle_bin(state: State<'_, AppState>) -> AppResult<u64> {
    state.licensing.require_active().await?;
    tauri::async_runtime::spawn_blocking(|| {
        let before = scan_recycle_bin_blocking();
        let mut freed = 0u64;

        for root in recycle_bin_roots() {
            let Ok(entries) = std::fs::read_dir(&root) else {
                continue;
            };
            #[cfg(windows)]
            for sid_entry in entries.flatten() {
                let sid_path = sid_entry.path();
                if !sid_path.is_dir() {
                    continue;
                }
                let Ok(children) = std::fs::read_dir(&sid_path) else {
                    continue;
                };
                for child in children.flatten() {
                    let cpath = child.path();
                    let cname = child.file_name().to_string_lossy().into_owned();
                    if cname.eq_ignore_ascii_case("desktop.ini") {
                        continue;
                    }
                    freed += clean_file_or_dir(&cpath);
                }
            }
            #[cfg(not(windows))]
            for child in entries.flatten() {
                let cpath = child.path();
                let cname = child.file_name().to_string_lossy().into_owned();
                if cname.eq_ignore_ascii_case(".DS_Store") {
                    continue;
                }
                freed += clean_file_or_dir(&cpath);
            }
        }

        Ok(freed.max(before.bytes))
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn pick_folder(title: Option<String>) -> AppResult<Option<String>> {
    tauri::async_runtime::spawn_blocking(move || {
        let prompt = title.unwrap_or_else(|| "Select a folder".to_string());
        #[cfg(target_os = "windows")]
        {
            use std::os::windows::process::CommandExt;
            const CREATE_NO_WINDOW: u32 = 0x08000000;
            let script = "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.FolderBrowserDialog; $f.Description = $env:SWEEPR_PROMPT; $f.ShowNewFolderButton = $true; if ($f.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write($f.SelectedPath) }";
            let out = std::process::Command::new(crate::safety::system_powershell_path())
                .env("SWEEPR_PROMPT", &prompt)
                .args(["-NoProfile", "-NonInteractive", "-STA", "-Command", script])
                .creation_flags(CREATE_NO_WINDOW)
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
        #[cfg(target_os = "macos")]
        {
            let safe_prompt: String = prompt
                .chars()
                .filter(|c| c.is_alphanumeric() || matches!(c, ' ' | '-' | '_' | '.' | ':' | '?'))
                .take(80)
                .collect();
            let script = format!("POSIX path of (choose folder with prompt \"{}\")", safe_prompt);
            let out = std::process::Command::new("osascript")
                .args(["-e", &script])
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
        #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
        {
            let out = std::process::Command::new("zenity")
                .args(["--file-selection", "--directory", "--title", &prompt])
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn pick_file(title: Option<String>) -> AppResult<Option<String>> {
    tauri::async_runtime::spawn_blocking(move || {
        let prompt = title.unwrap_or_else(|| "Select a file".to_string());
        #[cfg(target_os = "windows")]
        {
            use std::os::windows::process::CommandExt;
            const CREATE_NO_WINDOW: u32 = 0x08000000;
            let script = "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.OpenFileDialog; $f.Title = $env:SWEEPR_PROMPT; if ($f.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write($f.FileName) }";
            let out = std::process::Command::new(crate::safety::system_powershell_path())
                .env("SWEEPR_PROMPT", &prompt)
                .args(["-NoProfile", "-NonInteractive", "-STA", "-Command", script])
                .creation_flags(CREATE_NO_WINDOW)
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
        #[cfg(target_os = "macos")]
        {
            let safe_prompt: String = prompt
                .chars()
                .filter(|c| c.is_alphanumeric() || matches!(c, ' ' | '-' | '_' | '.' | ':' | '?'))
                .take(80)
                .collect();
            let script = format!("POSIX path of (choose file with prompt \"{}\")", safe_prompt);
            let out = std::process::Command::new("osascript")
                .args(["-e", &script])
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
        #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
        {
            let out = std::process::Command::new("zenity")
                .args(["--file-selection", "--title", &prompt])
                .output();
            if let Ok(o) = out {
                let path = String::from_utf8_lossy(&o.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            }
            Ok(None)
        }
    })
    .await
    .map_err(join_err)?
}

#[tauri::command]
pub async fn scan_stale_dev_artifacts(
    state: State<'_, AppState>,
    custom_roots: Option<Vec<String>>,
    min_inactive_days: Option<u64>,
) -> AppResult<scanner::StaleDevArtifactsReport> {
    let exclusions = safety::load_exclusions(&state.data_dir);
    let days = scanner::clamp_min_inactive_days(min_inactive_days);
    let roots: Vec<PathBuf> = match custom_roots {
        Some(list) if !list.is_empty() => {
            let valid: Vec<PathBuf> = list
                .into_iter()
                .map(|s| PathBuf::from(s.trim()))
                .filter(|p| p.is_absolute() && p.is_dir())
                .collect();
            if valid.is_empty() {
                return Err(AppError::Other(
                    "Selected path is not an accessible folder.".into(),
                ));
            }
            valid
        }
        _ => scanner::default_dev_project_roots(),
    };
    tauri::async_runtime::spawn_blocking(move || {
        scanner::scan_stale_dev_artifacts_in(&roots, &exclusions, days)
    })
    .await
    .map_err(join_err)
}

#[tauri::command]
pub fn reveal_in_folder(path: String) -> AppResult<()> {
    let p = PathBuf::from(path.trim());
    if !p.is_absolute() {
        return Err(AppError::Other("Expected an absolute path.".into()));
    }
    let md = std::fs::symlink_metadata(&p)
        .map_err(|_| AppError::NotFound(format!("Path does not exist: {path}")))?;
    if crate::safety::metadata_is_link_like(&md) {
        return Err(AppError::Other(
            "Refusing to reveal a symlink or reparse point.".into(),
        ));
    }
    let canon = std::fs::canonicalize(&p)
        .map_err(|_| AppError::NotFound(format!("Path does not exist: {path}")))?;
    if tauri_plugin_opener::reveal_item_in_dir(&canon).is_err() {
        let dir = if canon.is_dir() {
            canon.as_path()
        } else {
            canon.parent().unwrap_or(canon.as_path())
        };
        tauri_plugin_opener::open_path(dir, None::<&str>)
            .map_err(|e| AppError::Other(format!("Could not open folder: {e}")))?;
    }
    Ok(())
}

/// Checks whether SWEEPR Cleaner has macOS Full Disk Access (FDA) by testing read access
/// to TCC-protected directories (`~/Library/Safari` or `~/.Trash`). Always returns `true` on Windows/Linux.
#[tauri::command]
pub fn check_macos_full_disk_access() -> bool {
    #[cfg(target_os = "macos")]
    {
        if let Some(home) = dirs::home_dir() {
            let safari = home.join("Library/Safari");
            let trash = home.join(".Trash");
            return std::fs::read_dir(&safari).is_ok() || std::fs::read_dir(&trash).is_ok();
        }
        return false;
    }
    #[cfg(not(target_os = "macos"))]
    {
        true
    }
}

/// Opens macOS System Settings -> Privacy & Security -> Full Disk Access pane.
#[tauri::command]
pub fn open_macos_fda_settings() -> AppResult<()> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles")
            .status()
            .map_err(|e| AppError::Other(format!("Could not open System Settings: {e}")))?;
    }
    Ok(())
}

/// Consumes and returns any `--scan-dir <PATH>` passed at GUI launch (at most once).
#[tauri::command]
pub fn take_initial_scan_dir(state: State<'_, AppState>) -> Option<String> {
    let mut guard = state.initial_scan_dir.lock().unwrap_or_else(|e| e.into_inner());
    guard.take()
}

pub fn normalize_exe_path_for_shell(exe: &Path) -> String {
    let s = exe.to_string_lossy();
    s.strip_prefix(r"\\?\").unwrap_or(&s).to_string()
}

pub fn build_explorer_scan_command(exe: &Path) -> String {
    format!("\"{}\" --scan-dir \"%1\"", normalize_exe_path_for_shell(exe))
}

pub fn build_explorer_icon_value(exe: &Path) -> String {
    format!("\"{}\",0", normalize_exe_path_for_shell(exe))
}

#[cfg(target_os = "windows")]
const EXPLORER_SCAN_KEY: &str = r"Software\Classes\Directory\shell\SWEEPRScan";

#[tauri::command]
pub fn get_explorer_context_menu_enabled() -> bool {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::HKEY_CURRENT_USER;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let Ok(verb_key) = hkcu.open_subkey(EXPLORER_SCAN_KEY) else {
            return false;
        };
        if verb_key.get_raw_value("LegacyDisable").is_ok() {
            return false;
        }
        let Ok(cmd_key) = verb_key.open_subkey("command") else {
            return false;
        };
        cmd_key
            .get_value::<String, _>("")
            .map(|v| !v.trim().is_empty())
            .unwrap_or(false)
    }
    #[cfg(not(target_os = "windows"))]
    {
        false
    }
}

#[tauri::command]
pub fn set_explorer_context_menu_enabled(enabled: bool) -> AppResult<bool> {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::{HKEY_CURRENT_USER, KEY_READ, KEY_WRITE};
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if enabled {
            let exe = std::env::current_exe()
                .map_err(|e| AppError::Other(format!("Could not locate executable path: {e}")))?;
            let (verb_key, _) = hkcu
                .create_subkey(EXPLORER_SCAN_KEY)
                .map_err(|e| AppError::Other(format!("Could not write Explorer context menu key: {e}")))?;
            let _ = verb_key.delete_value("LegacyDisable");
            verb_key
                .set_value("", &"Scan with SWEEPR")
                .map_err(|e| AppError::Other(format!("Could not set Explorer verb label: {e}")))?;
            verb_key
                .set_value("MUIVerb", &"Scan with SWEEPR")
                .map_err(|e| AppError::Other(format!("Could not set Explorer MUIVerb: {e}")))?;
            verb_key
                .set_value("Icon", &build_explorer_icon_value(&exe))
                .map_err(|e| AppError::Other(format!("Could not set Explorer icon: {e}")))?;
            let (cmd_key, _) = verb_key
                .create_subkey("command")
                .map_err(|e| AppError::Other(format!("Could not write Explorer command subkey: {e}")))?;
            cmd_key
                .set_value("", &build_explorer_scan_command(&exe))
                .map_err(|e| AppError::Other(format!("Could not set Explorer command value: {e}")))?;
        } else if let Ok(shell_key) = hkcu.open_subkey_with_flags(
            r"Software\Classes\Directory\shell",
            KEY_READ | KEY_WRITE,
        ) {
            let _ = shell_key.delete_subkey_all("SWEEPRScan");
        }
        Ok(get_explorer_context_menu_enabled())
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = enabled;
        Err(AppError::Other(
            "Windows File Explorer context menu integration is only supported on Windows.".into(),
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn password_generator_meets_constraints() {
        let p = generate_strong_password(20, true).unwrap();
        assert_eq!(p.len(), 20);
        assert!(p.chars().any(|c| c.is_ascii_uppercase()));
        assert!(p.chars().any(|c| c.is_ascii_lowercase()));
        assert!(p.chars().any(|c| c.is_ascii_digit()));
        assert!(p.chars().any(|c| !c.is_ascii_alphanumeric()));

        let p2 = generate_strong_password(20, true).unwrap();
        assert_ne!(p, p2);

        let clamped_short = generate_strong_password(2, false).unwrap();
        assert_eq!(clamped_short.len(), 8);
        assert!(clamped_short.chars().all(|c| c.is_ascii_alphanumeric()));
    }

    #[test]
    fn cookie_allowlist_normalizes_and_persists() {
        let dir = std::env::temp_dir().join(format!("sweepr-cookies-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let defaults = load_cookie_allowlist_from(&dir);
        assert!(defaults.contains(&"google.com".to_string()));

        let saved = save_cookie_allowlist_to(
            &dir,
            vec!["https://Example.com/login".into(), "github.com".into(), "example.com".into()],
        )
        .unwrap();
        assert_eq!(saved, vec!["example.com".to_string(), "github.com".to_string()]);
        let reloaded = load_cookie_allowlist_from(&dir);
        assert_eq!(reloaded, saved);

        // Security regression: normalize_domain strictly rejects invalid characters and SQL injection attempts
        assert_eq!(normalize_domain("evil.com'--"), None);
        assert_eq!(normalize_domain("bad_domain.com%"), None);
        assert_eq!(normalize_domain("-leading.com"), None);
        assert_eq!(normalize_domain("trailing-.com"), None);
        assert_eq!(normalize_domain("foo..bar.com"), None);
        assert_eq!(normalize_domain("https://Valid-Domain.123.com/path"), Some("valid-domain.123.com".to_string()));

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn cleaning_history_and_sqlite_compactor_work() {
        let dir = std::env::temp_dir().join(format!("sweepr-cmd-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        append_cleaning_history_pub(
            &dir,
            CleanHistoryEntry {
                id: "h_1".into(),
                timestamp: 1700000000,
                bytes_freed: 10240,
                files_removed: 4,
                categories: vec!["system_temp".into()],
                mode: "Sweepr Quarantine (7d undo)".into(),
            },
        )
        .unwrap();
        let history = load_cleaning_history(&dir);
        assert_eq!(history.len(), 1);
        assert_eq!(history[0].bytes_freed, 10240);

        // Test SQLite temporary journal compactor: preserves active companion files
        // whose parent DB exists on disk, while removing orphaned -wal/-journal files
        let prof = dir.join("browser_profile");
        std::fs::create_dir_all(&prof).unwrap();
        std::fs::write(prof.join("History"), vec![b'1'; 500]).unwrap();
        std::fs::write(prof.join("History-journal"), vec![b'2'; 150]).unwrap();
        std::fs::write(prof.join("OrphanDb-journal"), vec![b'2'; 300]).unwrap();
        std::fs::write(prof.join("Cookies-wal"), vec![b'3'; 200]).unwrap();
        let reclaimed = compact_sqlite_dir(&prof);
        assert_eq!(reclaimed, 500);
        assert!(prof.join("History").exists());
        assert!(prof.join("History-journal").exists());
        assert!(!prof.join("OrphanDb-journal").exists());
        assert!(!prof.join("Cookies-wal").exists());

        // Test browser extension i18n message resolution
        let ext_ver = dir.join("ext_1.0");
        std::fs::create_dir_all(ext_ver.join("_locales").join("en")).unwrap();
        std::fs::write(
            ext_ver.join("_locales").join("en").join("messages.json"),
            r#"{"extName": {"message": "uBlock Origin"}}"#,
        )
        .unwrap();
        assert_eq!(
            resolve_extension_msg(&ext_ver, "__MSG_extName__"),
            Some("uBlock Origin".to_string())
        );

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn sha1_digest_and_version_helpers_are_accurate() {
        let digest = sha1_digest(b"password");
        let hex: String = digest.iter().map(|b| format!("{b:02X}")).collect();
        assert_eq!(hex, "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");

        assert!(is_newer_version("0.2.0", "0.1.0"));
        assert!(is_newer_version("v1.0.1", "1.0.0"));
        assert!(!is_newer_version("0.1.0", "0.1.0"));
        assert!(!is_newer_version("0.0.9", "0.1.0"));

        assert_eq!(
            normalize_sha256_hex("SHA256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"),
            Some("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef".to_string())
        );
        assert!(normalize_sha256_hex("invalid").is_none());
        assert!(is_trusted_update_url(
            "https://sweeprcleaner.com/download?platform=windows",
            "https://sweeprcleaner.com"
        ));
        assert!(is_trusted_update_url(
            "https://github.com/BenCook1996/sweepr-desktop/releases/download/v1.0.0/SWEEPR.exe",
            "https://sweeprcleaner.com"
        ));
        assert!(!is_trusted_update_url(
            "https://evil.example.com/setup.exe",
            "https://sweeprcleaner.com"
        ));
        assert!(!is_trusted_update_url(
            "https://sweeprcleaner.com.attacker.com/setup.exe",
            "https://sweeprcleaner.com"
        ));
        assert!(!is_trusted_update_url(
            "https://sweeprcleaner.com@attacker.com/setup.exe",
            "https://sweeprcleaner.com"
        ));
        assert!(!is_trusted_update_url(
            "https://objects.githubusercontent.com/github-production-release-asset/evil.exe",
            "https://sweeprcleaner.com"
        ));
        assert!(!is_trusted_update_url(
            "https://github.com/otheruser/sweepr-desktop/releases/download/v1.0.0/SWEEPR.exe",
            "https://sweeprcleaner.com"
        ));
    }

    #[test]
    fn ui_preferences_default_to_light_and_persist_changes() {
        let dir = std::env::temp_dir().join(format!("sweepr-prefs-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);

        // Fresh install defaults to light mode, English, expanded sidebar, 5 GB quarantine budget, Zero-Telemetry ON
        let initial = load_ui_preferences(&dir);
        assert_eq!(initial.theme, "light");
        assert_eq!(initial.language, "en");
        assert!(!initial.sidebar_collapsed);
        assert_eq!(initial.quarantine_budget_bytes, cleaner::QUARANTINE_DEFAULT_BUDGET_BYTES);
        assert!(!initial.telemetry_enabled);
        assert!(!is_telemetry_enabled(&dir));

        // User switches to dark mode, German, collapsed sidebar, 8 GB quarantine, telemetry enabled -> persisted on disk
        let eight_gb = 8 * 1024 * 1024 * 1024;
        let updated = save_ui_preferences_to(
            &dir,
            &UiPreferences {
                theme: "dark".into(),
                language: "de".into(),
                sidebar_collapsed: true,
                quarantine_budget_bytes: eight_gb,
                telemetry_enabled: true,
            },
        )
        .unwrap();
        assert_eq!(updated.theme, "dark");
        assert_eq!(updated.language, "de");
        assert!(updated.sidebar_collapsed);
        assert_eq!(updated.quarantine_budget_bytes, eight_gb);
        assert!(updated.telemetry_enabled);
        assert!(is_telemetry_enabled(&dir));

        // Quarantine budget clamps cleanly to [2 GB, 10 GB]
        let clamped_low = save_ui_preferences_to(
            &dir,
            &UiPreferences {
                quarantine_budget_bytes: 128,
                ..updated.clone()
            },
        )
        .unwrap();
        assert_eq!(clamped_low.quarantine_budget_bytes, cleaner::QUARANTINE_MIN_BUDGET_BYTES);

        let clamped_high = save_ui_preferences_to(
            &dir,
            &UiPreferences {
                quarantine_budget_bytes: 100 * 1024 * 1024 * 1024,
                ..updated.clone()
            },
        )
        .unwrap();
        assert_eq!(clamped_high.quarantine_budget_bytes, cleaner::QUARANTINE_MAX_BUDGET_BYTES);

        // Re-opening the app loads the saved preferences from disk
        let reopened = load_ui_preferences(&dir);
        assert_eq!(reopened, clamped_high);

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn free_clean_is_unlimited_routes_to_trash_and_rejects_pro_rules() {
        let dir = std::env::temp_dir().join(format!("sweepr-free-unlimited-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let data_dir = dir.join("data");
        let local_data_dir = dir.join("local_data");
        let temp_root = dir.join("temp_files");
        std::fs::create_dir_all(&data_dir).unwrap();
        std::fs::create_dir_all(&local_data_dir).unwrap();
        std::fs::create_dir_all(&temp_root).unwrap();

        // 1. Pro rule (`free: false`) is rejected with PaymentRequired for unlicensed users.
        let pro_rule = rules::Rule {
            id: "shader_cache".into(),
            name: "Gaming Shaders".into(),
            description: "Pro rule".into(),
            group: rules::Group::System,
            roots: vec![temp_root.clone()],
            file_targets: Vec::new(),
            min_age_hours: 0,
            free: false,
        };
        assert!(matches!(
            execute_free_clean(&[pro_rule.clone()], vec!["shader_cache".into()], &data_dir, &local_data_dir),
            Err(AppError::PaymentRequired)
        ));

        // 2. Mixed selection `[free, pro]` is rejected with PaymentRequired.
        let free_rule = rules::Rule {
            id: "chrome".into(),
            name: "Google Chrome cache".into(),
            description: "Free browser cache rule".into(),
            group: rules::Group::Browsers,
            roots: vec![temp_root.clone()],
            file_targets: Vec::new(),
            min_age_hours: 0,
            free: true,
        };
        assert!(matches!(
            execute_free_clean(
                &[free_rule.clone(), pro_rule],
                vec!["chrome".into(), "shader_cache".into()],
                &data_dir,
                &local_data_dir,
            ),
            Err(AppError::PaymentRequired)
        ));

        // 3. Even if prior usage exceeds the old 500 MB cap, free clean is NOT capped or rejected!
        save_free_allowance(
            &local_data_dir,
            &FreeAllowanceRecord {
                used_bytes: 900 * 1024 * 1024,
                files_cleaned: 42,
                updated_at: 1700000000,
            },
        )
        .unwrap();
        let pre_status = compute_free_allowance_status(&load_free_allowance(&local_data_dir));
        assert!(!pre_status.exhausted);
        assert!(pre_status.unlimited);
        assert_eq!(pre_status.limit_bytes, 0);
        assert_eq!(pre_status.remaining_bytes, 0);

        std::fs::write(temp_root.join("cache_1.tmp"), vec![b'x'; 1024]).unwrap();
        std::fs::write(temp_root.join("cache_2.tmp"), vec![b'y'; 2048]).unwrap();

        let reports = execute_free_clean(
            std::slice::from_ref(&free_rule),
            vec!["chrome".into()],
            &data_dir,
            &local_data_dir,
        )
        .expect("unlimited free clean should never fail with PaymentRequired");
        assert_eq!(reports.len(), 1);
        assert!(reports[0].moved_to_trash, "Free clean must route to OS Recycle Bin / Trash");
        assert_eq!(reports[0].quarantined_count, 0, "7-Day Quarantine stays Pro-only");
        assert!(cleaner::list_quarantine_entries(&data_dir).is_empty());

        if reports[0].files_removed == 2 {
            assert_eq!(reports[0].bytes_freed, 3072);
            let after = compute_free_allowance_status(&load_free_allowance(&local_data_dir));
            assert!(!after.exhausted);
            assert!(after.unlimited);
            assert_eq!(after.used_bytes, 900 * 1024 * 1024 + 3072);
            assert_eq!(after.files_cleaned, 44);
        }

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn telemetry_gate_blocks_dispatch_when_disabled() {
        let dir = std::env::temp_dir().join(format!("sweepr-telemetry-gate-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // Default is Zero-Telemetry ON (`telemetry_enabled == false`)
        assert!(!is_telemetry_enabled(&dir));
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        let res = rt
            .block_on(dispatch_telemetry_event_with_dir(
                "http://127.0.0.1:1",
                "dev_1",
                "0.1.0",
                "app_installed",
                None,
                Some(&dir),
            ))
            .unwrap();
        assert_eq!(res.get("ok").and_then(|v| v.as_bool()), Some(false));
        assert_eq!(res.get("skipped").and_then(|v| v.as_str()), Some("zero_telemetry"));

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn free_clean_licensing_resolution_skips_network_when_unactivated_or_zero_telemetry() {
        use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
        use std::sync::Arc;

        let dir = std::env::temp_dir().join(format!("sweepr-free-nonet-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        listener.set_nonblocking(true).unwrap();

        let hits = Arc::new(AtomicUsize::new(0));
        let stop = Arc::new(AtomicBool::new(false));
        let hits_bg = Arc::clone(&hits);
        let stop_bg = Arc::clone(&stop);
        let handle = std::thread::spawn(move || {
            while !stop_bg.load(Ordering::Relaxed) {
                match listener.accept() {
                    Ok(_) => {
                        hits_bg.fetch_add(1, Ordering::SeqCst);
                    }
                    Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                        std::thread::sleep(std::time::Duration::from_millis(10));
                    }
                    Err(_) => break,
                }
            }
        });

        let lic = crate::licensing::Licensing::new_with_api_for_test(dir.clone(), format!("http://{addr}"));
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();

        // 1. Default Zero-Telemetry + unactivated => all_free resolves to Ok(false) with 0 network calls
        assert!(!rt.block_on(resolve_clean_is_licensed(&lic, &dir, true)).unwrap());
        assert_eq!(hits.load(Ordering::SeqCst), 0);

        // 2. Pro category when unactivated + Zero-Telemetry => PaymentRequired with 0 network calls
        assert!(matches!(
            rt.block_on(resolve_clean_is_licensed(&lic, &dir, false)),
            Err(AppError::PaymentRequired)
        ));
        assert_eq!(hits.load(Ordering::SeqCst), 0);

        // 3. Even with telemetry_enabled=true, unactivated Free user without local account makes 0 calls for all_free
        save_ui_preferences_to(
            &dir,
            &UiPreferences {
                telemetry_enabled: true,
                ..UiPreferences::default()
            },
        )
        .unwrap();
        assert!(!rt.block_on(resolve_clean_is_licensed(&lic, &dir, true)).unwrap());
        assert_eq!(hits.load(Ordering::SeqCst), 0);

        stop.store(true, Ordering::Relaxed);
        let _ = handle.join();
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn explorer_scan_command_quotes_exe_and_strips_verbatim_prefix() {
        let verbatim = Path::new(r"\\?\C:\Program Files\SWEEPR Cleaner\sweepr.exe");
        assert_eq!(
            normalize_exe_path_for_shell(verbatim),
            r"C:\Program Files\SWEEPR Cleaner\sweepr.exe"
        );
        assert_eq!(
            build_explorer_scan_command(verbatim),
            r#""C:\Program Files\SWEEPR Cleaner\sweepr.exe" --scan-dir "%1""#
        );
        assert_eq!(
            build_explorer_icon_value(verbatim),
            r#""C:\Program Files\SWEEPR Cleaner\sweepr.exe",0"#
        );
    }

    #[test]
    fn concurrent_cleaning_history_and_exclusions_are_serialized_without_data_loss() {
        use std::sync::{Arc, Barrier};

        let dir = std::env::temp_dir().join(format!("sweepr-cmd-concurrent-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // 1. 8 threads on Barrier calling append_cleaning_history_pub -> all 8 entries preserved
        let threads = 8usize;
        let barrier = Arc::new(Barrier::new(threads));
        let mut handles = Vec::with_capacity(threads);
        for t in 0..threads {
            let d = dir.clone();
            let b = Arc::clone(&barrier);
            handles.push(std::thread::spawn(move || {
                b.wait();
                append_cleaning_history_pub(
                    &d,
                    CleanHistoryEntry {
                        id: format!("h_{t}"),
                        timestamp: 1764000000 + t as u64,
                        bytes_freed: 1024 * (t as u64 + 1),
                        files_removed: t as u64 + 1,
                        categories: vec![format!("cat_{t}")],
                        mode: "Concurrent Test".into(),
                    },
                )
                .expect("append_cleaning_history_pub must succeed under concurrent lock");
            }));
        }
        for h in handles {
            h.join().expect("history thread panicked");
        }
        let history = load_cleaning_history(&dir);
        assert_eq!(history.len(), threads, "All 8 concurrent cleaning history entries must be retained");
        for t in 0..threads {
            let id = format!("h_{t}");
            assert!(history.iter().any(|e| e.id == id), "Missing history entry {id}");
        }

        // 2. 8 threads on Barrier calling add_exclusion_to -> all 8 exclusions preserved,
        //    then 8 threads on Barrier calling remove_exclusion_from -> 0 remaining
        let add_barrier = Arc::new(Barrier::new(threads));
        let mut add_handles = Vec::with_capacity(threads);
        let paths: Vec<String> = (0..threads)
            .map(|t| dir.join(format!("excluded_folder_{t}")).to_string_lossy().into_owned())
            .collect();
        for p in &paths {
            let d = dir.clone();
            let b = Arc::clone(&add_barrier);
            let p_clone = p.clone();
            add_handles.push(std::thread::spawn(move || {
                b.wait();
                add_exclusion_to(&d, &p_clone).expect("add_exclusion_to must succeed under concurrent lock");
            }));
        }
        for h in add_handles {
            h.join().expect("add_exclusion thread panicked");
        }
        let exclusions = list_exclusions_from(&dir);
        assert_eq!(exclusions.len(), threads, "All 8 concurrent exclusions must be retained");

        let rm_barrier = Arc::new(Barrier::new(threads));
        let mut rm_handles = Vec::with_capacity(threads);
        for p in &paths {
            let d = dir.clone();
            let b = Arc::clone(&rm_barrier);
            let p_clone = p.clone();
            rm_handles.push(std::thread::spawn(move || {
                b.wait();
                remove_exclusion_from(&d, &p_clone).expect("remove_exclusion_from must succeed under concurrent lock");
            }));
        }
        for h in rm_handles {
            h.join().expect("remove_exclusion thread panicked");
        }
        let remaining_exclusions = list_exclusions_from(&dir);
        assert!(
            remaining_exclusions.is_empty(),
            "Concurrent remove_exclusion_from must leave 0 exclusions, found {:?}",
            remaining_exclusions
        );

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn concurrent_ui_preferences_and_cookie_allowlist_writes_remain_atomic_and_consistent() {
        use std::sync::{Arc, Barrier};

        let dir = std::env::temp_dir().join(format!("sweepr-prefs-cookies-concurrent-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // 1. Concurrent save_ui_preferences_to across 8 threads on Barrier + independent field updates
        let threads = 8usize;
        let barrier = Arc::new(Barrier::new(threads));
        let mut pref_handles = Vec::with_capacity(threads);
        for t in 0..threads {
            let d = dir.clone();
            let b = Arc::clone(&barrier);
            pref_handles.push(std::thread::spawn(move || {
                b.wait();
                save_ui_preferences_to(
                    &d,
                    &UiPreferences {
                        theme: if t % 2 == 0 { "dark".into() } else { "light".into() },
                        language: if t % 2 == 0 { "de".into() } else { "fr".into() },
                        sidebar_collapsed: t % 2 == 0,
                        quarantine_budget_bytes: ((t as u64 % 5) + 2) * 1024 * 1024 * 1024,
                        telemetry_enabled: false,
                    },
                )
                .expect("save_ui_preferences_to must succeed under concurrent lock");
            }));
        }
        for h in pref_handles {
            h.join().expect("save_ui_preferences_to thread panicked");
        }
        let prefs_raw = std::fs::read_to_string(ui_preferences_file(&dir)).expect("ui_preferences.json must exist");
        let parsed_prefs: UiPreferences =
            serde_json::from_str(&prefs_raw).expect("ui_preferences.json must remain valid JSON");
        assert!(parsed_prefs.theme == "dark" || parsed_prefs.theme == "light");

        // Independent field updates via update_ui_preferences_in must not clobber each other
        save_ui_preferences_to(&dir, &UiPreferences::default()).unwrap();
        let upd_barrier = Arc::new(Barrier::new(3));
        let h1 = {
            let d = dir.clone();
            let b = Arc::clone(&upd_barrier);
            std::thread::spawn(move || {
                b.wait();
                update_ui_preferences_in(&d, Some("dark".into()), None, None, None, None).unwrap();
            })
        };
        let h2 = {
            let d = dir.clone();
            let b = Arc::clone(&upd_barrier);
            std::thread::spawn(move || {
                b.wait();
                update_ui_preferences_in(&d, None, Some("es".into()), None, None, None).unwrap();
            })
        };
        let h3 = {
            let d = dir.clone();
            let b = Arc::clone(&upd_barrier);
            std::thread::spawn(move || {
                b.wait();
                update_ui_preferences_in(&d, None, None, Some(true), None, None).unwrap();
            })
        };
        h1.join().unwrap();
        h2.join().unwrap();
        h3.join().unwrap();
        let merged_prefs = load_ui_preferences(&dir);
        assert_eq!(merged_prefs.theme, "dark");
        assert_eq!(merged_prefs.language, "es");
        assert!(merged_prefs.sidebar_collapsed);

        // 2. Concurrent save_cookie_allowlist_to across 8 threads on Barrier
        let cookie_barrier = Arc::new(Barrier::new(threads));
        let mut cookie_handles = Vec::with_capacity(threads);
        for t in 0..threads {
            let d = dir.clone();
            let b = Arc::clone(&cookie_barrier);
            cookie_handles.push(std::thread::spawn(move || {
                b.wait();
                save_cookie_allowlist_to(
                    &d,
                    vec![format!("site{t}.example.com"), "github.com".into()],
                )
                .expect("save_cookie_allowlist_to must succeed under concurrent lock");
            }));
        }
        for h in cookie_handles {
            h.join().expect("cookie allowlist thread panicked");
        }
        let cookie_raw =
            std::fs::read_to_string(dir.join("cookie_allowlist.json")).expect("cookie_allowlist.json must exist");
        let parsed_cookies: Vec<String> =
            serde_json::from_str(&cookie_raw).expect("cookie_allowlist.json must remain valid JSON");
        assert_eq!(parsed_cookies.len(), 2);
        assert!(parsed_cookies.contains(&"github.com".to_string()));

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn list_browser_extensions_handles_non_ascii_utf8_folder_names_without_panic() {
        let dir = std::env::temp_dir().join(format!("sweepr-ext-utf8-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);

        // 1. Multi-byte UTF-8 straddling byte offset 8 ("ab_测试_ext": '试' occupies bytes 6..9)
        let ver_dir_1 = dir.join("ab_测试_ext").join("1.2.3");
        std::fs::create_dir_all(&ver_dir_1).unwrap();
        std::fs::write(
            ver_dir_1.join("manifest.json"),
            r#"{"name": "__MSG_missing__", "version": "1.2.3"}"#,
        )
        .unwrap();

        // 2. 4-byte astral emoji straddling byte offset 8 ("abcdef_🚀_ext": '🚀' occupies bytes 7..11)
        let ver_dir_2 = dir.join("abcdef_🚀_ext").join("2.0.0");
        std::fs::create_dir_all(&ver_dir_2).unwrap();
        std::fs::write(
            ver_dir_2.join("manifest.json"),
            r#"{"name": "__MSG_also_missing__", "version": "2.0.0"}"#,
        )
        .unwrap();

        // 3. Short multi-byte folder name (< 8 chars)
        let ver_dir_3 = dir.join("测试").join("0.1.0");
        std::fs::create_dir_all(&ver_dir_3).unwrap();
        std::fs::write(
            ver_dir_3.join("manifest.json"),
            r#"{"name": "__MSG_none__", "version": "0.1.0"}"#,
        )
        .unwrap();

        let mut out = Vec::new();
        collect_extensions_in_dir(&dir, "Chrome", &mut out);
        assert_eq!(out.len(), 3);

        let item1 = out.iter().find(|e| e.id == "ab_测试_ext").expect("ab_测试_ext missing");
        assert_eq!(item1.name, "Extension (ab_测试_ex)");

        let item2 = out.iter().find(|e| e.id == "abcdef_🚀_ext").expect("abcdef_🚀_ext missing");
        assert_eq!(item2.name, "Extension (abcdef_🚀)");

        let item3 = out.iter().find(|e| e.id == "测试").expect("测试 missing");
        assert_eq!(item3.name, "Extension (测试)");

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn enterprise_policy_enforces_prefs_telemetry_quarantine_and_updates() {
        use crate::licensing::EnterprisePolicy;

        // 1. Telemetry lock forces telemetry_enabled = false
        let mut prefs = UiPreferences {
            telemetry_enabled: true,
            quarantine_budget_bytes: 5 * 1024 * 1024 * 1024,
            ..UiPreferences::default()
        };
        let lock_policy = EnterprisePolicy {
            disable_telemetry: Some(true),
            quarantine_budget_gb: Some(8),
            ..EnterprisePolicy::default()
        };
        apply_enterprise_policy_to_prefs(&mut prefs, &lock_policy);
        assert!(!prefs.telemetry_enabled);
        assert_eq!(prefs.quarantine_budget_bytes, 8 * 1024 * 1024 * 1024);

        // 2. QuarantineBudgetGB = 0 sets budget to 0 and forces OS Trash routing
        let mut zero_prefs = UiPreferences {
            telemetry_enabled: true,
            quarantine_budget_bytes: 5 * 1024 * 1024 * 1024,
            ..UiPreferences::default()
        };
        let zero_q_policy = EnterprisePolicy {
            disable_telemetry: Some(false),
            quarantine_budget_gb: Some(0),
            ..EnterprisePolicy::default()
        };
        apply_enterprise_policy_to_prefs(&mut zero_prefs, &zero_q_policy);
        assert!(zero_prefs.telemetry_enabled);
        assert_eq!(zero_prefs.quarantine_budget_bytes, 0);
        assert!(effective_clean_use_trash(false, &zero_q_policy));
        assert!(!effective_clean_use_trash(false, &lock_policy));
        assert!(effective_clean_use_trash(true, &lock_policy));

        // 3. Out-of-range positive QuarantineBudgetGB values clamp to [2 GiB, 10 GiB] without overflow
        let mut low_prefs = UiPreferences::default();
        apply_enterprise_policy_to_prefs(
            &mut low_prefs,
            &EnterprisePolicy {
                quarantine_budget_gb: Some(1),
                ..EnterprisePolicy::default()
            },
        );
        assert_eq!(low_prefs.quarantine_budget_bytes, cleaner::QUARANTINE_MIN_BUDGET_BYTES);

        let mut high_prefs = UiPreferences::default();
        apply_enterprise_policy_to_prefs(
            &mut high_prefs,
            &EnterprisePolicy {
                quarantine_budget_gb: Some(u64::MAX),
                ..EnterprisePolicy::default()
            },
        );
        assert_eq!(high_prefs.quarantine_budget_bytes, cleaner::QUARANTINE_MAX_BUDGET_BYTES);

        // 4. Update policy guards block check_app_update & install_app_update when disable_updates == Some(true)
        let updates_blocked = EnterprisePolicy {
            disable_updates: Some(true),
            ..EnterprisePolicy::default()
        };
        let blocked_info = check_update_policy_with("0.1.0", &updates_blocked)
            .expect("disable_updates=true must return policy AppUpdateInfo");
        assert!(!blocked_info.update_available);
        assert_eq!(blocked_info.current_version, "0.1.0");
        assert_eq!(blocked_info.latest_version, "0.1.0");
        assert_eq!(blocked_info.min_version, "0.1.0");
        assert!(!blocked_info.force_update);
        assert_eq!(
            blocked_info.notes,
            "In-app updates are disabled by enterprise policy."
        );
        assert_eq!(blocked_info.url, "");
        assert_eq!(blocked_info.source, "policy");
        assert!(blocked_info.sha256.is_none());
        assert!(blocked_info.signature.is_none());
        assert!(blocked_info.signature_url.is_none());

        let err = ensure_updates_allowed_with(&updates_blocked)
            .expect_err("install_app_update guard must fail when disabled by policy");
        assert_eq!(
            err.to_string(),
            "In-app updates are disabled by enterprise policy."
        );

        let updates_allowed = EnterprisePolicy {
            disable_updates: Some(false),
            ..EnterprisePolicy::default()
        };
        assert!(check_update_policy_with("0.1.0", &updates_allowed).is_none());
        assert!(ensure_updates_allowed_with(&updates_allowed).is_ok());
    }
}



