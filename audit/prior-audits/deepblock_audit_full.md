

=== LINE 20190 ===
I audited the full **SWEEPR Deepblock** codebase (`c:\Users\Benjamin\Downloads\adblocker`) — browser extension, Android APK, iOS web app & `.mobileconfig`, Windows/macOS installers, interactive web tools, Test Lab, and `server.js`.

### Quick Baseline: What *Actually* Works Today
- **MV3 Network & Cosmetic Blocking:** 253 static DNR rules ([static_ads_and_trackers.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/rules/static_ads_and_trackers.json)) + 100 OTA dynamic DNR rules & 101 cosmetic selectors ([dynamic_delta.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/rules/dynamic_delta.json)).
- **DeepStealth MAIN-World Engine:** Real `fetch`/`XHR`/YouTube player/anti-adblock/popunder hooks in [deepstealth-main.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepstealth-main.js).
- **Cookie Auto-Reject, Element Zapper, Real Tab Hibernation (`chrome.tabs.discard`), Stripe Billing, CRM Sync & QR Device Pairing** all have real implementations.

Below are **20 verified hardcoded, fake, or non-working features** across SWEEPR Deepblock, grouped by surface, with a proposed fix for each.

---

### A. Browser Extension (`extension/`)

1. **Recipe & News Clutter Stripper (`pro_clutter_stripper`) is a 100% no-op**
   - **Evidence:** [deepblock-content.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js#L419-L429) finds `[itemtype*="schema.org/Recipe"]` and **only calls `reportMetric('clutterStripped', 1)`** without removing newsletter pop-ups, floating videos, or recipe preambles — despite [index.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/index.html#L543) & [pricing.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/pricing.html#L325) advertising *"Strips newsletter pop-ups, floating video players, and recipe clutter in 1 click."*
   - **Proposed Fix:** Implement real DOM removal for sticky floating video containers, newsletter signup modals, and an optional *"Jump to Recipe"* collapse/cleanup on recipe pages (behind its own toggle) — **or** drop the claim and unused `pro_clutter_stripper` module.

2. **"Encrypted DNS Proxy" (`encryptedDnsEnabled` / `bundle_encrypted_dns_proxy`) is fake in the extension**
   - **Evidence:** [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L374), [popup.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/popup.js#L433), [welcome.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/welcome.js#L75), [server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L1188), and [login.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/login.html#L170). Chrome/Firefox MV3 extensions **cannot** run a DNS proxy or set OS/browser DoH. `encryptedDnsEnabled` is a dead boolean only read by `popup.js` to display a Sweepr VPN upsell banner.
   - **Proposed Fix:** Remove `encryptedDnsEnabled` / `bundle_encrypted_dns_proxy` from extension state & the portal's *"Active Modules"* list, and scope DNS-level protection strictly to OS/mobile profiles (backed by a real SWEEPR DNS endpoint if offered).

3. **"Tracker-Free Links" (`trackerProtection`) popup toggle does nothing**
   - **Evidence:** [popup.html](file:///c:/Users/Benjamin/Downloads/adblocker/extension/popup.html#L978-L984) renders a switch for `trackerProtection`, and [static_ads_and_trackers.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/rules/static_ads_and_trackers.json) Rule #6 *does* strip 17 tracking query params (`gclid`, `fbclid`, `utm_*`). However, `settings.trackerProtection` is **never read** in `background.js`, `deepblock-content.js`, or `deepstealth-main.js` — toggling it OFF leaves Rule #6 active as long as `adBlocking` is ON.
   - **Proposed Fix:** Split Rule #6 into its own MV3 static ruleset (`url_tracking_params` in [manifest.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/manifest.json#L75-L83)) and toggle it in `background.js` (`TOGGLE_SETTING` & `syncExtensionProtectionRules`) according to `settings.trackerProtection`.

4. **Canvas / WebGL / AudioContext Fingerprinting protection does not exist**
   - **Evidence:** [browser-fingerprint-test.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/browser-fingerprint-test.html#L120-L144) and [is-my-adblocker-working.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/is-my-adblocker-working.html#L89-L114) claim DeepStealth *"injects imperceptible, session-unique cryptographic noise into Canvas readbacks and AudioContext buffers"* and check `data-sweepr-deepblock` / `window.__SWEEPR_DEEPSTEALTH__`. Neither [deepstealth-main.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepstealth-main.js) nor [deepblock-content.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js) wraps Canvas/WebGL/Audio APIs or sets those flags.
   - **Proposed Fix:** Either implement real opt-in, session-seeded Canvas 2D (`toDataURL`/`getImageData`) + AudioContext buffer noise injection in `deepstealth-main.js` (with a popup toggle so graphics/WebGL apps can opt out), **or** remove the fingerprint-spoofing claims from the site and tools.

5. **Unregistered `cryptominers_and_heavy_scripts` ruleset silently breaks direct ruleset activation**
   - **Evidence:** [cryptominers.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/rules/cryptominers.json) contains only 3 defunct rules (`coinhive.com`, shut down in 2019) and is **not registered** in [manifest.json](file:///c:/Users/Benjamin/Downloads/adblocker/extension/manifest.json#L75-L83). Yet [popup.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/popup.js#L773) (`L773`, `L990`) and [welcome.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/welcome.js#L138) call `updateEnabledRulesets({ enableRulesetIds: ['ads_and_trackers', 'cryptominers_and_heavy_scripts'] })`, which **throws an exception swallowed by an empty `catch (e) {}`**, silently failing to enable even `ads_and_trackers` on those paths.
   - **Proposed Fix:** Remove the nonexistent `cryptominers_and_heavy_scripts` ID from `popup.js`/`welcome.js` (routing all ruleset syncing through `background.js`) and either register a maintained cryptominer ruleset in `manifest.json` or merge active miner domains into `static_ads_and_trackers.json`.

6. **`adsBlocked` network counter cannot work in Chrome Web Store production builds**
   - **Evidence:** [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L801-L811) relies on `chrome.declarativeNetRequest.onRuleMatchedDebug`, which Chrome **disables in store-installed extensions** (unpacked developer mode only, and requires `declarativeNetRequestFeedback` permission missing from `manifest.json`). Only cosmetic DOM hides increment `adsBlocked` in production.
   - **Proposed Fix:** Enable `chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true })` for real per-tab network block counts on the icon badge, and label the popup counter accurately (e.g., *"Elements & Trackers Handled"* or read `getMatchedRules()` if `declarativeNetRequestFeedback` is added — noting store review implications).

7. **RAM Speedometer, "GB Saved", and "Time Saved" are hardcoded linear formulas + fake `0.4 GB` fallback**
   - **Evidence:**
     - [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L1155-L1156): `estimatedGb = max(0.8, 0.65 + activeTabs.length * 0.145)` and `slowdownPct = min(78, max(8, round(estimatedGb * 6.2)))`.
     - [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L1243): hardcodes `0.14 GB` per discarded tab; [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L1465) fabricates `secondsSaved = max(1, round(totalThreats * 0.42))`.
     - [popup.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/popup.js#L639): falls back to **`0.4 GB Saved`** (`(res.stats && res.stats.ramSavedGb) || 0.4`) even when **0 tabs were hibernated**.
   - **Proposed Fix:** Display real counts (`X idle tabs hibernated`, `~X MB est.`), clearly mark memory estimates as approximations, and remove the `|| 0.4` fallback so `0 tabs` displays `All tabs already optimized`.

8. **AI Slop SERP Purifier uses toy placeholder regexes**
   - **Evidence:** [deepblock-content.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js#L30-L35) & [L389-L417](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js#L389-L417) only match 4 contrived URL patterns (`/best-.*-reviews-\d{4}/`, `/ai-generated-guide/`, `/content-farm/`, `/top10-affiliate-spam/`) and 2 meme phrases (`delve into the tapestry`, `in conclusion, when choosing the best`).
   - **Proposed Fix:** Sync a real curated content-farm/AI-aggregator domain list via `/api/filters/delta` + real SERP sponsored/AI-overview card selectors (or remove the feature claim).

9. **Fake Shop Detector shows a hardcoded false claim and over-triggers on normal stores**
   - **Evidence:** [deepblock-content.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js#L432-L462) triggers an interstitial on *any* Shopify/cart page containing `[class*="countdown" i]`, `[id*="hurrify" i]`, or `[class*="scarcity" i]` and prints the hardcoded string `"High-pressure promotional layout matching known clearance scam templates"` despite having **zero scam-template database or domain-age lookup** (contradicting [is-this-shop-a-scam.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/is-this-shop-a-scam.html#L133), which claims *"14 on-device heuristic signals including newly registered domains, copied return policies, and fake Trustpilot badge images"*).
   - **Proposed Fix:** Require a multi-signal score (synced scam-domain blocklist via `/api/filters/delta` + risky TLD/hyphenation + missing contact/company details + countdown/fake-badge heuristics) before firing an interstitial, and only list reasons that actually matched.

10. **RAM Tamer paid add-on isn't actually gated, `cloudTabSyncEnabled` has no UI toggle, and `adBlocking=false` breaks unrelated modules**
    - **Evidence:**
      - `server.js` charges extra for the **Total Tab & RAM Tamer** add-on, yet [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L1170) (`L1170`, `L1321`) only checks `proActive && licenseKey` (ignoring `ramTamerActive`), while [popup.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/popup.js#L432) still upsells it when `!ramTamerActive`.
      - [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L387) initializes `cloudTabSyncEnabled: false`, but **no UI control exists** in `popup.html` or `welcome.html` to turn it on.
      - [deepblock-content.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/content/deepblock-content.js#L1301): turning off `adBlocking` returns early and disables Cookie Auto-Reject, SERP Purifier, Fake Shop Alerts, and Element Zapper too.
    - **Proposed Fix:** Decide whether RAM Tamer is included in Pro (remove paid add-on upsells) or enforce `ramTamerActive` in `background.js`; expose a toggle for Cloud Tab Sync (or remove dead code); decouple `adBlocking === false` from independent content-script modules.

---

### B. Mobile Apps & Apple Profile (`mobile/` & `website/`)

11. **Android APK (`SWEEPRDeepblock.apk`) is a static WebView shell that copies AdGuard's free DNS and fakes `"PROTECTED"`**
    - **Evidence:** [MainActivity.java](file:///c:/Users/Benjamin/Downloads/adblocker/mobile/android/src/com/sweepr/deepblock/MainActivity.java#L1-L140) only requests `INTERNET` permission (**no `VpnService`, no local DNS filter, no blocker**). Tapping the orb in [mobile/android/assets/index.html](file:///c:/Users/Benjamin/Downloads/adblocker/mobile/android/assets/index.html#L498-L517) copies **`dns.adguard-dns.com`** (a third-party free public resolver!), opens Android Settings, and **immediately hardcodes `"PROTECTED"`** without checking whether Private DNS was enabled. It also hardcodes `SHIELD ON` before setup (`L357`), `Rules: 340,000+` (`L382`), and static `ACTIVE` badges (`L392-L398`) for Video/Pre-Roll, Cookie Auto-Closer, and Fake Shop Guard — **none of which work via DNS on Android**.
    - **Proposed Fix:** Either build a real native Android `VpnService` DNS/content shield (or run a SWEEPR-branded DoT/DoH DNS server and verify real OS Private DNS status via `ConnectivityManager.getLinkProperties().getPrivateDnsServerName()`), remove non-DNS claims (Video/Cookie/Scam), and reflect real active state.

12. **iOS Web App (`ios-app.html`) gives Android instructions, lists 7 fake desktop shields, uses AdGuard DNS, and advertises a nonexistent Safari extension**
    - **Evidence:**
      - [ios-app.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/ios-app.html#L373) (`L373`, `L443`, `L531-L550`) calls `enableAndroidDnsShield()` and tells **iPhone/iPad users**: `"Copied dns.adguard-dns.com! Paste in Network -> Private DNS and Save."` (iOS has no Private DNS menu!).
      - [ios-app.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/ios-app.html#L404-L422) shows static `ACTIVE` badges for Video Pre-Roll Blocker, Cookie Auto-Closer, RAM Tamer, and *"7 Active: Fandom, Crunchyroll, SoundCloud, Roblox, TikTok, Reddit, Pinterest"*.
      - [sweepr-deepblock.mobileconfig](file:///c:/Users/Benjamin/Downloads/adblocker/website/sweepr-deepblock.mobileconfig#L39) points iOS/macOS DNS to **`https://dns.adguard-dns.com/dns-query`** (free public AdGuard, no license check).
      - [download.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/download.html#L151) has `safari: ''` — **there is no Safari Web Extension** anywhere in the repo despite `index.html`, `pricing.html`, `download.html`, and `welcome.html` advertising Safari support.
    - **Proposed Fix:** Replace the Android function in `ios-app.html` with a proper iOS `.mobileconfig` download/install flow pointing to a SWEEPR-operated DoH server (or ship a real native Safari Content Blocker / Web Extension via Xcode), remove desktop-only badges from `ios-app.html`, and remove/clarify *"Safari"* claims until a real Safari extension exists.

---

### C. Desktop Installers (`installer/` & `website/`)

13. **Windows `.exe` & macOS `.command` contradict paid gating, skip server key validation, overstate audit count, and break Chrome profiles**
    - **Evidence:**
      - [SWEEPRDeepblockSetup.cs](file:///c:/Users/Benjamin/Downloads/adblocker/installer/SWEEPRDeepblockSetup.cs#L1487) (`L1487`, `L1546`, `L1564`) and [SWEEPR-Deepblock-Installer.command](file:///c:/Users/Benjamin/Downloads/adblocker/website/SWEEPR-Deepblock-Installer.command#L15) advertise *"100% Free Forever — No license key required"*, directly contradicting [background.js](file:///c:/Users/Benjamin/Downloads/adblocker/extension/background.js#L7-L15) where **all blocking is disabled without Pro**.
      - [SWEEPRDeepblockSetup.cs](file:///c:/Users/Benjamin/Downloads/adblocker/installer/SWEEPRDeepblockSetup.cs#L1550-L1558) and [SWEEPR-Deepblock-Installer.command](file:///c:/Users/Benjamin/Downloads/adblocker/website/SWEEPR-Deepblock-Installer.command#L20-L22) report *"verified / validated"* using only a local regex — **never calling `/api/license-verify`** (so `SWEEPR-DB-FAKE-FAKE-FAKE` passes).
      - [SWEEPRDeepblockSetup.cs](file:///c:/Users/Benjamin/Downloads/adblocker/installer/SWEEPRDeepblockSetup.cs#L425) (`L425`, `L485-L547`, `L1234`) calls its scanner a **"14-Point Scam Audit"**, but only runs **8** checks.
      - [SWEEPRDeepblockSetup.cs](file:///c:/Users/Benjamin/Downloads/adblocker/installer/SWEEPRDeepblockSetup.cs#L747-L756) launches Chrome/Edge with `--load-extension` + an empty `--user-data-dir="BrowserProfile_chrome"` (losing the user's real profile, and `--load-extension` is disabled on Chrome 137+ branded builds).
    - **Proposed Fix:** Align installer copy with actual Free vs. Pro behavior, verify keys live against `POST /api/license-verify`, update copy to *"8-Point Audit"* (or add the missing 6 checks), and route Chrome/Edge installs to the official Chrome Web Store / Edge Add-ons URLs (matching macOS).

---

### D. Interactive Web Tools & Test Lab (`website/`)

14. **Test Lab (`/test-lab`) is rigged to pass 8/8 (`100% Protected`) with NO ad blocker installed**
    - **Evidence:**
      - [test-lab.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/test-lab.html#L38) loads `<script src="/deepstealth-preview.js" defer></script>` on the page itself, injecting every stub (`canRunAds`, `googletag`, `fuckAdBlock`, `google.ima`, `fetch`/`XHR` mocks, bait spoofs) for **all visitors**.
      - Test 7 ([L458-L463](file:///c:/Users/Benjamin/Downloads/adblocker/website/test-lab.html#L458-L463)) sets `ytVideo.muted = true; ytVideo.playbackRate = 16; ytSkipBtn.click();` itself and then asserts they happened.
      - Test 8 ([L474-L479](file:///c:/Users/Benjamin/Downloads/adblocker/website/test-lab.html#L474-L479)) calls `wall.remove()` and `overflow = 'auto'` itself and then asserts the wall is gone.
      - [L507](file:///c:/Users/Benjamin/Downloads/adblocker/website/test-lab.html#L507) checks `dataset.sweeprExtensionActive === '1'`, which the extension never sets.
    - **Proposed Fix:** Remove unconditional loading of `/deepstealth-preview.js` (or put it behind an explicit *"Simulate Deepblock Preview"* button with a clear demo banner), remove the self-mutating lines in Tests 7 & 8 so only a real installed blocker can pass them, and have the extension pass genuinely.

15. **`/tools/is-my-adblocker-working` fakes 7 of 8 checks and scores real SWEEPR Deepblock Pro users `0/8`**
    - **Evidence:** [is-my-adblocker-working.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/is-my-adblocker-working.html#L155-L186) never runs checks 1, 3, 4, 5, 6, 7, or 8 — it only checks one `div.adsbox` and nonexistent `data-sweepr-deepblock` / `window.__SWEEPR_DEEPSTEALTH__` flags. Because DeepStealth deliberately spoofs `bait.offsetHeight = 250`, **actual paying Deepblock Pro users score `0/8 (0% EXPOSED)`**!
    - **Proposed Fix:** Implement genuine independent probes for each check card (real blocked ad-script `fetch`, cosmetic element test, CMP banner test, tracker beacon probe, URL param strip test, etc.) and detect active protection accurately without relying on unspoofed `adsbox` height.

16. **`/tools/dns-leak-test` performs zero DNS leak checks**
    - **Evidence:** [dns-leak-test.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/dns-leak-test.html#L64-L107) is titled *"Live DNS Privacy & URL Tracking Parameter Leak Test"*, but only runs local `new URL(raw)` query-param stripping — no DNS resolver query occurs.
    - **Proposed Fix:** Either wire a real unique-subdomain DNS resolver lookup endpoint or rename the page accurately to *"URL Tracking Parameter Stripper"*.

17. **`/tools/browser-ram-calculator` labels a static multiplication slider as a "Live Diagnostic"**
    - **Evidence:** [browser-ram-calculator.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/tools/browser-ram-calculator.html#L65) (`L65`, `L108-L120`) only computes `tabs * perTabMb * 0.55` and `tabs * 140`.
    - **Proposed Fix:** Relabel honestly as an *"Interactive RAM Savings Estimator"* (and optionally read `performance.memory` in Chromium as an optional real tab snapshot).

---

### E. Backend Server, Billing & Portal (`server.js` & `website/`)

18. **Viral Referral Rewards (`+30 Days Pro + RAM Tamer`) never credit anyone**
    - **Evidence:** [test-lab.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/test-lab.html#L184-L189) and [server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L2980-L3066) promise *"Give 14 Days Pro + RAM Tamer, Get +30 Days DeepBlock Pro + RAM Tamer (credited automatically via extension heartbeat)"*. `/api/referral/redeem` only increments counters in `data/referrals.json`; neither `/api/license-verify`, `/api/telemetry`, nor `background.js` ever reads `referrals.json` or extends any subscription/trial. Also `test-lab.html` (`L204`, `L543`) hardcodes `ram=640` on the share-card SVG.
    - **Proposed Fix:** Either wire real trial-token issuance + Stripe `trial_end`/subscription extension (or CRM expiry extension) into `/api/referral/redeem` & `/api/license-verify`, **or** remove the unimplemented referral reward banner until built.

19. **Hardcoded / seeded fake telemetry, A/B revenue, and silent-drop support tickets in `server.js`**
    - **Evidence:**
      - **`/api/telemetry/live-proof`** ([server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L2896-L2945)): hardcodes `verifiedBlockedDomainsCount: 10218`, `cmpFrameworksCovered: 150`, `auditedPublishersCount: 150`, `avgRamReclaimedPct: 62`, `dnrLookupLatencyUs: 15`, and 5 hardcoded `recentVerifiedReceipts`. Plus [L2911](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L2911) reads `d.rules` instead of `d.dynamicDnrRules`, returning `activeOtaDeltaRules: 0` instead of `100`.
      - **`/api/ab/paywall` bandit** ([server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L2729-L2733)): seeds fake visitors (`42/44/41`), conversions (`2/3/2`), and GBP revenue (`£59.98 / £149.97 / £179.98`) in code, causing Thompson/bandit exploitation (`80/20`) on fabricated data.
      - **`/api/support`** ([server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L5797-L5806)): if Central CRM is unreachable, fabricates a random `DB-XXXXXX` ticket ID and returns `200 { ok: true }` while silently dropping the user's support message with zero local persistence or retry queue.
    - **Proposed Fix:** Compute `/api/telemetry/live-proof` counts directly from actual rule JSON files & real telemetry logs (fixing `d.dynamicDnrRules`); initialize A/B bandit state at `0` with uniform exploration until real conversions exist; persist failed `/api/support` submissions to a retry queue or return `503` if undelivered.

20. **Cross-surface Device Limit & Monthly Renewal Price mismatches**
    - **Evidence:**
      - **Devices:** [server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L774) enforces `MAX_DEVICES_PER_LICENSE = 4` (and [login.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/login.html#L177) displays `0 / 4 Active`), while [order.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/order.html#L404), `pricing.html`, `index.html`, `welcome.html`, and `SWEEPRDeepblockSetup.cs` promise **5 Devices**, and [ios-app.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/ios-app.html#L360) says **3 Devices**.
      - **Renewal Price:** [order.html](file:///c:/Users/Benjamin/Downloads/adblocker/website/order.html#L2072) hardcodes *"Renews at standard £9.99/mo"* in the intro-offer banner, whereas [server.js](file:///c:/Users/Benjamin/Downloads/adblocker/server.js#L206) charges **`monthlyAmount: 499` (£4.99/mo)** (and ignores the visitor's currency!).
    - **Proposed Fix:** Standardize device limit across `server.js` and all templates (bump `MAX_DEVICES_PER_LICENSE = 5` to match checkout/marketing, or update all copy to `4`), and render the renewal price in `order.html` dynamically from `/api/pricing`.

---

### Proposed Phased Remediation Plan

| Phase | Scope | Findings Covered | Goal |
|---|---|---|---|
| **Phase 1: High-Trust, Billing & Broken-Path Fixes** | `server.js`, `order.html`, `login.html`, `popup.js`, `welcome.js`, `manifest.json`, `background.js`, installers | #2, #3, #5, #7, #10, #13, #19, #20 | Eliminate billing/device contradictions, silent DNR errors, fake `0.4 GB`/A/B/telemetry numbers, silent support ticket drops, and broken `--load-extension` / offline key checks. |
| **Phase 2: Real Extension Upgrades (or Honest Trimming)** | `extension/content/deepblock-content.js`, `deepstealth-main.js`, `background.js`, `rules/` | #1, #4, #6, #8, #9 | Either build real implementations for Recipe Clutter, Canvas/Audio noise, AI Slop domain list, and multi-signal Fake Shop detection — or cleanly remove unbuilt claims. |
| **Phase 3: Honest Web Tools, Test Lab & Referrals** | `website/test-lab.html`, `website/tools/*`, `server.js` | #14, #15, #16, #17, #18 | Make `/test-lab` and `/tools/is-my-adblocker-working` run genuine probes (fixing the 0/8 Pro bug), fix DNS/RAM tool framing, and either wire or remove Referral Rewards. |
| **Phase 4: Mobile Real Architecture & Safari Alignment** | `mobile/android/`, `website/ios-app.html`, `sweepr-deepblock.mobileconfig`, `download.html` | #11, #12 | Replace third-party `dns.adguard-dns.com` & fake `PROTECTED` states with real SWEEPR DNS/Android `VpnService` + verified status, fix iOS instructions, and align Safari availability copy. |

---

### Decisions Needed Before Executing
Before I hand this off to implement, please let me know how you'd like to handle the 5 build-vs-remove calls:

1. **Device limit (#20):** Raise `MAX_DEVICES_PER_LICENSE` in `server.js` from `4` → **`5`** to match your marketing/checkout pages, or standardize marketing down to `4`?
2. **RAM Tamer Add-On (#10):** Enforce paid `ramTamerActive` gating in `background.js`, or include RAM Tamer in base Pro and drop the paid add-on upsell?
3. **Extension features (#1 Recipe Clutter, #4 Canvas/Audio Fingerprint Noise, #8 AI Slop, #9 Fake Shop):** Build real lightweight implementations for all four in the extension, or only keep the ones you actively want to maintain and remove the rest?
4. **Viral Referral Rewards (#18):** Wire real 14-day trial / +30-day license expiry extensions in `server.js` + `background.js`, or hide the referral reward banner for now?
5. **Mobile & Safari (#11–#12):** Do you want **Phase 1–3** shipped first while we scope a dedicated Phase 4 (SWEEPR-hosted DoT/DoH DNS + real Android `VpnService` + real iOS `.mobileconfig`/Safari extension), or should we immediately strip the broken Android-on-iOS / AdGuard / Safari claims from `ios-app.html` & marketing pages in Phase 1 too?
