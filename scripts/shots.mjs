// Playwright (sistem Chrome) ile her sahnenin masaüstü ve telefon ekran görüntüsü.
// Kullanım: npm run dev  →  node scripts/shots.mjs [url] [--poster] [--reduce]
// Çıktı: shots/<boyut>-<sahne>.png; konsol/sayfa hataları sonunda listelenir (varsa exit 1).
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith('http')) ?? 'http://localhost:5173/';
const makePoster = args.includes('--poster');
const reduce = args.includes('--reduce');
const extra = args.find((a) => a.startsWith('--query='))?.slice(8) ?? 'fps=60';
mkdirSync('shots', { recursive: true });

const sizes = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'phone', width: 390, height: 844, mobile: true },
];
// [ad, ilerleme p | seçici, hazırlık]
const scenes = [
  ['1-hero', 0],
  ['2-hero-mango', 0, async (page) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
  }],
  ['3-focus', 0.19],
  ['4-feat-1', 0.37],
  ['5-feat-3', 0.62],
  ['6-words', 0.87],
  ['7-faq', '#sss', async (page) => page.click('#faq summary')],
  ['8-join', '#iletisim', async (page) => {
    await page.fill('#mail', 'deneme@ornek.com');
    await page.click('#form button');
  }],
];

const errors = [];
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
for (const s of sizes) {
  const ctx = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    deviceScaleFactor: s.mobile ? 2 : 1,
    isMobile: s.mobile,
    hasTouch: s.mobile,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${s.name}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${s.name}] pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`[${s.name}] requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`[${s.name}] HTTP ${r.status()}: ${r.url()}`); });

  await page.goto(`${base}?${extra}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `shots/${s.name}-0-loader${reduce ? '-reduce' : ''}.png` });
  await page.waitForFunction(() => document.querySelector('#load')?.classList.contains('opacity-0'), null, { timeout: 60000 });
  await page.waitForTimeout(1500);

  for (const [name, target, prep] of scenes) {
    if (typeof target === 'number') {
      await page.evaluate((p) => window.__zirve.goTo(p, true), target);
    } else {
      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        window.scrollTo(0, el.getBoundingClientRect().top + scrollY);
      }, target);
    }
    await page.waitForTimeout(900);
    if (prep) { await prep(page); await page.waitForTimeout(1300); }
    await page.screenshot({ path: `shots/${s.name}-${name}${reduce ? '-reduce' : ''}.png` });

    if (makePoster && s.name === 'desktop' && name === '1-hero') {
      const url = await page.evaluate(() => window.__zirve.capture());
      writeFileSync('public/poster.webp', Buffer.from(url.split(',')[1], 'base64'));
      console.log('public/poster.webp yazıldı');
    }
  }

  // yatay taşma kontrolü
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) errors.push(`[${s.name}] yatay taşma: ${overflow}px`);
  await ctx.close();
}
await browser.close();

if (errors.length) {
  console.log('HATALAR:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Konsol temiz, ekran görüntüleri shots/ içinde.');
