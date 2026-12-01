//! Server-backed entitlement checks.
//!
//! The server decides whether a user is entitled. It returns a short-lived
//! Ed25519-signed token (compact JWS, alg=EdDSA) bound to this device. The app
//! embeds only the PUBLIC key, so it can verify but never mint tokens.
//! A valid cached token gives an offline grace period until it expires (≤72h).

use crate::error::{AppError, AppResult};
use aes_gcm::aead::Aead;
use aes_gcm::{Aes256Gcm, KeyInit, Nonce};
use base64::engine::general_purpose::{
    STANDARD as B64_STD, STANDARD_NO_PAD as B64_STD_NOPAD, URL_SAFE as B64_URL,
    URL_SAFE_NO_PAD as B64,
};
use base64::Engine;
use ed25519_dalek::{Signature, VerifyingKey};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tokio::sync::Mutex;

pub type LicenseError = AppError;

const DEFAULT_API: &str = "https://sweeprcleaner.com";
const DEFAULT_PUBKEY_B64: &str = "t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8";
/// Optional secondary Ed25519 public key for zero-downtime key rotation (`#32 JWT Rotation`).
const BACKUP_PUBKEY_B64: Option<&str> = option_env!("SWEEPR_LICENSE_BACKUP_PUBKEY");
/// Tolerate up to 1 hour of local CMOS / timezone / DST clock skew (`#19 Clock Skew`).
pub const CLOCK_SKEW_LEEWAY_SECS: u64 = 3600;
pub const PROJECT_ID: &str = "cleaner";

#[derive(Serialize, Deserialize, Clone)]
struct Account {
    account_id: String,
    refresh_token: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Claims {
    pub sub: String,
    pub device_id: String,
    #[serde(default)]
    pub project_id: Option<String>,
    pub status: String,
    pub plan: String,
    #[serde(default)]
    pub addons: Vec<String>,
    pub exp: u64,
    #[serde(default)]
    pub iat: u64,
}

#[derive(Serialize, Clone)]
pub struct LicenseStatus {
    pub active: bool,
    pub status: String,
    pub plan: Option<String>,
    pub addons: Vec<String>,
    pub expires_at: Option<u64>,
    pub offline: bool,
    pub dev_unlock: bool,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct QrChallengeResponse {
    pub challenge_id: String,
    pub poll_secret: String,
    pub approve_url: String,
    pub qr_svg: String,
    pub expires_at: u64,
    #[serde(default = "default_qr_ttl")]
    pub ttl_seconds: u64,
}

#[derive(Serialize, Clone)]
pub struct QrPollResult {
    pub status: String,
    pub license: Option<LicenseStatus>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct QrCreateTokenResponse {
    pub token: String,
    pub pair_url: String,
    pub qr_svg: String,
    pub expires_at: u64,
    #[serde(default = "default_qr_ttl")]
    pub ttl_seconds: u64,
    #[serde(default)]
    pub devices_used: usize,
    #[serde(default = "default_max_devices")]
    pub devices_max: usize,
}

fn default_qr_ttl() -> u64 {
    120
}

fn default_max_devices() -> usize {
    5
}

#[derive(Default)]
struct State {
    account: Option<Account>,
    token: Option<(String, Claims)>,
}

pub struct Licensing {
    api: String,
    api_ok: bool,
    data_dir: PathBuf,
    device_id: String,
    pubkey: Option<VerifyingKey>,
    backup_pubkey: Option<VerifyingKey>,
    http: reqwest::Client,
    state: Mutex<State>,
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

fn load_or_create_fallback_device_id(data_dir: &Path) -> String {
    use rand::RngCore;

    let fallback_path = data_dir.join("device_id.txt");
    if let Ok(existing) = std::fs::read_to_string(&fallback_path) {
        let trimmed = existing.trim();
        if trimmed.len() == 64 && trimmed.chars().all(|c| c.is_ascii_hexdigit()) {
            return trimmed.to_ascii_lowercase();
        }
    }

    let mut random_bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut random_bytes);
    let generated: String = random_bytes.iter().map(|b| format!("{b:02x}")).collect();

    let _ = std::fs::create_dir_all(data_dir);
    let _ = crate::safety::atomic_write(&fallback_path, generated.as_bytes());
    crate::safety::restrict_file_permissions(&fallback_path);
    generated
}

fn hardware_device_id(data_dir: &Path) -> String {
    let raw = match machine_uid::get() {
        Ok(uid) if !uid.trim().is_empty() => uid.trim().to_string(),
        _ => load_or_create_fallback_device_id(data_dir),
    };
    let mut h = Sha256::new();
    h.update(raw.as_bytes());
    h.update(b"sweepr-device-v1");
    h.finalize().iter().map(|b| format!("{b:02x}")).collect()
}

/// The verifying key is baked in at compile time. A runtime environment
/// override is honoured ONLY in debug builds: in release builds anyone could
/// otherwise launch the exe with their own key and a self-signed token.
fn load_pubkey() -> Option<VerifyingKey> {
    #[cfg(debug_assertions)]
    let b64 = option_env!("SWEEPR_LICENSE_PUBKEY")
        .map(str::to_string)
        .or_else(|| std::env::var("SWEEPR_LICENSE_PUBKEY").ok())
        .unwrap_or_else(|| DEFAULT_PUBKEY_B64.to_string());
    #[cfg(not(debug_assertions))]
    let b64 = option_env!("SWEEPR_LICENSE_PUBKEY")
        .unwrap_or(DEFAULT_PUBKEY_B64)
        .to_string();
    let bytes: [u8; 32] = B64.decode(b64.trim()).ok()?.try_into().ok()?;
    VerifyingKey::from_bytes(&bytes).ok()
}

fn load_backup_pubkey() -> Option<VerifyingKey> {
    let b64 = BACKUP_PUBKEY_B64?;
    let bytes: [u8; 32] = B64.decode(b64.trim()).ok()?.try_into().ok()?;
    VerifyingKey::from_bytes(&bytes).ok()
}

/// Licence server URL. Runtime override only in debug builds (see `load_pubkey`).
/// Checks `SWEEPR_CRM_URL` first (centralized multi-project CRM hub), then `SWEEPR_API_URL`.
fn load_api_url() -> String {
    #[cfg(debug_assertions)]
    let api = std::env::var("SWEEPR_CRM_URL")
        .ok()
        .filter(|s| !s.trim().is_empty())
        .or_else(|| std::env::var("SWEEPR_API_URL").ok().filter(|s| !s.trim().is_empty()))
        .or_else(|| option_env!("SWEEPR_CRM_URL").map(str::to_string))
        .or_else(|| option_env!("SWEEPR_API_URL").map(str::to_string));
    #[cfg(not(debug_assertions))]
    let api = option_env!("SWEEPR_CRM_URL")
        .or(option_env!("SWEEPR_API_URL"))
        .map(str::to_string);
    api.unwrap_or_else(|| DEFAULT_API.to_string()).trim_end_matches('/').to_string()
}

/// HTTPS is required, except for a local development server.
pub fn is_acceptable_api_url(url: &str) -> bool {
    let lower = url.trim().to_ascii_lowercase();
    if lower.starts_with("https://") {
        return lower.len() > "https://".len();
    }
    if let Some(rest) = lower.strip_prefix("http://") {
        let host_port = rest.split('/').next().unwrap_or("");
        if host_port.contains('@') {
            return false;
        }
        let host = if host_port.starts_with('[') {
            host_port.split(']').next().map(|h| format!("{h}]")).unwrap_or_default()
        } else {
            host_port.split(':').next().unwrap_or("").to_string()
        };
        return matches!(host.as_str(), "localhost" | "127.0.0.1" | "[::1]");
    }
    false
}

pub fn verify_binary_signature_with_key(
    key: &VerifyingKey,
    data: &[u8],
    sig_b64_or_hex: &str,
) -> Result<(), LicenseError> {
    let bad = |m: &str| AppError::License(m.to_string());
    let trimmed = sig_b64_or_hex.trim();
    if trimmed.is_empty() {
        return Err(bad("missing binary signature"));
    }
    let sig_bytes = if trimmed.len() == 128 && trimmed.chars().all(|c| c.is_ascii_hexdigit()) {
        (0..64)
            .map(|i| u8::from_str_radix(&trimmed[i * 2..i * 2 + 2], 16).ok())
            .collect::<Option<Vec<u8>>>()
            .ok_or_else(|| bad("invalid hex signature"))?
    } else {
        B64_STD
            .decode(trimmed)
            .or_else(|_| B64_STD_NOPAD.decode(trimmed))
            .or_else(|_| B64.decode(trimmed))
            .or_else(|_| B64_URL.decode(trimmed))
            .map_err(|_| bad("bad signature encoding"))?
    };
    let sig = Signature::from_slice(&sig_bytes).map_err(|_| bad("bad signature length"))?;
    key.verify_strict(data, &sig)
        .map_err(|_| bad("binary signature verification failed"))
}

#[allow(dead_code)]
pub fn verify_token(token: &str, key: &VerifyingKey, device_id: &str) -> AppResult<Claims> {
    verify_token_with_keys(token, key, None, device_id)
}

pub fn verify_token_with_keys(
    token: &str,
    primary_key: &VerifyingKey,
    backup_key: Option<&VerifyingKey>,
    device_id: &str,
) -> AppResult<Claims> {
    let bad = |m: &str| AppError::License(m.to_string());
    let mut parts = token.split('.');
    let (Some(h), Some(p), Some(s), None) = (parts.next(), parts.next(), parts.next(), parts.next()) else {
        return Err(bad("malformed token"));
    };
    let header: serde_json::Value =
        serde_json::from_slice(&B64.decode(h).map_err(|_| bad("bad header"))?)?;
    if header.get("alg").and_then(|v| v.as_str()) != Some("EdDSA") {
        return Err(bad("unexpected alg"));
    }
    let sig_bytes = B64.decode(s).map_err(|_| bad("bad signature encoding"))?;
    let sig = Signature::from_slice(&sig_bytes).map_err(|_| bad("bad signature"))?;
    let signing_input = format!("{h}.{p}");
    if primary_key.verify_strict(signing_input.as_bytes(), &sig).is_err() {
        if let Some(bk) = backup_key {
            bk.verify_strict(signing_input.as_bytes(), &sig)
                .map_err(|_| bad("signature verification failed"))?;
        } else {
            return Err(bad("signature verification failed"));
        }
    }

    let claims: Claims = serde_json::from_slice(&B64.decode(p).map_err(|_| bad("bad payload"))?)?;
    let now_ts = now();
    if claims.exp <= now_ts {
        return Err(bad("token expired"));
    }
    if claims.exp > now_ts + 72 * 3600 + CLOCK_SKEW_LEEWAY_SECS {
        return Err(bad("token lifetime exceeds maximum horizon"));
    }
    if claims.iat > now_ts + CLOCK_SKEW_LEEWAY_SECS {
        return Err(bad("future iat"));
    }
    if claims.device_id != device_id {
        return Err(bad("token issued for another device"));
    }
    if let Some(ref pid) = claims.project_id {
        let norm = pid.trim().to_ascii_lowercase();
        if !norm.is_empty() && norm != PROJECT_ID && norm != "all" {
            let has_bundle = claims
                .addons
                .iter()
                .any(|a| a.eq_ignore_ascii_case("sweepr_secure_bundle"));
            if !has_bundle {
                return Err(bad("token issued for a different SWEEPR product"));
            }
        }
    }
    if !matches!(claims.status.as_str(), "active" | "trialing") {
        return Err(AppError::PaymentRequired);
    }
    Ok(claims)
}

#[derive(Deserialize)]
struct EntitlementResponse {
    status: String,
    token: Option<String>,
    #[serde(default, rename = "disabledRules")]
    disabled_rules: Option<Vec<String>>,
}

#[derive(Deserialize)]
struct CheckoutResponse {
    #[serde(default)]
    activated: bool,
    #[serde(default)]
    requires_otp: bool,
    message: Option<String>,
    url: Option<String>,
    account_id: Option<String>,
    refresh_token: Option<String>,
    token: Option<String>,
}

#[derive(Serialize, Deserialize)]
struct SealedAccount {
    v: u8,
    ct: String,
    tag: String,
}

fn load_or_create_keystore_secret(data_dir: &Path) -> [u8; 32] {
    use rand::RngCore;
    let ks_path = data_dir.join(".keystore");
    if let Ok(raw) = std::fs::read(&ks_path) {
        if raw.len() == 32 {
            let mut key = [0u8; 32];
            key.copy_from_slice(&raw);
            return key;
        }
        if let Ok(s) = std::str::from_utf8(&raw) {
            if let Ok(decoded) = B64.decode(s.trim()) {
                if decoded.len() == 32 {
                    let mut key = [0u8; 32];
                    key.copy_from_slice(&decoded);
                    return key;
                }
            }
        }
    }
    let mut secret = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut secret);
    let _ = std::fs::create_dir_all(data_dir);
    let encoded = B64.encode(secret);
    let _ = crate::safety::atomic_write(&ks_path, encoded.as_bytes());
    crate::safety::restrict_file_permissions(&ks_path);
    secret
}

fn seal_aes_key(device_id: &str, local_secret: Option<&[u8; 32]>) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"sweepr-account-aes-gcm-v2:");
    h.update(device_id.as_bytes());
    if let Some(sec) = local_secret {
        h.update(b":ks:");
        h.update(sec);
    }
    h.finalize().into()
}

fn generate_nonce_12(_device_id: &str) -> [u8; 12] {
    use rand::RngCore;
    let mut nonce = [0u8; 12];
    rand::thread_rng().fill_bytes(&mut nonce);
    nonce
}

fn seal_keystream(device_id: &str, len: usize) -> Vec<u8> {
    let mut out = Vec::with_capacity(len);
    let mut counter = 0u32;
    while out.len() < len {
        let mut h = Sha256::new();
        h.update(b"sweepr-account-seal-v1:");
        h.update(device_id.as_bytes());
        h.update(counter.to_le_bytes());
        out.extend_from_slice(&h.finalize());
        counter += 1;
    }
    out.truncate(len);
    out
}

fn seal_mac(device_id: &str, ct: &[u8]) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"sweepr-account-mac-v1:");
    h.update(device_id.as_bytes());
    h.update(ct);
    h.finalize().into()
}

fn save_account(path: &std::path::Path, acc: &Account, device_id: &str) -> AppResult<()> {
    let plain = serde_json::to_vec(acc)?;
    let local_secret = path.parent().map(load_or_create_keystore_secret);
    let key_bytes = seal_aes_key(device_id, local_secret.as_ref());
    let cipher = Aes256Gcm::new_from_slice(&key_bytes)
        .map_err(|e| AppError::License(format!("cipher init error: {e}")))?;
    let nonce_bytes = generate_nonce_12(device_id);
    let nonce = Nonce::from_slice(&nonce_bytes);
    let ct = cipher
        .encrypt(nonce, plain.as_ref())
        .map_err(|e| AppError::License(format!("encrypt error: {e}")))?;
    let sealed = SealedAccount {
        v: 2,
        ct: B64.encode(&ct),
        tag: B64.encode(nonce_bytes),
    };
    crate::safety::atomic_write(path, &serde_json::to_vec(&sealed)?)?;
    crate::safety::restrict_file_permissions(path);
    Ok(())
}

fn load_account(path: &std::path::Path, device_id: &str) -> Option<Account> {
    let bytes = std::fs::read(path).ok()?;
    let local_secret = path.parent().map(load_or_create_keystore_secret);
    if let Ok(sealed) = serde_json::from_slice::<SealedAccount>(&bytes) {
        if sealed.v == 2 {
            let ct = B64.decode(sealed.ct.trim()).ok()?;
            let nonce_bytes = B64.decode(sealed.tag.trim()).ok()?;
            if nonce_bytes.len() == 12 {
                let nonce = Nonce::from_slice(&nonce_bytes);
                if let Some(ref sec) = local_secret {
                    let key_bytes = seal_aes_key(device_id, Some(sec));
                    if let Ok(cipher) = Aes256Gcm::new_from_slice(&key_bytes) {
                        if let Ok(plain) = cipher.decrypt(nonce, ct.as_ref()) {
                            if let Ok(acc) = serde_json::from_slice::<Account>(&plain) {
                                return Some(acc);
                            }
                        }
                    }
                }
                let legacy_key_bytes = seal_aes_key(device_id, None);
                let cipher = Aes256Gcm::new_from_slice(&legacy_key_bytes).ok()?;
                let plain = cipher.decrypt(nonce, ct.as_ref()).ok()?;
                let acc: Account = serde_json::from_slice(&plain).ok()?;
                let _ = save_account(path, &acc, device_id);
                return Some(acc);
            }
        } else if sealed.v == 1 {
            let ct = B64.decode(sealed.ct.trim()).ok()?;
            let tag = B64.decode(sealed.tag.trim()).ok()?;
            let expected = seal_mac(device_id, &ct);
            if tag.len() == expected.len() && tag.iter().zip(expected.iter()).fold(0u8, |acc, (a, b)| acc | (a ^ b)) == 0 {
                let ks = seal_keystream(device_id, ct.len());
                let plain: Vec<u8> = ct.iter().zip(ks.iter()).map(|(a, b)| a ^ b).collect();
                if let Ok(acc) = serde_json::from_slice::<Account>(&plain) {
                    // Transparently upgrade v1 XOR seal to v2 AES-256-GCM
                    let _ = save_account(path, &acc, device_id);
                    return Some(acc);
                }
            }
        }
    }
    // Backwards-compatible fallback for legacy plaintext account.json (upgrades on next write).
    if let Ok(acc) = serde_json::from_slice::<Account>(&bytes) {
        let _ = save_account(path, &acc, device_id);
        return Some(acc);
    }
    None
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ActivationTokenKind {
    PairingToken(String),
    EnterpriseJws(String),
}

pub fn normalize_policy_token(raw: Option<&str>) -> Option<String> {
    let trimmed = raw?.trim();
    let unquoted = trimmed
        .strip_prefix('"')
        .and_then(|s| s.strip_suffix('"'))
        .or_else(|| trimmed.strip_prefix('\'').and_then(|s| s.strip_suffix('\'')))
        .unwrap_or(trimmed)
        .trim();
    if unquoted.is_empty() {
        None
    } else {
        Some(unquoted.to_string())
    }
}

pub fn classify_activation_token(raw: &str) -> Option<ActivationTokenKind> {
    let token = normalize_policy_token(Some(raw))?;
    if let Some(idx) = token.find("ptk_") {
        let extracted = token[idx..]
            .split(|c: char| !c.is_ascii_alphanumeric() && c != '_' && c != '-')
            .next()
            .unwrap_or("");
        if extracted.starts_with("ptk_") && extracted.len() >= 24 {
            return Some(ActivationTokenKind::PairingToken(extracted.to_string()));
        }
    }
    let mut parts = token.split('.');
    if let (Some(h), Some(p), Some(s), None) = (parts.next(), parts.next(), parts.next(), parts.next()) {
        let is_b64url = |seg: &str| {
            !seg.is_empty()
                && seg
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '=')
        };
        if is_b64url(h) && is_b64url(p) && is_b64url(s) {
            return Some(ActivationTokenKind::EnterpriseJws(token));
        }
    }
    None
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct EnterprisePolicy {
    pub token: Option<String>,
    pub disable_telemetry: Option<bool>,
    pub disable_updates: Option<bool>,
    pub quarantine_budget_gb: Option<u64>,
    pub disable_scheduled_clean: Option<bool>,
}

#[allow(dead_code)]
fn parse_policy_bool_value(v: &serde_json::Value) -> Option<bool> {
    match v {
        serde_json::Value::Bool(b) => Some(*b),
        serde_json::Value::Number(n) => match n.as_u64() {
            Some(0) => Some(false),
            Some(1) => Some(true),
            _ => None,
        },
        _ => None,
    }
}

#[allow(dead_code)]
pub fn parse_macos_managed_prefs_json(raw: &str) -> EnterprisePolicy {
    let Ok(serde_json::Value::Object(map)) = serde_json::from_str::<serde_json::Value>(raw) else {
        return EnterprisePolicy::default();
    };

    let token = ["LicenseToken", "ActivationToken"]
        .iter()
        .find_map(|key| {
            map.get(*key)
                .and_then(|v| v.as_str())
                .and_then(|s| normalize_policy_token(Some(s)))
        });

    EnterprisePolicy {
        token,
        disable_telemetry: map.get("DisableTelemetry").and_then(parse_policy_bool_value),
        disable_updates: map.get("DisableUpdates").and_then(parse_policy_bool_value),
        quarantine_budget_gb: map.get("QuarantineBudgetGB").and_then(|v| v.as_u64()),
        disable_scheduled_clean: map
            .get("DisableScheduledClean")
            .and_then(parse_policy_bool_value),
    }
}

#[cfg(any(target_os = "macos", test))]
fn sanitize_macos_username(raw: &str) -> Option<&str> {
    let trimmed = raw.trim();
    if trimmed.is_empty()
        || trimmed == "."
        || trimmed == ".."
        || trimmed.contains('/')
        || trimmed.contains('\\')
        || trimmed.contains("..")
        || trimmed.contains('\0')
    {
        return None;
    }
    Some(trimmed)
}

#[cfg(any(target_os = "macos", test))]
fn merge_enterprise_policy(primary: &mut EnterprisePolicy, fallback: EnterprisePolicy) {
    if primary.token.is_none() {
        primary.token = fallback.token;
    }
    if primary.disable_telemetry.is_none() {
        primary.disable_telemetry = fallback.disable_telemetry;
    }
    if primary.disable_updates.is_none() {
        primary.disable_updates = fallback.disable_updates;
    }
    if primary.quarantine_budget_gb.is_none() {
        primary.quarantine_budget_gb = fallback.quarantine_budget_gb;
    }
    if primary.disable_scheduled_clean.is_none() {
        primary.disable_scheduled_clean = fallback.disable_scheduled_clean;
    }
}

#[cfg(windows)]
pub fn read_enterprise_policy() -> EnterprisePolicy {
    use winreg::enums::{HKEY_LOCAL_MACHINE, KEY_READ};
    use winreg::RegKey;

    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let Ok(key) = hklm.open_subkey_with_flags(r"Software\Policies\SWEEPRCleaner", KEY_READ) else {
        return EnterprisePolicy::default();
    };

    let mut policy = EnterprisePolicy::default();
    for name in ["LicenseToken", "ActivationToken"] {
        if let Ok(val) = key.get_value::<String, _>(name) {
            if let Some(norm) = normalize_policy_token(Some(&val)) {
                policy.token = Some(norm);
                break;
            }
        }
    }
    policy.disable_telemetry = key.get_value::<u32, _>("DisableTelemetry").ok().map(|v| v != 0);
    policy.disable_updates = key.get_value::<u32, _>("DisableUpdates").ok().map(|v| v != 0);
    policy.quarantine_budget_gb = key
        .get_value::<u32, _>("QuarantineBudgetGB")
        .ok()
        .map(|v| v as u64);
    policy.disable_scheduled_clean = key
        .get_value::<u32, _>("DisableScheduledClean")
        .ok()
        .map(|v| v != 0);
    policy
}

#[cfg(target_os = "macos")]
pub fn read_enterprise_policy() -> EnterprisePolicy {
    let mut candidates: Vec<PathBuf> = Vec::with_capacity(4);
    let user = std::env::var("USER")
        .ok()
        .and_then(|u| sanitize_macos_username(&u).map(str::to_string));

    if let Some(ref u) = user {
        candidates.push(
            PathBuf::from("/Library/Managed Preferences")
                .join(u)
                .join("com.sweepr.cleaner.plist"),
        );
    }
    candidates.push(PathBuf::from(
        "/Library/Managed Preferences/com.sweepr.cleaner.plist",
    ));
    if let Some(ref u) = user {
        candidates.push(
            PathBuf::from("/Library/Managed Preferences")
                .join(u)
                .join("com.sweepr.app.plist"),
        );
    }
    candidates.push(PathBuf::from(
        "/Library/Managed Preferences/com.sweepr.app.plist",
    ));

    let mut merged = EnterprisePolicy::default();
    for path in candidates {
        if !path.is_file() {
            continue;
        }
        let Ok(output) = std::process::Command::new("/usr/bin/plutil")
            .args(["-convert", "json", "-o", "-"])
            .arg(&path)
            .output()
        else {
            continue;
        };
        if !output.status.success() {
            continue;
        }
        if let Ok(json_str) = std::str::from_utf8(&output.stdout) {
            let parsed = parse_macos_managed_prefs_json(json_str);
            merge_enterprise_policy(&mut merged, parsed);
        }
    }
    merged
}

#[cfg(all(not(windows), not(target_os = "macos")))]
pub fn read_enterprise_policy() -> EnterprisePolicy {
    EnterprisePolicy::default()
}

pub fn read_enterprise_policy_token() -> Option<String> {
    read_enterprise_policy().token
}

fn sha256_hex(input: &str) -> String {
    let mut h = Sha256::new();
    h.update(input.as_bytes());
    h.finalize().iter().map(|b| format!("{b:02x}")).collect()
}

fn apply_jws_to_state(
    data_dir: &Path,
    device_id: &str,
    st: &mut State,
    jws: &str,
    primary_key: &VerifyingKey,
    backup_key: Option<&VerifyingKey>,
) -> AppResult<LicenseStatus> {
    let claims = verify_token_with_keys(jws.trim(), primary_key, backup_key, device_id)?;
    crate::safety::atomic_write(&data_dir.join("entitlement.jws"), jws.trim().as_bytes())
        .map_err(|e| AppError::License(format!("failed to persist entitlement token: {e}")))?;
    let status = active_status(&claims, false);
    st.token = Some((jws.trim().to_string(), claims));
    Ok(status)
}

impl Licensing {
    pub fn new(data_dir: PathBuf) -> Self {
        Self::new_with_api(data_dir, load_api_url())
    }

    #[cfg(test)]
    pub(crate) fn new_with_api_for_test(data_dir: PathBuf, api: String) -> Self {
        Self::new_with_api(data_dir, api)
    }

    fn new_with_api(data_dir: PathBuf, api: String) -> Self {
        let _ = std::fs::create_dir_all(&data_dir);
        // Release builds refuse to talk to a plain-HTTP, non-local licence
        // server (tokens/refresh tokens would travel in clear text).
        let api_ok = cfg!(debug_assertions) || is_acceptable_api_url(&api);
        if !is_acceptable_api_url(&api) {
            eprintln!(
                "sweepr: licence server URL {api:?} is not HTTPS{}",
                if api_ok { " (allowed in debug build only)" } else { "; licence requests are disabled" }
            );
        }
        let device_id = hardware_device_id(&data_dir);
        let pubkey = load_pubkey();
        let backup_pubkey = load_backup_pubkey();

        let mut state = State::default();
        state.account = load_account(&data_dir.join("account.json"), &device_id);
        if let (Some(key), Ok(tok)) = (&pubkey, std::fs::read_to_string(data_dir.join("entitlement.jws"))) {
            if let Ok(claims) = verify_token_with_keys(tok.trim(), key, backup_pubkey.as_ref(), &device_id) {
                state.token = Some((tok.trim().to_string(), claims));
            }
        }
        // Apply offline/enterprise JWS policy token synchronously on startup if present
        if let (Some(key), Some(policy_raw)) = (&pubkey, read_enterprise_policy_token()) {
            if let Some(ActivationTokenKind::EnterpriseJws(jws)) = classify_activation_token(&policy_raw) {
                let policy_hash = sha256_hex(&jws);
                let hash_path = data_dir.join("policy_token.sha256");
                let already_applied = std::fs::read_to_string(&hash_path)
                    .ok()
                    .map(|s| s.trim() == policy_hash)
                    .unwrap_or(false)
                    && matches!(&state.token, Some((_, c)) if c.exp > now());
                if !already_applied {
                    if apply_jws_to_state(&data_dir, &device_id, &mut state, &jws, key, backup_pubkey.as_ref()).is_ok() {
                        let _ = crate::safety::atomic_write(&hash_path, policy_hash.as_bytes());
                    }
                }
            }
        }

        Self {
            api,
            api_ok,
            data_dir,
            device_id,
            pubkey,
            backup_pubkey,
            http: reqwest::Client::builder()
                .connect_timeout(Duration::from_secs(5))
                .timeout(Duration::from_secs(12))
                .build()
                .expect("http client"),
            state: Mutex::new(state),
        }
    }

    async fn post_json_with_retry(
        &self,
        url: &str,
        bearer: Option<&str>,
        payload: &serde_json::Value,
    ) -> Result<reqwest::Response, reqwest::Error> {
        let delays = [Duration::from_millis(200), Duration::from_millis(600)];
        let mut attempt = 0usize;
        loop {
            let mut req = self
                .http
                .post(url)
                .header("x-sweepr-project", PROJECT_ID)
                .json(payload);
            if let Some(tok) = bearer {
                req = req.bearer_auth(tok);
            }
            match req.send().await {
                Ok(resp) => {
                    let code = resp.status().as_u16();
                    if matches!(code, 429 | 502 | 503 | 504) && attempt < delays.len() {
                        tokio::time::sleep(delays[attempt]).await;
                        attempt += 1;
                        continue;
                    }
                    return Ok(resp);
                }
                Err(err) => {
                    if attempt < delays.len() && (err.is_timeout() || err.is_connect() || err.is_request()) {
                        tokio::time::sleep(delays[attempt]).await;
                        attempt += 1;
                        continue;
                    }
                    return Err(err);
                }
            }
        }
    }

    pub fn verify_binary_signature(
        &self,
        data: &[u8],
        sig_b64_or_hex: &str,
    ) -> Result<(), LicenseError> {
        let key = self
            .pubkey
            .as_ref()
            .ok_or_else(|| AppError::License("app built without SWEEPR_LICENSE_PUBKEY".into()))?;
        verify_binary_signature_with_key(key, data, sig_b64_or_hex)
    }

    pub fn api_url(&self) -> &str {
        &self.api
    }

    pub fn device_id(&self) -> &str {
        &self.device_id
    }

    /// The app's private data directory (licence cache etc.).
    pub fn data_dir(&self) -> &std::path::Path {
        &self.data_dir
    }

    /// Base URL for licence requests, or an error if it is insecure.
    fn api_base(&self) -> AppResult<&str> {
        if self.api_ok {
            Ok(&self.api)
        } else {
            Err(AppError::License(format!("insecure licence server URL (HTTPS required): {}", self.api)))
        }
    }

    fn dev_unlock() -> bool {
        cfg!(debug_assertions) && std::env::var("SWEEPR_DEV_UNLOCK").as_deref() == Ok("1")
    }

    async fn ensure_account(&self, st: &mut State) -> AppResult<Account> {
        if let Some(a) = &st.account {
            return Ok(a.clone());
        }
        let url = format!("{}/v1/accounts", self.api_base()?);
        let payload = serde_json::json!({
            "device_id": self.device_id,
            "project_id": PROJECT_ID,
            "device_type": "pc"
        });
        let acc: Account = self
            .post_json_with_retry(&url, None, &payload)
            .await?
            .error_for_status()?
            .json()
            .await?;
        save_account(&self.data_dir.join("account.json"), &acc, &self.device_id)?;
        st.account = Some(acc.clone());
        Ok(acc)
    }

    /// Returns the current entitlement. Uses the cached token unless `force`
    /// is set or it has expired. Falls back to the cached token when offline.
    pub async fn status(&self, force: bool) -> AppResult<LicenseStatus> {
        if Self::dev_unlock() {
            return Ok(LicenseStatus {
                active: true,
                status: "dev".into(),
                plan: Some("dev".into()),
                addons: vec!["battery_care".into(), "cloud_vault".into()],
                expires_at: None,
                offline: false,
                dev_unlock: true,
            });
        }
        let mut st = self.state.lock().await;

        if !force {
            if let Some((_, c)) = &st.token {
                if c.exp > now() {
                    return Ok(active_status(c, false));
                }
            }
            let has_local_identity = st.account.is_some()
                || st.token.is_some()
                || self.data_dir.join("account.json").is_file()
                || self.data_dir.join("entitlement.jws").is_file();
            let telemetry_allowed = crate::commands::is_telemetry_enabled(&self.data_dir)
                && read_enterprise_policy().disable_telemetry != Some(true);
            if !telemetry_allowed && !has_local_identity {
                return Ok(LicenseStatus {
                    active: false,
                    status: "free".into(),
                    plan: None,
                    addons: Vec::new(),
                    expires_at: None,
                    offline: false,
                    dev_unlock: false,
                });
            }
        }

        let Some(key) = self.pubkey.clone() else {
            return Err(AppError::License("app built without SWEEPR_LICENSE_PUBKEY".into()));
        };

        let result: AppResult<EntitlementResponse> = async {
            let acc = self.ensure_account(&mut st).await?;
            let url = format!("{}/v1/entitlement", self.api_base()?);
            let payload = serde_json::json!({
                "device_id": self.device_id,
                "project_id": PROJECT_ID,
                "device_type": "pc"
            });
            let resp = self
                .post_json_with_retry(&url, Some(&acc.refresh_token), &payload)
                .await?;
            if resp.status().as_u16() == 401 {
                // Never delete account.json on a 401 so multi-device refresh tokens or transient
                // auth errors do not log out the user or orphan their paired account.
                return Ok(EntitlementResponse {
                    status: "unauthorized".into(),
                    token: None,
                    disabled_rules: None,
                });
            }
            Ok(resp.error_for_status()?.json().await?)
        }
        .await;

        match result {
            Ok(resp) if resp.status == "unauthorized" && resp.token.is_none() => {
                st.token = None;
                let _ = std::fs::remove_file(self.data_dir.join("entitlement.jws"));
                Ok(LicenseStatus {
                    active: false,
                    status: "unauthorized".into(),
                    plan: None,
                    addons: Vec::new(),
                    expires_at: None,
                    offline: false,
                    dev_unlock: false,
                })
            }
            Ok(resp) => {
                if let Some(ref rules) = resp.disabled_rules {
                    let _ = crate::safety::save_disabled_rules(&self.data_dir, rules);
                }
                match resp.token {
                    Some(tok) => {
                        let claims = verify_token_with_keys(
                            &tok,
                            &key,
                            self.backup_pubkey.as_ref(),
                            &self.device_id,
                        )?;
                        let _ = crate::safety::atomic_write(
                            &self.data_dir.join("entitlement.jws"),
                            tok.as_bytes(),
                        );
                        let s = active_status(&claims, false);
                        st.token = Some((tok, claims));
                        Ok(s)
                    }
                    None => {
                        st.token = None;
                        let _ = std::fs::remove_file(self.data_dir.join("entitlement.jws"));
                        Ok(LicenseStatus {
                            active: false,
                            status: resp.status,
                            plan: None,
                            addons: Vec::new(),
                            expires_at: None,
                            offline: false,
                            dev_unlock: false,
                        })
                    }
                }
            }
            Err(AppError::Network(e)) => match &st.token {
                Some((_, c)) if c.exp > now() => Ok(active_status(c, true)),
                _ => Err(AppError::Network(e)),
            },
            Err(e) => Err(e),
        }
    }

    pub async fn has_cached_active_token(&self) -> bool {
        if Self::dev_unlock() {
            return true;
        }
        let st = self.state.lock().await;
        matches!(&st.token, Some((_, c)) if c.exp > now())
    }

    pub async fn has_local_account(&self) -> bool {
        let st = self.state.lock().await;
        st.account.is_some() || self.data_dir.join("account.json").is_file()
    }

    pub async fn require_active(&self) -> AppResult<()> {
        if self.status(false).await?.active {
            Ok(())
        } else {
            Err(AppError::PaymentRequired)
        }
    }

    pub async fn require_addon(&self, addon: &str) -> AppResult<()> {
        let st = self.status(false).await?;
        if st.dev_unlock || st.addons.iter().any(|a| a.eq_ignore_ascii_case(addon)) {
            Ok(())
        } else {
            Err(AppError::PaymentRequired)
        }
    }

    /// Initiates checkout for `email` / `plan`, or immediately activates this
    /// device and returns `Ok(None)` when `email` already has an active
    /// subscription on the server.
    pub async fn checkout_url(&self, email: Option<&str>, plan: Option<&str>) -> AppResult<Option<String>> {
        self.checkout_url_with_options(email, plan, None, None).await
    }

    pub async fn checkout_url_with_addon(
        &self,
        email: Option<&str>,
        plan: Option<&str>,
        addon: Option<&str>,
    ) -> AppResult<Option<String>> {
        self.checkout_url_with_options(email, plan, addon, None).await
    }

    pub async fn checkout_url_with_options(
        &self,
        email: Option<&str>,
        plan: Option<&str>,
        addon: Option<&str>,
        coupon: Option<&str>,
    ) -> AppResult<Option<String>> {
        let mut map = serde_json::Map::new();
        map.insert("device_id".into(), serde_json::Value::String(self.device_id.clone()));
        map.insert("project_id".into(), serde_json::Value::String(PROJECT_ID.to_string()));
        if let Some(e) = email.map(str::trim).filter(|e| !e.is_empty()) {
            map.insert("email".into(), serde_json::Value::String(e.to_string()));
        }
        if let Some(p) = plan
            .map(str::trim)
            .filter(|p| matches!(*p, "monthly" | "six_month" | "6month" | "annual" | "solo_annual" | "lifetime"))
        {
            map.insert("plan".into(), serde_json::Value::String(p.to_string()));
        }
        let clean_coupon = coupon
            .map(str::trim)
            .filter(|c| !c.is_empty())
            .map(|c| c.to_ascii_uppercase());
        if let Some(ref c) = clean_coupon {
            map.insert("coupon".into(), serde_json::Value::String(c.clone()));
        }
        let wanted_addons: Vec<String> = addon
            .unwrap_or("")
            .split(',')
            .map(str::trim)
            .filter(|a| !a.is_empty())
            .map(|a| a.to_ascii_lowercase())
            .collect();
        if !wanted_addons.is_empty() {
            map.insert("addons".into(), serde_json::json!(wanted_addons));
            if wanted_addons.iter().any(|a| a == "battery_care") {
                map.insert("batteryCareAddon".into(), serde_json::Value::Bool(true));
            }
            if wanted_addons.iter().any(|a| a == "cloud_vault") {
                map.insert("cloudVaultAddon".into(), serde_json::Value::Bool(true));
            }
        }
        let body = serde_json::Value::Object(map);

        let mut st = self.state.lock().await;
        if let Some((_, c)) = &st.token {
            if c.exp > now() {
                if !wanted_addons.is_empty() {
                    if wanted_addons
                        .iter()
                        .all(|req| c.addons.iter().any(|a| a.eq_ignore_ascii_case(req)))
                    {
                        return Ok(None);
                    }
                } else {
                    return Ok(None);
                }
            }
        }
        let send_checkout = async {
            let mut acc = self.ensure_account(&mut st).await?;
            let url = format!("{}/v1/checkout", self.api_base()?);
            let mut resp = self
                .post_json_with_retry(&url, Some(&acc.refresh_token), &body)
                .await?;
            if resp.status().as_u16() == 401 && st.token.is_none() {
                st.account = None;
                acc = self.ensure_account(&mut st).await?;
                resp = self
                    .post_json_with_retry(&url, Some(&acc.refresh_token), &body)
                    .await?;
            }
            if resp.status().as_u16() == 409 {
                return Ok(CheckoutResponse {
                    activated: true,
                    requires_otp: false,
                    message: None,
                    url: None,
                    account_id: None,
                    refresh_token: None,
                    token: None,
                });
            }
            let r: CheckoutResponse = resp.error_for_status()?.json().await?;
            Ok::<CheckoutResponse, AppError>(r)
        }
        .await;

        match send_checkout {
            Ok(r) if r.requires_otp => {
                drop(st);
                if let Some(e) = email.map(str::trim).filter(|e| !e.is_empty()) {
                    let _ = self.request_email_otp(e).await;
                }
                let msg = r.message.unwrap_or_else(|| {
                    "An active subscription already exists for this email. Please verify with the 6-digit login code sent to your email.".into()
                });
                Err(AppError::License(format!("OTP_REQUIRED: {msg}")))
            }
            Ok(r) if r.activated => {
                if let (Some(account_id), Some(refresh_token)) = (r.account_id, r.refresh_token) {
                    let acc = Account { account_id, refresh_token };
                    save_account(&self.data_dir.join("account.json"), &acc, &self.device_id)?;
                    st.account = Some(acc);
                    st.token = None;
                }
                if let (Some(tok), Some(key)) = (r.token, self.pubkey.as_ref()) {
                    if let Ok(claims) = verify_token_with_keys(
                        &tok,
                        key,
                        self.backup_pubkey.as_ref(),
                        &self.device_id,
                    ) {
                        let _ = crate::safety::atomic_write(
                            &self.data_dir.join("entitlement.jws"),
                            tok.as_bytes(),
                        );
                        st.token = Some((tok, claims));
                        return Ok(None);
                    }
                }
                drop(st);
                if let Ok(s) = self.status(true).await {
                    if s.active {
                        return Ok(None);
                    }
                }
                let base = self.api_base()?;
                Ok(Some(format!("{base}/order")))
            }
            Ok(r) => {
                if let Some(url) = r.url {
                    if !is_acceptable_api_url(&url) {
                        return Err(AppError::License("server returned an unexpected URL".into()));
                    }
                    Ok(Some(url))
                } else {
                    Err(AppError::License("server did not return a checkout URL".into()))
                }
            }
            Err(_) => {
                let base = self.api_base()?;
                let mut url = format!("{base}/order");
                let mut sep = '?';
                if let Some(p) = plan.map(str::trim).filter(|p| !p.is_empty()) {
                    url = format!("{url}{sep}plan={p}");
                    sep = '&';
                }
                if let Some(e) = email.map(str::trim).filter(|e| !e.is_empty()) {
                    let encoded: String = e
                        .bytes()
                        .flat_map(|b| match b {
                            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                                vec![b as char]
                            }
                            _ => format!("%{:02X}", b).chars().collect(),
                        })
                        .collect();
                    url = format!("{url}{sep}email={encoded}");
                    sep = '&';
                }
                if !wanted_addons.is_empty() {
                    let joined = wanted_addons.join(",");
                    url = format!("{url}{sep}addons={joined}");
                    sep = '&';
                }
                if let Some(ref c) = clean_coupon {
                    let encoded_coupon: String = c
                        .bytes()
                        .filter(|b| b.is_ascii_alphanumeric() || *b == b'_' || *b == b'-')
                        .map(|b| b as char)
                        .collect();
                    if !encoded_coupon.is_empty() {
                        url = format!("{url}{sep}coupon={encoded_coupon}");
                    }
                }
                Ok(Some(url))
            }
        }
    }

    /// Step 1 of linking an existing email purchase to this desktop device.
    pub async fn request_email_otp(&self, email: &str) -> AppResult<()> {
        let email = email.trim();
        if email.is_empty() || !email.contains('@') {
            return Err(AppError::License("Please enter a valid email address.".into()));
        }
        let resp = self
            .http
            .post(format!("{}/v1/account/send-otp", self.api_base()?))
            .header("x-sweepr-project", PROJECT_ID)
            .json(&serde_json::json!({ "email": email, "project_id": PROJECT_ID }))
            .send()
            .await?;
        if resp.status().as_u16() == 404 {
            return Err(AppError::License(
                "No account found for this email address. Please sign up first.".into(),
            ));
        }
        resp.error_for_status()?;
        Ok(())
    }

    /// Step 2 of linking an existing email purchase: verifies the 6-digit email OTP, full activation code (`SWEEPR-PRO-...`), or `ptk_...` pairing key and binds this device.
    pub async fn verify_email_otp(&self, email: &str, code: &str) -> AppResult<LicenseStatus> {
        let email = email.trim();
        let code = code.trim();
        if code.starts_with("ptk_") {
            return self.redeem_pairing_token(code).await;
        }
        if email.is_empty() || !email.contains('@') {
            return Err(AppError::License("Please enter a valid email address.".into()));
        }
        let is_six_digit_otp = code.len() == 6 && code.chars().all(|c| c.is_ascii_digit());
        let is_full_activation_code = (10..=64).contains(&code.len())
            && code.contains('-')
            && code.chars().all(|c| c.is_ascii_alphanumeric() || c == '-');
        if !is_six_digit_otp && !is_full_activation_code {
            return Err(AppError::License(
                "Please enter a valid full Activation Code (e.g. SWEEPR-PRO-XXXX-XXXX-XXXX), 6-digit email verification code, or ptk_... pairing key.".into(),
            ));
        }

        let resp = self
            .http
            .post(format!("{}/v1/account/verify-otp", self.api_base()?))
            .header("x-sweepr-project", PROJECT_ID)
            .json(&serde_json::json!({
                "email": email,
                "code": code,
                "device_id": self.device_id,
                "device_type": "pc",
                "project_id": PROJECT_ID,
            }))
            .send()
            .await?;
        if resp.status().as_u16() == 403 {
            return Err(AppError::License("Device limit reached for this subscription.".into()));
        }
        if resp.status().is_success() {
            #[derive(Deserialize)]
            struct VerifyOtpResponse {
                account_id: String,
                refresh_token: String,
                token: Option<String>,
            }
            let parsed: VerifyOtpResponse = resp.json().await?;
            {
                let mut st = self.state.lock().await;
                let acc = Account {
                    account_id: parsed.account_id,
                    refresh_token: parsed.refresh_token,
                };
                save_account(&self.data_dir.join("account.json"), &acc, &self.device_id)?;
                st.account = Some(acc);
                st.token = None;
                if let (Some(tok), Some(key)) = (parsed.token, self.pubkey.as_ref()) {
                    if let Ok(claims) = verify_token_with_keys(
                        &tok,
                        key,
                        self.backup_pubkey.as_ref(),
                        &self.device_id,
                    ) {
                        let _ = crate::safety::atomic_write(
                            &self.data_dir.join("entitlement.jws"),
                            tok.as_bytes(),
                        );
                        let status = active_status(&claims, false);
                        st.token = Some((tok, claims));
                        return Ok(status);
                    }
                }
            }
            return self.status(true).await;
        }

        Err(AppError::License(
            "Invalid or expired Activation Code or email login code. Click 'Email me a new key' to receive a fresh login code.".into(),
        ))
    }

    /// Redeems a `ptk_...` pairing key from the welcome email or Customer Portal to link this device.
    pub async fn redeem_pairing_token(&self, token: &str) -> AppResult<LicenseStatus> {
        let raw = token.trim();
        let extracted = if let Some(idx) = raw.find("ptk_") {
            raw[idx..]
                .split(|c: char| !c.is_ascii_alphanumeric() && c != '_' && c != '-')
                .next()
                .unwrap_or("")
        } else {
            raw
        };
        if !extracted.starts_with("ptk_") || extracted.len() < 24 {
            return Err(AppError::License(
                "Please enter a valid ptk_... pairing key from your welcome email or Customer Portal.".into(),
            ));
        }
        let platform = std::env::consts::OS;
        let device_name = match platform {
            "macos" => "Mac Desktop",
            "linux" => "Linux Desktop",
            _ => "Windows PC",
        };
        let resp = self
            .http
            .post(format!("{}/api/device-link/redeem", self.api_base()?))
            .header("x-sweepr-project", PROJECT_ID)
            .json(&serde_json::json!({
                "token": extracted,
                "device_id": self.device_id,
                "device_type": "pc",
                "device_name": device_name,
                "platform": platform,
            }))
            .send()
            .await?;
        if resp.status().as_u16() == 403 {
            return Err(AppError::License("Device limit reached for this subscription.".into()));
        }
        if resp.status().is_success() {
            #[derive(Deserialize)]
            struct RedeemPairingResp {
                account_id: String,
                refresh_token: String,
                token: Option<String>,
            }
            let parsed: RedeemPairingResp = resp.json().await?;
            {
                let mut st = self.state.lock().await;
                let acc = Account {
                    account_id: parsed.account_id,
                    refresh_token: parsed.refresh_token,
                };
                save_account(&self.data_dir.join("account.json"), &acc, &self.device_id)?;
                st.account = Some(acc);
                st.token = None;
                if let (Some(tok), Some(key)) = (parsed.token, self.pubkey.as_ref()) {
                    if let Ok(claims) = verify_token_with_keys(
                        &tok,
                        key,
                        self.backup_pubkey.as_ref(),
                        &self.device_id,
                    ) {
                        let _ = crate::safety::atomic_write(
                            &self.data_dir.join("entitlement.jws"),
                            tok.as_bytes(),
                        );
                        let status = active_status(&claims, false);
                        st.token = Some((tok, claims));
                        return Ok(status);
                    }
                }
            }
            return self.status(true).await;
        }
        Err(AppError::License(
            "Invalid or expired pairing key. Request a 6-digit login code or generate a new key in your Customer Portal.".into(),
        ))
    }

    /// Flow B — Step 1: Requests a 120-second QR challenge so an unactivated desktop app can be unlocked by scanning with a phone.
    pub async fn start_qr_challenge(&self) -> AppResult<QrChallengeResponse> {
        let platform = std::env::consts::OS;
        let device_name = match platform {
            "macos" => "Mac Desktop",
            "linux" => "Linux Desktop",
            _ => "Windows PC",
        };
        let resp = self
            .http
            .post(format!("{}/api/device-link/challenge", self.api_base()?))
            .header("x-sweepr-project", PROJECT_ID)
            .json(&serde_json::json!({
                "device_id": self.device_id,
                "device_type": "pc",
                "device_name": device_name,
                "platform": platform,
            }))
            .send()
            .await?;
        let mut parsed = resp
            .error_for_status()?
            .json::<QrChallengeResponse>()
            .await?;
        sanitize_qr_svg(&mut parsed.qr_svg);
        Ok(parsed)
    }

    /// Flow B — Step 2: Polls the QR challenge and automatically saves sealed credentials + Ed25519 JWS once approved.
    pub async fn poll_qr_challenge(
        &self,
        challenge_id: &str,
        poll_secret: &str,
    ) -> AppResult<QrPollResult> {
        #[derive(Deserialize)]
        struct ServerPollResp {
            status: String,
            account_id: Option<String>,
            refresh_token: Option<String>,
            token: Option<String>,
        }
        let cid = challenge_id.trim();
        let sec = poll_secret.trim();
        let is_safe_token = |s: &str| {
            !s.is_empty()
                && s.len() <= 128
                && s.chars()
                    .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
        };
        if !is_safe_token(cid) || !is_safe_token(sec) {
            return Err(AppError::License("Invalid QR challenge parameters.".into()));
        }
        let url = format!(
            "{}/api/device-link/poll?challenge_id={cid}&poll_secret={sec}",
            self.api_base()?
        );
        let resp = self
            .http
            .get(&url)
            .header("x-sweepr-project", PROJECT_ID)
            .header("X-Poll-Secret", sec)
            .send()
            .await?;
        if !resp.status().is_success() {
            return Ok(QrPollResult {
                status: "expired".into(),
                license: None,
            });
        }
        let parsed: ServerPollResp = resp.json().await?;
        if parsed.status == "approved" {
            if let (Some(account_id), Some(refresh_token)) = (parsed.account_id, parsed.refresh_token) {
                let mut st = self.state.lock().await;
                let acc = Account {
                    account_id,
                    refresh_token,
                };
                save_account(&self.data_dir.join("account.json"), &acc, &self.device_id)?;
                st.account = Some(acc);
                st.token = None;
                if let (Some(tok), Some(key)) = (parsed.token, self.pubkey.as_ref()) {
                    if let Ok(claims) = verify_token_with_keys(
                        &tok,
                        key,
                        self.backup_pubkey.as_ref(),
                        &self.device_id,
                    ) {
                        let _ = crate::safety::atomic_write(
                            &self.data_dir.join("entitlement.jws"),
                            tok.as_bytes(),
                        );
                        let status = active_status(&claims, false);
                        st.token = Some((tok, claims));
                        return Ok(QrPollResult {
                            status: "approved".into(),
                            license: Some(status),
                        });
                    }
                }
            }
            let status = self.status(true).await?;
            return Ok(QrPollResult {
                status: "approved".into(),
                license: Some(status),
            });
        }
        Ok(QrPollResult {
            status: parsed.status,
            license: None,
        })
    }

    /// Flow A: Generates a 120-second one-time QR token from an already-activated desktop app to link a phone or second PC.
    pub async fn create_qr_link_token(&self) -> AppResult<QrCreateTokenResponse> {
        let acc = {
            let mut st = self.state.lock().await;
            self.ensure_account(&mut st).await?
        };
        let url = format!("{}/api/device-link/create-token", self.api_base()?);
        let resp = self
            .post_json_with_retry(&url, Some(&acc.refresh_token), &serde_json::json!({}))
            .await?;
        if resp.status().as_u16() == 403 {
            #[derive(Deserialize)]
            struct ErrResp {
                message: Option<String>,
            }
            let msg = resp
                .json::<ErrResp>()
                .await
                .ok()
                .and_then(|e| e.message)
                .unwrap_or_else(|| "Device limit reached for your subscription plan. Remove an existing device in the Customer Portal to link this one.".into());
            return Err(AppError::License(msg));
        }
        let mut parsed = resp
            .error_for_status()?
            .json::<QrCreateTokenResponse>()
            .await?;
        sanitize_qr_svg(&mut parsed.qr_svg);
        Ok(parsed)
    }

    /// Verifies and persists an Ed25519 JWS activation token using explicit keys.
    pub async fn activate_jws_with_keys(
        &self,
        jws: &str,
        primary_key: &VerifyingKey,
        backup_key: Option<&VerifyingKey>,
    ) -> AppResult<LicenseStatus> {
        let mut st = self.state.lock().await;
        apply_jws_to_state(
            &self.data_dir,
            &self.device_id,
            &mut st,
            jws,
            primary_key,
            backup_key,
        )
    }

    /// Enterprise / CLI Phase-1 activation entrypoint: accepts either a `ptk_...` pairing
    /// token (redeemed online via `/api/device-link/redeem`) or a compact Ed25519 JWS
    /// entitlement token (verified locally and persisted to `entitlement.jws`).
    pub async fn activate_token(&self, token: &str) -> AppResult<LicenseStatus> {
        match classify_activation_token(token) {
            Some(ActivationTokenKind::PairingToken(ptk)) => self.redeem_pairing_token(&ptk).await,
            Some(ActivationTokenKind::EnterpriseJws(jws)) => {
                let Some(key) = self.pubkey.as_ref() else {
                    return Err(AppError::License(
                        "app built without SWEEPR_LICENSE_PUBKEY".into(),
                    ));
                };
                self.activate_jws_with_keys(&jws, key, self.backup_pubkey.as_ref())
                    .await
            }
            None => Err(AppError::License(
                "Invalid activation token format. Expected a ptk_... pairing key or signed Ed25519 JWS token.".into(),
            )),
        }
    }

    /// Applies an enterprise policy token from `HKLM\Software\Policies\SWEEPRCleaner` if configured,
    /// without blocking GUI startup or looping on already-processed one-time `ptk_...` tokens.
    pub async fn apply_policy_token_if_present(&self) -> Option<LicenseStatus> {
        let raw = read_enterprise_policy_token();
        self.apply_policy_token_str(raw.as_deref()).await
    }

    pub async fn apply_policy_token_str(&self, raw_token: Option<&str>) -> Option<LicenseStatus> {
        let norm = normalize_policy_token(raw_token)?;
        let kind = classify_activation_token(&norm)?;
        let canonical = match &kind {
            ActivationTokenKind::PairingToken(ptk) => ptk.as_str(),
            ActivationTokenKind::EnterpriseJws(jws) => jws.as_str(),
        };
        let policy_hash = sha256_hex(canonical);
        let hash_path = self.data_dir.join("policy_token.sha256");
        let prev_hash = std::fs::read_to_string(&hash_path).ok();
        let hash_matches = prev_hash
            .as_deref()
            .map(|s| s.trim() == policy_hash)
            .unwrap_or(false);

        match kind {
            ActivationTokenKind::PairingToken(ptk) => {
                if hash_matches {
                    // Never re-redeem the exact same one-time pairing token across restarts.
                    return None;
                }
                match self.redeem_pairing_token(&ptk).await {
                    Ok(status) => {
                        let _ = crate::safety::atomic_write(&hash_path, policy_hash.as_bytes());
                        Some(status)
                    }
                    Err(AppError::Network(_)) => None,
                    Err(_) => {
                        let _ = crate::safety::atomic_write(&hash_path, policy_hash.as_bytes());
                        None
                    }
                }
            }
            ActivationTokenKind::EnterpriseJws(jws) => {
                if hash_matches && self.has_cached_active_token().await {
                    return None;
                }
                match self.activate_token(&jws).await {
                    Ok(status) => {
                        let _ = crate::safety::atomic_write(&hash_path, policy_hash.as_bytes());
                        Some(status)
                    }
                    Err(_) => None,
                }
            }
        }
    }
}

fn sanitize_qr_svg(qr_svg: &mut String) {
    let trimmed = qr_svg.trim_start();
    let lower = trimmed.to_ascii_lowercase();
    if !lower.starts_with("<svg")
        || lower.contains("<script")
        || lower.contains("<foreignobject")
        || lower.contains("onload=")
        || lower.contains("onerror=")
        || lower.contains("javascript:")
    {
        qr_svg.clear();
    }
}

fn active_status(c: &Claims, offline: bool) -> LicenseStatus {
    let mut addons = c.addons.clone();
    if addons.iter().any(|a| a.eq_ignore_ascii_case("sweepr_secure_bundle")) {
        if !addons.iter().any(|a| a.eq_ignore_ascii_case("battery_care")) {
            addons.push("battery_care".to_string());
        }
        if !addons.iter().any(|a| a.eq_ignore_ascii_case("cloud_vault")) {
            addons.push("cloud_vault".to_string());
        }
    }
    LicenseStatus {
        active: true,
        status: c.status.clone(),
        plan: Some(c.plan.clone()),
        addons,
        expires_at: Some(c.exp),
        offline,
        dev_unlock: false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ed25519_dalek::{Signer, SigningKey};

    fn make_token(sk: &SigningKey, claims: serde_json::Value) -> String {
        let h = B64.encode(br#"{"alg":"EdDSA","typ":"JWT"}"#);
        let p = B64.encode(claims.to_string());
        let sig = sk.sign(format!("{h}.{p}").as_bytes());
        format!("{h}.{p}.{}", B64.encode(sig.to_bytes()))
    }

    #[test]
    fn verifies_valid_and_rejects_tampered() {
        let sk = SigningKey::from_bytes(&[7u8; 32]);
        let vk = sk.verifying_key();
        let claims = serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"monthly","exp": now() + 3600});
        let tok = make_token(&sk, claims);
        assert!(verify_token(&tok, &vk, "d").is_ok());
        assert!(verify_token(&tok, &vk, "other-device").is_err());

        let mut parts: Vec<&str> = tok.split('.').collect();
        let forged = B64.encode(br#"{"sub":"a","device_id":"d","status":"active","plan":"x","exp":99999999999}"#);
        parts[1] = &forged;
        assert!(verify_token(&parts.join("."), &vk, "d").is_err());
    }

    #[test]
    fn rejects_expired_and_canceled() {
        let sk = SigningKey::from_bytes(&[9u8; 32]);
        let vk = sk.verifying_key();
        let expired = make_token(&sk, serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"m","exp": 1}));
        assert!(verify_token(&expired, &vk, "d").is_err());
        let too_far_future = make_token(&sk, serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"m","exp": now() + 72 * 3600 + CLOCK_SKEW_LEEWAY_SECS + 600}));
        assert!(verify_token(&too_far_future, &vk, "d").is_err());
        // A user whose PC clock is behind by 1 hour (3600s) must still succeed (#19 Clock Skew)
        let skewed_clock_ok = make_token(&sk, serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"m","exp": now() + 7200,"iat": now() + 3600}));
        assert!(verify_token(&skewed_clock_ok, &vk, "d").is_ok());
        // Beyond the 24h leeway window must still be rejected
        let future_iat = make_token(&sk, serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"m","exp": now() + 3600,"iat": now() + CLOCK_SKEW_LEEWAY_SECS + 600}));
        assert!(verify_token(&future_iat, &vk, "d").is_err());
        let canceled = make_token(&sk, serde_json::json!({"sub":"a","device_id":"d","status":"canceled","plan":"m","exp": now() + 60}));
        assert!(matches!(verify_token(&canceled, &vk, "d"), Err(AppError::PaymentRequired)));
    }

    #[test]
    fn aes_gcm_account_seal_and_jwt_rotation_work() {
        let dir = std::env::temp_dir().join(format!("sweepr-seal-v2-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("account.json");
        let acc = Account {
            account_id: "acc_test_99".into(),
            refresh_token: "rt_secret_token_v2".into(),
        };
        save_account(&path, &acc, "device_abc").unwrap();
        assert!(dir.join(".keystore").exists());
        let loaded = load_account(&path, "device_abc").expect("decrypts with matching device_id");
        assert_eq!(loaded.account_id, "acc_test_99");
        assert_eq!(loaded.refresh_token, "rt_secret_token_v2");
        assert!(load_account(&path, "wrong_device").is_none());

        // Verify backwards-compatible migration from legacy seal_aes_key(device_id, None)
        let legacy_key = seal_aes_key("device_legacy", None);
        let legacy_cipher = Aes256Gcm::new_from_slice(&legacy_key).unwrap();
        let legacy_nonce_bytes = generate_nonce_12("device_legacy");
        let legacy_ct = legacy_cipher
            .encrypt(Nonce::from_slice(&legacy_nonce_bytes), serde_json::to_vec(&acc).unwrap().as_ref())
            .unwrap();
        let legacy_sealed = SealedAccount {
            v: 2,
            ct: B64.encode(&legacy_ct),
            tag: B64.encode(legacy_nonce_bytes),
        };
        std::fs::write(&path, serde_json::to_vec(&legacy_sealed).unwrap()).unwrap();
        let migrated = load_account(&path, "device_legacy").expect("migrates legacy v2 account");
        assert_eq!(migrated.account_id, "acc_test_99");

        // Verify QR SVG sanitization
        let mut good_svg = "<svg viewBox=\"0 0 100 100\"><rect width=\"10\" height=\"10\"/></svg>".to_string();
        sanitize_qr_svg(&mut good_svg);
        assert!(!good_svg.is_empty());
        let mut evil_svg = "<svg onload=\"alert(1)\"></svg>".to_string();
        sanitize_qr_svg(&mut evil_svg);
        assert!(evil_svg.is_empty());

        // Verify backup key rotation (#32 JWT Rotation)
        let sk_primary = SigningKey::from_bytes(&[21u8; 32]);
        let sk_backup = SigningKey::from_bytes(&[22u8; 32]);
        let vk_primary = sk_primary.verifying_key();
        let vk_backup = sk_backup.verifying_key();
        let rotated_tok = make_token(
            &sk_backup,
            serde_json::json!({"sub":"a","device_id":"d","status":"active","plan":"annual","exp": now() + 3600}),
        );
        assert!(verify_token_with_keys(&rotated_tok, &vk_primary, Some(&vk_backup), "d").is_ok());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn binary_signature_and_fallback_device_id() {
        let sk = SigningKey::from_bytes(&[11u8; 32]);
        let vk = sk.verifying_key();
        let payload = b"MZ\x90\x00test-installer-binary";
        let sig = sk.sign(payload);
        let b64_std = B64_STD.encode(sig.to_bytes());
        let b64_url = B64.encode(sig.to_bytes());
        let hex_sig: String = sig.to_bytes().iter().map(|b| format!("{b:02x}")).collect();

        assert!(verify_binary_signature_with_key(&vk, payload, &b64_std).is_ok());
        assert!(verify_binary_signature_with_key(&vk, payload, &b64_url).is_ok());
        assert!(verify_binary_signature_with_key(&vk, payload, &hex_sig).is_ok());
        assert!(verify_binary_signature_with_key(&vk, b"MZtampered", &b64_std).is_err());
        assert!(verify_binary_signature_with_key(&vk, payload, "").is_err());

        let dir = std::env::temp_dir().join(format!("sweepr-devid-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let id1 = load_or_create_fallback_device_id(&dir);
        let id2 = load_or_create_fallback_device_id(&dir);
        assert_eq!(id1.len(), 64);
        assert_eq!(id1, id2);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn api_url_policy() {
        assert!(is_acceptable_api_url("https://api.sweepr.app"));
        assert!(is_acceptable_api_url("http://localhost:8787"));
        assert!(is_acceptable_api_url("http://127.0.0.1:8787/x"));
        assert!(is_acceptable_api_url("http://[::1]:8787"));
        assert!(!is_acceptable_api_url("http://api.sweepr.app"));
        assert!(!is_acceptable_api_url("http://localhost.evil.com"));
        assert!(!is_acceptable_api_url("http://localhost:1@evil.com"));
        assert!(!is_acceptable_api_url("file:///C:/Windows/System32/calc.exe"));
        assert!(!is_acceptable_api_url("https://"));
    }

    #[test]
    fn enforces_multi_project_crm_scoping_and_bundle_unlock() {
        let sk = SigningKey::from_bytes(&[13u8; 32]);
        let vk = sk.verifying_key();

        // 1. Token scoped to "cleaner" is accepted
        let cleaner_tok = make_token(
            &sk,
            serde_json::json!({
                "sub": "acc_1",
                "device_id": "d",
                "project_id": "cleaner",
                "status": "active",
                "plan": "pro_annual",
                "exp": now() + 3600
            }),
        );
        assert!(verify_token(&cleaner_tok, &vk, "d").is_ok());

        // 2. Token scoped to another SWEEPR product ("vpn") without bundle is rejected
        let vpn_tok = make_token(
            &sk,
            serde_json::json!({
                "sub": "acc_1",
                "device_id": "d",
                "project_id": "vpn",
                "status": "active",
                "plan": "pro_annual",
                "exp": now() + 3600
            }),
        );
        assert!(verify_token(&vpn_tok, &vk, "d").is_err());

        // 3. Token with cross-project `sweepr_secure_bundle` is accepted and unlocks addons
        let bundle_tok = make_token(
            &sk,
            serde_json::json!({
                "sub": "acc_1",
                "device_id": "d",
                "project_id": "shopsafe",
                "status": "active",
                "plan": "pro_annual",
                "addons": ["sweepr_secure_bundle"],
                "exp": now() + 3600
            }),
        );
        let bundle_claims = verify_token(&bundle_tok, &vk, "d").expect("bundle token valid");
        let status = active_status(&bundle_claims, false);
        assert!(status.active);
        assert!(status.addons.contains(&"battery_care".to_string()));
        assert!(status.addons.contains(&"cloud_vault".to_string()));
    }

    #[test]
    fn enterprise_policy_and_cli_token_classification_and_jws_activation() {
        assert_eq!(normalize_policy_token(None), None);
        assert_eq!(normalize_policy_token(Some("   ")), None);
        assert_eq!(
            normalize_policy_token(Some("  \"ptk_1234567890abcdef12345678\"  ")),
            Some("ptk_1234567890abcdef12345678".to_string())
        );

        assert_eq!(
            classify_activation_token("ptk_abcdefghijklmnopqrstuvwx"),
            Some(ActivationTokenKind::PairingToken("ptk_abcdefghijklmnopqrstuvwx".to_string()))
        );
        assert_eq!(
            classify_activation_token("aaa.bbb.ccc"),
            Some(ActivationTokenKind::EnterpriseJws("aaa.bbb.ccc".to_string()))
        );
        assert_eq!(classify_activation_token("not-a-valid-token"), None);
        assert_eq!(classify_activation_token("ptk_short"), None);

        // Verify read_enterprise_policy_token executes cleanly without panicking on host OS
        let _ = read_enterprise_policy_token();

        // Verify JWS activation persists entitlement.jws and updates Licensing state
        let dir = std::env::temp_dir().join(format!("sweepr-ent-jws-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let lic = Licensing::new(dir.clone());
        let sk = SigningKey::from_bytes(&[31u8; 32]);
        let vk = sk.verifying_key();
        let jws = make_token(
            &sk,
            serde_json::json!({
                "sub": "ent_org_1",
                "device_id": lic.device_id(),
                "project_id": "cleaner",
                "status": "active",
                "plan": "enterprise_annual",
                "exp": now() + 3600
            }),
        );

        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        let st = rt
            .block_on(lic.activate_jws_with_keys(&jws, &vk, None))
            .expect("valid enterprise JWS must activate");
        assert!(st.active);
        assert_eq!(st.plan.as_deref(), Some("enterprise_annual"));
        assert!(dir.join("entitlement.jws").is_file());
        assert!(rt.block_on(lic.has_cached_active_token()));

        // Invalid token format returns AppError::License
        assert!(matches!(
            rt.block_on(lic.activate_token("invalid-token")),
            Err(AppError::License(_))
        ));

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn zero_telemetry_status_makes_zero_outbound_requests_when_unactivated() {
        use std::sync::atomic::{AtomicUsize, Ordering};
        use std::sync::Arc;

        let dir = std::env::temp_dir().join(format!("sweepr-zero-tel-lic-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        listener.set_nonblocking(true).unwrap();

        let hits = Arc::new(AtomicUsize::new(0));
        let stop = Arc::new(std::sync::atomic::AtomicBool::new(false));
        let hits_bg = Arc::clone(&hits);
        let stop_bg = Arc::clone(&stop);
        let handle = std::thread::spawn(move || {
            use std::io::Write;
            while !stop_bg.load(Ordering::Relaxed) {
                match listener.accept() {
                    Ok((mut stream, _)) => {
                        hits_bg.fetch_add(1, Ordering::SeqCst);
                        let _ = stream.write_all(
                            b"HTTP/1.1 500 Internal Server Error\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
                        );
                    }
                    Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                        std::thread::sleep(Duration::from_millis(10));
                    }
                    Err(_) => break,
                }
            }
        });

        let lic = Licensing::new_with_api_for_test(dir.clone(), format!("http://{addr}"));
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();

        // Background status(false) with telemetry_enabled=false and no local account/token: 0 requests
        let st = rt.block_on(lic.status(false)).expect("offline free status succeeds");
        assert!(!st.active);
        assert_eq!(st.status, "free");
        assert_eq!(hits.load(Ordering::SeqCst), 0);

        // Explicit force=true still performs a live check when requested by the user
        let _ = rt.block_on(lic.status(true));
        assert!(hits.load(Ordering::SeqCst) > 0);

        stop.store(true, Ordering::Relaxed);
        let _ = handle.join();
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn policy_ptk_persists_hash_only_after_non_network_outcome() {
        use std::io::{Read, Write};

        let dir = std::env::temp_dir().join(format!("sweepr-ptk-retry-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        let ptk = "ptk_abcdefghijklmnopqrstuvwx";

        // 1. Unreachable / closed port => AppError::Network => policy_token.sha256 MUST NOT be written
        let closed_listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let closed_addr = closed_listener.local_addr().unwrap();
        drop(closed_listener);

        let lic_offline = Licensing::new_with_api_for_test(dir.clone(), format!("http://{closed_addr}"));
        assert!(rt.block_on(lic_offline.apply_policy_token_str(Some(ptk))).is_none());
        assert!(
            !dir.join("policy_token.sha256").exists(),
            "transient network failure must not suppress retry on next boot"
        );

        // 2. Terminal HTTP 404 => AppError::License => policy_token.sha256 IS written
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let handle = std::thread::spawn(move || {
            if let Ok((mut stream, _)) = listener.accept() {
                let mut buf = [0u8; 1024];
                let _ = stream.read(&mut buf);
                let _ = stream.write_all(
                    b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
                );
            }
        });

        let lic_online = Licensing::new_with_api_for_test(dir.clone(), format!("http://{addr}"));
        assert!(rt.block_on(lic_online.apply_policy_token_str(Some(ptk))).is_none());
        let _ = handle.join();
        assert!(
            dir.join("policy_token.sha256").is_file(),
            "terminal non-network redemption failure should record policy_token.sha256"
        );

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn parses_macos_managed_prefs_json_and_enforces_precedence() {
        // 1. All 6 keys with LicenseToken taking precedence over ActivationToken
        let json_all = r#"{
            "LicenseToken": "  \"aaa.bbb.ccc\"  ",
            "ActivationToken": "ptk_abcdefghijklmnopqrstuvwx",
            "DisableTelemetry": true,
            "DisableUpdates": 1,
            "QuarantineBudgetGB": 8,
            "DisableScheduledClean": 0
        }"#;
        let parsed = parse_macos_managed_prefs_json(json_all);
        assert_eq!(parsed.token.as_deref(), Some("aaa.bbb.ccc"));
        assert_eq!(parsed.disable_telemetry, Some(true));
        assert_eq!(parsed.disable_updates, Some(true));
        assert_eq!(parsed.quarantine_budget_gb, Some(8));
        assert_eq!(parsed.disable_scheduled_clean, Some(false));

        // 2. Empty/whitespace LicenseToken falls back to ActivationToken; integer 0/1 vs bool
        let json_fallback = r#"{
            "LicenseToken": "   ",
            "ActivationToken": "ptk_abcdefghijklmnopqrstuvwx",
            "DisableTelemetry": 0,
            "DisableUpdates": false,
            "QuarantineBudgetGB": 0,
            "DisableScheduledClean": true
        }"#;
        let fallback = parse_macos_managed_prefs_json(json_fallback);
        assert_eq!(
            fallback.token.as_deref(),
            Some("ptk_abcdefghijklmnopqrstuvwx")
        );
        assert_eq!(fallback.disable_telemetry, Some(false));
        assert_eq!(fallback.disable_updates, Some(false));
        assert_eq!(fallback.quarantine_budget_gb, Some(0));
        assert_eq!(fallback.disable_scheduled_clean, Some(true));

        // 3. Invalid token values, out-of-type fields, and negative numbers
        let json_invalid_fields = r#"{
            "LicenseToken": 12345,
            "ActivationToken": "\"\"",
            "DisableTelemetry": 2,
            "DisableUpdates": "true",
            "QuarantineBudgetGB": -4,
            "DisableScheduledClean": null
        }"#;
        assert_eq!(
            parse_macos_managed_prefs_json(json_invalid_fields),
            EnterprisePolicy::default()
        );

        // 4. Malformed JSON and non-object JSON return default policy cleanly
        assert_eq!(
            parse_macos_managed_prefs_json("{not valid json"),
            EnterprisePolicy::default()
        );
        assert_eq!(
            parse_macos_managed_prefs_json("[1, 2, 3]"),
            EnterprisePolicy::default()
        );

        // 5. Merge precedence & macOS username sanitization
        let mut primary = parse_macos_managed_prefs_json(r#"{"DisableUpdates": false}"#);
        let machine = parse_macos_managed_prefs_json(
            r#"{"ActivationToken": "ptk_abcdefghijklmnopqrstuvwx", "DisableUpdates": true, "QuarantineBudgetGB": 6}"#,
        );
        merge_enterprise_policy(&mut primary, machine);
        assert_eq!(
            primary.token.as_deref(),
            Some("ptk_abcdefghijklmnopqrstuvwx")
        );
        assert_eq!(primary.disable_updates, Some(false));
        assert_eq!(primary.quarantine_budget_gb, Some(6));

        assert_eq!(sanitize_macos_username("alice"), Some("alice"));
        assert_eq!(sanitize_macos_username("../root"), None);
        assert_eq!(sanitize_macos_username("a/b"), None);
        assert_eq!(sanitize_macos_username("a\\b"), None);
        assert_eq!(sanitize_macos_username(".."), None);
        assert_eq!(sanitize_macos_username("bad\0user"), None);
        assert_eq!(sanitize_macos_username("   "), None);

        // 6. read_enterprise_policy() runs cleanly without panicking on host OS
        let _ = read_enterprise_policy();
    }
}
