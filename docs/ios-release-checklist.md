# SWEEPR Cleaner — iOS App Store & TestFlight Release Checklist

**Bundle Identifier:** `com.sweepr.app`  
**Current Baseline Version:** `1.0.4` (`CURRENT_PROJECT_VERSION: 5`)  
**Minimum OS:** `iOS 16.0`  
**Monetization SDK:** RevenueCat `purchases-ios` (`5.0.0+`, `appl_` public SDK key)  
**Support Contact:** support@sweeprcleaner.com  
**Website & Legal:** https://sweeprcleaner.com (`/terms`, `/privacy`)  

---

## 1. Repository Configuration Summary

All App Store metadata, privacy declarations, and CI/local build templates live under `mobile/ios/`, `.github/workflows/`, and `scripts/`:

| Artifact | Purpose |
| --- | --- |
| `mobile/ios/project.yml` | XcodeGen spec (`com.sweepr.app`, `1.0.4` build `5`, `InAppPurchase` capability, `ITSAppUsesNonExemptEncryption: false`, `Base.xcconfig` wiring) |
| `mobile/ios/Config/Base.xcconfig` | Defines default `CODE_SIGN_STYLE = Automatic` and empty `REVENUECAT_API_KEY =` above `#include? "Secrets.xcconfig"`, keeping `Secrets.xcconfig` overrides scoped to the `Sweepr` target |
| `mobile/ios/Config/Secrets.xcconfig.example` | Template for local `Secrets.xcconfig` (`REVENUECAT_API_KEY`, `DEVELOPMENT_TEAM`, optional manual signing overrides) — real `Secrets.xcconfig` is gitignored |
| `mobile/ios/Sources/PrivacyInfo.xcprivacy` | Apple Privacy Manifest (`NSPrivacyTracking = false`, 5 collected data types, 4 Required Reason APIs) |
| `mobile/ios/Sources/Sweepr.entitlements` | Empty entitlement dictionary (`<dict/>`; IAP is provisioned via App ID & `SystemCapabilities`, not `.entitlements`) |
| `mobile/ios/ExportOptions.plist` | App Store / TestFlight export template (`method: app-store-connect`, manual signing, symbols enabled) |
| `.github/workflows/ios-release.yml` | `macos-latest` Archive, IPA export, and optional TestFlight upload workflow (`workflow_dispatch` + `ios-v*` tags) |
| `scripts/verify-ios-release.sh` | Local macOS preflight script (`plutil -lint`, `xcodegen`, Simulator build, unsigned Release archive dry-run) |

---

## 2. Apple Developer Portal Prerequisites

1. **Register / Verify App ID (`com.sweepr.app`):**
   - Sign in to [Apple Developer Identifiers](https://developer.apple.com/account/resources/identifiers/list).
   - Confirm Explicit App ID `com.sweepr.app` exists under your `APPLE_TEAM_ID`.
   - Enable **In-App Purchase** (enabled by default on explicit App IDs; matches `SystemCapabilities.com.apple.InAppPurchase` in `mobile/ios/project.yml`).
   - Do **not** enable Push Notifications, App Groups, Keychain Sharing, or Associated Domains unless corresponding Swift changes and `Sweepr.entitlements` keys are added.
2. **Create Apple Distribution Certificate (`.p12`):**
   - Note: iOS App Store builds require an **Apple Distribution** certificate — this is separate from the **Developer ID Application** certificate used by `.github/workflows/build-apps.yml` for macOS `.dmg` signing.
   - Export the certificate + private key from Keychain Access as `.p12` with a strong password, then Base64-encode it:
     ```bash
     base64 -i AppleDistribution.p12 | tr -d '\n' > cert_base64.txt
     ```
3. **Create App Store Distribution Provisioning Profile (`.mobileprovision`):**
   - Under **Profiles -> Distribution -> App Store Connect**, select App ID `com.sweepr.app` and your Apple Distribution certificate.
   - Download the `.mobileprovision` file and Base64-encode it:
     ```bash
     base64 -i Sweepr_AppStore.mobileprovision | tr -d '\n' > profile_base64.txt
     ```
4. **Create an App Store Connect API Key (`.p8`):**
   - In [App Store Connect -> Users and Access -> Integrations -> App Store Connect API](https://appstoreconnect.apple.com/access/integrations/api), generate a key with **App Manager** (or **Developer**) role.
   - Record the **Key ID** (`APPLE_ASC_KEY_ID`), **Issuer ID** (`APPLE_ASC_ISSUER_ID`), and download `AuthKey_<KEY_ID>.p8` (`APPLE_ASC_PRIVATE_KEY`).

---

## 3. App Store Connect & RevenueCat IAP Configuration

1. **Paid Apps Agreement & Tax/Banking:**
   - Ensure the **Paid Apps Agreement** is **Active** in App Store Connect -> Business before testing StoreKit / RevenueCat purchases.
2. **Create Subscriptions & Add-On Products in App Store Connect:**
   - Match the exact plans and add-ons wired in `mobile/ios/Sources/App/PaywallView.swift` and `ContentView.swift`:
     - **Subscription Plans (Pro):**
       - Monthly (`monthly` package identifier)
       - 6 Months (`six_month` package identifier)
       - Yearly (`annual` package identifier)
     - **Add-On Products:**
       - `sweepr_battery_care_999` (`Battery Health Saver` / `battery_care`)
       - `sweepr_cloud_vault_999` (`Private File Lockbox` / `cloud_vault`)
   - Ensure auto-renewable subscriptions include localized display names, descriptions, and review screenshots.
3. **Configure RevenueCat Dashboard:**
   - Add an **Apple App Store** app in RevenueCat for bundle ID `com.sweepr.app`, uploading your App Store Connect In-App Purchase `.p8` key and App-Specific Shared Secret.
   - Copy the **public iOS App Store SDK key** (must start with `appl_`, enforced in Release builds by `mobile/ios/Sources/App/SweeprApp.swift:73`).
   - Verify Entitlements match `ContentView.swift:445-447`:
     - `premium` (linked to Monthly, 6 Months, Yearly)
     - `battery_care` (linked to `sweepr_battery_care_999`)
     - `cloud_vault` (linked to `sweepr_cloud_vault_999`)
   - Verify the **Default Offering** contains packages identifiable as `monthly`, `six_month`, `annual`, plus `battery` (`sweepr_battery_care_999`) and `cloud`/`vault` (`sweepr_cloud_vault_999`).
   - Configure the RevenueCat Webhook pointing to `https://sweeprcleaner.com/webhooks/revenuecat` with the `Authorization` header matching the server's configured `REVENUECAT_WEBHOOK_SECRET`.
4. **In-App Guideline `3.1.2(c)` Check:**
   - `PaywallView.swift:416-448` already renders the mandatory Apple auto-renewal disclosure, **Restore Purchases** button, **Terms of Use (EULA)** (`https://sweeprcleaner.com/terms`), and **Privacy Policy** (`https://sweeprcleaner.com/privacy`).

---

## 4. Privacy Manifest & App Privacy Nutrition Labels

`mobile/ios/Sources/PrivacyInfo.xcprivacy` declares the exact APIs and data flows verified in `mobile/ios/Sources/`:

### Required Reason APIs (`NSPrivacyAccessedAPITypes`)
| Category | Reason Code | Usage in Codebase |
| --- | --- | --- |
| `NSPrivacyAccessedAPICategoryUserDefaults` | `CA92.1` | `@AppStorage` / `UserDefaults.standard` in `SweeprApp.swift`, `AccountView.swift`, `BatteryCareView.swift`, `CloudSavingsView.swift`, `ContentView.swift`, `AccountService.swift` |
| `NSPrivacyAccessedAPICategoryDiskSpace` | `85F4.1` | `StorageInfo.current()` (`ContentView.swift:355`) displaying device capacity on the dashboard |
| `NSPrivacyAccessedAPICategoryFileTimestamp` | `C617.1` | `MobileCloudVault.list()` (`CloudSavingsView.swift:158,168`) sorting `.swvault` files inside the app sandbox |
| `NSPrivacyAccessedAPICategorySystemBootTime` | `35F9.1` | `BatteryCareMonitor.refresh()` (`BatteryCareView.swift:111`) reading `ProcessInfo.processInfo.systemUptime` |

### App Privacy Labels (`NSPrivacyCollectedDataTypes`)
- **Tracking:** `No` (`NSPrivacyTracking = false`, `NSPrivacyTrackingDomains = []`).
- **Crash Data** (`NSPrivacyCollectedDataTypeCrashData`): **Not Linked to User**, **App Functionality** (`CrashLogger` -> `/v1/telemetry/crash`).
- **Email Address** (`NSPrivacyCollectedDataTypeEmailAddress`): **Linked to User**, **App Functionality** (account OTP/sign-in & RevenueCat email sync).
- **User ID** (`NSPrivacyCollectedDataTypeUserID`): **Linked to User**, **App Functionality** (CRM `account_id` synced to RevenueCat).
- **Device ID** (`NSPrivacyCollectedDataTypeDeviceID`): **Linked to User**, **App Functionality** (Keychain UUID `device_id` for cross-device pairing & licensing).
- **Purchase History** (`NSPrivacyCollectedDataTypePurchaseHistory`): **Linked to User**, **App Functionality** (RevenueCat / StoreKit entitlement verification).

### Permissions & Export Compliance (`Info.plist` via `project.yml`)
- Usage descriptions already configured: `NSFaceIDUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSPhotoLibraryAddUsageDescription`, `NSContactsUsageDescription`, `NSCalendarsUsageDescription`, `NSCalendarsFullAccessUsageDescription`.
- Export compliance set: `ITSAppUsesNonExemptEncryption: false` (exempt local `CryptoKit` AES-256-GCM / `CommonCrypto` PBKDF2 vault encryption in `CloudSavingsView.swift`).

---

## 5. GitHub Actions Secrets & Release Workflow

Configure the following repository secrets in **GitHub -> Settings -> Secrets and variables -> Actions**:

| Secret Name | Required For | Notes |
| --- | --- | --- |
| `APPLE_TEAM_ID` | Signed Archive & Export | 10-character Apple Developer Team ID |
| `APPLE_IOS_CERTIFICATE_BASE64` | Signed Archive & Export | Base64 `.p12` for **Apple Distribution** (workflow falls back to `APPLE_CERTIFICATE_BASE64` if unset) |
| `APPLE_IOS_CERTIFICATE_PASSWORD` | Signed Archive & Export | Password for the `.p12` (workflow falls back to `APPLE_CERTIFICATE_PASSWORD` if unset) |
| `APPLE_PROVISIONING_PROFILE_BASE64` | Signed Archive & Export | Base64 App Store `.mobileprovision` for `com.sweepr.app` |
| `REVENUECAT_API_KEY` | Release Purchases & TestFlight | Public RevenueCat iOS SDK key (`appl_...`; required for TestFlight upload) |
| `APPLE_ASC_KEY_ID` | TestFlight Upload | App Store Connect API Key ID |
| `APPLE_ASC_ISSUER_ID` | TestFlight Upload | App Store Connect API Issuer UUID |
| `APPLE_ASC_PRIVATE_KEY` | TestFlight Upload | Full contents of `AuthKey_<KEY_ID>.p8` |

### Triggering Releases (Tag-Isolated from Desktop)
- **Desktop Tauri releases** use `v*` tags (e.g., `v0.1.0`) via `.github/workflows/build-apps.yml` and `release-syndication.yml`.
- **iOS releases** use **`ios-v*` tags** (e.g., `ios-v1.0.4`) or manual **`workflow_dispatch`** on `.github/workflows/ios-release.yml`.
- If signing secrets are not yet configured, `ios-release.yml` performs an unsigned Simulator build + Release Archive dry-run and posts missing secret instructions to the job summary.
- For signed builds, `ios-release.yml` writes `CODE_SIGN_STYLE = Manual`, `DEVELOPMENT_TEAM`, `CODE_SIGN_IDENTITY = Apple Distribution`, `PROVISIONING_PROFILE_SPECIFIER`, and `REVENUECAT_API_KEY` transiently to `mobile/ios/Config/Secrets.xcconfig` (target-scoped via `Base.xcconfig`, so SwiftPM resource bundles like `RevenueCat_RevenueCat` are unaffected) and patches `ExportOptions.plist` via Python `plistlib`.
- If signing secrets are set without `REVENUECAT_API_KEY`, the signed IPA artifact still builds with a clear warning that Release purchases are disabled, while TestFlight upload is blocked until `REVENUECAT_API_KEY` (`appl_...`) is configured.
- When `upload_testflight: true` (via `workflow_dispatch`) or an `ios-v*` tag is pushed with signing, `REVENUECAT_API_KEY` (`appl_...`), and ASC API secrets set, the workflow exports the `.ipa`, uploads it as a GitHub Artifact (`sweepr-ios-ipa`), and uploads it to TestFlight via `xcrun altool --upload-app`.

---

## 6. Local macOS Verification & App Review Submission

1. **Run the local macOS preflight script:**
   ```bash
   chmod +x scripts/verify-ios-release.sh
   ./scripts/verify-ios-release.sh
   ```
   For a local signed build, copy the config template first:
   ```bash
   cp mobile/ios/Config/Secrets.xcconfig.example mobile/ios/Config/Secrets.xcconfig
   # Edit mobile/ios/Config/Secrets.xcconfig with your appl_ key and APPLE_TEAM_ID
   ```
2. **Prepare App Store Connect Listing:**
   - Capture iPhone screenshots (`6.9"`, `6.7"`, `6.5"`) showing Smart Clean, Swipe Review, Battery & Vault, and the Paywall.
   - Add **App Review Information**: provide a demo/test email or OTP review instructions and explain Photo Library, Contacts, Calendars, and Face ID permissions (all processing is on-device).
3. **Submit for TestFlight External Beta & App Review:**
   - Trigger `.github/workflows/ios-release.yml` (`upload_testflight: true`) or push tag `ios-v1.0.4`.
   - Verify the build appears in **App Store Connect -> TestFlight**, select the IAP products on the App Version page, and submit for App Review.

---

## 7. Post-Approval Website Update (Checklist B5)

> **Important:** Do **not** alter the website's `"Safari web companion / TestFlight beta"` iOS disclosure until App Store Review approval is live.

Once `com.sweepr.app` is approved and live on the App Store:
1. Replace the `"Safari web companion / TestFlight beta"` caveat across the 20 `/vs/*` comparison pages, `server/public/pricing.html`, `server/public/terms.html`, `server/public/refund.html`, and `server/src/seo/llms-index.ts`.
2. Link the live App Store URL on `/download`, `/pricing`, and mobile CTAs.
