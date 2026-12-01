//! Cloud Backup Sync: one-way mirror of critical folders into a second cloud
//! (or any folder), so a locked / suspended account never means lost files.
//!
//! Safety rules: we only ever *add or update* files in the destination. Nothing
//! is deleted there, and the source is never written to.

use crate::error::{AppError, AppResult};
use crate::safety;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};
use walkdir::WalkDir;

const CONFIG_FILE: &str = "cloud_sync.json";
const MAX_FILES_PER_RUN: usize = 200_000;

static CLOUD_SYNC_LOCK: Mutex<()> = Mutex::new(());
static CLOUD_SYNC_RUN_LOCK: Mutex<()> = Mutex::new(());
static SYNC_PAIR_SEQ: AtomicU64 = AtomicU64::new(1);

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct SyncPair {
    pub id: String,
    pub source: String,
    pub destination: String,
    #[serde(default)]
    pub last_run_at: Option<u64>,
    #[serde(default)]
    pub last_copied: u64,
    #[serde(default)]
    pub last_bytes: u64,
    #[serde(default)]
    pub last_error: Option<String>,
}

#[derive(Serialize, Clone, Debug, Default)]
pub struct SyncRunReport {
    pub pair_id: String,
    pub files_copied: u64,
    pub files_up_to_date: u64,
    pub bytes_copied: u64,
    pub online_only_skipped: u64,
    pub errors: Vec<String>,
}

fn now_secs() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

fn load_pairs_unlocked(data_dir: &Path) -> Vec<SyncPair> {
    std::fs::read_to_string(data_dir.join(CONFIG_FILE))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

pub fn load_pairs(data_dir: &Path) -> Vec<SyncPair> {
    let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    load_pairs_unlocked(data_dir)
}

fn save_pairs_unlocked(data_dir: &Path, pairs: &[SyncPair]) -> AppResult<()> {
    std::fs::create_dir_all(data_dir)?;
    let path = data_dir.join(CONFIG_FILE);
    let json = serde_json::to_vec_pretty(pairs)?;
    safety::atomic_write(&path, &json)?;
    safety::restrict_file_permissions(&path);
    Ok(())
}

pub fn add_pair(data_dir: &Path, source: &str, destination: &str) -> AppResult<Vec<SyncPair>> {
    let src = PathBuf::from(source.trim());
    let dst = PathBuf::from(destination.trim());
    if !src.is_absolute() || !src.is_dir() {
        return Err(AppError::Other("Choose an existing source folder.".into()));
    }
    if !dst.is_absolute() || !dst.is_dir() {
        return Err(AppError::Other("Choose an existing destination folder.".into()));
    }
    if crate::duplicates::is_protected_system_path(&src) || !safety::is_safe_root(&src) || safety::is_within(&src, data_dir) {
        return Err(AppError::Other("Source cannot be a system, protected, or application data directory.".into()));
    }
    if crate::duplicates::is_protected_system_path(&dst) || !safety::is_safe_root(&dst) || safety::is_within(&dst, data_dir) {
        return Err(AppError::Other("Destination cannot be a system, protected, or application data directory.".into()));
    }
    if safety::is_within(&dst, &src) || safety::is_within(&src, &dst) {
        return Err(AppError::Other("Source and destination must not be inside each other.".into()));
    }
    let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut pairs = load_pairs_unlocked(data_dir);
    if pairs.iter().any(|p| p.source.eq_ignore_ascii_case(source.trim()) && p.destination.eq_ignore_ascii_case(destination.trim())) {
        return Ok(pairs);
    }
    let seq = SYNC_PAIR_SEQ.fetch_add(1, Ordering::Relaxed);
    pairs.push(SyncPair {
        id: format!("sync-{}-{seq}", now_secs()),
        source: src.to_string_lossy().to_string(),
        destination: dst.to_string_lossy().to_string(),
        last_run_at: None,
        last_copied: 0,
        last_bytes: 0,
        last_error: None,
    });
    save_pairs_unlocked(data_dir, &pairs)?;
    Ok(pairs)
}

pub fn remove_pair(data_dir: &Path, id: &str) -> AppResult<Vec<SyncPair>> {
    let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut pairs = load_pairs_unlocked(data_dir);
    pairs.retain(|p| p.id != id);
    save_pairs_unlocked(data_dir, &pairs)?;
    Ok(pairs)
}

fn needs_copy(src_md: &std::fs::Metadata, dst: &Path) -> bool {
    let Ok(dst_md) = std::fs::metadata(dst) else { return true };
    if dst_md.len() != src_md.len() {
        return true;
    }
    match (src_md.modified(), dst_md.modified()) {
        // Allow 2 s of slack for FAT/exFAT and cloud timestamp rounding.
        (Ok(s), Ok(d)) => s.duration_since(d).map(|x| x.as_secs() > 2).unwrap_or(false),
        _ => false,
    }
}

fn is_online_only(md: &std::fs::Metadata) -> bool {
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        md.file_attributes() & (0x1000 | 0x0004_0000 | 0x0040_0000) != 0
    }
    #[cfg(not(windows))]
    {
        let _ = md;
        false
    }
}

/// Mirrors one pair. Online-only source files are skipped unless `include_online_only`
/// (reading them would download every file from the source cloud).
pub fn run_pair(pair: &SyncPair, include_online_only: bool) -> SyncRunReport {
    let mut rep = SyncRunReport { pair_id: pair.id.clone(), ..Default::default() };
    let src_root = Path::new(&pair.source);
    let dst_root = Path::new(&pair.destination);
    if !src_root.is_dir() || !dst_root.is_dir() {
        rep.errors.push("Source or destination folder is no longer available.".into());
        return rep;
    }
    let mut seen = 0usize;
    for entry in WalkDir::new(src_root)
        .follow_links(false)
        .into_iter()
        .filter_entry(|e| !safety::is_link_like(e))
        .flatten()
    {
        seen += 1;
        if seen > MAX_FILES_PER_RUN {
            rep.errors.push(format!("Stopped after {MAX_FILES_PER_RUN} files; run again to continue."));
            break;
        }
        if entry.file_type().is_symlink() || !entry.file_type().is_file() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().to_lowercase();
        if name == "desktop.ini" || name == ".ds_store" || name.starts_with("~$") || name.ends_with(".tmp") {
            continue;
        }
        let Ok(rel) = entry.path().strip_prefix(src_root) else { continue };
        let dst = dst_root.join(rel);
        if safety::has_symlink_component(dst_root, &dst) {
            if rep.errors.len() < 50 {
                rep.errors.push(format!("{}: Refusing to sync through symlink or junction", rel.display()));
            }
            continue;
        }
        let Ok(md) = std::fs::symlink_metadata(entry.path()) else { continue };
        if !needs_copy(&md, &dst) {
            rep.files_up_to_date += 1;
            continue;
        }
        if !include_online_only && is_online_only(&md) {
            rep.online_only_skipped += 1;
            continue;
        }
        let result = (|| -> std::io::Result<u64> {
            if safety::has_symlink_component(dst_root, &dst) {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::PermissionDenied,
                    "Destination contains a symlink or junction",
                ));
            }
            if let Some(parent) = dst.parent() {
                std::fs::create_dir_all(parent)?;
            }
            if safety::has_symlink_component(dst_root, &dst) {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::PermissionDenied,
                    "Destination contains a symlink or junction",
                ));
            }
            let seq = SYNC_PAIR_SEQ.fetch_add(1, Ordering::Relaxed);
            let tmp = dst.with_file_name(format!(
                ".{}.{}.{seq}.sweepr-sync",
                entry.file_name().to_string_lossy(),
                std::process::id()
            ));
            let copy_res = (|| -> std::io::Result<u64> {
                let n = std::fs::copy(entry.path(), &tmp)?;
                std::fs::rename(&tmp, &dst).or_else(|_| {
                    let _ = std::fs::remove_file(&dst);
                    std::fs::rename(&tmp, &dst)
                })?;
                Ok(n)
            })();
            if copy_res.is_err() {
                let _ = std::fs::remove_file(&tmp);
            }
            copy_res
        })();
        match result {
            Ok(n) => {
                rep.files_copied += 1;
                rep.bytes_copied += n;
            }
            Err(e) => {
                if rep.errors.len() < 50 {
                    rep.errors.push(format!("{}: {e}", rel.display()));
                }
            }
        }
    }
    rep
}

/// Runs every pair (or just `only_id`) and records the outcome without holding the
/// config lock across slow file copying; reload-merges `cloud_sync.json` on completion
/// so pairs removed or added mid-sync are never resurrected or clobbered.
pub fn run_pairs(data_dir: &Path, only_id: Option<&str>, include_online_only: bool) -> AppResult<Vec<SyncRunReport>> {
    let _run_guard = CLOUD_SYNC_RUN_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let targets: Vec<SyncPair> = {
        let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        load_pairs_unlocked(data_dir)
            .into_iter()
            .filter(|p| only_id.map(|id| id == p.id).unwrap_or(true))
            .collect()
    };

    let mut reports = Vec::new();
    let mut outcomes: Vec<(String, u64, SyncRunReport)> = Vec::new();
    for pair in targets {
        let still_exists = {
            let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
            load_pairs_unlocked(data_dir).iter().any(|p| p.id == pair.id)
        };
        if !still_exists {
            continue;
        }
        let rep = run_pair(&pair, include_online_only);
        let finished_at = now_secs();
        outcomes.push((pair.id.clone(), finished_at, rep.clone()));
        reports.push(rep);
    }

    let _guard = CLOUD_SYNC_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut current = load_pairs_unlocked(data_dir);
    for (pair_id, finished_at, rep) in outcomes {
        if let Some(existing) = current.iter_mut().find(|p| p.id == pair_id) {
            existing.last_run_at = Some(finished_at);
            existing.last_copied = rep.files_copied;
            existing.last_bytes = rep.bytes_copied;
            existing.last_error = rep.errors.first().cloned();
        }
    }
    save_pairs_unlocked(data_dir, &current)?;
    Ok(reports)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mirrors_new_files_and_never_deletes() {
        let base = std::env::temp_dir().join(format!("sweepr-sync-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&base);
        let (src, dst, data) = (base.join("src"), base.join("dst"), base.join("data"));
        std::fs::create_dir_all(src.join("tax")).unwrap();
        std::fs::create_dir_all(&dst).unwrap();
        std::fs::write(src.join("tax").join("2025.pdf"), b"return").unwrap();
        std::fs::write(dst.join("keep-me.txt"), b"existing").unwrap();

        let pairs = add_pair(&data, &src.to_string_lossy(), &dst.to_string_lossy()).unwrap();
        let reps = run_pairs(&data, Some(&pairs[0].id), false).unwrap();
        assert_eq!(reps[0].files_copied, 1);
        assert_eq!(std::fs::read(dst.join("tax").join("2025.pdf")).unwrap(), b"return");
        assert!(dst.join("keep-me.txt").exists());

        let again = run_pairs(&data, None, false).unwrap();
        assert_eq!(again[0].files_copied, 0);
        assert_eq!(again[0].files_up_to_date, 1);
        assert!(add_pair(&data, &src.to_string_lossy(), &src.join("tax").to_string_lossy()).is_err());
        assert!(add_pair(&data, &data.to_string_lossy(), &dst.to_string_lossy()).is_err());
        assert!(add_pair(&data, &src.to_string_lossy(), &data.to_string_lossy()).is_err());
        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn run_pairs_does_not_resurrect_pair_removed_mid_sync() {
        let base = std::env::temp_dir().join(format!("sweepr-sync-race-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&base);
        let (src_a, dst_a) = (base.join("src_a"), base.join("dst_a"));
        let (src_b, dst_b) = (base.join("src_b"), base.join("dst_b"));
        let data = base.join("data");
        std::fs::create_dir_all(&src_a).unwrap();
        std::fs::create_dir_all(&dst_a).unwrap();
        std::fs::create_dir_all(&src_b).unwrap();
        std::fs::create_dir_all(&dst_b).unwrap();

        for i in 0..400 {
            std::fs::write(src_a.join(format!("file_{i:03}.txt")), vec![b's'; 1024]).unwrap();
        }
        std::fs::write(src_b.join("note.txt"), b"keep-new-pair").unwrap();

        let initial = add_pair(&data, &src_a.to_string_lossy(), &dst_a.to_string_lossy()).unwrap();
        assert_eq!(initial.len(), 1);
        let pair_a_id = initial[0].id.clone();

        let data_bg = data.clone();
        let sync_handle = std::thread::spawn(move || run_pairs(&data_bg, None, false));

        // Wait until run_pairs has actively begun copying files into dst_a, then remove pair_a and add pair_b.
        let deadline = std::time::Instant::now() + std::time::Duration::from_secs(5);
        while std::time::Instant::now() < deadline {
            let count = std::fs::read_dir(&dst_a).map(|d| d.count()).unwrap_or(0);
            if count > 0 {
                break;
            }
            std::thread::yield_now();
        }

        let after_remove = remove_pair(&data, &pair_a_id).unwrap();
        assert!(after_remove.iter().all(|p| p.id != pair_a_id));

        let after_add = add_pair(&data, &src_b.to_string_lossy(), &dst_b.to_string_lossy()).unwrap();
        assert_eq!(after_add.len(), 1);
        let pair_b_id = after_add[0].id.clone();
        assert_ne!(pair_b_id, pair_a_id, "Monotonic ID sequence must avoid same-second collisions");

        let reps = sync_handle.join().expect("sync thread panicked").unwrap();
        assert_eq!(reps.len(), 1);

        let final_pairs = load_pairs(&data);
        assert!(
            final_pairs.iter().all(|p| p.id != pair_a_id),
            "Pair removed mid-sync must NOT be resurrected by run_pairs"
        );
        assert_eq!(final_pairs.len(), 1);
        assert_eq!(final_pairs[0].id, pair_b_id);

        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn concurrent_run_pairs_over_overlapping_files_has_zero_errors_and_intact_dst() {
        let base = std::env::temp_dir().join(format!("sweepr-sync-concurrent-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&base);
        let (src, dst, data) = (base.join("src"), base.join("dst"), base.join("data"));
        std::fs::create_dir_all(src.join("nested")).unwrap();
        std::fs::create_dir_all(&dst).unwrap();

        let mut expected: Vec<(PathBuf, Vec<u8>)> = Vec::new();
        for i in 0..40 {
            let payload = vec![((i * 17 + 3) % 251) as u8; 4096];
            let name = format!("doc_{i:02}.bin");
            std::fs::write(src.join(&name), &payload).unwrap();
            expected.push((dst.join(&name), payload.clone()));
            if i < 10 {
                std::fs::write(src.join("nested").join(&name), &payload).unwrap();
                expected.push((dst.join("nested").join(&name), payload));
            }
        }

        let pairs = add_pair(&data, &src.to_string_lossy(), &dst.to_string_lossy()).unwrap();
        assert_eq!(pairs.len(), 1);

        let barrier = std::sync::Arc::new(std::sync::Barrier::new(2));
        let mut handles = Vec::new();
        for _ in 0..2 {
            let d = data.clone();
            let b = barrier.clone();
            handles.push(std::thread::spawn(move || {
                b.wait();
                run_pairs(&d, None, false)
            }));
        }

        let mut total_copied = 0u64;
        for h in handles {
            let reps = h.join().expect("concurrent run_pairs thread panicked").unwrap();
            assert_eq!(reps.len(), 1);
            assert!(
                reps[0].errors.is_empty(),
                "concurrent run_pairs must produce zero errors, got: {:?}",
                reps[0].errors
            );
            total_copied += reps[0].files_copied;
        }
        assert_eq!(total_copied, 50, "first serialized run copies 50 files, second finds all 50 up-to-date");

        for (dst_file, payload) in expected {
            assert_eq!(
                std::fs::read(&dst_file).expect("destination file missing"),
                payload,
                "destination file corrupted: {}",
                dst_file.display()
            );
        }

        // Ensure no orphaned .sweepr-sync temp files remain
        for entry in WalkDir::new(&dst).into_iter().flatten() {
            let fname = entry.file_name().to_string_lossy();
            assert!(
                !fname.ends_with(".sweepr-sync"),
                "orphaned temp file left behind: {}",
                entry.path().display()
            );
        }

        let _ = std::fs::remove_dir_all(&base);
    }
}
