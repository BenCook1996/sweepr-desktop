import fs from 'node:fs';
import path from 'node:path';
import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const ROOT_DIR = 'c:\\Users\\Benjamin\\Downloads\\desktop_cleaner';
const OUT_DIR = path.join(ROOT_DIR, 'play-store-exports');
fs.mkdirSync(OUT_DIR, { recursive: true });

const FONTS = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..900;1,9..40,400..900&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
`;

// ============================================================================
// SWEEPR CLEANER — OPTION V (Direction V: Loud & Flat Poster)
// ============================================================================
const CLEANER_OPT5_SLIDES = [
  {
    name: 'cleaner-opt5-phone-1-1080x1920.png',
    bg: '#10B981',
    ink: '#052016',
    tilt: '-2.8deg',
    h: 'FREE 14.8 GB<br>IN ONE TAP.',
    s: 'No cloud uploads. Nothing deleted without confirmation.',
    img: 'aso-real-screens/cleaner-dashboard-dark.png'
  },
  {
    name: 'cleaner-opt5-phone-2-1080x1920.png',
    bg: '#0C1410',
    ink: '#F4F7F5',
    tilt: '2.6deg',
    h: 'KILL 312<br>DUPLICATES.',
    s: 'Best Shot AI locks the sharpest photo in every burst.',
    img: 'aso-real-screens/cleaner-bestshot-light.png'
  },
  {
    name: 'cleaner-opt5-phone-3-1080x1920.png',
    bg: '#F4F3EE',
    ink: '#0C1410',
    tilt: '-2.5deg',
    h: 'SWIPE LEFT<br>TO TRASH.',
    s: 'Triage 1,420 camera roll items in minutes.',
    img: 'aso-real-screens/cleaner-swipe-dark.png'
  },
  {
    name: 'cleaner-opt5-phone-4-1080x1920.png',
    bg: '#064E3B',
    ink: '#ECFDF5',
    tilt: '2.8deg',
    h: 'SHRINK 4K VIDEO<br>BY 77%.',
    s: '842 MB clip compressed to 194 MB on-device.',
    img: 'aso-real-screens/cleaner-videoshrink-light.png'
  },
  {
    name: 'cleaner-opt5-phone-5-1080x1920.png',
    bg: '#EAE7DF',
    ink: '#0F172A',
    tilt: '-2.4deg',
    h: 'CAP CHARGE<br>AT 80%.',
    s: 'Protect lithium health & merge 19 duplicate contacts.',
    img: 'aso-real-screens/cleaner-battery-dark.png'
  }
];

function renderCleanerOpt5SlideHtml(sl) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      background: ${sl.bg};
      color: ${sl.ink};
      font-family: 'Manrope', sans-serif;
      display: flex;
      flex-direction: column;
    }
    .copy {
      padding: 88px 72px 36px;
      flex-shrink: 0;
      z-index: 3;
    }
    .copy h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 112px;
      font-weight: 900;
      line-height: 0.91;
      letter-spacing: -0.045em;
      text-transform: uppercase;
    }
    .copy p {
      font-size: 38px;
      font-weight: 700;
      line-height: 1.28;
      margin-top: 24px;
      opacity: 0.86;
      max-width: 28ch;
    }
    .stage {
      flex: 1;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      padding: 20px 54px 0;
      overflow: hidden;
    }
    .cutout {
      width: 94%;
      height: 98%;
      border-radius: 56px 56px 0 0;
      overflow: hidden;
      border: 6px solid currentColor;
      border-bottom: none;
      box-shadow: 0 48px 110px rgba(0, 0, 0, 0.38);
      transform-origin: bottom center;
      transform: rotate(${sl.tilt});
      background: #0B0F0D;
    }
    .cutout img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
  </style></head><body>
    <div class="copy">
      <h1>${sl.h}</h1>
      <p>${sl.s}</p>
    </div>
    <div class="stage">
      <div class="cutout">
        <img src="http://localhost:8765/${sl.img}" />
      </div>
    </div>
  </body></html>`;
}

function renderCleanerOpt5FeatureHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1024px;
      height: 500px;
      overflow: hidden;
      background: #10B981;
      color: #062218;
      font-family: 'Manrope', sans-serif;
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
    }
    .copy {
      padding: 42px 44px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand img {
      width: 44px;
      height: 44px;
      border-radius: 10px;
    }
    .brand span {
      font-family: 'DM Sans', sans-serif;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 54px;
      font-weight: 900;
      line-height: 0.93;
      letter-spacing: -0.045em;
      text-transform: uppercase;
      margin: 14px 0 10px;
    }
    .sub {
      font-size: 18px;
      font-weight: 700;
      line-height: 1.32;
      opacity: 0.88;
      max-width: 36ch;
    }
    .metrics {
      display: flex;
      gap: 28px;
      padding-top: 16px;
      border-top: 2px solid rgba(6, 34, 24, 0.18);
    }
    .metrics strong {
      display: block;
      font-family: 'DM Sans', sans-serif;
      font-size: 22px;
      font-weight: 900;
    }
    .metrics span {
      font-size: 13px;
      font-weight: 700;
      opacity: 0.82;
    }
    .stage {
      background: #059669;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 28px 24px 0;
    }
    .p1 {
      width: 58%;
      height: 95%;
      border-radius: 26px 26px 0 0;
      overflow: hidden;
      border: 4px solid #062218;
      border-bottom: none;
      box-shadow: 0 24px 56px rgba(0, 0, 0, 0.36);
      transform: rotate(-2.4deg);
      transform-origin: bottom center;
      z-index: 2;
    }
    .p2 {
      width: 48%;
      height: 84%;
      border-radius: 22px 22px 0 0;
      overflow: hidden;
      border: 3px solid #062218;
      border-bottom: none;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
      margin-left: -15%;
      transform: rotate(2.8deg);
      transform-origin: bottom center;
      z-index: 1;
    }
    .p1 img, .p2 img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
  </style></head><body>
    <div class="copy">
      <div>
        <div class="brand">
          <img src="http://localhost:8765/play-store-icon-cleaner-512.png" />
          <span>SWEEPR Cleaner</span>
        </div>
        <h1>PHONE FULL?<br>FREE 14.8 GB NOW.</h1>
        <div class="sub">Real on-device photo deduplication, 4K video compression, and swipe cleanup.</div>
      </div>
      <div class="metrics">
        <div><strong>14.8 GB</strong><span>Freed in 1 tap</span></div>
        <div><strong>77% Smaller</strong><span>4K video shrink</span></div>
        <div><strong>Zero Cloud</strong><span>100% on-device</span></div>
      </div>
    </div>
    <div class="stage">
      <div class="p1"><img src="http://localhost:8765/aso-real-screens/cleaner-dashboard-dark.png" /></div>
      <div class="p2"><img src="http://localhost:8765/aso-real-screens/cleaner-swipe-light.png" /></div>
    </div>
  </body></html>`;
}

function renderCleanerOpt5TabletHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1920px;
      height: 1200px;
      overflow: hidden;
      background: #0C1410;
      color: #F4F7F5;
      font-family: 'Manrope', sans-serif;
      display: flex;
      flex-direction: column;
    }
    .top {
      padding: 44px 68px 28px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .top h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 48px;
      font-weight: 900;
      letter-spacing: -0.04em;
      text-transform: uppercase;
    }
    .top span {
      font-size: 22px;
      font-weight: 700;
      color: #10B981;
    }
    .stage {
      flex: 1;
      padding: 0 68px;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
    }
    .bezel {
      width: 100%;
      height: 100%;
      border-radius: 36px 36px 0 0;
      overflow: hidden;
      border: 6px solid #10B981;
      border-bottom: none;
      box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55);
    }
    .bezel img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
  </style></head><body>
    <div class="top">
      <h1>STOP DELETING MEMORIES. SHRINK &amp; DEDUPLICATE ON TABLET.</h1>
      <span>SWEEPR CLEANER · ANDROID TABLET</span>
    </div>
    <div class="stage">
      <div class="bezel">
        <img src="http://localhost:8765/aso-real-screens/cleaner-tablet-dark.png" />
      </div>
    </div>
  </body></html>`;
}

// ============================================================================
// SWEEPR VPN — OPTION II (Direction II: The Quiet Instrument)
// ============================================================================
const VPN_OPT2_SLIDES = [
  {
    name: 'vpn-opt2-phone-1-1080x1920.png',
    specL: 'TUNNEL · UK-LON-01',
    specR: '8 MS RTT',
    h: 'Encrypted in under 90 milliseconds.',
    s: 'Instant WireGuard handshake with quick-pick country cards.',
    img: 'aso-real-screens/vpn-mobile-connected-light.png'
  },
  {
    name: 'vpn-opt2-phone-2-1080x1920.png',
    specL: 'HOME LAN AUDITOR',
    specR: '4 DEVICES SAFE',
    h: 'Know every device on your Wi-Fi.',
    s: 'Audits Smart TVs, routers, and speakers for unencrypted tracking.',
    img: 'aso-real-screens/vpn-mobile-radar-light.png'
  },
  {
    name: 'vpn-opt2-phone-3-1080x1920.png',
    specL: 'GLOBAL ROUTING TABLE',
    specR: '8 LOCATIONS',
    h: 'Switch countries without dropping packets.',
    s: 'Real-time millisecond ping badges before you connect.',
    img: 'aso-real-screens/vpn-mobile-countries-light.png'
  },
  {
    name: 'vpn-opt2-phone-4-1080x1920.png',
    specL: 'ANDROID NETWORK STACK',
    specR: '1.1.1.2 DNS',
    h: 'Full transparency down to the gateway IP.',
    s: 'Shows active transport, local IP, gateway, and HTTPS validation.',
    img: 'aso-real-screens/vpn-android-shields.png'
  },
  {
    name: 'vpn-opt2-phone-5-1080x1920.png',
    specL: 'MULTI-DEVICE SYNC',
    specR: '3 SLOTS',
    h: 'One key protects phone, laptop, and tablet.',
    s: 'Link Android, iOS, Windows, and macOS with no password tracking.',
    img: 'aso-real-screens/vpn-mobile-account-light.png'
  }
];

function renderVpnOpt2SlideHtml(sl) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      background: #F6F7F5;
      color: #111613;
      font-family: 'Manrope', sans-serif;
      display: flex;
      flex-direction: column;
    }
    .spec-line {
      display: flex;
      justify-content: space-between;
      padding: 64px 80px 0;
      font-size: 28px;
      font-weight: 700;
      color: #5B635E;
      letter-spacing: 0.04em;
    }
    .copy {
      padding: 36px 80px 54px;
      flex-shrink: 0;
    }
    .copy h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 82px;
      font-weight: 700;
      letter-spacing: -0.032em;
      line-height: 1.08;
      color: #0F172A;
    }
    .copy p {
      font-size: 36px;
      font-weight: 500;
      line-height: 1.35;
      margin-top: 20px;
      color: #475569;
      max-width: 32ch;
    }
    .stage {
      flex: 1;
      padding: 0 84px;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      overflow: hidden;
    }
    /* Concentric Hardware Bezel: Outer 76px, Padding 16px -> Inner 60px */
    .hw-frame {
      width: 100%;
      height: 100%;
      background: #1A1F1C;
      padding: 16px 16px 0 16px;
      border-radius: 76px 76px 0 0;
      box-shadow: 0 16px 36px rgba(15, 23, 19, 0.08), 0 48px 110px rgba(15, 23, 19, 0.18);
    }
    .hw-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      border-radius: 60px 60px 0 0;
      display: block;
    }
  </style></head><body>
    <div class="spec-line">
      <span>${sl.specL}</span>
      <span>${sl.specR}</span>
    </div>
    <div class="copy">
      <h1>${sl.h}</h1>
      <p>${sl.s}</p>
    </div>
    <div class="stage">
      <div class="hw-frame">
        <img src="http://localhost:8765/${sl.img}" />
      </div>
    </div>
  </body></html>`;
}

function renderVpnOpt2FeatureHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1024px;
      height: 500px;
      overflow: hidden;
      background: #F6F7F5;
      color: #0F172A;
      font-family: 'Manrope', sans-serif;
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
    }
    .copy {
      padding: 44px 46px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-badge {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #047857;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'DM Sans', sans-serif;
      font-weight: 900;
      font-size: 20px;
    }
    .brand span {
      font-family: 'DM Sans', sans-serif;
      font-size: 19px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 50px;
      font-weight: 800;
      line-height: 1.02;
      letter-spacing: -0.038em;
      margin: 14px 0 10px;
    }
    .sub {
      font-size: 17.5px;
      font-weight: 500;
      line-height: 1.38;
      color: #475569;
      max-width: 36ch;
    }
    .metrics {
      display: flex;
      gap: 26px;
      padding-top: 16px;
      border-top: 1px solid rgba(15, 23, 42, 0.14);
    }
    .metrics strong {
      display: block;
      font-family: 'DM Sans', sans-serif;
      font-size: 20px;
      font-weight: 800;
      color: #0F172A;
    }
    .metrics span {
      font-size: 12.5px;
      font-weight: 600;
      color: #64748B;
    }
    .stage {
      background: #E6EAE6;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 28px 24px 0;
    }
    .p1 {
      width: 58%;
      height: 95%;
      background: #1A1F1C;
      padding: 6px 6px 0 6px;
      border-radius: 26px 26px 0 0;
      box-shadow: 0 22px 50px rgba(15, 23, 42, 0.22);
      z-index: 2;
    }
    .p2 {
      width: 48%;
      height: 84%;
      background: #1A1F1C;
      padding: 5px 5px 0 5px;
      border-radius: 22px 22px 0 0;
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.16);
      margin-left: -15%;
      z-index: 1;
    }
    .p1 img, .p2 img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      border-radius: 20px 20px 0 0;
      display: block;
    }
  </style></head><body>
    <div class="copy">
      <div>
        <div class="brand">
          <div class="brand-badge">S</div>
          <span>SWEEPR VPN</span>
        </div>
        <h1>Verifiable privacy.<br>Zero noise.</h1>
        <div class="sub">Audited WireGuard cryptography, Cloudflare 1.1.1.2 DNS filtering, and LAN device inspection.</div>
      </div>
      <div class="metrics">
        <div><strong>Curve25519</strong><span>ChaCha20Poly1305</span></div>
        <div><strong>8 Countries</strong><span>10 Gbps bare-metal</span></div>
        <div><strong>3 Devices</strong><span>Instant QR link</span></div>
      </div>
    </div>
    <div class="stage">
      <div class="p1"><img src="http://localhost:8765/aso-real-screens/vpn-mobile-connected-light.png" /></div>
      <div class="p2"><img src="http://localhost:8765/aso-real-screens/vpn-mobile-account-light.png" /></div>
    </div>
  </body></html>`;
}

function renderVpnOpt2TabletHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    html, body {
      width: 1920px;
      height: 1200px;
      overflow: hidden;
      background: #F6F7F5;
      color: #0F172A;
      font-family: 'Manrope', sans-serif;
      display: flex;
      flex-direction: column;
    }
    .top {
      padding: 44px 72px 28px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .top h1 {
      font-family: 'DM Sans', sans-serif;
      font-size: 44px;
      font-weight: 800;
      letter-spacing: -0.032em;
    }
    .top span {
      font-size: 20px;
      font-weight: 700;
      color: #047857;
      letter-spacing: 0.03em;
    }
    .stage {
      flex: 1;
      padding: 0 72px;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
    }
    .bezel {
      width: 100%;
      height: 100%;
      background: #1A1F1C;
      padding: 12px 12px 0 12px;
      border-radius: 36px 36px 0 0;
      box-shadow: 0 28px 70px rgba(15, 23, 42, 0.18);
    }
    .bezel img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      border-radius: 24px 24px 0 0;
      display: block;
    }
  </style></head><body>
    <div class="top">
      <h1>Clean light-mode split view for location switching and LAN inspection</h1>
      <span>WIREGUARD · 1.1.1.2 DNS · TABLET</span>
    </div>
    <div class="stage">
      <div class="bezel">
        <img src="http://localhost:8765/aso-real-screens/vpn-tablet-light.png" />
      </div>
    </div>
  </body></html>`;
}

async function renderHtmlToPng(page, htmlContent, width, height, outPath) {
  const tempFile = path.join(ROOT_DIR, '_export_host.html');
  fs.writeFileSync(tempFile, htmlContent, 'utf8');

  await page.setViewport({ width, height, dsf: 1, mobile: false });
  await page.goto('http://localhost:8765/_export_host.html', { settleMs: 650 });
  await page.eval(`Promise.all([document.fonts.ready, ...Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; }))])`);
  await sleep(250);

  await page.screenshot({
    path: outPath,
    format: 'png',
    clip: { x: 0, y: 0, width, height, scale: 1 }
  });
  console.log('Exported:', outPath);
}

async function main() {
  const browser = await Browser.launch({ width: 1920, height: 1920 });
  try {
    const page = await browser.newPage({ width: 1080, height: 1920, dsf: 1, mobile: false });

    // 1. SWEEPR Cleaner — Option V (7 assets)
    await renderHtmlToPng(
      page,
      renderCleanerOpt5FeatureHtml(),
      1024,
      500,
      path.join(OUT_DIR, 'cleaner-opt5-feature-1024x500.png')
    );
    await renderHtmlToPng(
      page,
      renderCleanerOpt5TabletHtml(),
      1920,
      1200,
      path.join(OUT_DIR, 'cleaner-opt5-tablet-1920x1200.png')
    );
    for (const sl of CLEANER_OPT5_SLIDES) {
      await renderHtmlToPng(
        page,
        renderCleanerOpt5SlideHtml(sl),
        1080,
        1920,
        path.join(OUT_DIR, sl.name)
      );
    }

    // 2. SWEEPR VPN — Option II (7 assets)
    await renderHtmlToPng(
      page,
      renderVpnOpt2FeatureHtml(),
      1024,
      500,
      path.join(OUT_DIR, 'vpn-opt2-feature-1024x500.png')
    );
    await renderHtmlToPng(
      page,
      renderVpnOpt2TabletHtml(),
      1920,
      1200,
      path.join(OUT_DIR, 'vpn-opt2-tablet-1920x1200.png')
    );
    for (const sl of VPN_OPT2_SLIDES) {
      await renderHtmlToPng(
        page,
        renderVpnOpt2SlideHtml(sl),
        1080,
        1920,
        path.join(OUT_DIR, sl.name)
      );
    }

    await page.close();
    try { fs.unlinkSync(path.join(ROOT_DIR, '_export_host.html')); } catch {}
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
