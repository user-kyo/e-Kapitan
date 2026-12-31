/**
 * Generates demo-video/hyperframes/index.html from voiceover/manifest.json
 * with crisp device framing (mobile phone bezel for Resident/Guest, clean
 * widescreen stage for Desktop Admin), chapter progress bar, thesis callout
 * panels, synchronized Whisper captions, and GSAP timeline transitions.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'voiceover', 'manifest.json');
const OUT_HTML = path.join(ROOT, 'hyperframes', 'index.html');

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

const HIGHLIGHTS = {
  'ch01-intro': [
    'Single-barangay pilot for Brgy. Sto. Angel, San Pablo City',
    'Bilingual English / Filipino interface & PWA installability',
    'Unified Guest, Resident, Staff, Admin, and Super Admin roles',
  ],
  'ch02-guest-ai': [
    'Restricted Guest Mode — never exposes private resident data',
    'Public announcements, consented officials directory & tracking',
    'Ask Kap (Ka-Barangay AI): TF-IDF + Gemini grounded in KB',
  ],
  'ch03-resident-services': [
    'Senior-friendly WCAG 2.1 AA: Large Text, Dark Mode, EN/FIL',
    'Document Request Wizard → live status in My Requests tracker',
    'Free Printing, Covered Court booking & Hall Visit scheduling',
  ],
  'ch04-incident-screening': [
    'Real-time emergency keyword detection as residents report',
    'Server-side Gemini urgency & category screening',
    'Automatic PII masking (mobile/email) before every AI call',
  ],
  'ch05-admin-operations': [
    'Live Supabase Realtime updates across all service queues',
    'Explainable priority scoring on document requests',
    'Advisory AI assignment & substitute handling — human approved',
  ],
  'ch06-registry-intelligence': [
    'Jaro-Winkler duplicate detection (advisory merge only)',
    'Household eligibility matching & account verification review',
    '30-day demand forecasting & printable HTML/CSV reports',
  ],
  'ch07-verification-security': [
    'SHA-256 record-matching verification via printed QR code',
    'Immutable Audit Logs aligned with Data Privacy Act (RA 10173)',
    'Super Admin granular RBAC & single-use staff invite links',
  ],
  'ch08-closing': [
    'End-to-end live Supabase persistence, Realtime & Gemini AI',
    'Pending: production SMS/email keys & public form CAPTCHA',
    'Pending: finalized Brgy. Sto. Angel seals, hotline & puroks',
  ],
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const GAP = 0.8; // breathing room between chapters
let cursor = 0;
const timelineChapters = manifest.chapters.map(ch => {
  const start = Number(cursor.toFixed(2));
  const dur = Number((ch.durationSec + GAP).toFixed(2));
  cursor += dur;
  return { ...ch, start, dur };
});
const totalDuration = Number(cursor.toFixed(2));

const sceneMarkup = timelineChapters
  .map((ch, idx) => {
    const bullets = (HIGHLIGHTS[ch.id] || [])
      .map(b => `<li><span class="dot"></span><span>${esc(b)}</span></li>`)
      .join('\n');

    const cuesHtml = (ch.cues || [])
      .map(c => {
        const cStart = Number((ch.start + c.start).toFixed(2));
        const cDur = Number(Math.max(0.4, c.end - c.start).toFixed(2));
        return `<div class="clip caption-line" data-start="${cStart}" data-duration="${cDur}">${esc(c.text)}</div>`;
      })
      .join('\n          ');

    if (ch.viewport === 'mobile') {
      return `
      <!-- Chapter ${ch.chapter}: ${esc(ch.title)} (Mobile) -->
      <section id="${ch.id}" class="clip scene scene-mobile" data-start="${ch.start}" data-duration="${ch.dur}" data-track-index="0">
        <header class="topbar">
          <div class="brand">
            <span class="brand-mark">eK</span>
            <span class="brand-name">eKapitan</span>
            <span class="sep">|</span>
            <span class="chapter-pill">Chapter ${esc(ch.chapter)} / 08</span>
            <span class="chapter-title">${esc(ch.title)}</span>
          </div>
          <div class="badge">${esc(ch.badge)}</div>
        </header>

        <div class="mobile-stage">
          <div class="phone-frame">
            <div class="phone-notch"></div>
            <video
              class="clip phone-video"
              src="assets/captures/${ch.id}.mp4"
              muted
              playsinline
              data-start="${ch.start}"
              data-duration="${ch.dur}"
              data-track-index="1"
            ></video>
          </div>

          <aside class="info-panel">
            <div class="eyebrow">SCENARIO WALKTHROUGH • CHAPTER ${esc(ch.chapter)}</div>
            <h2>${esc(ch.title)}</h2>
            <p class="panel-badge">${esc(ch.badge)}</p>
            <ul class="highlights">
              ${bullets}
            </ul>
            <div class="progress-dots">
              ${timelineChapters
                .map((_, i) => `<span class="pdot ${i <= idx ? 'active' : ''}"></span>`)
                .join('')}
            </div>
          </aside>
        </div>

        <div class="caption-bar">
          ${cuesHtml}
        </div>
      </section>
      <audio src="assets/voiceover/${ch.id}.mp3" data-start="${ch.start}" data-duration="${ch.durationSec.toFixed(2)}" data-volume="1" data-track-index="2"></audio>`;
    }

    if (ch.id === 'ch08-closing') {
      return `
      <!-- Chapter ${ch.chapter}: ${esc(ch.title)} (Summary) -->
      <section id="${ch.id}" class="clip scene scene-closing" data-start="${ch.start}" data-duration="${ch.dur}" data-track-index="0">
        <div class="closing-card">
          <div class="eyebrow">BSCS THESIS PROGRESS UPDATE • LAGUNA COLLEGE</div>
          <h1>eKapitan</h1>
          <p class="subtitle">Barangay Information Management &amp; Decision-Support System — Barangay Sto. Angel, San Pablo City, Laguna</p>
          <div class="summary-grid">
            <div class="summary-col completed">
              <h3>Demonstrated Working Modules</h3>
              <ul>
                <li>Guest Mode, Public Tracking &amp; Ask Kap (Gemini + TF-IDF)</li>
                <li>Senior-Friendly Resident Portal (WCAG 2.1 AA, Large Text, EN/FIL)</li>
                <li>End-to-End Document, Incident, Printing, Court &amp; Hall Visit Flows</li>
                <li>Supabase Realtime Queues, Explainable Priority &amp; Advisory AI</li>
                <li>Jaro-Winkler Duplicate Review, 30-Day Forecast &amp; Reports</li>
                <li>SHA-256 QR Record Matching, RA 10173 Audit Logs &amp; RBAC</li>
              </ul>
            </div>
            <div class="summary-col pending">
              <h3>Remaining Pre-Launch Items</h3>
              <ul>
                <li>Production SMS &amp; Email delivery keys (Semaphore / Resend)</li>
                <li>CAPTCHA protection on public signup &amp; guest report forms</li>
                <li>Finalized Barangay Sto. Angel hotline, puroks, fees &amp; seals</li>
                <li>Supabase Confirm Email &amp; final pilot deployment check</li>
              </ul>
            </div>
          </div>
        </div>
        <div class="caption-bar">
          ${cuesHtml}
        </div>
      </section>
      <audio src="assets/voiceover/${ch.id}.mp3" data-start="${ch.start}" data-duration="${ch.durationSec.toFixed(2)}" data-volume="1" data-track-index="2"></audio>`;
    }

    // Desktop chapters (ch01, ch05, ch06, ch07)
    return `
      <!-- Chapter ${ch.chapter}: ${esc(ch.title)} (Desktop) -->
      <section id="${ch.id}" class="clip scene scene-desktop" data-start="${ch.start}" data-duration="${ch.dur}" data-track-index="0">
        <header class="topbar">
          <div class="brand">
            <span class="brand-mark">eK</span>
            <span class="brand-name">eKapitan</span>
            <span class="sep">|</span>
            <span class="chapter-pill">Chapter ${esc(ch.chapter)} / 08</span>
            <span class="chapter-title">${esc(ch.title)}</span>
          </div>
          <div class="badge">${esc(ch.badge)}</div>
        </header>

        <div class="desktop-stage">
          <div class="browser-frame">
            <video
              class="clip desktop-video"
              src="assets/captures/${ch.id}.mp4"
              muted
              playsinline
              data-start="${ch.start}"
              data-duration="${ch.dur}"
              data-track-index="1"
            ></video>
          </div>
        </div>

        <div class="caption-bar">
          ${cuesHtml}
        </div>
      </section>
      <audio src="assets/voiceover/${ch.id}.mp3" data-start="${ch.start}" data-duration="${ch.durationSec.toFixed(2)}" data-volume="1" data-track-index="2"></audio>`;
  })
  .join('\n');

const gsapLines = timelineChapters
  .map(
    ch => `      tl.fromTo("#${ch.id}", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, ${ch.start});`,
  )
  .join('\n');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {
        --bg: #0b192c;
        --bg-panel: #102440;
        --navy: #13315c;
        --accent: #38bdf8;
        --green: #22c55e;
        --ink: #f8fafc;
        --muted: #cbd5e1;
        --line: rgba(255, 255, 255, 0.12);
        --font-sans: "Segoe UI", system-ui, -apple-system, sans-serif;
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body {
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: var(--bg);
        color: var(--ink);
        font-family: var(--font-sans);
      }
      #root {
        position: relative;
        width: 1920px;
        height: 1080px;
        background: radial-gradient(circle at 18% 12%, #15325b 0%, #0b192c 60%, #071120 100%);
      }
      .scene {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 36px 24px;
      }
      .topbar {
        height: 58px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 22px;
        background: rgba(16, 36, 64, 0.92);
        border: 1px solid var(--line);
        border-radius: 14px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 20px;
      }
      .brand-mark {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: #ffffff;
        color: #0f2544;
        font-weight: 800;
        font-size: 16px;
        display: grid;
        place-items: center;
      }
      .brand-name { font-weight: 700; letter-spacing: -0.01em; }
      .sep { color: rgba(255, 255, 255, 0.3); }
      .chapter-pill {
        background: rgba(56, 189, 248, 0.16);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 999px;
        padding: 4px 12px;
        font-size: 15px;
        font-weight: 700;
      }
      .chapter-title { font-weight: 600; color: #f8fafc; }
      .badge {
        font-size: 15px;
        font-weight: 600;
        color: #e2e8f0;
        background: rgba(255, 255, 255, 0.08);
        padding: 6px 14px;
        border-radius: 999px;
        border: 1px solid var(--line);
      }

      /* Desktop stage */
      .desktop-stage {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px 0 12px;
      }
      .browser-frame {
        width: 1540px;
        height: 866px;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 24px 70px rgba(0, 0, 0, 0.55);
        background: #000;
      }
      .desktop-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      /* Mobile stage */
      .mobile-stage {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 88px;
        padding: 14px 40px;
      }
      .phone-frame {
        position: relative;
        width: 406px;
        height: 856px;
        padding: 10px;
        border-radius: 44px;
        background: #0f172a;
        border: 3px solid rgba(255, 255, 255, 0.22);
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.6);
        overflow: hidden;
        flex-shrink: 0;
      }
      .phone-notch {
        position: absolute;
        top: 16px;
        left: 50%;
        transform: translateX(-50%);
        width: 108px;
        height: 22px;
        border-radius: 999px;
        background: #020617;
        z-index: 5;
      }
      .phone-video {
        width: 100%;
        height: 100%;
        border-radius: 34px;
        object-fit: cover;
        display: block;
      }
      .info-panel {
        width: 820px;
        background: rgba(16, 36, 64, 0.86);
        border: 1px solid var(--line);
        border-radius: 22px;
        padding: 46px 48px;
        box-shadow: 0 20px 55px rgba(0, 0, 0, 0.35);
      }
      .eyebrow {
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: #7dd3fc;
        margin-bottom: 14px;
      }
      .info-panel h2 {
        font-size: 44px;
        line-height: 1.15;
        font-weight: 700;
        margin-bottom: 14px;
        letter-spacing: -0.02em;
      }
      .panel-badge {
        font-size: 18px;
        color: var(--muted);
        margin-bottom: 32px;
      }
      .highlights {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-bottom: 36px;
      }
      .highlights li {
        display: flex;
        align-items: flex-start;
        gap: 16px;
        font-size: 24px;
        line-height: 1.4;
        color: #f1f5f9;
      }
      .highlights .dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--green);
        margin-top: 11px;
        flex-shrink: 0;
      }
      .progress-dots {
        display: flex;
        gap: 10px;
      }
      .pdot {
        height: 6px;
        width: 38px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
      }
      .pdot.active { background: var(--accent); }

      /* Closing summary slide */
      .scene-closing {
        justify-content: center;
        align-items: center;
        padding-bottom: 110px;
      }
      .closing-card {
        width: 1640px;
        background: rgba(16, 36, 64, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 24px;
        padding: 52px 60px;
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.5);
      }
      .closing-card h1 {
        font-size: 62px;
        font-weight: 800;
        letter-spacing: -0.02em;
        margin-bottom: 10px;
      }
      .closing-card .subtitle {
        font-size: 23px;
        color: var(--muted);
        margin-bottom: 38px;
      }
      .summary-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 32px;
      }
      .summary-col {
        background: rgba(7, 17, 32, 0.55);
        border: 1px solid var(--line);
        border-radius: 18px;
        padding: 30px 34px;
      }
      .summary-col h3 {
        font-size: 24px;
        margin-bottom: 18px;
        color: #7dd3fc;
      }
      .summary-col.completed h3 { color: #4ade80; }
      .summary-col ul {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 14px;
        font-size: 21px;
        line-height: 1.4;
        color: #f1f5f9;
      }
      .summary-col ul li::before {
        content: "• ";
        color: var(--accent);
        font-weight: 700;
      }
      .summary-col.completed ul li::before { color: var(--green); }

      /* Synchronized Whisper Captions */
      .caption-bar {
        position: relative;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .caption-line {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        max-width: 1520px;
        padding: 10px 26px;
        border-radius: 12px;
        background: rgba(2, 6, 23, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #ffffff;
        font-size: 23px;
        font-weight: 500;
        line-height: 1.35;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${totalDuration}"
      data-width="1920"
      data-height="1080"
    >
      ${sceneMarkup}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${gsapLines}
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;

fs.writeFileSync(OUT_HTML, html, 'utf8');
console.log(`Generated ${OUT_HTML} (${timelineChapters.length} chapters, total duration ${totalDuration}s / ${(totalDuration / 60).toFixed(2)} min)`);
