# Switcher Directory Profiles & Comparison Listings

This document contains publication-ready profiles, competitor tag mappings, comparison copy, and launch assets for **AlternativeTo**, **SaaSHub**, and **Product Hunt**.

---

## 1. AlternativeTo.net Profile & 7-Competitor Tagging

- **Portal URL:** [https://alternativeto.net/](https://alternativeto.net/)
- **Add Software URL:** [https://alternativeto.net/software/create/](https://alternativeto.net/software/create/)
- **Application Name:** `Sweepr Cleaner`
- **Website URL:** `https://sweeprcleaner.com`
- **Download Link:** `https://sweeprcleaner.com/download`
- **License Type:** `Freemium` (Unlimited Free Temp & Browser Cache Clean to OS Recycle Bin; optional Pro upgrade for 5 devices, Solo 1-Device Annual, or Lifetime v1.x)
- **Platforms Supported:** `Windows` (10, 11), `macOS`, `Linux`
- **Short Pitch (<140 chars):**
  `Ultra-lightweight native Rust PC cleaner and privacy optimizer. Zero background daemons, 60s scans, and 1-click quarantine rollback.`

### Full Description (AlternativeTo Markdown)
```markdown
Sweepr Cleaner is a modern, ultra-lightweight PC cleaner and storage optimizer engineered in native Rust for Windows 10, Windows 11, and macOS.

Designed specifically as an antidote to legacy desktop cleaners that have grown bloated with background telemetry daemons, adware bundles, and aggressive upsell popups, Sweepr Cleaner delivers rapid disk reclamation with zero resident memory footprint.

### Key Highlights
- **⚡ Native Rust Engine (6.76 MB):** Launches instantly, consumes under 40 MB of RAM during active execution, and scans nested system directories in under 60 seconds.
- **🛑 Zero Background Processes:** Runs strictly on demand. No resident background services, no startup tray daemons, and zero CPU/RAM impact when closed.
- **🛡️ 7-Day Undo Quarantine (Pro; 2–10 GB budget, 5 GB default):** Eliminates the risk of broken apps. Cleaned caches and temporary files are moved via same-volume O(1) move into a local 7-day quarantine vault (OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits).
- **🔍 Modern Storage Sinks:** Targets gigabytes of hidden bloat ignored by traditional cleaners: DirectX 11/12 and Vulkan shader caches, NVIDIA DXCache, AMD DxCache, Steam depotcache chunks, Discord/Spotify Electron bloat, and WSL2/Docker virtual disks.
- **🧹 Smart App Uninstaller:** Drag-and-drop uninstallation that purges orphaned leftovers and stale AppData folders left behind by standard Windows uninstalls.
- **📑 Cryptographic Duplicate Finder:** Uses cryptographic SHA-256 byte comparisons to find true duplicate files without false positives.
- **🔒 Secure File Shredder:** SSD-aware 1-pass / rotational HDD 3-pass best-effort file shredder (noting earlier copies may survive on SSDs with TRIM/wear-leveling) plus HDD-only free-space zeroing.
```

### Competitor Tag Mappings (7 High-Intent Targets)
Tag Sweepr Cleaner as an alternative to the following 7 applications during submission:
1. `CCleaner`
2. `BleachBit`
3. `CleanMyPC`
4. `CleanMyMac`
5. `Wise Disk Cleaner`
6. `Glary Utilities`
7. `Avast Cleanup`

### Head-to-Head Comparison Arguments for Community Discussions

| Competitor | Primary User Pain Point | SWEEPR Cleaner Advantage |
| :--- | :--- | :--- |
| **CCleaner** | 85+ MB bloated installer, persistent background telemetry daemons (`CCleaner64.exe`), bundled Avast/AVG adware, risky registry tampering. | Tiny 6.76 MB Rust installer (7,085,912 bytes), 0 MB background RAM when closed, 100% clean installer, transparent path preview with 7-day undo safety net. |
| **BleachBit** | Outdated GTK2 interface from the 2000s, intimidating for everyday users, immediate irreversible deletion without rollback, no uninstaller or duplicate finder. | Modern glassmorphic UI, safe guided presets, 7-day quarantine rollback vault, complete utility suite (uninstaller, duplicate finder, file shredder). |
| **CleanMyPC** | Sunsetted and neglected by MacPaw on Windows, outdated rule definitions. | Actively developed in 2026, optimized for Windows 11 24H2, multi-threaded NVMe traversal, targets modern developer and GPU caches. |
| **CleanMyMac** | Restricted strictly to macOS, heavy 190 MB bundle with persistent menu-bar health monitors, expensive tiered licensing ($39.95–$89.95/yr). | Unified cross-platform license covering up to 5 devices (Windows + Mac + Mobile), 7.08 MB Universal macOS DMG (6.76 MB Windows EXE), 0 background menu-bar daemons, £1.99 1st-mo intro / £49.99/yr (5 devices) or £29.99/yr Solo (1 device), flat renewal. |
| **Wise Disk Cleaner** | Ad-supported freeware interface with banners and confusing legacy tabs. | 100% ad-free, distraction-free interface, SHA-256 duplicate verification, SSD-aware / 3-pass best-effort file shredder. |
| **Glary Utilities** | 20+ legacy modules with aggressive popup upsells and obscure registry tweaks. | Focused high-impact storage and privacy modules, zero nagware, zero background processes. |
| **Avast Cleanup** | Heavy antivirus suite tie-ins, aggressive cross-sells, expensive automatic renewal traps ($69.99/yr+). | Standalone utility, zero antivirus bloat, transparent pricing, 1-click self-serve cancellation. |

### Categories, Tags & Feature Flags
- **Primary Categories:** `System Utilities`, `Disk Cleaner`, `File Management`, `Privacy`
- **Tags:** `disk-cleaner`, `system-cleaner`, `cache-cleaner`, `privacy-tool`, `uninstaller`, `duplicate-finder`, `file-shredder`, `zero-telemetry`, `lightweight`, `rust`, `windows-11`
- **AlternativeTo Feature Checkboxes:**
  - [x] No background processes
  - [x] No telemetry / tracking
  - [x] Dark mode support
  - [x] 64-bit support
  - [x] File Shredder
  - [x] Duplicate file finder
  - [x] Quarantine / Backup & Restore
  - [x] Multi-platform

---

## 2. SaaSHub Profile (DR 78)

- **Portal URL:** [https://www.saashub.com/](https://www.saashub.com/)
- **Submission URL:** [https://www.saashub.com/submit](https://www.saashub.com/submit)
- **Product Name:** `Sweepr Cleaner`
- **Product URL:** `https://sweeprcleaner.com`
- **Logo URL:** `https://sweeprcleaner.com/icon-192.png`
- **Categories:** `Desktop Optimization`, `System Utilities`, `Disk Management`
- **Competitors to Link:** `CCleaner`, `CleanMyMac`, `BleachBit`, `CleanMyPC`, `Wise Disk Cleaner`
- **Short Pitch:**
  `Native Rust PC and system cleaner for Windows, macOS, and Linux that runs strictly on-demand with zero background telemetry.`
- **Key Features for SaaSHub Matrix:**
  - Native Rust execution (6.76 MB Windows installer, <40 MB active RAM)
  - 0 MB background RAM footprint when closed
  - 7-Day Quarantine Vault with 1-click undo
  - Modern cache cleaning (DirectX shaders, Steam depotcache, Discord/Spotify Electron bloat)
  - Smart App Uninstaller, SHA-256 Duplicate Finder, SSD-aware / 3-Pass Best-Effort File Shredder
  - Multi-platform: 1 license covers 5 devices across Windows, Mac, and mobile (plus Solo 1-Device Annual & Lifetime v1.x options, 30-day money-back guarantee on Annual/Solo/6-Mo/Lifetime)

---

## 3. Product Hunt Launch Profile & Maker Kit (DR 91)

- **Portal URL:** [https://www.producthunt.com/](https://www.producthunt.com/)
- **Post URL:** [https://www.producthunt.com/posts/new](https://www.producthunt.com/posts/new)
- **Product Name:** `SWEEPR Cleaner`
- **Tagline (<60 chars):**
  `6.76MB native Rust PC cleaner with zero background bloatware`
- **Topics:** `Windows`, `Mac`, `Productivity`, `Developer Tools`, `Privacy`
- **Pricing:** `Unlimited free temp/cache clean · £1.99 1st-mo intro / £49.99/yr Pro (5 devices) · £29.99/yr Solo · £79.99 Lifetime`
- **Website URL:** `https://sweeprcleaner.com`
- **Download URL:** `https://sweeprcleaner.com/download`

### Media & Gallery Specifications
- **Thumbnail / Icon:** `https://sweeprcleaner.com/icon-192.png` (192x192 PNG)
- **Gallery Screenshots (1270x760 px):**
  1. *Hero Overview:* Main scan screen showing 60-second DeepClean audit with 24.6 GB reclaimable.
  2. *Safety Net:* 7-Day Quarantine Vault showcasing 1-click restore functionality.
  3. *Gaming & GPU Cleaner:* NVIDIA DXCache and Steam depotcache cleaning view.
  4. *App Uninstaller:* Drag-and-drop uninstaller with orphaned leftovers cleanup.
  5. *Duplicate Finder:* SHA-256 byte comparison photo & video cleaner.

### Official Maker Comment (Benjamin Cook)
```markdown
Hi Product Hunt! 👋

I'm Ben, creator of SWEEPR Cleaner.

Like many of you, I grew up using CCleaner to tidy up my PC. But over the last decade, legacy disk cleaners transformed into bloated 80+ MB monstrosities filled with background telemetry daemons, persistent tray notifications, adware toolbars, and risky "registry cleaners" that cause more harm than good.

Meanwhile, on modern Windows 11 rigs, huge amounts of storage disappear into directories that built-in tools like `cleanmgr` or Storage Sense don't even recognize:
- 15 GB of unindexed NVIDIA and AMD DirectX shader caches
- 20 GB of orphaned Steam depotcache chunks and crash dumps
- 10 GB of Chromium and Electron Service Worker caches across Discord, Slack, and VS Code
- Multi-gigabyte Docker and local AI model caches

I built SWEEPR Cleaner to fix this:

1. ⚡ Fast & Lightweight (<7 MB): Written in 100% native Rust. It launches instantly, uses under 40 MB of RAM, and finishes a complete system scan in under 60 seconds.
2. 🛑 0 MB Background Footprint: Zero background services, zero startup daemons, zero telemetry tracking. When you close the app, it is completely gone.
3. 🛡️ 7-Day Undo Quarantine: Any cleared cache is held in a local recovery folder for 7 days so you can roll back any deletion with a single click.
4. 🧰 All-in-One Utility Suite: Includes a smart drag-and-drop app uninstaller, SHA-256 duplicate finder, and best-effort 3-pass / SSD-aware private file shredder.

The core desktop cleaner is free to download and use on Windows 10 and 11. I would love to hear your feedback on our scan speed and rule definitions!
```

### Launch Day Playbook
1. **Schedule:** Launch at 00:01 AM PST on a Tuesday or Wednesday.
2. **First 60 Minutes:** Post the Maker Comment immediately after the listing goes live.
3. **Engagement:** Respond to all comments within 15 minutes, highlighting the Rust engine and zero-background daemon architecture.
4. **Social Sharing:** Share the direct Product Hunt link on Twitter/X, LinkedIn, and personal tech communities without asking directly for upvotes (respecting Product Hunt community guidelines).
