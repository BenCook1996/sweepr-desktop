#!/usr/bin/env bash
set -euo pipefail

# SWEEPR Cleaner — Linux & SteamOS Hardware, Packaging & Security Verification Script
# Covers #12 (Linux .deb/.rpm/.AppImage bundles, rules, uninstaller, headless CLI)
# and #10 (Linux host firewall UFW/firewalld & XDG autostart audit).
# 100% non-destructive and read-only by default.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_TAURI_DIR="${REPO_ROOT}/app/src-tauri"
MANIFEST_PATH="${REPO_ROOT}/server/public/release-manifest.json"

DEB_PATH=""
RPM_PATH=""
APPIMAGE_PATH=""
BIN_PATH=""
SKIP_CARGO=0

usage() {
  cat <<'EOF'
Usage: scripts/verify-linux.sh [options]

Options:
  --deb <path>         Path to SWEEPRCleaner .deb package
  --rpm <path>         Path to SWEEPRCleaner .rpm package
  --appimage <path>    Path to SWEEPRCleaner .AppImage binary
  --bin <path>         Path to compiled sweepr binary
  --skip-cargo         Skip cargo test --lib checks
  -h, --help           Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --deb)
      DEB_PATH="${2:-}"
      shift 2
      ;;
    --rpm)
      RPM_PATH="${2:-}"
      shift 2
      ;;
    --appimage)
      APPIMAGE_PATH="${2:-}"
      shift 2
      ;;
    --bin)
      BIN_PATH="${2:-}"
      shift 2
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

if [ "$(uname -s)" != "Linux" ]; then
  echo "Error: scripts/verify-linux.sh must run on Linux (detected: $(uname -s))." >&2
  exit 1
fi

echo "==> Host & Distro Environment"
uname -a
if [ -f /etc/os-release ]; then
  grep -E '^(NAME|VERSION|ID|VARIANT_ID)=' /etc/os-release || true
  if grep -qi 'steamos' /etc/os-release; then
    echo "  [INFO] SteamOS detected"
  fi
fi
echo "  Session: XDG_SESSION_TYPE=${XDG_SESSION_TYPE:-unset} DISPLAY=${DISPLAY:-unset} WAYLAND_DISPLAY=${WAYLAND_DISPLAY:-unset}"

echo ""
echo "==> Checking Tauri Linux WebKit/GTK runtime dependencies"
if command -v pkg-config >/dev/null 2>&1; then
  for mod in webkit2gtk-4.1 gtk+-3.0; do
    if pkg-config --exists "$mod" 2>/dev/null; then
      echo "  [OK] pkg-config ${mod}: $(pkg-config --modversion "$mod")"
    else
      echo "  [INFO] pkg-config dev header for ${mod} not installed (runtime libs may still exist)"
    fi
  done
fi
if command -v ldconfig >/dev/null 2>&1; then
  ldconfig -p 2>/dev/null | grep -E 'libwebkit2gtk-4\.1|libgtk-3|libappindicator3|librsvg-2' | head -n 8 || true
fi

# Auto-discover locally built bundles if paths were not passed
BUNDLE_ROOT="${APP_TAURI_DIR}/target/release/bundle"
if [ -z "$DEB_PATH" ] && [ -d "${BUNDLE_ROOT}/deb" ]; then
  DEB_PATH="$(find "${BUNDLE_ROOT}/deb" -maxdepth 1 -name '*.deb' | head -n 1 || true)"
fi
if [ -z "$RPM_PATH" ] && [ -d "${BUNDLE_ROOT}/rpm" ]; then
  RPM_PATH="$(find "${BUNDLE_ROOT}/rpm" -maxdepth 1 -name '*.rpm' | head -n 1 || true)"
fi
if [ -z "$APPIMAGE_PATH" ] && [ -d "${BUNDLE_ROOT}/appimage" ]; then
  APPIMAGE_PATH="$(find "${BUNDLE_ROOT}/appimage" -maxdepth 1 -iname '*.AppImage' | head -n 1 || true)"
fi

echo ""
echo "==> [#12] Inspecting Linux installer bundles (.deb / .rpm / .AppImage)"
if [ -n "$DEB_PATH" ] && [ -f "$DEB_PATH" ]; then
  echo "  [.deb] $DEB_PATH"
  sha256sum "$DEB_PATH"
  stat -c '  bytes=%s' "$DEB_PATH" || true
  if command -v dpkg-deb >/dev/null 2>&1; then
    dpkg-deb --info "$DEB_PATH" | grep -E 'Package:|Version:|Architecture:|Depends:' || true
  elif command -v dpkg >/dev/null 2>&1; then
    dpkg -I "$DEB_PATH" | grep -E 'Package:|Version:|Architecture:' || true
  fi
else
  echo "  [.deb] Not present locally (pass --deb <path> to inspect)."
fi

if [ -n "$RPM_PATH" ] && [ -f "$RPM_PATH" ]; then
  echo "  [.rpm] $RPM_PATH"
  sha256sum "$RPM_PATH"
  stat -c '  bytes=%s' "$RPM_PATH" || true
  if command -v rpm >/dev/null 2>&1; then
    rpm -qip "$RPM_PATH" 2>/dev/null | grep -E 'Name|Version|Architecture|License' || true
  fi
else
  echo "  [.rpm] Not present locally (pass --rpm <path> to inspect)."
fi

if [ -n "$APPIMAGE_PATH" ] && [ -f "$APPIMAGE_PATH" ]; then
  echo "  [.AppImage] $APPIMAGE_PATH"
  sha256sum "$APPIMAGE_PATH"
  stat -c '  bytes=%s' "$APPIMAGE_PATH" || true
  if [ -x "$APPIMAGE_PATH" ]; then
    echo "  [OK] AppImage is executable."
    if "$APPIMAGE_PATH" --scan --dry-run --json >/dev/null 2>&1; then
      echo "  [OK] AppImage headless --scan --dry-run --json succeeded."
    else
      echo "  [INFO] Direct AppImage headless launch returned non-zero (try APPIMAGE_EXTRACT_AND_RUN=1 if FUSE2 is absent)."
    fi
  else
    echo "  [WARN] AppImage lacks +x permission (run: chmod +x \"$APPIMAGE_PATH\")."
  fi
else
  echo "  [.AppImage] Not present locally (pass --appimage <path> to inspect)."
fi

if [ -f "$MANIFEST_PATH" ]; then
  echo "  Checking release-manifest.json Linux entries:"
  if command -v node >/dev/null 2>&1; then
    node -e '
      const fs = require("fs");
      const m = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      if (m.linux) {
        for (const k of ["deb", "rpm", "appImage"]) {
          const e = m.linux[k];
          if (e) console.log(`    ${k}: ${e.filename || e.url} (${e.bytes} B, sha256=${e.sha256})`);
        }
      } else {
        console.log("    [WARN] release-manifest.json does not yet contain linux entries.");
      }
    ' "$MANIFEST_PATH"
  fi
fi

echo ""
echo "==> [#12] Checking Linux uninstaller & cleanup rule targets"
for tool in flatpak snap dpkg rpm pacman pkexec; do
  if command -v "$tool" >/dev/null 2>&1; then
    echo "  [FOUND] $(command -v "$tool")"
  else
    echo "  [ABSENT] ${tool}"
  fi
done

echo "  Checking Mesa / Flatpak / Snap / Steam / Proton cache directories:"
for dir in \
  "${HOME}/.cache/mesa_shader_cache" \
  "${HOME}/.cache/mesa_shader_cache_db" \
  "${HOME}/.cache/radv_builtin_shaders" \
  "${HOME}/.var/app" \
  "${HOME}/snap" \
  "${HOME}/.local/share/Steam" \
  "${HOME}/.steam/steam" \
  "${HOME}/.var/app/com.valvesoftware.Steam/.local/share/Steam"; do
  if [ -d "$dir" ]; then
    echo "    [EXISTS] $dir"
  fi
done

echo ""
echo "==> [#10] Checking Linux OS Security Health primitives (read-only)"
if command -v ufw >/dev/null 2>&1; then
  echo "  ufw status (stdout+stderr):"
  ufw status 2>&1 || true
else
  echo "  [INFO] ufw binary not installed"
fi
if [ -f /etc/ufw/ufw.conf ]; then
  echo "  /etc/ufw/ufw.conf:"
  grep -i '^ENABLED=' /etc/ufw/ufw.conf || true
fi
if command -v firewall-cmd >/dev/null 2>&1; then
  echo "  firewall-cmd --state (stdout+stderr):"
  firewall-cmd --state 2>&1 || true
else
  echo "  [INFO] firewall-cmd binary not installed"
fi

echo "  Autostart directories:"
for adir in "/etc/xdg/autostart" "${XDG_CONFIG_HOME:-${HOME}/.config}/autostart"; do
  if [ -d "$adir" ]; then
    count="$(find "$adir" -maxdepth 1 -name '*.desktop' 2>/dev/null | wc -l | tr -d ' ')"
    echo "    ${adir}: ${count} .desktop file(s)"
  else
    echo "    ${adir}: absent"
  fi
done

if [ -z "$BIN_PATH" ]; then
  for cand in \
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
  echo "==> Running Rust unit tests on Linux (rules, uninstaller, security_health, duplicates, cli)"
  (cd "$APP_TAURI_DIR" && cargo test --lib)
fi

echo ""
echo "==> Linux verification script completed."
