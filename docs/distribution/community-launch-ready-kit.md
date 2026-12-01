# SWEEPR Cleaner — Ready-to-Execute Community & Launch Kit (Phase 6 Summary Index)

> **Purpose:** Single consolidated launch-execution index linking the pre-written community, Product Hunt, and BetaList submission assets without modifying live `v0.1.0` installer binaries (`FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A`).

---

## 1. Pre-Written High-Intent Reddit Posts (Ready to Copy-Paste)

| Target Community | Source File / Section | Target Angle | Optimal Window (UTC) |
| :--- | :--- | :--- | :--- |
| **`r/Windows11`** | [`docs/distribution/community/r-windows11-breakdown.md`](./community/r-windows11-breakdown.md) | 455-pattern (71-rule) & Windows storage audit + read-only PowerShell C: drive audit + `WinSxS` / `hiberfil.sys` safety | Tue–Wed 13:00–15:00 UTC |
| **`r/pcmasterrace` & `r/OptimizedGaming`** | [`docs/distribution/community/r-pcmasterrace-breakdown.md`](./community/r-pcmasterrace-breakdown.md) | Stale DX12/Vulkan PSO shader cache (`DXCache`, `DxCache`, `depotcache`) 1% low stutter + read-only PowerShell check | Tue–Wed 13:00–15:00 UTC |
| **`r/pcgaming`** | [`docs/ZERO_CAC_LAUNCH_PLAYBOOK.md` §2](../ZERO_CAC_LAUNCH_PLAYBOOK.md) | 6 hidden gaming space sinks + read-only PowerShell script + `https://sweeprcleaner.com/benchmark` | Weekday 14:00–17:00 UTC |
| **`r/StableDiffusion`** | [`docs/ZERO_CAC_LAUNCH_PLAYBOOK.md` §3](../ZERO_CAC_LAUNCH_PLAYBOOK.md) | ComfyUI `temp`, `pip/Cache`, `.cache/huggingface/hub` `.incomplete` blobs, Ollama blobs | Weekday 15:00–18:00 UTC |

---

## 2. Product Hunt Launch Checklist (Gated by Human Cloudflare Turnstile)

- **Submit URL:** https://www.producthunt.com/posts/new
- **Status:** Requires interactive human Turnstile pass (`https://www.producthunt.com/products/sweepr-cleaner` returned `BOT_CHECK_DETECTED`).
- **Ready Copy:** [`docs/distribution/switcher-directory-profiles.md` §3](./switcher-directory-profiles.md)
  - **Product Name:** `SWEEPR Cleaner`
  - **Tagline (60 chars):** `6.76MB native Rust PC cleaner with zero background bloatware`
  - **Website:** `https://sweeprcleaner.com`
  - **Download:** `https://sweeprcleaner.com/download`
  - **Topics:** `Windows`, `Mac`, `Productivity`, `Developer Tools`, `Privacy`
- **Local Upload Image Assets:**
  - Icon (`512x512`): `C:\Users\Benjamin\Downloads\desktop_cleaner\server\public\icon-512.png`
  - Screenshot 1 (Smart Scan `1280x800`): `C:\Users\Benjamin\.gemini\antigravity\brain\775d60a1-e03f-44b7-a05f-e0d1ec22a639\scratch\uptodown-assets\01-smart-scan.png`
  - Screenshot 2 (App Uninstaller `1280x800`): `C:\Users\Benjamin\.gemini\antigravity\brain\775d60a1-e03f-44b7-a05f-e0d1ec22a639\scratch\uptodown-assets\02-app-uninstaller.png`
  - Screenshot 3 (Duplicate Finder `1280x800`): `C:\Users\Benjamin\.gemini\antigravity\brain\775d60a1-e03f-44b7-a05f-e0d1ec22a639\scratch\uptodown-assets\03-duplicate-finder.png`
  - Hero 16:9 (`1920x1080`): `C:\Users\Benjamin\.gemini\antigravity\brain\775d60a1-e03f-44b7-a05f-e0d1ec22a639\scratch\msstore-assets\screenshot-1920x1080.png`

---

## 3. BetaList Submission Quick Fields

- **Submit URL:** https://betalist.com/submit
- **Startup Name:** `SWEEPR Cleaner`
- **Tagline (<60 chars):** `6.76 MB native Rust PC cleaner & 7-day Undo Quarantine`
- **Website:** `https://sweeprcleaner.com`
- **Category:** `Windows`, `Utilities`, `Privacy`, `Productivity`
- **Pitch:** `SWEEPR Cleaner replaces bloated legacy PC cleaners with a 6.76 MB Authenticode-signed Rust utility featuring zero background processes, plain-English cache safety evidence, and a 7-day Undo Quarantine safety net.`
