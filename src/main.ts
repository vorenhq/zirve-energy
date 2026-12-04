import 'lenis/dist/lenis.css';

import { FLAVORS } from './data/content';
import { $, $$, clamp, fade, reducedMotion, upper, yieldToMain } from './lib/util';
import { Sound } from './audio/sound';
import { renderStatic } from './ui/render';
import { initMenu } from './ui/menu';
import { createScenes, gsap } from './scroll/scenes';
import type { Stage } from './gl/stage';

const reduce = reducedMotion();
const root = document.documentElement;
const sound = new Sound();
renderStatic();

/* ---------- ses ---------- */
const snd = $<HTMLButtonElement>('#snd');
snd.addEventListener('click', () => {
  const on = sound.toggle();
  snd.setAttribute('aria-pressed', String(on));
  $('#sndT').textContent = on ? 'ON' : 'OFF';
});

/* ---------- tat seçimi ---------- */
let sel = 0, selT = 0, selF = 0;
function setSel(i: number, silent = false) {
  const n = FLAVORS.length;
  i = (i + n) % n;
  if (i === sel && !silent) return;
  const d = ((i - sel + n + 2) % n) - 2; // en kısa yön
  sel = i;
  selT += d;
  const f = FLAVORS[i];
  gsap.to(root, { '--glow': f.glow, '--deep': f.deep, duration: reduce || silent ? 0 : 0.9, ease: 'power1.out', overwrite: true });
  stage?.setGlow(f.glow);
  const two = f.name.replace(' ', '<br>');
  $('#fname').innerHTML = two;
  $('#fTitle').innerHTML = two;
  $('#fDesc').textContent = f.desc;
  const range = $<HTMLInputElement>('#range');
  range.value = String(i);
  range.setAttribute('aria-valuetext', f.name);
  $('#knob').style.left = `${(i / (n - 1)) * 100}%`;
  $('#vname').innerHTML = [...upper(f.name).replace(/\s/g, '')].map((ch) => `<span>${ch}</span>`).join('');
  if (!silent) {
    $('#live').textContent = `Seçili tat: ${f.name}`;
    sound.whoosh();
  }
}

/* ---------- kaydırma sahneleri ---------- */
const exp = $('#exp');
const scenes = createScenes(exp, reduce);
const S = scenes.S;

/* ---------- kontroller ---------- */
$('#prev').addEventListener('click', () => setSel(sel - 1));
$('#next').addEventListener('click', () => setSel(sel + 1));
$<HTMLInputElement>('#range').addEventListener('input', (e) => setSel(+(e.target as HTMLInputElement).value));
addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (S.p > 0.08 || t.closest('input,textarea,#nav') || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowLeft') setSel(sel - 1);
  if (e.key === 'ArrowRight') setSel(sel + 1);
});
// yatay sürükleme (fare ve dokunma)
let dx0: number | null = null, dy0 = 0;
addEventListener('pointerdown', (e) => {
  if (S.p < 0.05 && !(e.target as HTMLElement).closest('a,button,input,header,#heroUi,#nav')) {
    dx0 = e.clientX;
    dy0 = e.clientY;
  }
});
addEventListener('pointerup', (e) => {
  if (dx0 !== null) {
    const d = e.clientX - dx0;
    if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - dy0)) setSel(sel + (d < 0 ? 1 : -1));
  }
  dx0 = null;
});
addEventListener('pointercancel', () => (dx0 = null));

$('#rail').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (b) scenes.goTo(0.3 + +b.dataset.i! * 0.12 + 0.05);
});

const navigate = (a: HTMLAnchorElement) => {
  if (a.dataset.p !== undefined) return scenes.goTo(+a.dataset.p);
  const target = $(a.getAttribute('href')!);
  scenes.scrollToEl(target);
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
};
initMenu(navigate);
$$<HTMLAnchorElement>('a[data-scroll]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (a.closest('#nav')) return;
    e.preventDefault();
    navigate(a);
  }),
);
$('[data-top]').addEventListener('click', (e) => {
  e.preventDefault();
  scenes.goTo(0);
});

/* ---------- bülten formu (hiçbir yere gönderilmez) ---------- */
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>('#mail');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  input.setAttribute('aria-invalid', String(!ok));
  $('#formMsg').textContent = ok
    ? 'Teşekkürler! Bu bir konsept sayfa, adresin hiçbir yere gönderilmedi.'
    : 'Geçerli bir e-posta adresi yaz.';
  if (ok) input.value = '';
});

/* ---------- kare döngüsü ---------- */
const el = {
  bgHero: $('#bgHero'), bgTint: $('#bgTint'), bgCloud: $('#bgCloud'),
  heroUi: $('#heroUi'), prev: $('#prev'), next: $('#next'), fname: $('#fname'),
  pFlavor: $('#pFlavor'), pFeat: $('#pFeat'), rail: $('#rail'), words: $('#words'),
  vname: $('#vname'), hdr: $('#hdr'), scrim: $('#scrim'), progI: $('#progI'), gl: $<HTMLCanvasElement>('#gl'), poster: $<HTMLImageElement>('#poster'),
};
const feats = $$('.feat');
const railBtns = $$<HTMLButtonElement>('#rail button');
const op = (e: HTMLElement, v: number) => {
  const s = v.toFixed(3);
  if (e.style.opacity !== s) e.style.opacity = s;
};

let stage: Stage | null = null;
let posterMode = false;
let curFeat = -1;
let last = performance.now();

function frame() {
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  selF += (selT - selF) * (reduce ? 1 : 1 - Math.pow(0.002, dt));

  const { hero, focus, feat, words, out, p } = S;
  const flavor = S.flavorIn * (1 - S.flavorOut);
  const featPanel = feat * (1 - S.featOut);
  op(el.bgHero, hero);
  op(el.bgTint, focus * (1 - words));
  op(el.bgCloud, words * (1 - out));
  fade(el.heroUi, hero);
  fade(el.prev, hero);
  fade(el.next, hero);
  op(el.fname, hero);
  fade(el.pFlavor, flavor);
  // iyileştirme: parlak tatlarda (kivi, mango) metin kontrastı AA kalsın
  op(el.scrim, Math.max(flavor, featPanel));
  fade(el.pFeat, featPanel);
  fade(el.rail, featPanel);
  op(el.words, words * (1 - out));
  el.words.style.transform = `scale(${(1 + p * 0.08).toFixed(3)})`;
  op(el.vname, 1 - out);
  // iyileştirme: SSS ve sonrasında sabit başlık içeriğin üstünde okunur kalsın
  const solid = out > 0.5;
  if (solid !== el.hdr.classList.contains('bg-black/85')) {
    el.hdr.classList.toggle('bg-black/85', solid);
    el.hdr.classList.toggle('backdrop-blur-sm', solid);
    el.hdr.classList.toggle('pb-3', solid);
  }
  el.progI.style.left = `calc(${(p * 100).toFixed(2)}% - ${(p * 80).toFixed(1)}px)`;

  const fp = clamp((p - 0.3) / 0.46) * 4;
  const fi = Math.min(3, Math.floor(fp));
  if (fi !== curFeat && feat > 0.5) {
    curFeat = fi;
    feats.forEach((e) => {
      const on = +e.dataset.i! === fi;
      e.dataset.on = String(on);
      e.setAttribute('aria-hidden', String(!on));
    });
    railBtns.forEach((b) => (+b.dataset.i! === fi ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    sound.blip(440 + fi * 110);
  }

  if (posterMode) {
    op(el.poster, hero);
  } else if (stage) {
    op(el.gl, 1 - out);
    // deneyim bittiğinde (SSS ve sonrası) çizimi durdur
    if (out < 0.999) {
      stage.render(S, sel, selF, dt, t);
      governor(now);
    } else govStart = 0;
  }
}

/* ---------- performans koruması ---------- */
function usePoster() {
  posterMode = true;
  el.poster.src = el.poster.dataset.src!;
  el.gl.classList.add('hidden');
  el.poster.classList.remove('hidden');
}
/**
 * Kalite yöneticisi: çizim sürerken 1.5 sn'lik pencerelerde FPS ölçer.
 * < 50 → bir alt kalite basamağı (DPR, sonra bloom); en alttayken < 30 → poster.
 * Test için ?fps=<sayı> ilk ölçümü sabitler.
 */
const forcedFps = Number(new URLSearchParams(location.search).get('fps')) || 0;
let govFrames = 0, govStart = 0, govFirst = true;
function governor(now: number) {
  if (!stage || posterMode || reduce) return;
  if (!govStart) { govStart = now; govFrames = 0; return; }
  govFrames++;
  const span = now - govStart;
  if (span < 1500) return;
  let fps = (govFrames * 1000) / span;
  if (govFirst && forcedFps) fps = forcedFps;
  govFirst = false;
  govStart = now;
  govFrames = 0;
  if (forcedFps >= 50) return; // test: kaliteyi sabit tut
  if (fps < 30 && stage.quality >= 2) usePoster();
  else if (fps < 50) stage.setQuality(stage.quality + 1);
}

/* ---------- açılış ---------- */
const pct = $('#pct');
const loadLogo = $('#loadLogo');
function progress(v: number) {
  const n = Math.round(v * 100);
  pct.textContent = `${n} %`;
  pct.setAttribute('aria-valuenow', String(n));
  loadLogo.style.opacity = (0.25 + v * 0.75).toFixed(2);
}

async function boot() {
  progress(0);
  // 1) yazı tipleri (etiket tuvali bunlarla çizilir) → %15
  try {
    await Promise.all(
      ['italic 900 100px Archivo', 'italic 800 60px Archivo', '500 40px Geist', '300 16px Geist'].map((f) => document.fonts.load(f, 'ZİRVE ŞĞÜÇ')),
    );
  } catch { /* yedek yazı tipiyle devam */ }
  progress(0.15);
  setSel(0, true);

  // 2) WebGL + model → %15–95
  try {
    if (!webglAvailable()) throw new Error('WebGL yok');
    const { Stage } = await import('./gl/stage');
    progress(0.25);
    await yieldToMain();
    stage = new Stage(el.gl);
    await yieldToMain();
    stage.reduce = reduce;
    stage.setGlow(FLAVORS[0].glow);
    stage.setQuality(0);
    await stage.load((v) => progress(0.25 + v * 0.7));
    el.gl.addEventListener('webglcontextlost', usePoster);
  } catch (err) {
    console.warn('3D sahne başlatılamadı, poster gösteriliyor:', err);
    stage = null;
    usePoster();
  }

  progress(1);
  addEventListener('resize', () => {
    stage?.resize();
    scenes.refresh();
  });
  gsap.ticker.add(frame);
  frame();
  setTimeout(() => {
    const load = $('#load');
    load.classList.add('opacity-0', 'pointer-events-none');
    load.setAttribute('aria-hidden', 'true');
  }, 300);

  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__zirve = {
      S, setSel, goTo: scenes.goTo,
      /** poster üretimi için: tuvali hemen çizip WebP döndürür */
      capture: () => {
        stage?.render(S, sel, selF, 0, 0);
        return el.gl.toDataURL('image/webp', 0.82);
      },
    };
  }
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

void boot();
