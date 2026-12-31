/**
 * Automated live-app scenario recorder for eKapitan Video #1.
 * Drives the real running frontend (http://localhost:5173) + backend (http://localhost:3000)
 * using local Microsoft Edge via playwright-core, saving crisp clips to demo-video/captures/.
 *
 * Usage:
 *   node demo-video/scripts/record_demo.mjs              # record all chapters
 *   node demo-video/scripts/record_demo.mjs ch01 ch02    # record specific chapters
 */

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const CAPTURES_DIR = path.join(ROOT, 'captures');
const MANIFEST_PATH = path.join(ROOT, 'voiceover', 'manifest.json');
const ENV_DEMO_PATH = path.join(ROOT, '.env.demo');

const BASE_URL = process.env.DEMO_BASE_URL || 'http://localhost:5173';
const EDGE_PATH = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

fs.mkdirSync(CAPTURES_DIR, { recursive: true });

function loadEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    out[key] = val;
  }
  return out;
}

const envDemo = { ...loadEnvFile(ENV_DEMO_PATH), ...process.env };
const manifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { chapters: [] };

const durFor = (id, fallbackSec = 30) => {
  const ch = manifest.chapters.find(c => c.id === id);
  return ch ? ch.durationSec : fallbackSec;
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function smoothScroll(page, pixels, steps = 18, stepMs = 45) {
  const delta = pixels / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, delta);
    await sleep(stepMs);
  }
}

async function safeClick(page, locator, label, waitMs = 900) {
  try {
    const el = locator.first();
    await el.waitFor({ state: 'visible', timeout: 5000 });
    await el.scrollIntoViewIfNeeded().catch(() => {});
    await sleep(250);
    await el.click({ timeout: 5000 });
    await sleep(waitMs);
    console.log(`  [click] ${label}`);
    return true;
  } catch (err) {
    console.log(`  [skip]  ${label}: ${err.message.split('\n')[0]}`);
    return false;
  }
}

async function safeFill(page, locator, text, label, delayMs = 28) {
  try {
    const el = locator.first();
    await el.waitFor({ state: 'visible', timeout: 5000 });
    await el.click();
    await el.fill('');
    await el.type(text, { delay: delayMs });
    await sleep(350);
    console.log(`  [type]  ${label}`);
    return true;
  } catch (err) {
    console.log(`  [skip]  ${label}: ${err.message.split('\n')[0]}`);
    return false;
  }
}

async function dismissTourIfOpen(page) {
  for (const label of ['Skip', 'Close', 'Got it', 'Dismiss', 'Done']) {
    const btn = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();
    if (await btn.isVisible({ timeout: 400 }).catch(() => false)) {
      await btn.click().catch(() => {});
      await sleep(300);
    }
  }
}

async function signIn(page, email, password) {
  if (!email || !password || email.includes('example.com')) {
    throw new Error('Missing real credentials in demo-video/.env.demo');
  }
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await sleep(700);
  await safeClick(page, page.getByRole('button', { name: /sign in/i }), 'Open Sign In dialog', 700);
  await safeFill(page, page.locator('input[type="email"], input[name="email"]').first(), email, 'Email', 15);
  await safeFill(page, page.locator('input[type="password"], input[name="password"]').first(), password, 'Password', 15);
  // Click the submit button inside the dialog
  const submitBtn = page.locator('[role="dialog"] button[type="submit"], form button[type="submit"]').first();
  await safeClick(page, submitBtn, 'Submit Sign In', 3500);
  await dismissTourIfOpen(page);
}

async function recordChapter(browser, id, { width, height, deviceScaleFactor = 1 }, fn) {
  const targetSec = durFor(id, 30);
  console.log(`\n=== Recording ${id} (${width}x${height}, target ~${targetSec.toFixed(1)}s) ===`);
  const tmpDir = path.join(CAPTURES_DIR, `_tmp_${id}`);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor,
    recordVideo: { dir: tmpDir, size: { width, height } },
    locale: 'en-US',
    colorScheme: 'light',
  });

  const page = await context.newPage();
  const startedAt = Date.now();
  try {
    await fn(page, targetSec);
    // Ensure clip is at least as long as the narration (+ 1.2s pad)
    const elapsedSec = (Date.now() - startedAt) / 1000;
    const padMs = Math.max(1200, Math.round((targetSec + 1.5 - elapsedSec) * 1000));
    if (padMs > 0) {
      console.log(`  [hold]  Holding final frame ${(padMs / 1000).toFixed(1)}s to match narration`);
      await sleep(padMs);
    }
  } finally {
    const video = page.video();
    await context.close();
    if (video) {
      const rawPath = await video.path();
      const destPath = path.join(CAPTURES_DIR, `${id}.webm`);
      fs.copyFileSync(rawPath, destPath);
      fs.rmSync(tmpDir, { recursive: true, force: true });
      console.log(`  [saved] ${destPath}`);
    }
  }
}

const CHAPTERS = {
  'ch01-intro': async (browser) => {
    await recordChapter(browser, 'ch01-intro', { width: 1920, height: 1080 }, async (page) => {
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await sleep(2500);
      // Toggle Filipino and back to English
      await safeClick(page, page.getByRole('button', { name: /filipino|fil|en/i }), 'Toggle language to Filipino', 2200);
      await safeClick(page, page.getByRole('button', { name: /english|en|fil/i }), 'Toggle language back to English', 1500);
      // Smoothly scroll through landing page sections
      await smoothScroll(page, 850, 24, 55);
      await sleep(2200);
      await smoothScroll(page, 950, 24, 55);
      await sleep(2200);
      await smoothScroll(page, 950, 24, 55);
      await sleep(2200);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      await sleep(2500);
    });
  },

  'ch02-guest-ai': async (browser) => {
    await recordChapter(browser, 'ch02-guest-ai', { width: 390, height: 844, deviceScaleFactor: 2 }, async (page) => {
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await sleep(1200);
      await safeClick(page, page.getByRole('button', { name: /continue as guest/i }), 'Continue as guest', 2200);
      await dismissTourIfOpen(page);
      await sleep(1500);
      // Scroll Guest Home
      await smoothScroll(page, 380, 14, 45);
      await sleep(1600);
      // Open Announcements
      await safeClick(page, page.getByRole('button', { name: /see all|announcements/i }), 'Open Announcements', 2500);
      await smoothScroll(page, 260, 10, 45);
      await sleep(1500);
      // Open bottom nav Ask Kap
      await safeClick(page, page.getByRole('button', { name: /ask kap/i }), 'Open Ask Kap (Ka-Barangay AI)', 2000);
      const chatInput = page.locator('textarea, input[placeholder*="Ask"], input[type="text"]').first();
      await safeFill(
        page,
        chatInput,
        'What are the requirements for a Barangay Clearance and what are the hall hours?',
        'Type Ask Kap question',
        22,
      );
      await page.keyboard.press('Enter');
      console.log('  [wait]  Waiting for live Gemini + TF-IDF response...');
      await sleep(7500);
      await smoothScroll(page, 320, 12, 45);
      await sleep(2000);
      // Open Track tab
      await safeClick(page, page.getByRole('button', { name: /track|requests/i }), 'Open Guest Track', 2200);
    });
  },

  'ch03-resident-services': async (browser) => {
    await recordChapter(browser, 'ch03-resident-services', { width: 390, height: 844, deviceScaleFactor: 2 }, async (page) => {
      await signIn(page, envDemo.DEMO_RESIDENT_EMAIL, envDemo.DEMO_RESIDENT_PASSWORD);
      await sleep(1800);
      // Account -> Settings: show Large Text & Dark Mode
      await safeClick(page, page.getByRole('button', { name: /account/i }), 'Open Account tab', 1500);
      await safeClick(page, page.getByRole('button', { name: /settings|display/i }), 'Open Settings', 1600);
      await safeClick(page, page.getByText(/large text/i), 'Toggle Large Text ON', 2000);
      await safeClick(page, page.getByText(/large text/i), 'Toggle Large Text OFF', 1200);
      await safeClick(page, page.getByText(/dark mode|dark/i), 'Toggle Dark Mode ON', 1800);
      await safeClick(page, page.getByText(/dark mode|dark/i), 'Toggle Dark Mode OFF', 1200);
      // Services Hub -> Documents -> Barangay Clearance
      await safeClick(page, page.getByRole('button', { name: /^services$/i }), 'Open Services Hub', 1800);
      await safeClick(page, page.getByText(/^documents$/i), 'Open Documents directory', 1800);
      await safeClick(page, page.getByText(/barangay clearance/i), 'Select Barangay Clearance', 1800);
      // Fill purpose if visible
      const purposeField = page.locator('textarea, input[placeholder*="purpose" i], input[name*="purpose" i]').first();
      await safeFill(page, purposeField, 'Local employment application', 'Enter purpose', 25);
      await smoothScroll(page, 300, 10, 45);
      await safeClick(page, page.getByRole('button', { name: /submit|send request|continue|next/i }), 'Submit or advance wizard', 2200);
      await safeClick(page, page.getByRole('button', { name: /submit|confirm|send request/i }), 'Confirm document request', 2500);
      // Show My Requests Tracker
      await safeClick(page, page.getByRole('button', { name: /requests/i }), 'Open My Requests tracker', 2800);
      await smoothScroll(page, 250, 10, 45);
      // Quick peek at Printing, Court, Hall visits via Services Hub
      await safeClick(page, page.getByRole('button', { name: /^services$/i }), 'Return to Services Hub', 1500);
      await safeClick(page, page.getByText(/^printing$/i), 'Peek Free Printing', 2200);
      await safeClick(page, page.getByRole('button', { name: /^services$/i }), 'Return to Services Hub', 1200);
      await safeClick(page, page.getByText(/book the court/i), 'Peek Covered Court Reservation', 2200);
    });
  },

  'ch04-incident-screening': async (browser) => {
    await recordChapter(browser, 'ch04-incident-screening', { width: 390, height: 844, deviceScaleFactor: 2 }, async (page) => {
      await signIn(page, envDemo.DEMO_RESIDENT_EMAIL, envDemo.DEMO_RESIDENT_PASSWORD);
      await sleep(1200);
      await safeClick(page, page.getByRole('button', { name: /^services$/i }), 'Open Services Hub', 1500);
      await safeClick(page, page.getByText(/report a problem/i), 'Open Incident Report form', 1800);
      const titleInput = page.locator('input[type="text"]').first();
      await safeFill(page, titleInput, 'Broken streetlight along Purok 3 main road', 'Enter incident title', 25);
      const descInput = page.locator('textarea').first();
      await safeFill(
        page,
        descInput,
        'Two streetlights near the Purok 3 covered court have been out for three nights, creating a safety hazard for pedestrians. Please contact 09171234567 for details.',
        'Enter incident description (with PII for masking demo)',
        18,
      );
      await smoothScroll(page, 320, 12, 45);
      await sleep(1500);
      await safeClick(page, page.getByRole('button', { name: /submit|send report/i }), 'Submit incident report', 5000);
    });
  },

  'ch05-admin-operations': async (browser) => {
    await recordChapter(browser, 'ch05-admin-operations', { width: 1920, height: 1080 }, async (page) => {
      await signIn(page, envDemo.DEMO_ADMIN_EMAIL, envDemo.DEMO_ADMIN_PASSWORD);
      await sleep(2500);
      // Admin Overview
      await smoothScroll(page, 450, 16, 45);
      await sleep(2200);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      // Document requests queue
      await safeClick(page, page.getByRole('button', { name: /document requests/i }), 'Open Document requests queue', 2800);
      await smoothScroll(page, 280, 12, 45);
      await sleep(2500);
      // Complaints inbox
      await safeClick(page, page.getByRole('button', { name: /complaints/i }), 'Open AI-screened Complaints inbox', 3000);
      await smoothScroll(page, 280, 12, 45);
      await sleep(2800);
      // Printing, Court, Hall visits
      await safeClick(page, page.getByRole('button', { name: /printing/i }), 'Open Printing queue', 2200);
      await safeClick(page, page.getByRole('button', { name: /court bookings/i }), 'Open Court bookings queue', 2200);
      await safeClick(page, page.getByRole('button', { name: /hall visits/i }), 'Open Hall visits queue', 2200);
    });
  },

  'ch06-registry-intelligence': async (browser) => {
    await recordChapter(browser, 'ch06-registry-intelligence', { width: 1920, height: 1080 }, async (page) => {
      await signIn(page, envDemo.DEMO_ADMIN_EMAIL, envDemo.DEMO_ADMIN_PASSWORD);
      await sleep(1500);
      // Residents registry (Jaro-Winkler duplicates)
      await safeClick(page, page.getByRole('button', { name: /^residents$/i }), 'Open Residents registry', 2800);
      await smoothScroll(page, 300, 12, 45);
      await sleep(2200);
      // Accounts verification
      await safeClick(page, page.getByRole('button', { name: /^accounts$/i }), 'Open Accounts verification', 2400);
      // Eligibility Programs
      await safeClick(page, page.getByRole('button', { name: /^programs$/i }), 'Open Eligibility Programs', 2600);
      // Chatbot knowledge
      await safeClick(page, page.getByRole('button', { name: /chatbot knowledge/i }), 'Open Chatbot knowledge', 2400);
      // Trends & 30-day demand forecast
      await safeClick(page, page.getByRole('button', { name: /^trends$/i }), 'Open Trends & 30-day forecast', 3200);
      await smoothScroll(page, 420, 16, 45);
      await sleep(2500);
      // Printable Reports
      await safeClick(page, page.getByRole('button', { name: /^reports$/i }), 'Open Printable Reports', 2800);
    });
  },

  'ch07-verification-security': async (browser) => {
    await recordChapter(browser, 'ch07-verification-security', { width: 1920, height: 1080 }, async (page) => {
      await signIn(page, envDemo.DEMO_ADMIN_EMAIL, envDemo.DEMO_ADMIN_PASSWORD);
      await sleep(1500);
      // Show QR verification route directly or from Document requests
      await safeClick(page, page.getByRole('button', { name: /document requests/i }), 'Open Document requests', 2200);
      await safeClick(page, page.getByRole('button', { name: /print|view certificate|certificate|preview/i }), 'Preview Official Document with QR', 3500);
      // Close print modal if open
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(1000);
      // Audit logs
      await safeClick(page, page.getByRole('button', { name: /audit/i }), 'Open Immutable Audit Logs', 3200);
      await smoothScroll(page, 300, 12, 45);
      await sleep(2000);
      // Users & Permissions (Super Admin)
      await safeClick(page, page.getByRole('button', { name: /users|permissions|staff/i }), 'Open Super Admin Users & Permissions', 3200);
      await smoothScroll(page, 250, 10, 45);
      await sleep(2000);
    });
  },

  'ch08-closing': async (browser) => {
    await recordChapter(browser, 'ch08-closing', { width: 1920, height: 1080 }, async (page) => {
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await sleep(3000);
      await smoothScroll(page, 500, 20, 60);
      await sleep(3000);
    });
  },
};

async function main() {
  const only = process.argv.slice(2);
  const targets = only.length
    ? Object.keys(CHAPTERS).filter(k => only.some(arg => k.includes(arg)))
    : Object.keys(CHAPTERS);

  console.log(`Launching Microsoft Edge (${EDGE_PATH}) against ${BASE_URL}`);
  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ['--disable-blink-features=AutomationControlled'],
  });

  try {
    for (const id of targets) {
      await CHAPTERS[id](browser);
    }
  } finally {
    await browser.close();
  }
  console.log('\nAll requested captures complete!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
