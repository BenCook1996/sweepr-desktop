# SWEEPR Desktop App — End-to-End UI/UX Audit & Simplification Plan

> [!IMPORTANT]
> **Core Goal:** Make the desktop app effortless for a non-technical everyday user to understand and operate. Every screen should answer two questions in under 3 seconds: *"What is this screen telling me?"* and *"What button should I click?"*

---

## Part 1: Root Causes of Current Clutter (Audit Findings)

### 1. Three-Level Nested Navigation ("Russian Doll" Tabs)
Currently, a user has to navigate up to **3 layers of tabs** just to find a feature:
- **Level 1 ([`App.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/App.svelte)):** `Cleaner` · `Schedule` · `Optimization` (plus `Account` hidden inside a gear menu).
- **Level 2 ([`Optimization.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Optimization.svelte)):** `Optimization` dumps **7 unrelated tools** into a secondary pill bar (`Speed, Tabs & Startup`, `Apps & Orphans`, `Duplicates & Disk`, `Cloud & Vault`, `Browser Privacy`, `File Shredder`, `Battery Care`).
- **Level 3:** Inside those tabs are *yet another row of tabs*:
  - [`Performance.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Performance.svelte) has **4 sub-tabs** (`Browser & Tab Tamer`, `Startup Apps`, `Active Memory Processes`, `Right-Click Menu`).
  - [`Duplicates.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Duplicates.svelte) has **2 sub-tabs** (`Exact Duplicates`, `Large Files & Disk Map`).
  - [`Apps.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Apps.svelte) has **3 sub-tabs** (`Installed Apps`, `Software Updates`, `Orphans & Registry`).
  - [`CloudClean.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudClean.svelte) + [`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte) are stacked vertically on the same page with **6 category sub-tabs** inside `CloudClean`.

### 2. Information Overload on Every Screen
- **Home / Cleaner Dashboard ([`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte)):** Displays 6 Bento cards simultaneously with 14+ distinct numbers, gauges, progress bars, and shortcut tiles before the user has even clicked "Scan".
- **Scan Results ([`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte)):** Crams 4 buttons into the top bar (`← Overview`, `Quarantine / Undo`, `Exclusions`, `Rescan Drive`), exposes raw folder paths (`C:\Users\...`), and mixes a "Safe to Clean" vs "Deep Clean" filter with per-category `Ignore` buttons.
- **Speed Screen ([`Performance.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Performance.svelte)):** Shows a speedometer gauge, 3 metric cards, a 4-tab bar, a toolbar with checkboxes, browser process pills, a process table with PIDs, and a "Tab Session Crash Guard Vault" at the bottom.

### 3. Technical Jargon & Raw File-Path Text Boxes
Everyday users are confronted with engineering terms and manual path inputs across the app:

| Component | Current Technical UI / Wording | Why It Confuses Everyday Users |
| :--- | :--- | :--- |
| [`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte) | *"Quarantine / Undo"*, *"Exclusions (Allowlist)"*, raw text input `C:\Users\me\Downloads\Keep` | Users don't know what "Quarantine" or "Allowlist" means, and nobody types file paths by hand. |
| [`Performance.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Performance.svelte) | *"EcoQoS"*, *"Working Sets"*, *"Chromium Memory Saver"*, *"PID 1432"*, *"HKCU"*, *"Right-Click Context Menu"* | Sounds like Windows Task Manager for sysadmins. |
| [`Duplicates.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Duplicates.svelte) | *"SHA-256 byte-for-byte content verification"*, *"Duplicate Cluster"*, manual text box `Move destination (e.g. D:\Archive)` | Users just want to pick a folder with a button and delete extra copies. |
| [`Apps.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Apps.svelte) | *"Apps & Orphans"*, *"Windows Package Manager (winget)"*, *"AppData Remnant"*, *"Fix Key"* | "Orphans", "winget", and "Registry keys" sound scary and technical. |
| [`Privacy.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Privacy.svelte) | *"SQLite Optimizer"*, *"Compact Databases (No Data Loss)"*, *"Cookie Allowlist"*, *"permissions footprint"* | Non-technical users have no idea what a SQLite database is. |
| [`Shredder.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Shredder.svelte) | *"1-Pass (SSD Safe)"* vs *"3-Pass (Deep Overwrite)"*, *"0x00, 0xFF, 0x55"*, *"unlinking them from disk"* | Hexadecimal byte patterns and pass counts belong under the hood. |
| [`CloudClean.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudClean.svelte) & [`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte) | *"Can be offloaded"*, *"Online-only (not read)"*, *"AES-256 · Argon2id"*, `C:\Users\...` paths | "Offload" and cryptographic algorithms obscure the simple benefit. |
| [`BatteryCare.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/BatteryCare.svelte) | *"Auto Thermal Throttling"*, *"Firmware cap active"*, *"sleep drain %"* | Overly technical hardware terminology. |

---

## Part 2: New Flat Navigation Architecture (Zero 3-Level Nesting)

Instead of hiding 80% of the product inside `Optimization`, we flatten the navigation into **5 crystal-clear, everyday destinations** in the top bar (or a clean left sidebar), plus a visible **Account & Settings** button:

```mermaid
flowchart LR
    Nav["Top Navigation Bar"] --> T1["1. Home & Clean"]
    Nav --> T2["2. Speed Up"]
    Nav --> T3["3. Space & Cloud"]
    Nav --> T4["4. Apps"]
    Nav --> T5["5. Privacy & Safety"]
    Nav --> T6["Account & Auto-Clean"]
```

| New Top-Level Tab | What It Contains (Max 2 Simple Views) | Replaces |
| :--- | :--- | :--- |
| **1. Home & Clean** | One-click PC Health Check & Junk Cleaner (with a simple "Restore Deleted Files" link). | [`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte) |
| **2. Speed Up** | Simple 1-click **Boost Speed & Close Heavy Tabs** + **Startup Apps** toggle list + **Laptop Battery Saver** (if on a laptop). | [`Performance.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Performance.svelte) + [`BatteryCare.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/BatteryCare.svelte) |
| **3. Space & Cloud** | **Find Duplicate & Large Files** (PC) + **Clean Cloud Storage** (OneDrive, Google Drive, Dropbox, iCloud). | [`Duplicates.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Duplicates.svelte) + [`CloudClean.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudClean.svelte) |
| **4. Apps** | **Uninstall Unused Apps** + **Update Outdated Apps** (1-click "Update All"). Leftover files are cleaned automatically. | [`Apps.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Apps.svelte) |
| **5. Privacy & Safety** | **Clear Browser Tracking** + **Private File Vault & Cloud Backup** + **Permanent File Eraser**. | [`Privacy.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Privacy.svelte) + [`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte) + [`Shredder.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Shredder.svelte) |
| **Account & Auto-Clean** | Visible button in top-right: **Auto-Clean Schedule** + **Subscription & Support**. | [`Schedule.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Schedule.svelte) + [`Account.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Account.svelte) |

---

## Part 3: Screen-by-Screen Simplification Plan

### Screen 1: Home & Clean ([`Cleaner.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Cleaner.svelte))
* **Before:** 6 dense Bento cards with 14+ metrics, gauges, segmented bars, and technical labels (`Quarantine / Undo`, `Exclusions (Allowlist)`, `System Junk Files`, `Temporary Files`).
* **After:**
  1. **Hero Card (Center Stage):** Friendly greeting, plain-English summary (*"Scan your PC for unneeded junk files, old temporary files, and browser clutter"*), and one big green **"Scan My PC"** button.
  2. **3 Simple Summary Cards Below:**
     - **Hard Drive Space:** *"142 GB free of 500 GB"* with a single clean bar.
     - **Memory & Speed:** *"Running smoothly"* (or *"Memory is 85% full — Boost Speed"*).
     - **Total Space Saved:** *"12.4 GB cleaned so far"*.
  3. **Simplified Results View:**
     - Group results into plain-English cards (**Windows Junk & Temp Files**, **Browser Caches**, **Recycle Bin**, **Old Downloads**).
     - Hide raw file paths (`C:\Users\...`) by default behind a small *"Show files"* toggle.
     - Replace raw text-box exclusions with a **"Keep this folder"** button using the native folder picker.
     - Rename *"Quarantine / Undo"* to **"Recently Cleaned (Undo)"**.

---

### Screen 2: Speed Up ([`Performance.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Performance.svelte) + [`BatteryCare.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/BatteryCare.svelte))
* **Before:** 4 sub-tabs, speedometer, PID numbers, `EcoQoS`, `HKCU`, `Right-Click Context Menu`, `Tab Session Crash Guard Vault`, plus a separate `Battery Care` tab with `Auto Thermal Throttling` and `mWh` stats.
* **After:**
  1. **One-Click Speed Boost Card:**
     - Plain English: *"Free up memory from idle apps and put inactive browser tabs to sleep so your PC feels snappy again."*
     - Single primary button: **"Boost Speed Now"** (automatically frees memory + sleeps idle tabs + backs up open browser tabs safely in the background without exposing a complex "Crash Guard Vault" table).
  2. **Apps That Start With Windows (Startup Apps):**
     - Simple list of apps slowing down PC startup with an **On / Off switch** next to each app (no `HKCU` or registry path strings).
  3. **Heavy Running Apps (Simplified):**
     - Show only the top 5 apps using the most memory right now with a simple **"Close App"** button (remove PID numbers and process counts).
     - Remove the niche *"Right-Click Context Menu"* tab (or tuck it into an optional *"Advanced"* section).
  4. **Laptop Battery Care (Shown cleanly as a second pill or card):**
     - Rename *"Auto Thermal Throttling"* → **"Keep Laptop Cool & Quiet"**.
     - Rename *"Smart Charge Limiter"* → **"Stop Charging at 80% (Protects Battery Lifespan)"** with a simple On/Off toggle.
     - Hide raw `Wh` / `mWh` sensor readouts; just show **Battery Health (%)** and **Current Charge (%)**.

---

### Screen 3: Space & Cloud ([`Duplicates.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Duplicates.svelte) + [`CloudClean.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudClean.svelte))
* **Before:** Raw path text boxes (`Scan folder...`, `Move destination D:\Archive`), extension bar charts, subfolder bar charts, *"SHA-256"*, *"Duplicate Cluster"*, *"Can be offloaded"*, *"Online-only (not read)"*.
* **After:**
  1. **Simple 2-Pill Switcher at Top:** **This PC** | **Cloud Drives (OneDrive, Google Drive, Dropbox, iCloud)**.
  2. **On "This PC":**
     - Replace the raw path text input with simple folder buttons: **Entire PC (User Folders)**, **Downloads**, **Documents**, **Pictures**, **Videos**, or **Choose Folder…**.
     - Remove the cluttered "By File Type" and "By Subfolder" mini-charts.
     - Show two clear lists: **Duplicate Files** (with *"Select All Extra Copies"* → *"Move to Recycle Bin"*) and **Largest Files** (with *"Move to External Drive…"* using a native folder picker instead of typing `D:\Archive`, or *"Delete"*).
  3. **On "Cloud Drives":**
     - Big **"Scan My Cloud Folders"** button.
     - Rename *"Can be offloaded"* → **"Large Videos to Move to PC"**.
     - Remove *"SHA-256"* badges and the 6-column provider table; show simple cards per cloud drive (*"OneDrive: 4.2 GB easy to clean"*) and a clean checklist with one **"Clean Selected Files"** button.

---

### Screen 4: Apps ([`Apps.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Apps.svelte))
* **Before:** 3 tabs (`Installed Apps`, `Software Updates`, `Orphans & Registry`), drag-and-drop `.lnk / .exe` hint, `winget` mentions, `AppData Remnant`, `Fix Key`, `Registry Backups`.
* **After:**
  1. **2 Simple Views:** **Installed Apps** | **App Updates & Leftovers**.
  2. **Installed Apps:**
     - Clean search bar (*"Search your apps…"*), sorted largest first so users immediately see what takes the most space, with a single **"Uninstall"** button per row.
  3. **App Updates & Leftovers:**
     - **Outdated Apps Card:** Shows apps with available updates and a **"Update All"** / **"Update"** button (no `winget` jargon).
     - **Leftover Junk from Old Apps Card:** Combines old app folders, broken shortcuts, and leftover settings into a single number (*"Found 14 leftover items (420 MB) from uninstalled apps"*) with one **"Clean Up Leftovers"** button (registry backups happen automatically in the background).

---

### Screen 5: Privacy & Safety ([`Privacy.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Privacy.svelte) + [`CloudProtection.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte) + [`Shredder.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Shredder.svelte))
* **Before:** Separate tabs for `Browser Privacy & SQLite Optimizer`, `Cloud & Vault`, and `File Shredder`. Buttons like *"Compact Databases (No Data Loss)"*, *"1-Pass (SSD Safe)"* vs *"3-Pass"*, *"AES-256 · Argon2id"*, and raw file path inputs.
* **After:**
  1. **Clear Browser Tracking:**
     - Checkboxes for **Temporary Web Files**, **Tracking Cookies**, and **Browsing History** with one **"Clear Browser Data"** button (database compaction runs automatically during cleanup—no separate *"SQLite Optimizer"* button needed!).
     - Rename *"Cookie Allowlist"* → **"Websites to Keep Signed In"**.
  2. **Private File Vault & Cloud Backup:**
     - Plain English: **Lock Sensitive Files with a Password** (choose folder, enter password, pick files—no `AES-256 · Argon2id` or `.swvault` jargon) and **Keep a Backup Copy in Another Cloud** (pick source folder, pick backup folder, click **"Back Up Now"**).
  3. **Permanent File Eraser (Shredder):**
     - Remove the `1-Pass` vs `3-Pass` toggle and the raw path text box; the app already auto-detects SSD vs HDD!
     - Just show a clean dropzone + **"Choose File to Permanently Erase…"** button and **"Erase Forever"**.

---

### Screen 6: Account & Auto-Clean ([`Schedule.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Schedule.svelte) + [`Account.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Account.svelte) + [`Paywall.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Paywall.svelte))
* **Before:** `Schedule` has 25+ individual category checkboxes (`Shader Cache`, `Delivery Optimization`, `Crash Dumps`) and `Account` is hidden inside the gear icon with technical copy (*"cryptographic signature verification"*, *"anonymous app telemetry"*).
* **After:**
  1. **Simple Auto-Clean Card:**
     - Toggle: **"Clean my PC automatically"**
     - Choose **Daily**, **Weekly**, or **Monthly** (defaulting to all safe categories automatically; individual category checkboxes tucked behind an optional *"Customize what gets cleaned"* link).
  2. **Account, Updates & Help:**
     - Plain-English subscription status, 1-click **"Check for App Updates"**, and a simple **"Get Help / Contact Support"** button.
  3. **Paywall ([`Paywall.svelte`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Paywall.svelte)):**
     - Replace technical bullet points (*"RAM Purge, 1-Click Gaming Boost, Context Menu Manager, Winget Updater & SSD Shredder"*) with everyday benefits (*"Clean all junk files, speed up slow browsers, remove duplicate files, and keep your PC fast automatically"*).

---

## Summary of Key Design Rules We Will Apply
1. **Zero 3-level nested tabs:** Flatten navigation to 5 clear top-level sections + Account/Auto-Clean.
2. **No raw file-path text inputs:** Always use a simple **"Choose Folder…"** or **"Choose File…"** button.
3. **One primary action per card:** Remove secondary technical buttons (*"Compact SQLite DBs"*, *"1-Pass vs 3-Pass"*, *"Registry Backups"*) and handle them automatically in the background.
4. **100% Plain English:** Every title, button, and description rewritten for a non-technical user.
