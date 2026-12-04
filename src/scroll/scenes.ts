// Kaydırma → sahne durumu. Lenis yumuşak kaydırma sağlar, GSAP ScrollTrigger
// zaman çizelgesi #exp alanındaki ilerlemeyi sahne değerlerine çevirir.
// Zaman çizelgesi konumları prototipteki seg(P, a, b) aralıklarıyla birebir aynıdır.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface SceneState {
  /** #exp içindeki ham ilerleme 0..1 */
  p: number;
  /** giriş/karusel görünürlüğü (1 → 0) */
  hero: number;
  /** seçili kutunun odak pozuna geçişi */
  focus: number;
  /** tat paneli girişi / çıkışı */
  flavorIn: number;
  flavorOut: number;
  /** özellikler sahnesi (3D poz) ve panel çıkışı */
  feat: number;
  featOut: number;
  /** kutunun arka yüzüne dönüşü */
  turn: number;
  /** "SIFIR BAHANE" sahnesi */
  words: number;
  /** deneyimden çıkış */
  out: number;
}

/** smoothstep, prototipteki seg() ile aynı eğri */
const smoothEase = (t: number) => t * t * (3 - 2 * t);

export function createScenes(exp: HTMLElement, reduce: boolean) {
  const S: SceneState = { p: 0, hero: 1, focus: 0, flavorIn: 0, flavorOut: 0, feat: 0, featOut: 0, turn: 0, words: 0, out: 0 };

  let lenis: Lenis | null = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis!.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Tüm sahne tek bir zaman çizelgesi; süre 1 = #exp'in tamamı.
  const tl = gsap.timeline({
    defaults: { ease: smoothEase },
    scrollTrigger: { trigger: exp, start: 'top top', end: 'bottom bottom', scrub: true },
  });
  const seg = (prop: keyof SceneState, a: number, b: number, from = 0, to = 1) =>
    tl.fromTo(S, { [prop]: from }, { [prop]: to, duration: b - a }, a);

  tl.fromTo(S, { p: 0 }, { p: 1, duration: 1, ease: 'none' }, 0);
  seg('hero', 0.03, 0.12, 1, 0);
  seg('focus', 0.03, 0.14);
  seg('flavorIn', 0.12, 0.16);
  seg('flavorOut', 0.22, 0.26);
  seg('feat', 0.24, 0.3);
  seg('featOut', 0.74, 0.77);
  seg('turn', 0.24, 0.36);
  // slogan: .76–.82 girer, .93–1 çıkar (out)
  seg('words', 0.76, 0.82);
  seg('out', 0.93, 1);

  /** #exp içinde 0..1 ilerlemeye kaydır */
  const goTo = (p: number, immediate = false) => {
    const top = exp.offsetTop + p * (exp.offsetHeight - innerHeight);
    if (lenis) lenis.scrollTo(top, { duration: 1.4, immediate });
    else scrollTo({ top, behavior: 'auto' });
  };
  const scrollToEl = (el: HTMLElement) => {
    if (lenis) lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView();
  };

  return { S, lenis, goTo, scrollToEl, refresh: () => ScrollTrigger.refresh() };
}

export { gsap };
