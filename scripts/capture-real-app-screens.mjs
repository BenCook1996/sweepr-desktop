import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const ROOT = resolve('.');
const OUT_DIR = join(ROOT, 'aso-real-screens');
mkdirSync(OUT_DIR, { recursive: true });

const VPN_APP_UI_URL = pathToFileURL('C:/Users/Benjamin/Downloads/vpn/desktop-client/app-ui.html').href;
const CLEANER_HOST_PATH = join(OUT_DIR, '_render_host.html');

// Curated Unsplash photo IDs from .agents/skills/design-taste-frontend/library/photos.json
const PHOTOS = {
  alpine1: 'https://picsum.photos/id/29/600/750',
  alpine2: 'https://picsum.photos/id/29/600/750',
  arch1: 'https://picsum.photos/id/172/600/750',
  arch2: 'https://picsum.photos/id/194/600/750',
  coast1: 'https://picsum.photos/id/70/800/600',
  forest1: 'https://picsum.photos/id/28/700/900'
};

const SVG_ICONS = {
  broomLogo: `<svg width="26" height="26" viewBox="0 0 36 36" fill="none"><rect width="36" height="36" rx="10" fill="url(#bgGrad)"/><defs><linearGradient id="bgGrad" x1="0" y1="0" x2="36" y2="36"><stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs><path d="M23.5 8.5L27.5 12.5L16.5 23.5L12.5 19.5L23.5 8.5Z" fill="#FFFFFF"/><path d="M11 21L15 25L9.5 28.5L7.5 26.5L11 21Z" fill="#A7F3D0"/><circle cx="26" cy="24" r="2" fill="#FFFFFF"/></svg>`,
  photos: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
  videos: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="15" height="16" rx="2.5"/><polygon points="17 9 22 6 22 18 17 15"/></svg>`,
  screenshots: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  contacts: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>`,
  battery: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="18" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><polygon points="11 9 8 12.5 11.5 12.5 10.5 15 14 11.5 10.5 11.5"/></svg>`,
  swipe: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 2h10a2 2 0 0 1 2 2v12"/></svg>`,
  sparkle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0-1.3-1.3L12 3z"/></svg>`,
  shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  back: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  undo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`
};

const hostHtml = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #F4F7F5;
    --surface: #FFFFFF;
    --surface-var: #E8F0EC;
    --outline: #D5E2DC;
    --ink: #0F172A;
    --muted: #475569;
    --green: #10B981;
    --green-dark: #059669;
    --green-text: #047857;
    --cyan: #06B6D4;
    --indigo: #6366F1;
    --amber: #F59E0B;
    --rose: #F43F5E;
  }
  :root[data-theme="dark"] {
    --bg: #0B1210;
    --surface: #111C18;
    --surface-var: #1A2923;
    --outline: #233830;
    --ink: #F1F5F9;
    --muted: #94A3B8;
    --green-text: #34D399;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
  body {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--ink);
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-variant-numeric: tabular-nums;
  }
  .status-bar {
    height: 28px; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between;
    font-size: 11.5px; font-weight: 700; color: var(--ink); flex-shrink: 0;
  }
  .wordmark-bar {
    height: 50px; padding: 0 15px;
    display: flex; align-items: center; justify-content: space-between;
    background: var(--surface); border-bottom: 1px solid var(--outline); flex-shrink: 0;
  }
  .wm-left { display: flex; align-items: center; gap: 8px; }
  .wm-title { font-size: 17px; font-weight: 900; letter-spacing: -0.4px; color: var(--ink); }
  .wm-title span { color: var(--green-text); font-weight: 800; }
  .wm-actions { display: flex; align-items: center; gap: 6px; }
  .chip-trash {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 4px 9px; border-radius: 999px;
    background: var(--surface-var); border: 1px solid var(--outline);
    font-size: 10.5px; font-weight: 800; color: var(--ink);
  }
  .chip-pro {
    padding: 4px 9px; border-radius: 999px;
    background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.4);
    font-size: 10px; font-weight: 900; color: var(--green-text); letter-spacing: 0.4px;
  }
  .screen-body {
    flex: 1; padding: 10px 14px 10px;
    display: flex; flex-direction: column; gap: 8px; overflow: hidden;
  }
  .ring-wrap { display: flex; justify-content: center; align-items: center; padding: 1px 0; }
  .ring-outer { width: 152px; height: 152px; position: relative; display: grid; place-items: center; }
  .ring-outer svg.ring-svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
  .ring-inner {
    width: 120px; height: 120px; border-radius: 50%;
    background: linear-gradient(145deg, #145C3E 0%, #0D6847 55%, #073825 100%);
    box-shadow: 0 8px 22px rgba(5, 150, 105, 0.28), inset 0 1px 1px rgba(255,255,255,0.22);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; color: #FFFFFF; padding: 10px; position: relative; z-index: 2;
  }
  .ring-kicker { font-size: 8.5px; font-weight: 800; letter-spacing: 1.1px; opacity: 0.9; }
  .ring-val { font-size: 21px; font-weight: 900; letter-spacing: -0.6px; margin: 2px 0; }
  .ring-sub { font-size: 8.5px; font-weight: 600; opacity: 0.86; }
  .panel-card {
    background: var(--surface); border: 1px solid var(--outline);
    border-radius: 14px; padding: 10px 12px;
  }
  .storage-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
  .st-title { font-size: 12.5px; font-weight: 800; color: var(--ink); }
  .st-sub { font-size: 10.5px; color: var(--muted); margin-top: 1px; font-weight: 500; }
  .pill-rescan {
    padding: 4px 9px; border-radius: 999px;
    background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.35);
    color: var(--green-text); font-size: 10px; font-weight: 800;
  }
  .seg-bar {
    height: 8px; border-radius: 999px; background: var(--surface-var);
    display: flex; gap: 2px; overflow: hidden; margin-bottom: 6px;
  }
  .seg-legend { display: flex; justify-content: space-between; align-items: center; }
  .leg-item { display: flex; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 600; color: var(--muted); }
  .leg-dot { width: 6px; height: 6px; border-radius: 50%; }
  .bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .bento-card {
    background: var(--surface); border: 1px solid var(--outline);
    border-radius: 14px; padding: 10px 11px;
    display: flex; flex-direction: column; gap: 6px;
  }
  .bento-top { display: flex; justify-content: space-between; align-items: center; }
  .icon-badge { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; }
  .saving-pill {
    padding: 2.5px 7px; border-radius: 999px;
    background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.35);
    color: var(--green-text); font-size: 10px; font-weight: 800; white-space: nowrap;
  }
  .bento-title { font-size: 12.5px; font-weight: 800; color: var(--ink); }
  .bento-sub { font-size: 10px; color: var(--muted); font-weight: 500; margin-top: 1px; }
  .battery-banner {
    background: var(--surface); border: 1px solid var(--outline);
    border-radius: 14px; padding: 8px 11px;
    display: flex; align-items: center; gap: 9px;
  }
  .sticky-dock {
    margin-top: auto; background: var(--surface); border: 1px solid var(--outline);
    border-radius: 14px; padding: 8px 10px;
    display: flex; align-items: center; gap: 8px;
    box-shadow: 0 6px 18px rgba(15,23,42,0.08);
  }
  .btn-emerald {
    flex: 1; height: 42px; border-radius: 11px;
    background: linear-gradient(135deg, #10B981 0%, #059669 100%);
    color: #FFFFFF; font-weight: 800; font-size: 13px;
    display: flex; align-items: center; justify-content: center; gap: 6px; border: none;
  }
  .btn-outline {
    height: 42px; padding: 0 13px; border-radius: 11px;
    background: var(--surface-var); border: 1px solid var(--outline);
    color: var(--ink); font-weight: 800; font-size: 12px; display: flex; align-items: center;
  }
  .bottom-nav {
    height: 54px; background: var(--surface); border-top: 1px solid var(--outline);
    display: grid; grid-template-columns: repeat(4, 1fr); padding: 4px 8px 5px; flex-shrink: 0;
  }
  .nav-item {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 2px; font-size: 9.5px; font-weight: 700; color: var(--muted);
  }
  .nav-item.active { color: var(--green-text); font-weight: 800; }
  .nav-pill { padding: 2px 13px; border-radius: 999px; display: grid; place-items: center; }
  .nav-item.active .nav-pill { background: rgba(16,185,129,0.16); }
  .sub-topbar {
    height: 48px; padding: 0 14px; background: var(--surface);
    border-bottom: 1px solid var(--outline);
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
  }
  .sub-topbar-left { display: flex; align-items: center; gap: 9px; font-size: 15.5px; font-weight: 800; }
  .tabs-row { display: flex; gap: 6px; overflow: hidden; flex-shrink: 0; }
  .tab-pill {
    padding: 5px 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700;
    background: var(--surface); border: 1px solid var(--outline); color: var(--muted); white-space: nowrap;
  }
  .tab-pill.active {
    background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45);
    color: var(--green-text); font-weight: 800;
  }
  .burst-group {
    background: var(--surface); border: 1px solid var(--outline);
    border-radius: 14px; padding: 9px; display: flex; flex-direction: column; gap: 6px;
  }
  .burst-header { display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 800; }
  .photo-row { display: grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 6px; height: 146px; }
  .photo-cell {
    position: relative; border-radius: 10px; overflow: hidden;
    border: 1.5px solid var(--outline); background: #1e293b;
  }
  .photo-cell.best { border: 2px solid #10B981; }
  .photo-cell.dup { border: 2px solid #F43F5E; }
  .photo-cell img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .badge-best {
    position: absolute; top: 5px; left: 5px; background: #059669; color: #fff;
    font-size: 8px; font-weight: 900; padding: 2.5px 5.5px; border-radius: 5px; letter-spacing: 0.3px;
  }
  .badge-check {
    position: absolute; top: 5px; right: 5px; width: 18px; height: 18px; border-radius: 5px;
    background: #F43F5E; color: #fff; display: grid; place-items: center; font-size: 10px; font-weight: 900;
  }
  .badge-size {
    position: absolute; bottom: 4px; left: 4px; right: 4px;
    background: rgba(15,23,42,0.82); color: #fff; font-size: 8.5px; font-weight: 700;
    padding: 2.5px 5px; border-radius: 4px; display: flex; justify-content: space-between; white-space: nowrap;
  }
</style>
</head>
<body>
<div id="mount" style="display:flex;flex-direction:column;height:100%;width:100%;"></div>
<script>
const ICONS = ${JSON.stringify(SVG_ICONS)};
const PHOTOS = ${JSON.stringify(PHOTOS)};

function statusBarHtml() {
  return \`<div class="status-bar">
    <span>09:41</span>
    <div style="display:flex;align-items:center;gap:6px;font-size:10.5px;">
      <span>5G</span><span>100%</span>
    </div>
  </div>\`;
}

function bottomNavHtml(activeIdx = 0) {
  const tabs = [
    { label: 'Home', icon: ICONS.sparkle },
    { label: 'Swipe', icon: ICONS.swipe },
    { label: 'Battery & Vault', icon: ICONS.shield },
    { label: 'Settings', icon: ICONS.contacts }
  ];
  return \`<nav class="bottom-nav">
    \${tabs.map((t, i) => \`<div class="nav-item \${i === activeIdx ? 'active' : ''}">
      <div class="nav-pill">\${t.icon}</div>
      <span>\${t.label}</span>
    </div>\`).join('')}
  </nav>\`;
}

window.renderScreen = function(kind, theme = 'light') {
  document.documentElement.setAttribute('data-theme', theme);
  const m = document.getElementById('mount');
  m.style.background = '';
  m.style.color = '';

  if (kind === 'cleaner-dashboard') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="wordmark-bar">
        <div class="wm-left">\${ICONS.broomLogo}<div class="wm-title">SWEEPR <span>Cleaner</span></div></div>
        <div class="wm-actions"><div class="chip-trash">\${ICONS.trash}<span>Trash (12)</span></div><div class="chip-pro">PRO</div></div>
      </header>
      <div class="screen-body">
        <div class="ring-wrap">
          <div class="ring-outer">
            <svg class="ring-svg" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" fill="none" stroke="var(--surface-var)" stroke-width="11"/>
              <circle cx="80" cy="80" r="70" fill="none" stroke="#10B981" stroke-width="11" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="97"/>
            </svg>
            <div class="ring-inner">
              <div class="ring-kicker">SAFE TO CLEAN</div>
              <div class="ring-val">+14.8 GB</div>
              <div class="ring-sub">Duplicates, blur &amp; shots</div>
            </div>
          </div>
        </div>

        <div class="panel-card">
          <div class="storage-top">
            <div>
              <div class="st-title">198.4 GB of 256 GB Used (78%)</div>
              <div class="st-sub">57.6 GB free · +14.8 GB reclaimable</div>
            </div>
            <div class="pill-rescan">↻ Rescan</div>
          </div>
          <div class="seg-bar">
            <div style="width:28%;background:#10B981;"></div>
            <div style="width:24%;background:#06B6D4;"></div>
            <div style="width:26%;background:#6366F1;"></div>
            <div style="width:22%;background:transparent;"></div>
          </div>
          <div class="seg-legend">
            <div class="leg-item"><span class="leg-dot" style="background:#10B981"></span>Photos</div>
            <div class="leg-item"><span class="leg-dot" style="background:#06B6D4"></span>Videos</div>
            <div class="leg-item"><span class="leg-dot" style="background:#6366F1"></span>Apps &amp; OS</div>
            <div class="leg-item"><span class="leg-dot" style="background:#94A3B8"></span>57.6 GB Free</div>
          </div>
        </div>

        <div class="bento-grid">
          <div class="bento-card">
            <div class="bento-top">
              <div class="icon-badge" style="background:rgba(16,185,129,0.14);color:var(--green-text);">\${ICONS.photos}</div>
              <span class="saving-pill">+6.4 GB</span>
            </div>
            <div><div class="bento-title">Duplicates</div><div class="bento-sub">312 items to review</div></div>
          </div>
          <div class="bento-card">
            <div class="bento-top">
              <div class="icon-badge" style="background:rgba(6,182,212,0.14);color:#06B6D4;">\${ICONS.videos}</div>
              <span class="saving-pill">+5.1 GB</span>
            </div>
            <div><div class="bento-title">Large Videos</div><div class="bento-sub">18 clips · Shrink</div></div>
          </div>
          <div class="bento-card">
            <div class="bento-top">
              <div class="icon-badge" style="background:rgba(245,158,11,0.14);color:#F59E0B;">\${ICONS.screenshots}</div>
              <span class="saving-pill">+2.1 GB</span>
            </div>
            <div><div class="bento-title">Screenshots</div><div class="bento-sub">142 shots, 89 chat</div></div>
          </div>
          <div class="bento-card">
            <div class="bento-top">
              <div class="icon-badge" style="background:rgba(99,102,241,0.14);color:#6366F1;">\${ICONS.contacts}</div>
              <span class="saving-pill">29 issues</span>
            </div>
            <div><div class="bento-title">Contacts</div><div class="bento-sub">19 dupes, 10 incomplete</div></div>
          </div>
        </div>

        <div class="battery-banner">
          <div class="icon-badge" style="background:rgba(16,185,129,0.14);color:var(--green-text);flex-shrink:0;">\${ICONS.battery}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:12px;font-weight:800;">Battery Care · 80% Charge Limit</div>
            <div style="font-size:10px;color:var(--muted);">33.8°C · Good Health · Unplug Alert Active</div>
          </div>
          <span class="saving-pill">Active</span>
        </div>

        <div class="battery-banner">
          <div class="icon-badge" style="background:rgba(16,185,129,0.14);color:var(--green-text);flex-shrink:0;">\${ICONS.sparkle}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:12px;font-weight:800;">Deep System Cleanup Guides</div>
            <div style="font-size:10px;color:var(--muted);">Clear WhatsApp media, browser caches &amp; Downloads</div>
          </div>
          <span class="saving-pill">7 Guides</span>
        </div>

        <div class="sticky-dock">
          <button class="btn-emerald">\${ICONS.sparkle}<span>Clean +14.8 GB</span></button>
          <div class="btn-outline">Review</div>
        </div>
      </div>
      \${bottomNavHtml(0)}
    \`;
  } else if (kind === 'cleaner-bestshot') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="sub-topbar">
        <div class="sub-topbar-left">\${ICONS.back}<span>Photos &amp; Videos</span></div>
        <div class="saving-pill" style="padding:4px 10px;">Grid · Swipe</div>
      </header>
      <div class="screen-body">
        <div class="tabs-row">
          <div class="tab-pill active">Duplicates (142)</div>
          <div class="tab-pill">Similar (86)</div>
          <div class="tab-pill">Blurry (38)</div>
          <div class="tab-pill">Videos (18)</div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;color:var(--muted);padding:1px 2px;">
          <span>312 duplicate photos · Best Shot kept</span>
          <span style="color:var(--green-text);font-weight:800;">Deselect All</span>
        </div>

        <div class="burst-group">
          <div class="burst-header">
            <span>Mountain Ridge Burst · Oct 28</span>
            <span style="color:#F43F5E;">Trash 2 · Save 12.6 MB</span>
          </div>
          <div class="photo-row">
            <div class="photo-cell best">
              <img src="\${PHOTOS.alpine1}" alt="" />
              <div class="badge-best">★ BEST SHOT</div>
              <div class="badge-size"><span>IMG_4821</span><span>6.4 MB</span></div>
            </div>
            <div class="photo-cell dup">
              <img src="\${PHOTOS.alpine1}" style="transform:scale(1.04) translateX(3px);" alt="" />
              <div class="badge-check">✓</div>
              <div class="badge-size"><span>IMG_4822</span><span>6.3 MB</span></div>
            </div>
            <div class="photo-cell dup">
              <img src="\${PHOTOS.alpine1}" style="transform:scale(1.06) translateX(-4px);filter:blur(0.8px);" alt="" />
              <div class="badge-check">✓</div>
              <div class="badge-size"><span>IMG_4823</span><span>6.3 MB</span></div>
            </div>
          </div>
        </div>

        <div class="burst-group">
          <div class="burst-header">
            <span>Nordic Coastline · Oct 24</span>
            <span style="color:#F43F5E;">Trash 2 · Save 11.4 MB</span>
          </div>
          <div class="photo-row">
            <div class="photo-cell best">
              <img src="\${PHOTOS.arch1}" alt="" />
              <div class="badge-best">★ BEST SHOT</div>
              <div class="badge-size"><span>IMG_4790</span><span>5.8 MB</span></div>
            </div>
            <div class="photo-cell dup">
              <img src="\${PHOTOS.arch1}" style="transform:scale(1.05) translateY(3px);" alt="" />
              <div class="badge-check">✓</div>
              <div class="badge-size"><span>IMG_4791</span><span>5.7 MB</span></div>
            </div>
            <div class="photo-cell dup">
              <img src="\${PHOTOS.arch2}" alt="" />
              <div class="badge-check">✓</div>
              <div class="badge-size"><span>IMG_4792</span><span>5.7 MB</span></div>
            </div>
          </div>
        </div>

        <div class="burst-group" style="padding:8px 10px;">
          <div class="burst-header">
            <span>Pine Forest Valley · Oct 19 (4 items)</span>
            <span style="color:#F43F5E;">Trash 3 · Save 18.9 MB</span>
          </div>
        </div>

        <div class="sticky-dock">
          <button class="btn-emerald" style="background:linear-gradient(135deg,#F43F5E,#E11D48);">\${ICONS.trash}<span>Move 312 Duplicates to Trash (+6.4 GB)</span></button>
        </div>
      </div>
      \${bottomNavHtml(0)}
    \`;
  } else if (kind === 'cleaner-swipe') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="sub-topbar">
        <div class="sub-topbar-left"><span>Swipe Cleanup</span></div>
        <div class="chip-trash">\${ICONS.trash}<span>Trash: 19 (412 MB)</span></div>
      </header>
      <div class="screen-body">
        <div class="tabs-row">
          <div class="tab-pill active">All Media 1,420</div>
          <div class="tab-pill">Screenshots 231</div>
          <div class="tab-pill">Videos 48</div>
          <div class="tab-pill">Oct 2026 184</div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:5px;">
            <span style="color:var(--muted);">Reviewed 42 of 184</span>
            <span style="color:#F43F5E;">Trash: 19 (412 MB)</span>
          </div>
          <div style="height:6px;border-radius:999px;background:var(--surface-var);overflow:hidden;">
            <div style="width:28%;height:100%;background:#10B981;border-radius:999px;"></div>
          </div>
        </div>

        <div style="flex:1;position:relative;display:flex;align-items:center;justify-content:center;margin:6px 0;">
          <div style="position:absolute;inset:0 18px 18px 18px;border-radius:20px;background:var(--surface-var);border:1px solid var(--outline);transform:translateY(-10px) scale(0.93);opacity:0.7;"></div>
          <div style="position:relative;width:100%;height:100%;border-radius:20px;overflow:hidden;border:1.5px solid var(--outline);box-shadow:0 14px 32px rgba(15,23,42,0.18);">
            <img src="\${PHOTOS.forest1}" style="width:100%;height:100%;object-fit:cover;display:block;" alt="" />
            <div style="position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;">
              <span style="background:rgba(15,23,42,0.78);color:#fff;font-size:10.5px;font-weight:800;padding:4px 9px;border-radius:999px;">Oct 28, 2026 · Camera</span>
              <span style="background:rgba(16,185,129,0.92);color:#fff;font-size:10.5px;font-weight:900;padding:4px 9px;border-radius:999px;">14.2 MB · HEIC</span>
            </div>
            <div style="position:absolute;bottom:0;left:0;right:0;padding:32px 14px 13px;background:linear-gradient(0deg,rgba(15,23,42,0.9) 0%,transparent 100%);color:#fff;">
              <div style="font-size:14px;font-weight:800;">IMG_8842.HEIC</div>
              <div style="font-size:11px;opacity:0.85;">4032 × 3024 · Pine Valley Trail · f/1.8</div>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:10px;align-items:center;">
          <button style="flex:1;height:50px;border-radius:14px;background:rgba(244,63,94,0.14);border:1px solid rgba(244,63,94,0.45);color:#F43F5E;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px;">\${ICONS.trash}<span>Trash (-14.2 MB)</span></button>
          <div style="width:44px;height:44px;border-radius:50%;background:var(--surface);border:1px solid var(--outline);display:grid;place-items:center;color:var(--ink);">\${ICONS.undo}</div>
          <button style="flex:1;height:50px;border-radius:14px;background:linear-gradient(135deg,#10B981,#059669);border:none;color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px;">\${ICONS.check}<span>Keep</span></button>
        </div>
      </div>
      \${bottomNavHtml(1)}
    \`;
  } else if (kind === 'cleaner-videoshrink') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="sub-topbar">
        <div class="sub-topbar-left">\${ICONS.back}<span>Video Compressor</span></div>
        <div class="saving-pill">HEVC Hardware</div>
      </header>
      <div class="screen-body">
        <div class="panel-card" style="padding:10px;">
          <div style="position:relative;height:185px;border-radius:12px;overflow:hidden;border:1px solid var(--outline);">
            <img src="\${PHOTOS.coast1}" style="width:100%;height:100%;object-fit:cover;display:block;" alt="" />
            <div style="position:absolute;top:0;bottom:0;left:50%;width:2px;background:#fff;box-shadow:0 0 8px rgba(0,0,0,0.5);"></div>
            <div style="position:absolute;top:10px;left:10px;background:rgba(15,23,42,0.82);color:#fff;font-size:10px;font-weight:800;padding:4px 8px;border-radius:6px;">Original 4K · 842 MB</div>
            <div style="position:absolute;top:10px;right:10px;background:#059669;color:#fff;font-size:10px;font-weight:900;padding:4px 8px;border-radius:6px;">720p HEVC · 194 MB (-77%)</div>
            <div style="position:absolute;bottom:10px;left:10px;right:10px;display:flex;justify-content:space-between;color:#fff;font-size:11px;font-weight:800;text-shadow:0 1px 4px rgba(0,0,0,0.8);">
              <span>DJI_0419_Highlands.MP4</span>
              <span>03:42 · 60 fps</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:9px;">
            <div style="padding:7px;border-radius:10px;background:rgba(16,185,129,0.15);border:1.5px solid #10B981;text-align:center;">
              <div style="font-size:11px;font-weight:800;color:var(--green-text);">Compact 720p</div>
              <div style="font-size:9.5px;color:var(--muted);">-77% · Save 648 MB</div>
            </div>
            <div style="padding:7px;border-radius:10px;background:var(--surface-var);border:1px solid var(--outline);text-align:center;">
              <div style="font-size:11px;font-weight:800;">Balanced 1080p</div>
              <div style="font-size:9.5px;color:var(--muted);">-52% · Save 438 MB</div>
            </div>
            <div style="padding:7px;border-radius:10px;background:var(--surface-var);border:1px solid var(--outline);text-align:center;">
              <div style="font-size:11px;font-weight:800;">Max Shrink</div>
              <div style="font-size:9.5px;color:var(--muted);">-85% · Save 715 MB</div>
            </div>
          </div>
        </div>

        <div style="font-size:11px;font-weight:800;color:var(--muted);padding:2px 2px;">LARGE VIDEOS READY TO SHRINK (18)</div>

        <div class="panel-card" style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:12px;font-weight:800;">VID_20261024_184210.mp4</div><div style="font-size:10px;color:var(--muted);">4K 60fps · 612 MB → 148 MB</div></div>
            <span class="saving-pill">Save 464 MB</span>
          </div>
          <div style="height:1px;background:var(--outline);"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:12px;font-weight:800;">VID_20261019_141005.mp4</div><div style="font-size:10px;color:var(--muted);">4K 60fps · 540 MB → 132 MB</div></div>
            <span class="saving-pill">Save 408 MB</span>
          </div>
          <div style="height:1px;background:var(--outline);"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:12px;font-weight:800;">VID_20261012_093412.mp4</div><div style="font-size:10px;color:var(--muted);">4K 60fps · 490 MB → 118 MB</div></div>
            <span class="saving-pill">Save 372 MB</span>
          </div>
        </div>

        <div class="sticky-dock">
          <button class="btn-emerald">\${ICONS.videos}<span>Shrink Video · Save 648 MB</span></button>
        </div>
      </div>
      \${bottomNavHtml(0)}
    \`;
  } else if (kind === 'cleaner-battery') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="sub-topbar">
        <div class="sub-topbar-left"><span>Battery Care &amp; Contacts</span></div>
        <div class="chip-pro">ACTIVE</div>
      </header>
      <div class="screen-body">
        <div class="panel-card" style="background:linear-gradient(145deg,#145C3E,#073825);color:#fff;border:none;padding:13px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#A7F3D0;">CHARGE LIMIT GUARD</div>
              <div style="font-size:24px;font-weight:900;margin-top:2px;">78% · USB-PD 18.4W</div>
              <div style="font-size:11px;color:#D1FAE5;margin-top:2px;">Unplug alert triggers at 80% to prevent lithium cycle wear</div>
            </div>
            <span style="background:rgba(255,255,255,0.16);padding:4px 9px;border-radius:999px;font-size:10.5px;font-weight:800;">33.8°C Cool</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:11px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.15);">
            <div><div style="font-size:9.5px;opacity:0.75;">VOLTAGE</div><div style="font-size:13px;font-weight:800;">4,182 mV</div></div>
            <div><div style="font-size:9.5px;opacity:0.75;">HEALTH</div><div style="font-size:13px;font-weight:800;">Good (97%)</div></div>
            <div><div style="font-size:9.5px;opacity:0.75;">FREE RAM</div><div style="font-size:13px;font-weight:800;">4.8 / 8.0 GB</div></div>
          </div>
        </div>

        <div class="panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:12.5px;font-weight:800;">80% Charge Limit Unplug Alert</div><div style="font-size:10.5px;color:var(--muted);">High-priority notification at 80%</div></div>
            <div style="width:42px;height:24px;border-radius:99px;background:#10B981;position:relative;"><div style="width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;right:3px;"></div></div>
          </div>
          <div style="height:1px;background:var(--outline);margin:9px 0;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:12.5px;font-weight:800;">Thermal Overheat Guard (&gt;40°C)</div><div style="font-size:10.5px;color:var(--muted);">Warns during fast charging heat spikes</div></div>
            <div style="width:42px;height:24px;border-radius:99px;background:#10B981;position:relative;"><div style="width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;right:3px;"></div></div>
          </div>
        </div>

        <div class="panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
            <span style="font-size:12.5px;font-weight:800;">Duplicate Contacts (19 Groups)</span>
            <span class="saving-pill">Auto-Merge</span>
          </div>
          <div style="padding:8px 10px;border-radius:10px;background:var(--surface-var);display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:6px;">
            <div><strong>Benjamin Cook</strong> <span style="color:var(--muted);">· 3 cards → 1 unified card</span></div>
            <span style="color:var(--green-text);font-weight:800;">Ready</span>
          </div>
          <div style="padding:8px 10px;border-radius:10px;background:var(--surface-var);display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
            <div><strong>Stale Calendar Events</strong> <span style="color:var(--muted);">· 314 past entries</span></div>
            <span style="color:var(--green-text);font-weight:800;">Clean</span>
          </div>
        </div>

        <div class="sticky-dock">
          <button class="btn-emerald">\${ICONS.contacts}<span>Merge 19 Contact Groups &amp; Save</span></button>
        </div>
      </div>
      \${bottomNavHtml(2)}
    \`;
  } else if (kind === 'cleaner-tablet') {
    m.innerHTML = \`
      \${statusBarHtml()}
      <header class="wordmark-bar">
        <div class="wm-left">\${ICONS.broomLogo}<div class="wm-title">SWEEPR <span>Cleaner Tablet</span></div></div>
        <div class="wm-actions"><div class="chip-trash">\${ICONS.trash}<span>Trash (12)</span></div><div class="chip-pro">PRO ACTIVE · PIXEL TABLET</div></div>
      </header>
      <div style="flex:1;display:grid;grid-template-columns:390px 1fr;gap:16px;padding:16px;overflow:hidden;">
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="panel-card" style="display:flex;align-items:center;gap:16px;padding:16px;">
            <div class="ring-outer" style="width:128px;height:128px;flex-shrink:0;">
              <svg class="ring-svg" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="70" fill="none" stroke="var(--surface-var)" stroke-width="12"/>
                <circle cx="80" cy="80" r="70" fill="none" stroke="#10B981" stroke-width="12" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="97"/>
              </svg>
              <div class="ring-inner" style="width:98px;height:98px;">
                <div class="ring-kicker" style="font-size:8px;">SAFE TO CLEAN</div>
                <div class="ring-val" style="font-size:18px;">+14.8 GB</div>
              </div>
            </div>
            <div style="flex:1;">
              <div class="st-title" style="font-size:14px;">198.4 GB / 256 GB (78%)</div>
              <div class="st-sub" style="margin-bottom:8px;">57.6 GB free · +14.8 GB reclaimable</div>
              <div class="seg-bar"><div style="width:28%;background:#10B981;"></div><div style="width:24%;background:#06B6D4;"></div><div style="width:26%;background:#6366F1;"></div></div>
              <button class="btn-emerald" style="width:100%;height:38px;margin-top:8px;font-size:12px;">Clean +14.8 GB Now</button>
            </div>
          </div>
          <div class="bento-grid">
            <div class="bento-card"><div class="bento-top"><div class="icon-badge" style="background:rgba(16,185,129,0.14);color:var(--green-text);">\${ICONS.photos}</div><span class="saving-pill">+6.4 GB</span></div><div><div class="bento-title">Duplicates</div><div class="bento-sub">312 items</div></div></div>
            <div class="bento-card"><div class="bento-top"><div class="icon-badge" style="background:rgba(6,182,212,0.14);color:#06B6D4;">\${ICONS.videos}</div><span class="saving-pill">+5.1 GB</span></div><div><div class="bento-title">Large Videos</div><div class="bento-sub">18 clips · Shrink</div></div></div>
            <div class="bento-card"><div class="bento-top"><div class="icon-badge" style="background:rgba(245,158,11,0.14);color:#F59E0B;">\${ICONS.screenshots}</div><span class="saving-pill">+2.1 GB</span></div><div><div class="bento-title">Screenshots</div><div class="bento-sub">231 captures</div></div></div>
            <div class="bento-card"><div class="bento-top"><div class="icon-badge" style="background:rgba(99,102,241,0.14);color:#6366F1;">\${ICONS.contacts}</div><span class="saving-pill">29 issues</span></div><div><div class="bento-title">Contacts</div><div class="bento-sub">19 dupes</div></div></div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="burst-group" style="flex:1;">
            <div class="burst-header"><span>AI Best Shot Inspector · Mountain Burst Series (142 Sets)</span><span style="color:var(--green-text);">Sharpest Frame Auto-Preserved</span></div>
            <div class="photo-row" style="height:260px;">
              <div class="photo-cell best"><img src="\${PHOTOS.alpine1}" alt="" /><div class="badge-best">★ BEST SHOT KEPT</div><div class="badge-size"><span>IMG_4821</span><span>6.4 MB · Sharpest</span></div></div>
              <div class="photo-cell dup"><img src="\${PHOTOS.alpine1}" style="transform:scale(1.05);" alt="" /><div class="badge-check">✓</div><div class="badge-size"><span>IMG_4822</span><span>6.3 MB · Duplicate</span></div></div>
              <div class="photo-cell dup"><img src="\${PHOTOS.arch1}" alt="" /><div class="badge-check">✓</div><div class="badge-size"><span>IMG_4823</span><span>6.3 MB · Motion Blur</span></div></div>
            </div>
          </div>
          <div class="burst-group">
            <div class="burst-header"><span>4K HEVC Video Compressor · 18 Clips Queued</span><span class="saving-pill">Save 5.1 GB (-74% avg)</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px;">
              <div style="padding:10px;border-radius:10px;background:var(--surface-var);display:flex;justify-content:space-between;"><span>DJI_0419_Highlands.MP4 (842 MB → 194 MB)</span><strong style="color:var(--green-text);">-648 MB</strong></div>
              <div style="padding:10px;border-radius:10px;background:var(--surface-var);display:flex;justify-content:space-between;"><span>VID_20261024_184210.mp4 (612 MB → 148 MB)</span><strong style="color:var(--green-text);">-464 MB</strong></div>
            </div>
          </div>
        </div>
      </div>
    \`;
  } else if (kind === 'vpn-android-tunnel') {
    m.style.background = '#0B1120';
    m.style.color = '#F8FAFC';
    m.innerHTML = \`
      <div class="status-bar" style="color:#F8FAFC;"><span>09:41</span><div style="display:flex;gap:6px;font-size:10.5px;"><span>VPN</span><span>5G</span><span>100%</span></div></div>
      <div style="padding:10px 16px;background:#0B1120;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:19px;font-weight:900;color:#F8FAFC;letter-spacing:-0.4px;">SWEEPR VPN</div>
          <div style="font-size:11px;font-weight:700;color:#34D399;">PRO ACTIVE • 2/3 Devices Linked</div>
        </div>
        <div style="background:#064E3B;color:#6EE7B7;font-size:11px;font-weight:800;padding:5px 11px;border-radius:999px;">● PROTECTED</div>
      </div>
      <div style="flex:1;padding:8px 15px;display:flex;flex-direction:column;gap:10px;overflow:hidden;">
        <div style="background:#111827;border-radius:15px;padding:11px 13px;display:flex;align-items:center;gap:10px;border:1px solid #1E293B;">
          <div style="width:10px;height:10px;border-radius:50%;background:#10B981;flex-shrink:0;"></div>
          <div>
            <div style="font-size:12.5px;font-weight:800;color:#F8FAFC;">Protected via London • WireGuard Tunnel Active</div>
            <div style="font-size:10.5px;color:#94A3B8;margin-top:1px;">Route: 185.212.14.88 • Cloudflare 1.1.1.2 DNS</div>
          </div>
        </div>

        <div style="background:#111827;border-radius:20px;padding:16px;display:flex;flex-direction:column;align-items:center;border:1px solid #1E293B;">
          <div style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,#10B981 0%,#047857 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 0 8px rgba(16,185,129,0.14),0 10px 28px rgba(5,150,105,0.4);">
            \${ICONS.shield}
            <span style="font-size:10.5px;font-weight:900;letter-spacing:0.8px;margin-top:4px;">CONNECTED</span>
          </div>
          <div style="font-size:16px;font-weight:800;color:#F8FAFC;margin-top:10px;">London, United Kingdom</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Session 01:42:18 • Tunnel IP 10.64.0.2</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);width:100%;margin-top:12px;padding-top:10px;border-top:1px solid #1E293B;text-align:center;">
            <div><div style="font-size:9.5px;font-weight:700;color:#64748B;">DOWNLOAD</div><div style="font-size:13px;font-weight:800;color:#E2E8F0;margin-top:2px;">1.84 GB</div></div>
            <div><div style="font-size:9.5px;font-weight:700;color:#64748B;">UPLOAD</div><div style="font-size:13px;font-weight:800;color:#E2E8F0;margin-top:2px;">312 MB</div></div>
            <div><div style="font-size:9.5px;font-weight:700;color:#64748B;">DNS SHIELD</div><div style="font-size:13px;font-weight:800;color:#E2E8F0;margin-top:2px;">1.1.1.2 ✓</div></div>
          </div>
        </div>

        <div style="background:#111827;border-radius:16px;padding:12px;border:1px solid #1E293B;display:flex;flex-direction:column;gap:6px;flex:1;">
          <div style="font-size:12.5px;font-weight:800;color:#F8FAFC;margin-bottom:2px;">Global WireGuard Locations (8)</div>
          \${[
            { c: 'London, United Kingdom', h: 'UK-LON-01 • 185.212.14.88', p: '8 ms', on: true },
            { c: 'Amsterdam, Netherlands', h: 'NL-AMS-01 • 91.198.112.40', p: '12 ms', on: false },
            { c: 'Frankfurt, Germany', h: 'DE-FRA-01 • 146.70.88.12', p: '15 ms', on: false },
            { c: 'Stockholm, Sweden', h: 'SE-STO-01 • 193.32.126.74', p: '19 ms', on: false },
            { c: 'New York, United States', h: 'US-NYC-01 • 198.54.132.19', p: '68 ms', on: false }
          ].map(loc => \`
            <div style="background:\${loc.on ? '#064E3B' : '#1E293B'};border-radius:11px;padding:7.5px 11px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:12px;font-weight:700;color:#F8FAFC;">\${loc.c}</div>
                <div style="font-size:10px;color:#94A3B8;">\${loc.h}</div>
              </div>
              <span style="font-size:11px;font-weight:800;color:#34D399;">\${loc.p}</span>
            </div>
          \`).join('')}
        </div>
      </div>
      <nav style="height:54px;background:#111827;border-top:1px solid #1E293B;display:grid;grid-template-columns:repeat(3,1fr);padding:4px 12px;">
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#10B981;font-size:10px;font-weight:800;gap:2px;">\${ICONS.shield}<span>VPN Tunnel</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;font-weight:700;gap:2px;">\${ICONS.sparkle}<span>Wi-Fi &amp; Shields</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;font-weight:700;gap:2px;">\${ICONS.contacts}<span>Account</span></div>
      </nav>
    \`;
  } else if (kind === 'vpn-android-shields') {
    m.style.background = '#0B1120';
    m.style.color = '#F8FAFC';
    m.innerHTML = \`
      <div class="status-bar" style="color:#F8FAFC;"><span>09:41</span><div style="display:flex;gap:6px;font-size:10.5px;"><span>VPN</span><span>5G</span><span>100%</span></div></div>
      <div style="padding:10px 16px;background:#0B1120;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:19px;font-weight:900;color:#F8FAFC;letter-spacing:-0.4px;">SWEEPR VPN</div>
          <div style="font-size:11px;font-weight:700;color:#34D399;">PRO ACTIVE • 2/3 Devices Linked</div>
        </div>
        <div style="background:#064E3B;color:#6EE7B7;font-size:11px;font-weight:800;padding:5px 11px;border-radius:999px;">● PROTECTED</div>
      </div>
      <div style="flex:1;padding:8px 15px;display:flex;flex-direction:column;gap:10px;overflow:hidden;">
        <div style="background:#111827;border-radius:16px;padding:13px;border:1px solid #1E293B;display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:13px;font-weight:800;color:#F8FAFC;">Live Android Network Diagnostics</span>
            <span style="background:#1E293B;color:#38BDF8;font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:8px;">↻ Rescan</span>
          </div>
          \${[
            ['Active Transport', 'Wi-Fi 6 (5 GHz)', '#E2E8F0'],
            ['Local Device IP', '192.168.1.42', '#E2E8F0'],
            ['Gateway / Router', '192.168.1.1', '#E2E8F0'],
            ['Active DNS Servers', '1.1.1.2, 1.0.0.2', '#E2E8F0'],
            ['Captive Portal Check', 'Validated HTTPS', '#E2E8F0'],
            ['Security Assessment', 'Encrypted & Protected', '#34D399']
          ].map(([k, v, c]) => \`
            <div style="display:flex;justify-content:space-between;font-size:11.5px;padding:2px 0;">
              <span style="color:#94A3B8;">\${k}</span>
              <span style="color:\${c};font-weight:800;">\${v}</span>
            </div>
          \`).join('')}
        </div>

        <div style="background:#111827;border-radius:16px;padding:13px;border:1px solid #1E293B;display:flex;flex-direction:column;gap:10px;flex:1;">
          <div style="font-size:13px;font-weight:800;color:#F8FAFC;">Active Privacy &amp; Smart-TV Shields</div>
          \${[
            ['Smart-TV & Tracker DNS Shield', 'Blocks ACR telemetry, ad domains & malware via Cloudflare 1.1.1.2 inside tunnel'],
            ['Auto-Shield on Untrusted Wi-Fi', 'Automatically activates WireGuard protection on open public hotspots'],
            ['Always-On Emergency Kill Switch', 'Blocks unencrypted traffic if the WireGuard interface drops unexpectedly'],
            ['Local LAN Bypass (192.168.x.x)', 'Allows AirPrint, Chromecast & local NAS access while VPN is active']
          ].map(([t, s]) => \`
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid #1E293B;">
              <div style="flex:1;">
                <div style="font-size:12px;font-weight:700;color:#F8FAFC;">\${t}</div>
                <div style="font-size:10px;color:#94A3B8;margin-top:1px;">\${s}</div>
              </div>
              <div style="width:40px;height:22px;border-radius:99px;background:#10B981;position:relative;flex-shrink:0;"><div style="width:16px;height:16px;border-radius:50%;background:#fff;position:absolute;top:3px;right:3px;"></div></div>
            </div>
          \`).join('')}
        </div>
      </div>
      <nav style="height:54px;background:#111827;border-top:1px solid #1E293B;display:grid;grid-template-columns:repeat(3,1fr);padding:4px 12px;">
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;font-weight:700;gap:2px;">\${ICONS.shield}<span>VPN Tunnel</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#10B981;font-size:10px;font-weight:800;gap:2px;">\${ICONS.sparkle}<span>Wi-Fi &amp; Shields</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;font-weight:700;gap:2px;">\${ICONS.contacts}<span>Account</span></div>
      </nav>
    \`;
  }
};
</script>
</body>
</html>`;

writeFileSync(CLEANER_HOST_PATH, hostHtml, 'utf8');

async function waitForImages(page) {
  await page.eval(`Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; })))`);
}

async function main() {
  const browser = await Browser.launch({ width: 1440, height: 900 });
  try {
    const page = await browser.newPage({ width: 390, height: 844, dsf: 2.5, mobile: true });
    await page.goto(pathToFileURL(CLEANER_HOST_PATH).href, { settleMs: 600 });

    const cleanerJobs = [
      ['cleaner-dashboard', 'light', 'cleaner-dashboard-light.png'],
      ['cleaner-dashboard', 'dark', 'cleaner-dashboard-dark.png'],
      ['cleaner-bestshot', 'light', 'cleaner-bestshot-light.png'],
      ['cleaner-bestshot', 'dark', 'cleaner-bestshot-dark.png'],
      ['cleaner-swipe', 'light', 'cleaner-swipe-light.png'],
      ['cleaner-swipe', 'dark', 'cleaner-swipe-dark.png'],
      ['cleaner-videoshrink', 'light', 'cleaner-videoshrink-light.png'],
      ['cleaner-videoshrink', 'dark', 'cleaner-videoshrink-dark.png'],
      ['cleaner-battery', 'light', 'cleaner-battery-light.png'],
      ['cleaner-battery', 'dark', 'cleaner-battery-dark.png'],
      ['vpn-android-tunnel', 'dark', 'vpn-android-tunnel.png'],
      ['vpn-android-shields', 'dark', 'vpn-android-shields.png'],
    ];

    for (const [kind, theme, filename] of cleanerJobs) {
      await page.eval(`window.renderScreen('${kind}', '${theme}')`);
      await waitForImages(page);
      await sleep(250);
      await page.screenshot({ path: join(OUT_DIR, filename), format: 'png' });
      console.log('Captured', filename);
    }

    // Cleaner Tablet 1200x750
    await page.setViewport({ width: 1200, height: 750, dsf: 2, mobile: false });
    await page.eval(`window.renderScreen('cleaner-tablet', 'light')`);
    await waitForImages(page);
    await sleep(250);
    await page.screenshot({ path: join(OUT_DIR, 'cleaner-tablet-light.png'), format: 'png' });
    await page.eval(`window.renderScreen('cleaner-tablet', 'dark')`);
    await waitForImages(page);
    await sleep(250);
    await page.screenshot({ path: join(OUT_DIR, 'cleaner-tablet-dark.png'), format: 'png' });
    console.log('Captured cleaner-tablet-light.png & cleaner-tablet-dark.png');

    // 2. Capture Real SWEEPR VPN screens directly from C:/Users/Benjamin/Downloads/vpn/desktop-client/app-ui.html
    await page.setViewport({ width: 390, height: 844, dsf: 2.5, mobile: true });
    await page.goto(VPN_APP_UI_URL, { settleMs: 700 });

    // Unhide Quick Picks on mobile home & radar on mobile wifi so full screen is richly populated
    await page.eval(`(() => {
      const st = document.createElement('style');
      st.textContent = \`
        @media (max-width: 820px) {
          #recBlock > h3.sec { display: flex !important; margin-top: 14px !important; }
          #recBlock > .rec-grid { display: grid !important; }
          #radarBox { display: grid !important; height: 185px !important; margin-bottom: 12px !important; }
        }
      \`;
      document.head.appendChild(st);
      document.documentElement.setAttribute('data-theme', 'light');
      state.pro = true;
      state.email = 'benjamin@sweepr.uk';
      state.activationCode = 'SWEEPR-PRO-8841-9920';
      state.code = 'gb';
      state.connected = true;
      state.sec = 5058;
      state.killSwitch = true;
      state.auto = true;
      state.shields = [true, true, true];
      go('home');
      renderAll();
    })()`);
    await sleep(300);
    await page.screenshot({ path: join(OUT_DIR, 'vpn-mobile-connected-light.png'), format: 'png' });

    await page.eval(`(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      renderAll();
    })()`);
    await sleep(250);
    await page.screenshot({ path: join(OUT_DIR, 'vpn-mobile-connected-dark.png'), format: 'png' });

    await page.eval(`(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      go('wifi');
      renderAll();
    })()`);
    await sleep(250);
    await page.screenshot({ path: join(OUT_DIR, 'vpn-mobile-radar-light.png'), format: 'png' });

    await page.eval(`(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      go('wifi');
      renderAll();
    })()`);
    await sleep(250);
    await page.screenshot({ path: join(OUT_DIR, 'vpn-mobile-radar-dark.png'), format: 'png' });

    await page.close();
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
