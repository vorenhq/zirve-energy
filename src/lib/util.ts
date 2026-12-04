export const $ = <T extends Element = HTMLElement>(s: string): T => {
  const el = document.querySelector<T>(s);
  if (!el) throw new Error(`Öğe bulunamadı: ${s}`);
  return el;
};

export const $$ = <T extends Element = HTMLElement>(s: string): T[] => [...document.querySelectorAll<T>(s)];

/** Türkçe büyük harf (i → İ) */
export const upper = (s: string) => s.toLocaleUpperCase('tr');

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (v: number) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isMobile = () => innerWidth < 760;

/** Panel görünürlüğü: opaklık + etkileşim + klavye erişimi birlikte. */
export function fade(el: HTMLElement, o: number) {
  const v = o.toFixed(3);
  if (el.style.opacity !== v) el.style.opacity = v;
  const live = o > 0.5;
  if (live !== !el.inert) {
    el.inert = !live;
    el.classList.toggle('pointer-events-none', !live);
  }
}

/** Ana iş parçacığını kısa süre serbest bırakır (uzun görevleri bölmek için). */
export const yieldToMain = () => new Promise<void>((r) => setTimeout(r, 0));
