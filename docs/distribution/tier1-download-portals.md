# Tier-1 Windows Download Portals Submission Kit

This document provides turnkey submission specifications, editorial pitches, metadata fields, and PAD XML feed configurations for the 6 Tier-1 Windows software download portals: **Softpedia**, **MajorGeeks**, **FileHorse**, **SnapFiles**, **Uptodown**, and **SourceForge**.

---

## 1. Universal Application Metadata & Live PAD Feed

- **Program Name:** `SWEEPR Cleaner`
- **Current Version:** `0.1.0`
- **Release Date:** `November 2026`
- **Developer / Publisher:** `Benjamin Cook t/a SWEEPR Cleaner`
- **Author Email:** `support@sweeprcleaner.com`
- **Homepage:** `https://sweeprcleaner.com`
- **Live PAD XML URL:** `https://sweeprcleaner.com/pad.xml`
- **Primary Installer URL (.exe):** `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - *File Size:* `7,085,912 bytes` (6.76 MB)
  - *SHA-256:* `FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A`
  - *Installer Type:* NSIS (Nullsoft)
  - *Silent Switch:* `/S`
  - *Digital Signature:* Valid SSL.com Authenticode (`CN=Benjamin Cook, O=Benjamin Cook, L=Worthing, C=GB`)
- **Secondary Installer URL (.msi):** `https://sweeprcleaner.com/Sweepr_Setup.msi`
  - *File Size:* `3,993,600 bytes` (3.81 MB)
  - *SHA-256:* `33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A`
  - *Silent Switch:* `/qn /norestart`
- **License Model:** `Freemium` (Unlimited Free Temp & Browser Cache Clean to OS Recycle Bin; optional Pro upgrade at £1.99 1st-mo intro / £49.99/yr for 5 devices, £29.99/yr Solo 1-Device Annual, or £79.99 Lifetime v1.x — 30-day money-back guarantee on Annual/Solo/6-Mo/Lifetime, 14-day on Monthly — unlocking Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Batch Uninstaller, Scheduler & 7-Day Undo Quarantine)
- **Supported Operating Systems:** `Windows 11`, `Windows 10` (64-bit architectures)
- **System Requirements:** Windows 10/11 64-bit, 50 MB RAM, 20 MB free disk space
- **Visual Assets:**
  - *App Icon (32x32):* `https://sweeprcleaner.com/icon-32x32.png`
  - *App Icon (192x192):* `https://sweeprcleaner.com/icon-192.png`
  - *Screenshot:* `https://sweeprcleaner.com/screenshot.png`
  - *Open Graph Image:* `https://sweeprcleaner.com/og-image.png`

---

## 2. Standardized Editorial Copy & Descriptions

### Short Description (80 Characters)
```text
Fast PC cleaner, complete app uninstaller, speed booster & file shredder.
```

### Medium Description (250 Characters)
```text
SWEEPR Cleaner is a fast, lightweight PC cleaner and speed booster for Windows 10 and 11. Features 60-second junk cleanup, complete app uninstaller, GPU shader & game cache cleaner, duplicate finder, and a 7-day undo safety net.
```

### Expanded Description (450 Characters)
```text
SWEEPR Cleaner is a modern, lightweight PC cleaner and storage optimizer engineered in native Rust for Windows 10 and 11. Built as a clean, popup-free alternative to bloated legacy utilities, SWEEPR runs strictly on-demand—never slowing down your PC with background daemons. Includes deep Windows and browser cache cleaning, GPU shader cache purges, complete app uninstallation, duplicate finder, private file shredder, and a 7-day undo safety net.
```

### Full Long Editorial Description (2,000+ Characters)
```text
SWEEPR Cleaner is a modern, ultra-lightweight PC cleaner and storage optimization utility engineered in native Rust for Windows 10 and Windows 11.

Designed as a transparent, high-performance antidote to legacy PC cleaners that have become bloated with background telemetry daemons, adware bundles, and intrusive upsell popups, SWEEPR Cleaner frees up gigabytes of disk space and eliminates system clutter in under 60 seconds with zero resident background overhead.

Key Highlights & Features:

• ⚡ Lightweight Native Rust Architecture: Weighing just 6.76 MB, SWEEPR launches instantaneously, utilizes under 40 MB of RAM during active scans, and traverses nested directories in milliseconds using multi-threaded NVMe-optimized Rust algorithms.
• 🛑 Zero-Telemetry Default & On-Demand Scanning: Telemetry defaults to disabled (`telemetry_enabled = false`), requiring no resident nagware or adware. When closed, memory footprint is 0 MB unless optional scheduled cleanups are enabled.
• 🛡️ 7-Day Undo Quarantine (2–10 GB Budget): Never worry about accidental file deletions. Cleared Pro items are held in a configurable 2–10 GB (5 GB default) rolling quarantine vault with fast same-volume O(1) moves and OS Recycle Bin fallback (excludes shredded files, browser DBs, and registry edits).
• 🔍 Unlimited Free Temp & Browser Cleaning: Clean Windows Temp and standard browser caches (Chrome, Edge, Firefox, Brave) unlimitedly to the OS Recycle Bin on the free tier, plus inspect 71 verified cleanup rule groups (455 patterns) across Windows, macOS, and Linux.
• 🎮 GPU Shader & Game Depot Cleaner: Safely purges stale DirectX 11/12, Vulkan, NVIDIA DXCache, AMD DxCache, and Steam depot staging chunks that cause micro-stutters and hitching after driver updates.
• 🧹 Smart App Uninstaller: Completely removes stubborn software, UWP/Appx bloat, batch selections, and orphaned folders/HKCU leftovers with 1-click HKCU registry backup restore.
• 📑 Cryptographic Duplicate Finder & Interactive Disk Map: Uses cryptographic SHA-256 byte comparisons plus an interactive Treemap/Sunburst disk map without false positives.
• 🔒 Secure File Shredder: SSD-aware 1-pass / rotational HDD 3-pass permanent file shredding plus optional HDD-only free-space zeroing (protecting NVMe SSDs from unnecessary wear-leveling writes).
• 🌐 Multi-Platform Coverage: A single Pro license covers up to 5 devices across Windows 10/11, macOS, and Android (plus iOS Safari web companion / TestFlight beta).
```

---

## 3. Portal-by-Portal Submission Specifications

### 1. Softpedia (Domain Rating: 89)
- **Portal URL:** [https://www.softpedia.com/](https://www.softpedia.com/)
- **Developer Submission Portal:** [https://www.softpedia.com/developer/](https://www.softpedia.com/developer/)
- **Target Category:** `System / System Cleaners` (or `System / File Cleaners`)
- **Submission Mode:** PAD File Submission & Direct Executable Upload
- **Form Field Values:**
  - *Program Title:* `SWEEPR Cleaner`
  - *Version:* `0.1.0`
  - *License:* `Freemium` (Unlimited Free Temp & Browser Cache Clean; Pro upgrades available)
  - *Price:* `£1.99 1st-mo intro / £49.99/yr (5 devices) · £29.99/yr Solo (1 device) · £79.99 Lifetime`
  - *PAD URL:* `https://sweeprcleaner.com/pad.xml`
  - *Download URL:* `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - *Publisher Name:* `Benjamin Cook`
  - *Company:* `Benjamin Cook t/a SWEEPR Cleaner`
  - *Operating System:* `Windows 11, Windows 10 64-bit`
  - *Category:* `System Maintenance / Disk Cleaners`
- **Softpedia "100% Clean" Award Strategy:**
  - Softpedia tests submitted binaries in an isolated sandbox against 50+ antivirus engines.
  - SWEEPR Cleaner is Authenticode-signed by Benjamin Cook (SSL.com) with 0 adware, 0 bundled toolbars, and 0 third-party installers.
  - Request the Softpedia "100% Clean" editorial badge for inclusion on `https://sweeprcleaner.com/`.

---

## 2. MajorGeeks (Domain Rating: 81)
- **Portal URL:** [https://www.majorgeeks.com/](https://www.majorgeeks.com/)
- **Target Category:** `Drive Cleaners` / `System Tools`
- **Submission Method:** Direct Editorial Email to MajorGeeks Editors
- **Editorial Contacts:** `tim@majorgeeks.com`, `jim@majorgeeks.com`
- **Email Subject:**
  `Software Submission: SWEEPR Cleaner v0.1.0 (6.76 MB Native Rust PC Cleaner)`
- **Email Body:**
```text
Hi Tim & Jim,

I would like to submit SWEEPR Cleaner v0.1.0 for listing under MajorGeeks' Drive Cleaners section.

SWEEPR Cleaner is an ultra-lightweight (6.76 MB), modern PC cleaner and storage optimizer engineered in native Rust for Windows 10 and 11. I built it specifically as a fast, clean alternative to CCleaner and legacy cleaning suites that have become bogged down with background daemons, adware offers, and tray nagware.

Key Technical Highlights for MajorGeeks Readers:
• 6.76 MB native Rust binary — launches instantly, uses under 40 MB active RAM.
• Zero-Telemetry Default: Telemetry is disabled out of the box (telemetry_enabled = false); runs cleanly on demand with zero bundled offers.
• 7-Day Undo Quarantine (2–10 GB Budget): Cleared Pro files stay in a configurable 2–10 GB (5 GB default) rolling recovery vault with same-volume O(1) move and Recycle Bin fallback.
• Unlimited Free Temp & Standard Browser Cache Clean (to OS Recycle Bin), plus 71 audited cache/storage rules (455 patterns) covering NVIDIA/AMD DirectX shader caches, Steam depotcache leftovers, Discord/Spotify caches, and Windows Update bloat.
• Includes interactive Treemap/Sunburst disk map, batch/UWP app uninstaller, SHA-256 duplicate finder, and SSD-aware / HDD free-space shredder.
• Digitally signed with a valid Authenticode certificate (Benjamin Cook / SSL.com). 100% clean installer with zero bundled toolbars or third-party offers.

Submission & File Details:
• Program Name: SWEEPR Cleaner
• Version: 0.1.0
• File Size: 7,085,912 bytes (6.76 MB)
• SHA-256: FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A
• Direct Download URL: https://sweeprcleaner.com/SWEEPRCleaner.exe
• MSI Installer: https://sweeprcleaner.com/Sweepr_Setup.msi
• Live PAD XML Feed: https://sweeprcleaner.com/pad.xml
• Website: https://sweeprcleaner.com
• License: Freemium (Unlimited Free Temp & Browser Cache clean to Recycle Bin; optional £1.99 1st-mo intro / £49.99/yr 5-device Pro, £29.99/yr Solo 1-Device, £79.99 Lifetime v1.x; 30-day money-back guarantee on Annual/Solo/6-Mo/Lifetime)
• Author: Benjamin Cook t/a SWEEPR Cleaner (support@sweeprcleaner.com)

Thank you for your time and for everything you do for the Windows community!

Best regards,
Benjamin Cook
Creator of SWEEPR Cleaner
support@sweeprcleaner.com
https://sweeprcleaner.com
```

---

## 3. FileHorse (Domain Rating: 78)
- **Portal URL:** [https://www.filehorse.com/](https://www.filehorse.com/)
- **Submission Form:** [https://www.filehorse.com/send-software/](https://www.filehorse.com/send-software/)
- **Target Category:** `Cleaning and Tweaking`
- **Form Field Values:**
  - *Software Name:* `SWEEPR Cleaner`
  - *Version:* `0.1.0`
  - *License:* `Freemium`
  - *Developer:* `Benjamin Cook t/a SWEEPR Cleaner`
  - *Homepage URL:* `https://sweeprcleaner.com`
  - *Direct Download Link:* `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - *Changelog / Release Notes URL:* `https://sweeprcleaner.com/state-of-windows-storage`
  - *Description:* Use the 450-character Expanded Description above.

---

## 4. SnapFiles (Domain Rating: 82)
- **Portal URL:** [https://www.snapfiles.com/](https://www.snapfiles.com/)
- **Developer Submission URL:** [https://www.snapfiles.com/developer/submit.php](https://www.snapfiles.com/developer/submit.php)
- **Target Category:** `System Utilities - Disk Cleaning`
- **Submission Method:** PAD XML File submission
- **Field Values:**
  - *PAD URL:* `https://sweeprcleaner.com/pad.xml`
  - *Product Name:* `SWEEPR Cleaner`
  - *Direct URL:* `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - *License:* `Freeware / Freemium`
- **SnapFiles Editorial Compliance Note:**
  - SnapFiles strictly enforces a "No Toolbars / No Third-Party Bundles" policy.
  - SWEEPR's installer is completely standalone and passes SnapFiles' green compliance criteria.

---

## 5. Uptodown (Domain Rating: 90)
- **Portal URL:** [https://en.uptodown.com/windows](https://en.uptodown.com/windows)
- **Developer Console:** [https://developers.uptodown.com/](https://developers.uptodown.com/)
- **Target Category:** `Utilities > Maintenance`
- **Platform:** `Windows (64-bit)`
- **Multilingual Listing Support (Matching SWEEPR UI Locales):**
  - **English:** Use the 2,000-character description above.
  - **German (Deutsch):**
    `SWEEPR Cleaner ist ein moderner, ultraschlanker PC-Reiniger und Speicheroptimierer in nativem Rust für Windows 10 und 11. Befreit Gigabytes an Speicherplatz in unter 60 Sekunden ohne Hintergrunddienste, inklusive 7-Tage-Wiederherstellung (Quarantäne), App-Deinstallationsprogramm, Duplikatfinder und Dateishredder.`
  - **French (Français):**
    `SWEEPR Cleaner est un nettoyeur de PC moderne et ultra-léger conçu en Rust natif pour Windows 10 et 11. Libérez des gigaoctets d'espace disque en moins de 60 secondes sans aucun processus en arrière-plan, avec quarantaine d'annulation de 7 jours, désinstallateur d'applications et destructeur de fichiers.`
  - **Spanish (Español):**
    `SWEEPR Cleaner es un limpiador de PC moderno y ultraligero diseñado en Rust nativo para Windows 10 y 11. Libera gigabytes de espacio en menos de 60 segundos sin procesos en segundo plano, con cuarentena de deshacer de 7 días, desinstalador de aplicaciones y triturador seguro de archivos.`

---

## 6. SourceForge (Domain Rating: 93)
- **Portal URL:** [https://sourceforge.net/](https://sourceforge.net/)
- **Software Vendor Listing Portal:** [https://sourceforge.net/software/vendors/new](https://sourceforge.net/software/vendors/new)
- **Target Category:** `System Administration > System Maintenance > Disk Cleanup`
- **Listing Profile:**
  - *Product Name:* `SWEEPR Cleaner`
  - *Vendor / Company Name:* `Benjamin Cook t/a SWEEPR Cleaner`
  - *Official Website:* `https://sweeprcleaner.com`
  - *Pricing:* Unlimited Free Temp & Browser Cache clean to Recycle Bin · Pro plans starting at £1.99 1st-mo intro / £49.99/yr (5 devices), £29.99/yr Solo (1 device), or £79.99 Lifetime (30-day money-back guarantee on Annual/Solo/6-Mo/Lifetime)
  - *Operating System:* Windows 11, Windows 10, macOS, Linux
  - *Download URL:* `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - *Alternatives:* Tagged against `CCleaner`, `BleachBit`, `CleanMyMac`

---

## 4. Submission & Blocker Status (2026-11-30)

| Portal | URL | Status | Evidence / Exact Blocker |
| --- | --- | --- | --- |
| **Softpedia** | `https://www.softpedia.com/get/Tweak/System-Tweak/SWEEPR-Cleaner.shtml` | Live | Existing listing active |
| **SourceForge** | `https://sourceforge.net/software/product/SWEEPR-Cleaner/` | Live | Existing listing active |
| **MajorGeeks** | `tim@majorgeeks.com`, `jim@majorgeeks.com` | Dispatched (SMTP) | Sent `2026-11-30T04:58:21.009Z` via `smtp.gmail.com:465`, `messageId`: `<a3471e8f-663b-7d96-6032-f94f9b630af3@gmail.com>` (`250 2.0.0 OK`) |
| **FileHorse** | `https://www.filehorse.com/send-software/` & `/contact/` | Blocked | `/send-software/` returned HTTP `404`; `/contact/` returned HTTP `200` gated by Google reCAPTCHA |
| **SnapFiles** | `https://www.snapfiles.com/feedback/` (`softwaresuggest`) | Submitted (Web Form) | Submitted `2026-11-30` via open non-CAPTCHA `/feedback/send_feedback.php` (`HTTP 200` `#thankyoubox` confirmation); `/dev/` (`devadmin_login.php`) requires existing `DeveloperID` + `Password` and `/developer/submit.php` is `404` |
| **Uptodown** | `https://developers.uptodown.com/` (`https://www.uptodown.dev/`) | Blocked (Login) | HTTP `200`; Developer Console gated behind Google/GitHub OAuth or email/password account registration |
| **FileHippo** | `https://filehippo.com/info/contact/` | No Web Form | Raw HTTP fetch returns `412`; browser loads HTTP `200`, `/info/contact/` lists editorial email `contact@filehippo.com` only (no web submission form) |

---

## 5. Re-Syndication & Version Update Workflow

Whenever a new minor version (e.g. `0.2.0`) is published:
1. Update `Program_Version` and `Program_Release_Date` in `server/public/pad.xml`.
2. Update installer byte sizes and SHA-256 hashes in `server/public/pad.xml`.
3. Ping Softpedia, MajorGeeks, and SnapFiles with the updated PAD feed.
4. Portals automatically display SWEEPR Cleaner on their **"Recently Updated"** homepage feeds, capturing recurring high-authority backlink spikes and organic downloads at zero cost.
