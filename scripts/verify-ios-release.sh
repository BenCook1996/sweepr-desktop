#!/usr/bin/env bash
set -euo pipefail

# Verify SWEEPR Cleaner iOS App Store release configuration on macOS.
# Runs plist validation, optional Secrets.xcconfig checks, XcodeGen generation,
# Simulator build, and unsigned Release archive dry-run.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
IOS_DIR="${REPO_ROOT}/mobile/ios"

if [ "$(uname -s)" != "Darwin" ]; then
  echo "Error: scripts/verify-ios-release.sh must be run on macOS (detected: $(uname -s))." >&2
  exit 1
fi

for cmd in xcodegen xcodebuild plutil; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Error: Required tool '$cmd' not found in PATH." >&2
    if [ "$cmd" = "xcodegen" ]; then
      echo "Install with: brew install xcodegen" >&2
    fi
    exit 1
  fi
done

echo "==> Validating XML plists with plutil -lint"
plutil -lint \
  "${IOS_DIR}/ExportOptions.plist" \
  "${IOS_DIR}/Sources/PrivacyInfo.xcprivacy" \
  "${IOS_DIR}/Sources/Sweepr.entitlements"

SECRETS_FILE="${IOS_DIR}/Config/Secrets.xcconfig"
if [ ! -f "$SECRETS_FILE" ]; then
  echo "[WARN] ${SECRETS_FILE} is absent."
  echo "       Unsigned Simulator & Archive dry-run will proceed via Config/Base.xcconfig (#include?)."
  echo "       For signed local/App Store builds, run:"
  echo "         cp mobile/ios/Config/Secrets.xcconfig.example mobile/ios/Config/Secrets.xcconfig"
else
  echo "==> Checking ${SECRETS_FILE}"
  RC_KEY="$(grep -E '^[[:space:]]*REVENUECAT_API_KEY[[:space:]]*=' "$SECRETS_FILE" | tail -n 1 | cut -d'=' -f2- | xargs || true)"
  TEAM_ID="$(grep -E '^[[:space:]]*DEVELOPMENT_TEAM[[:space:]]*=' "$SECRETS_FILE" | tail -n 1 | cut -d'=' -f2- | xargs || true)"

  if [ -z "$RC_KEY" ]; then
    echo "[WARN] REVENUECAT_API_KEY is empty in Secrets.xcconfig; SweeprApp.swift disables purchases without it."
  elif [[ "$RC_KEY" != appl_* ]] || [[ "$RC_KEY" == *YOUR_* ]]; then
    echo "[WARN] REVENUECAT_API_KEY in Secrets.xcconfig does not look like a production 'appl_...' key."
    echo "       Release builds require an 'appl_' prefix per mobile/ios/Sources/App/SweeprApp.swift."
  else
    echo "[OK] REVENUECAT_API_KEY uses production 'appl_' prefix."
  fi

  if [ -z "$TEAM_ID" ] || [[ "$TEAM_ID" == *YOUR_* ]]; then
    echo "[WARN] DEVELOPMENT_TEAM is unset or still a placeholder in Secrets.xcconfig."
  else
    echo "[OK] DEVELOPMENT_TEAM configured (${TEAM_ID})."
  fi
fi

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

cd "$IOS_DIR"

echo "==> Generating Xcode project via xcodegen generate"
xcodegen generate

echo "==> Building iOS Simulator target (CODE_SIGNING_ALLOWED=NO)"
xcodebuild \
  -project Sweepr.xcodeproj \
  -scheme Sweepr \
  -destination "generic/platform=iOS Simulator" \
  CODE_SIGNING_ALLOWED=NO \
  build

echo "==> Running Release Archive dry-run (CODE_SIGNING_ALLOWED=NO)"
ARCHIVE_PATH="${TMP_DIR}/Sweepr-unsigned.xcarchive"
xcodebuild \
  -project Sweepr.xcodeproj \
  -scheme Sweepr \
  -configuration Release \
  -destination "generic/platform=iOS" \
  -archivePath "$ARCHIVE_PATH" \
  CODE_SIGNING_ALLOWED=NO \
  archive

APP_BUNDLE="${ARCHIVE_PATH}/Products/Applications/Sweepr.app"
if [ ! -f "${APP_BUNDLE}/PrivacyInfo.xcprivacy" ]; then
  echo "Error: PrivacyInfo.xcprivacy was not bundled into ${APP_BUNDLE}." >&2
  exit 1
fi
if [ -f "${APP_BUNDLE}/Sweepr.entitlements" ]; then
  echo "Error: Sweepr.entitlements must NOT be copied into bundle resources (${APP_BUNDLE})." >&2
  exit 1
fi
if ! /usr/libexec/PlistBuddy -c "Print :ITSAppUsesNonExemptEncryption" "${APP_BUNDLE}/Info.plist" >/dev/null 2>&1; then
  echo "Error: ITSAppUsesNonExemptEncryption missing from generated Info.plist." >&2
  exit 1
fi
if [[ "${RC_KEY:-}" == appl_* ]] && [[ "${RC_KEY:-}" != *YOUR_* ]]; then
  ARCHIVED_RC_KEY="$(/usr/libexec/PlistBuddy -c "Print :REVENUECAT_API_KEY" "${APP_BUNDLE}/Info.plist" 2>/dev/null || true)"
  if [[ "$ARCHIVED_RC_KEY" != appl_* ]]; then
    echo "Error: REVENUECAT_API_KEY was not propagated into ${APP_BUNDLE}/Info.plist (check project.yml vs Base.xcconfig precedence)." >&2
    exit 1
  fi
fi

echo "==> iOS release verification passed (PrivacyInfo.xcprivacy bundled, entitlements excluded, Simulator & Release dry-run succeeded)."
