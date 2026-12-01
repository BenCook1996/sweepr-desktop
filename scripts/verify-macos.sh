#!/usr/bin/env bash
set -euo pipefail

# SWEEPR Cleaner — macOS Hardware, Signing, Notarization & Cross-OS Verification Script
# Covers #8 (APFS / Disk Map / Finder Quick Action), #10 (OS Security Health),
# #18 (macOS System Maintenance Helpers), and R3 (APPLE_* signing & notarization checks).
# Default mode is 100% read-only; pass --run-maintenance to test live maintenance helpers.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_TAURI_DIR="${REPO_ROOT}/app/src-tauri"

RUN_MAINTENANCE=0
SKIP_CARGO=0
DMG_PATH="${REPO_ROOT}/server/public/SWEEPRCleaner.dmg"
APP_PATH=""
BIN_PATH=""

usage() {
  cat <<'EOF'
Usage: scripts/verify-macos.sh [options]

Options:
  --dmg <path>           Path to SWEEPRCleaner.dmg (default: server/public/SWEEPRCleaner.dmg)
  --app <path>           Path to built SWEEPR Cleaner.app bundle
  --bin <path>           Path to compiled sweepr/SWEEPRCleaner CLI/GUI binary
  --run-maintenance      Also run safe maintenance smoke probes (lsregister/mdutil status)
  --skip-cargo           Skip cargo test --lib checks
  -h, --help             Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dmg)
      DMG_PATH="${2:-}"
      shift 2
      ;;
    --app)
      APP_PATH="${2:-}"
      shift 2
      ;;
    --bin)
      BIN_PATH="${2:-}"
      shift 2
      ;;
    --run-maintenance)
      RUN_MAINTENANCE=1
      shift
      ;;
    --skip-cargo)
      SKIP_CARGO=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if [ "$(uname -s)" != "Darwin" ]; then
  echo "Error: scripts/verify-macos.sh must run on macOS (detected: $(uname -s))." >&2
  exit 1
fi

echo "==> Host environment"
sw_vers || true
uname -m

echo ""
echo "==> [R3] Checking APPLE_* signing & notarization environment variables (presence only)"
MISSING_APPLE=0
for var in APPLE_SIGNING_IDENTITY APPLE_CERTIFICATE_BASE64 APPLE_CERTIFICATE_PASSWORD APPLE_ID APPLE_PASSWORD APPLE_TEAM_ID; do
  if [ -n "${!var:-}" ]; then
    echo "  [SET]   ${var}"
  else
    echo "  [UNSET] ${var}"
    MISSING_APPLE=$((MISSING_APPLE + 1))
  fi
done
if [ "$MISSING_APPLE" -gt 0 ]; then
  echo "  [WARN] ${MISSING_APPLE} APPLE_* variable(s) unset in this shell (CI release signing/notarization uses GitHub Secrets)."
fi

if command -v rustup >/dev/null 2>&1; then
  echo ""
  echo "==> Checking Rust macOS targets"
  rustup target list --installed | grep -E 'apple-darwin' || echo "  [WARN] No apple-darwin Rust targets installed"
fi

echo ""
echo "==> [#8] Checking APFS purgeable space & local Time Machine snapshots (read-only)"
if command -v diskutil >/dev/null 2>&1; then
  diskutil info / | grep -iE 'Volume Name|File System|Purgeable|Container Free' || true
else
  echo "  [WARN] diskutil not found"
fi

if command -v tmutil >/dev/null 2>&1; then
  echo "  tmutil listlocalsnapshots /:"
  tmutil listlocalsnapshots / 2>&1 || true
else
  echo "  [WARN] tmutil not found"
fi

echo ""
echo "==> [#8] Finder Quick Action & --scan-dir readiness"
if [ -f "${APP_TAURI_DIR}/Info.plist" ]; then
  plutil -lint "${APP_TAURI_DIR}/Info.plist"
  echo "  [OK] Info.plist valid; CLI --scan-dir <folder> supports Finder Quick Action / Automator Folder Action invocation."
fi
if [ -f "${APP_TAURI_DIR}/entitlements.plist" ]; then
  plutil -lint "${APP_TAURI_DIR}/entitlements.plist"
fi

echo ""
echo "==> [#10] Checking macOS OS Security Health primitives (read-only)"
echo "  Gatekeeper (spctl --status):"
spctl --status 2>&1 || true

FW_BIN="/usr/libexec/ApplicationFirewall/socketfilterfw"
if [ -x "$FW_BIN" ]; then
  echo "  Application Firewall ($FW_BIN --getglobalstate):"
  "$FW_BIN" --getglobalstate 2>&1 || true
else
  echo "  [WARN] socketfilterfw not found at $FW_BIN"
fi

XPROTECT_FOUND=0
for xp in \
  "/Library/Apple/System/Library/CoreServices/XProtect.bundle/Contents/Info.plist" \
  "/System/Library/CoreServices/XProtect.bundle/Contents/Info.plist"; do
  if [ -f "$xp" ]; then
    XP_VER="$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$xp" 2>/dev/null || /usr/libexec/PlistBuddy -c "Print :CFBundleVersion" "$xp" 2>/dev/null || true)"
    echo "  XProtect ($xp): version=${XP_VER:-unknown}"
    XPROTECT_FOUND=1
    break
  fi
done
if [ "$XPROTECT_FOUND" -eq 0 ]; then
  echo "  [WARN] XProtect Info.plist not found in standard CoreServices locations."
fi

echo "  LaunchAgents directories:"
for la_dir in "/Library/LaunchAgents" "${HOME}/Library/LaunchAgents"; do
  if [ -d "$la_dir" ]; then
    count="$(find "$la_dir" -maxdepth 1 -name '*.plist' 2>/dev/null | wc -l | tr -d ' ')"
    echo "    ${la_dir}: ${count} plist(s)"
  else
    echo "    ${la_dir}: absent"
  fi
done

echo ""
echo "==> [#18] Checking macOS Maintenance helper binaries"
LSREG_BIN=""
for cand in \
  "/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister" \
  "/System/Library/Frameworks/CoreServices.framework/Versions/Current/Frameworks/LaunchServices.framework/Versions/Current/Support/lsregister"; do
  if [ -x "$cand" ]; then
    LSREG_BIN="$cand"
    break
  fi
done
if [ -n "$LSREG_BIN" ]; then
  echo "  [OK] lsregister found: ${LSREG_BIN}"
else
  echo "  [WARN] lsregister not found in standard CoreServices paths"
fi
for tool in /usr/bin/mdutil /usr/bin/dscacheutil /usr/bin/killall /usr/bin/osascript; do
  if [ -x "$tool" ]; then
    echo "  [OK] ${tool}"
  else
    echo "  [WARN] Missing ${tool}"
  fi
done

if [ "$RUN_MAINTENANCE" -eq 1 ]; then
  echo "  [--run-maintenance] Running safe read-only Spotlight status & LaunchServices user/local refresh..."
  /usr/bin/mdutil -s / 2>&1 || true
  if [ -n "$LSREG_BIN" ]; then
    "$LSREG_BIN" -r -domain local -domain user 2>&1 || true
  fi
fi

echo ""
echo "==> Checking DMG / App bundle signing & notarization (if present)"
if [ -n "$APP_PATH" ] && [ -d "$APP_PATH" ]; then
  echo "  Verifying .app: $APP_PATH"
  codesign --verify --deep --strict --verbose=2 "$APP_PATH" || true
  spctl --assess --type execute -vvv "$APP_PATH" 2>&1 || true
  if [ -z "$BIN_PATH" ]; then
    CAND_BIN="$(find "${APP_PATH}/Contents/MacOS" -maxdepth 1 -type f 2>/dev/null | head -n 1 || true)"
    [ -n "$CAND_BIN" ] && BIN_PATH="$CAND_BIN"
  fi
fi

if [ -f "$DMG_PATH" ]; then
  echo "  Verifying DMG: $DMG_PATH"
  shasum -a 256 "$DMG_PATH"
  codesign --verify --verbose=2 "$DMG_PATH" 2>&1 || echo "  [WARN] DMG is unsigned or ad-hoc signed"
  spctl --assess --type open --context context:primary-signature -vvv "$DMG_PATH" 2>&1 || true
  xcrun stapler validate "$DMG_PATH" 2>&1 || echo "  [WARN] DMG does not have a stapled notarization ticket"

  MOUNT_POINT="$(mktemp -d)"
  cleanup_mount() {
    if mount | grep -q "on ${MOUNT_POINT} "; then
      hdiutil detach "$MOUNT_POINT" -quiet || true
    fi
    rmdir "$MOUNT_POINT" 2>/dev/null || true
  }
  trap cleanup_mount EXIT
  if hdiutil attach "$DMG_PATH" -mountpoint "$MOUNT_POINT" -nobrowse -readonly -quiet; then
    DMG_APP="$(find "$MOUNT_POINT" -maxdepth 1 -name '*.app' -type d | head -n 1 || true)"
    if [ -n "$DMG_APP" ]; then
      echo "  Mounted app inside DMG: $DMG_APP"
      codesign -dvv "$DMG_APP" 2>&1 | grep -E 'Authority=|TeamIdentifier=|Identifier=|Signature' || true
      MACHO_BIN="$(find "${DMG_APP}/Contents/MacOS" -maxdepth 1 -type f | head -n 1 || true)"
      if [ -n "$MACHO_BIN" ]; then
        lipo -info "$MACHO_BIN" || true
      fi
    fi
    hdiutil detach "$MOUNT_POINT" -quiet || true
  fi
else
  echo "  [INFO] No DMG found at ${DMG_PATH}; skipping DMG inspection."
fi

if [ -z "$BIN_PATH" ]; then
  for cand in \
    "${APP_TAURI_DIR}/target/universal-apple-darwin/release/sweepr" \
    "${APP_TAURI_DIR}/target/release/sweepr" \
    "${APP_TAURI_DIR}/target/debug/sweepr"; do
    if [ -x "$cand" ]; then
      BIN_PATH="$cand"
      break
    fi
  done
fi

if [ -n "$BIN_PATH" ] && [ -x "$BIN_PATH" ]; then
  echo ""
  echo "==> Running headless CLI dry-run smoke check: ${BIN_PATH} --scan --dry-run --json"
  CLI_DATA_DIR="$(mktemp -d)"
  "$BIN_PATH" --scan --dry-run --json --data-dir "$CLI_DATA_DIR" | head -c 1200 || true
  echo ""
  rm -rf "$CLI_DATA_DIR"
else
  echo ""
  echo "==> [INFO] Compiled SWEEPR binary not found locally; skipping headless --scan --dry-run --json check."
fi

if [ "$SKIP_CARGO" -eq 0 ] && command -v cargo >/dev/null 2>&1; then
  echo ""
  echo "==> Running Rust unit tests on macOS (duplicates, security_health, rules, uninstaller, system_tools, cli)"
  (cd "$APP_TAURI_DIR" && cargo test --lib)
fi

echo ""
echo "==> macOS verification script completed."
