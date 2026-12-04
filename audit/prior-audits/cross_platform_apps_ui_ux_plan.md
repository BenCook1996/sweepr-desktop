# Cross-Platform Apps UI & UX Simplification Plan (Desktop, Android & iOS)

> [!IMPORTANT]
> **Goal:** Make every single screen, navigation tab, button, and feature across the **Desktop**, **Android**, and **iOS** apps completely self-explanatory for someone who is not technical or tech-savvy. Every screen should have **one obvious main action**, **plain-English labels**, and **zero engineering jargon**.

---

## 1. Core Simplicity Principles

1. **One Unified Mental Model Across Devices:**
   - Whether a user opens SWEEPR on their PC, Android phone, or iPhone, the navigation should immediately answer: *"Where do I go to clean up space, speed things up, protect my files, or check my account?"*
2. **Eliminate Duplicate & Nested Navigation:**
   - Currently, both Android and iOS have **two separate bottom tabs (`Home`/`Dashboard` and `Clean`/`Smart Clean`) that show the exact same storage ring and category list**. Worse, tapping into `Photos & Videos` reveals a cramped 6-tab horizontal bar plus nested sub-tabs inside `Videos`.
3. **Zero Technical Acronyms or Engineering Telemetry:**
   - Remove terms like `SHA-256 Verified`, `8×8 dHash`, `Sharp 84`, `Strip EXIF GPS`, `82% JPEG`, `AES-256-GCM`, `PBKDF2`, `4120 mV`, `Nominal`, `wakelocks`, `OTP`, `.swvault`, and `DELETE /v1/account`.
4. **Automatic Sensible Defaults Instead of Manual Setup:**
   - Don't force users to pick a folder on disk before locking a file in the Private Vault, or unlock filenames in a separate step before restoring a file, or pick from 25+ technical scanner categories when scheduling an automatic clean.

---

## 2. Mobile Apps Audit (Android & iOS) — Start to Finish

### A. Bottom Navigation Bar ([`MainActivity.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt#L437-L442) & [`ContentView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/ContentView.swift#L140-L168))

| Current State | What Confuses Non-Technical Users | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Android:** `Home` · `Clean` · `Tips` · `Settings`<br>**iOS:** `Dashboard` · `Smart Clean` · `Swipe` · `Battery Care` · `Account` | • `Home`/`Dashboard` and `Clean`/`Smart Clean` show the **exact same screen** on both platforms.<br>• Android buries the popular `Swipe` photo cleaner inside a sub-screen, while iOS puts it in the bottom bar.<br>• Android gives `Tips` a full bottom tab (`TipsScreen.kt`), while `Battery Care` and `Cloud Vault` are hidden inside banners. | **Unified 4-Tab Bottom Bar on Both Android & iOS:**<br>1. **Clean** (Storage ring, 1-tap *Scan & Clean*, and clear category cards)<br>2. **Swipe Photos** (Month-by-month *Keep / Delete* photo reviewer)<br>3. **Battery & Vault** (Simple 2-pill switcher at top: *Battery Saver* \| *Private Vault & Cloud*)<br>4. **Account** (Plan status, simple reminders, tips, and help) |

---

### B. Home & Clean Screen ([`DashboardScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardScreen.kt), [`CleanScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/CleanScreen.kt), [`DashboardView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/DashboardView.swift))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Top Storage Gauge** | Shows `Used` / `Free` + small pills (`Duplicates`, `Blurry`, `Videos`, `Contacts`) plus a `Swipe Clean` chip and promotional banners stacked together. | Clean, spacious **Phone Storage Card**: *"112 GB of 128 GB used (16 GB free)"* with one large primary button: **Scan My Phone** (or **Clean X.X GB Now** after scanning). |
| **Category Cards (iOS)** | • `Duplicates` → *"SHA-256 Verified"*<br>• `Similar` → *"Best Photo Kept"*<br>• `Screenshots` → *"Quick Purge"*<br>• `Videos` → *"HW Compress"* | Plain-English titles & subtitles:<br>• **Duplicate Photos** — *"Delete exact copies safely"*<br>• **Similar Photos** — *"Keeps your best shot, removes the rest"*<br>• **Old Screenshots** — *"Review and clear screenshots"*<br>• **Large Videos** — *"Shrink video sizes or delete big clips"* |
| **Category Cards (Android)** | Splits into `App Cache & Residual Junk`, `Downloads & Large Files`, `Photos, Videos & Media`, `Contacts Cleanup`, plus two gradient banners for `Cloud Savings` and `Battery Care`. | Group cleanly into **4 Simple Cards** under the main button:<br>1. **Junk & Temporary Files** (*"Safe to clean anytime without losing personal files"*)<br>2. **Photos & Videos** (*"Duplicates, blurry shots, screenshots & large videos"*)<br>3. **Downloads & Large Files** (*"Big files and old downloads taking up space"*)<br>4. **Duplicate Contacts** (*"Merge duplicate names and remove blank entries"*) |

---

### C. Photos, Videos & Media Cleanup ([`MediaScreens.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MediaScreens.kt), [`CategoryDetailView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CategoryDetailView.swift), [`strings.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/values/strings.xml))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **6-Tab Sub-Navigation + Nested Pills** | Tapping `Photos & Videos` shows 6 horizontal tabs (`Duplicates`, `Similar`, `Blurry`, `Videos`, `Large >50MB`, `Messenger`), and tapping `Videos` opens *another* 2-tab bar (`Video Compressor` \| `Photo Optimizer & Privacy`). | Replace nested tabs with **4 Clear Filter Pills**:<br>1. **Duplicates & Similar** (pre-selects extras automatically, keeps the best shot)<br>2. **Blurry & Screenshots**<br>3. **Large Videos & Files**<br>4. **Shrink Photos & Videos** (unified space-saver tool) |
| **Photo Badges** | Shows `BEST` next to `Sharp 84` (raw Laplacian sharpness score) and `8×8 dHash + Best Shot recommendation`. | Show only a friendly green **"✓ Best Photo (Kept)"** badge on the photo that stays, and **"Selected to Delete"** on the extras. Remove `Sharp 84` and `dHash`. |
| **View Switcher** | Button in top bar says `"Swipe Triage"`. | Rename to **"Swipe One-by-One"** (and **"Back to Grid"** when in swipe mode). |
| **Video Compressor** | Uses resolution terms (`720p Compact (~60% smaller)`, `1080p Balanced (~40% smaller)`, `480p Max Saver (~72% smaller)`). | Use outcome-first labels:<br>• **Recommended — Save ~60% Space** *(Great for phone viewing & sharing)*<br>• **High Quality — Save ~40% Space** *(Keeps full HD detail)*<br>• **Maximum Space Saver — Save ~72% Space** *(Best for old clips)* |
| **Photo Optimizer & Privacy** | Checkboxes say:<br>• *"Compress File Size (82% JPEG) — Scales down >2560px & encodes at 82% quality"*<br>• *"Strip EXIF GPS Location Coordinates — Removes embedded camera GPS, device serial & timestamps"* | Plain-English checkboxes:<br>• **Shrink Photo Size** — *"Makes photos take up ~65% less space while looking just as sharp"*<br>• **Remove Hidden Location Info** — *"Erases the exact map location saved inside your photos before you share them"* |

---

### D. Swipe Photos Tab ([`SwipeCleanupScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/SwipeCleanupScreen.kt) & [`ContentView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/ContentView.swift))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Header & Instructions** | Shows mojibake (`Â·`) in [`SwipeCleanupScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/SwipeCleanupScreen.kt#L148) (`photos Â· MB`) and jumps straight into cards without explaining that nothing is deleted until you confirm at the end. | Add a reassuring subtitle at the top: **"Swipe right to Keep, left to Delete. Nothing is erased until you review your Trash bin."** Fix all `Â·` encoding issues. |

---

### E. Battery Saver ([`BatteryCare.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/BatteryCare.kt) & [`BatteryCareView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/BatteryCareView.swift))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Header & Telemetry Grid** | Displays `"FREE DIAGNOSTIC HOOK"`, `"POWER / VOLTAGE: 4120 mV"`, `"Cool (Nominal)"`, `"UPTIME: 42.1 h"`, `"per-app battery wakelocks"`, and `"Android does not allow non-root apps to cut USB/AC charger current directly"`. | **3 Simple Friendly Status Cards:**<br>1. **Current Charge** (`78% · Plugged In` or `On Battery`)<br>2. **Temperature** (`Normal (31°C) — Safe for battery`)<br>3. **Battery Condition** (`Good Health`) |
| **Action Toggles** | `"80% Smart Charge Ceiling"` / `"Thermal Overheat Guard (>40°C)"` / `"Background Drain Clean Sweep"` | **3 Self-Explanatory Actions:**<br>1. **Remind Me to Unplug at 80%** — *"Sends a gentle alert at 80% so your battery stays healthy for years"*<br>2. **Overheat Alert** — *"Warns you if your phone gets too hot while charging or gaming"*<br>3. **Clean Background Junk** — *"Clears temporary files from apps running in the background"* |

---

### F. Private Vault & Cloud Space Saver ([`CloudSavings.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/CloudSavings.kt) & [`CloudSavingsView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Screen Structure** | Mixes cloud drive diagnostics (`iCloud`, `Google Drive`, `OneDrive`) and the encrypted file vault into one long scrolling screen titled `"CLOUDCLEAN · STORAGE DIAGNOSTIC & VAULT"`. | **Two Clear Sub-Pills at Top:**<br>• **Private File Vault** *(Lock personal photos & documents with a password)*<br>• **Cloud Space Finder** *(Find duplicate & huge files inside Google Drive, iCloud, or OneDrive)* |
| **Vault Wording & Flow** | Talks about `"AES-256-GCM"`, `"PBKDF2-HMAC-SHA256"`, `"Locked vault file (.swvault)"`, and requires users to type a password, tap `"Unlock names"`, and then tap `"Restore"` (which restores to a hidden app container path on iOS). | • Plain-English explanation: **"Files in your Private Vault are locked with your password so nobody else using your phone can open them."**<br>• **1-Step Unlock:** Enter password once → tap **Unlock My Vault** → immediately see all real filenames and tap **Save Back to Phone** or **Delete**. |

---

### G. Account, Settings & Paywall ([`SettingsScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/SettingsScreen.kt), [`AccountScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/AccountScreen.kt), [`AccountView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountView.swift), [`PaywallView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/PaywallView.swift))

| Feature / Element | Current Technical Wording / UX | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **Sign-In / License Linking** | Calls it `"Cross-Platform Email Sign-In"` / `"6-Digit Email OTP Verification"` / `"Send 6-Digit Sign-In Code"`. | Title: **"Already bought SWEEPR Pro?"**<br>Subtitle: *"Enter your email and we'll send you a 6-digit code to unlock Pro on this phone."* |
| **Diagnostic Logs & Customer ID** | Prominent cards for `"Generate Log Files"`, `"On-Device Crash & Diagnostic Logs"`, and raw `"Customer ID"` right on the main settings screen. | Move diagnostic logs and Customer ID into a collapsible **"Need Help? Contact Support"** row at the bottom so everyday settings (**Weekly Cleanup Reminder**, **Warn Before Deleting Large Files**) stay front and center. |
| **Delete Account Confirmation (iOS)** | Says: *"This permanently deletes your SWEEPR account... via DELETE /v1/account."* ([`AccountView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountView.swift#L233)) | Rewrite to plain English: *"This permanently deletes your SWEEPR account and sign-in details. If you have an active subscription, please cancel it in your Apple ID / Google Play settings first."* |
| **Paywall Copy (iOS)** | Includes internal marketing notes like *"Anchored against £99–£199 battery replacement cost"* ([`PaywallView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/PaywallView.swift#L121)) and *"SHA-256 duplicate + perceptual similar photo cleanup"*. | Replace with friendly customer benefits: *"Helps your battery last longer before needing an expensive replacement"* and *"Finds duplicate & blurry photos automatically"*. |

---

## 3. Desktop App Audit (Windows, macOS & Linux) — Start to Finish

The Desktop app (`app/src/`) already uses the 5-tab top bar (`Home & Clean`, `Speed Up PC`, `Find Clutter`, `Cloud & Battery`, `More Tools`), but our audit found several remaining workflows that are still too busy or technical:

| Screen / Component | Current Friction for Non-Technical Users | Revised Self-Explanatory Design |
| :--- | :--- | :--- |
| **1. `Home & Clean` Results Header** ([`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte#L365-L387)) | After a scan finishes, the top-right header packs 4 buttons in a tight row: `← Back`, `Protected Folders (0)`, `Recently Cleaned (0)`, and `Scan Again`. | Keep only `← Back` and `Scan Again` in the header. Group `Protected Folders` and `Recently Cleaned` into a clean **"Safety & History"** pill button so the main **"Clean X.X GB Now"** button stands out. |
| **2. `Private Vault & Cloud Backup`** ([`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte#L165-L250)) | Forces the user to manually click `"Choose Folder…"` on their hard drive before they can lock a single file, and uses technical vault terminology. | **Automatic Default Vault Folder:** Automatically use a default `Documents/SWEEPR Private Vault` folder (with a small *"Change folder…"* link for advanced users) so users can simply click **"Lock a File with a Password"** right away. |
| **3. `Auto-Clean Schedule`** ([`Schedule.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Schedule.svelte#L397-L445)) | Clicking `"Customize What Gets Cleaned"` opens 25+ individual technical checkboxes (`Shader Cache`, `Windows Event Logs`, `Delivery Optimization`, `Crash Dumps`). | Replace the 25+ technical items with **4 Simple Everyday Checkboxes**:<br>1. **Windows & System Temp Files**<br>2. **Web Browser Caches** *(keeps passwords & logins safe)*<br>3. **App & Game Temporary Files**<br>4. **Recycle Bin & Old Installer Files** |
| **4. `Top Navigation Bar`** ([`App.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/App.svelte#L300-L355)) | Shows `Account & Auto-Clean`, plus a separate `Free Plan — Upgrade` pill, plus a separate `Settings` gear icon that also opens `Account & Auto-Clean`. | Consolidate the right side of the top bar into a single clean **"Account & Settings"** button (plus the **Upgrade to Pro** button for free users), eliminating duplicate buttons that open the exact same screen. |
| **5. Dead Legacy Code** ([`Optimization.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Optimization.svelte)) | Unused legacy component with raw registry/RAM jargon still sitting in `app/src/components/`. | Remove dead [`Optimization.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Optimization.svelte) so the codebase stays clean. |

---

## 4. Phased Implementation Plan

```mermaid
flowchart LR
    P1["Phase 1: Mobile Navigation & Home Unification"] --> P2["Phase 2: Mobile Photos, Videos & Swipe Simplification"]
    P2 --> P3["Phase 3: Mobile & Desktop Vault, Cloud & Battery Care"]
    P3 --> P4["Phase 4: Desktop Schedule, Account & Copy Polish"]
```

### Phase 1: Mobile Navigation & Home/Clean Unification (Android & iOS)
- **Unify Bottom Navigation** in [`MainActivity.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt) and [`ContentView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/ContentView.swift) into 4 crystal-clear tabs: **Clean**, **Swipe Photos**, **Battery & Vault**, and **Account**.
- **Merge Duplicate Home/Clean Tabs** in [`DashboardScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardScreen.kt), [`CleanScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/CleanScreen.kt), and [`DashboardView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/DashboardView.swift) so the first screen has one unmistakable storage ring, one primary **Scan & Clean** action, and 4 plain-English category cards.

### Phase 2: Mobile Media, Video/Photo Optimizer & Swipe Polish (Android & iOS)
- **Simplify `Photos & Videos`** in [`MediaScreens.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MediaScreens.kt), [`CategoryDetailView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CategoryDetailView.swift), and [`strings.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/values/strings.xml) into 4 clean filter pills (**Duplicates & Similar**, **Blurry & Screenshots**, **Large Videos**, **Shrink File Sizes**).
- Remove raw sharpness scores (`Sharp 84`), hash labels (`SHA-256`, `8×8 dHash`), and resolution/EXIF jargon (`82% JPEG`, `Strip EXIF GPS`).
- Fix UTF-8 mojibake (`Â·`) and add clear reassurance text in [`SwipeCleanupScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/SwipeCleanupScreen.kt).

### Phase 3: Mobile & Desktop Private Vault, Cloud & Battery Care Simplification
- **Mobile Battery & Vault Tab:** Update [`BatteryCare.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/BatteryCare.kt), [`BatteryCareView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/BatteryCareView.swift), [`CloudSavings.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/CloudSavings.kt), and [`CloudSavingsView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift) to remove raw millivolts (`4120 mV`) and cryptography acronyms (`AES-256-GCM`, `PBKDF2`), and make unlocking the Private Vault a single step.
- **Desktop Vault Default Folder:** Update [`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte) so SWEEPR automatically sets up a default `SWEEPR Private Vault` folder without requiring the user to browse the file system first.

### Phase 4: Desktop Schedule, Account, Settings & Paywall Polish
- **Desktop Auto-Clean Groups:** Simplify [`Schedule.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Schedule.svelte) from 25+ technical scanner checkboxes to 4 everyday groups, streamline the top header in [`App.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/App.svelte) and [`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte), and delete unused [`Optimization.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Optimization.svelte).
- **Mobile Account & Paywall Copy:** Clean up [`SettingsScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/SettingsScreen.kt), [`AccountScreen.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/AccountScreen.kt), [`AccountView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountView.swift), and [`PaywallView.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/PaywallView.swift) to remove `OTP`, `DELETE /v1/account`, and internal pricing anchor text, and tuck support logs into a collapsible help section.
