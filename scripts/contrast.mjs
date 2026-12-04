// Hareketli/renkli zemin üstündeki panel metinlerinin WCAG kontrastı, 5 tadın hepsinde.
// Metin geçici olarak saydam yapılır, arkasındaki zeminin EN PARLAK pikseli ölçülür (en kötü durum).
// Kullanım: npm run dev  →  node scripts/contrast.mjs [url]
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const targets = [
  // [sahne, p, seçici, gereken oran]
  ['tat', 0.19, '#fDesc', 4.5],
  ['tat', 0.19, '#fTitle', 3],
  ['özellik', 0.37, '.feat[data-on="true"] p:last-child', 4.5],
  ['özellik', 0.37, '.feat[data-on="true"] h3', 3],
];
let fail = 0;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: vp });
  await page.goto(`${base}?fps=60`);
  await page.waitForFunction(() => document.querySelector('#load')?.classList.contains('opacity-0'), null, { timeout: 60000 });
  const decoder = await browser.newPage();
  for (let f = 0; f < 5; f++) {
    for (const [scene, p, sel, need] of targets) {
      await page.evaluate(([f, p]) => { window.__zirve.setSel(f); window.__zirve.goTo(p, true); }, [f, p]);
      await page.waitForTimeout(1300);
      const clip = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        const r = el.getBoundingClientRect();
        el.style.setProperty('color', 'transparent', 'important');
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }, sel);
      await page.waitForTimeout(50);
      const png = (await page.screenshot({ clip })).toString('base64');
      await page.evaluate((sel) => document.querySelector(sel).style.removeProperty('color'), sel);
      const max = await decoder.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = new OffscreenCanvas(img.width, img.height);
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, img.width, img.height).data;
        let best = [0, 0, 0], bl = -1;
        for (let i = 0; i < d.length; i += 4) {
          const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          if (l > bl) { bl = l; best = [d[i], d[i + 1], d[i + 2]]; }
        }
        return best;
      }, png);
      // metin rengi: beyaz (açıklama %90 beyaz → zeminle karışık, en kötüye yakın: 0.9 alfa)
      const isDesc = sel.includes('Desc') || sel.endsWith('p:last-child');
      const text = isDesc ? max.map((c) => Math.round(255 * 0.9 + c * 0.1)) : [255, 255, 255];
      const r = ratio(lum(text), lum(max));
      const ok = r >= need;
      if (!ok) fail++;
      console.log(`${ok ? 'GEÇTİ' : 'KALDI'}  ${vp.width}px  tat ${f}  ${scene.padEnd(8)} ${sel.padEnd(36)} ${r.toFixed(2)}:1 (≥ ${need})`);
    }
  }
  await page.close();
}
await browser.close();
process.exit(fail ? 1 : 0);
