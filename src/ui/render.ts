// Veriden üretilen HTML parçaları (özellikler, ikon sütunu, SSS).
import { FAQ, FEATURES, ICONS } from '../data/content';
import { $ } from '../lib/util';

const HD = 'font-display italic font-black uppercase leading-[.92] tracking-[-.01em]';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white';

export function renderStatic() {
  $('#feats').innerHTML = FEATURES.map(
    (f, i) => `
    <div class="feat absolute inset-0 translate-y-3 opacity-0 transition-[opacity,transform] duration-350 data-[on=true]:translate-y-0 data-[on=true]:opacity-100 motion-reduce:transition-none" data-i="${i}" aria-hidden="true">
      <p class="m-0 mb-3.5 inline-flex items-stretch text-xs tracking-[.04em] uppercase">
        <i class="grid w-5 place-items-center bg-glow text-black not-italic" aria-hidden="true">×</i>
        <span class="bg-white px-2 py-0.5 text-black line-through"><span class="sr-only">İçermez: </span>${f.no}</span>
      </p>
      <h3 class="mb-[22px] ${HD} text-[clamp(34px,4vw,52px)]">${f.t[0]}<br>${f.t[1]}</h3>
      <p class="m-0 max-w-[38ch] text-white/90">${f.d}</p>
    </div>`,
  ).join('');

  const sep = '<i class="size-0.5 bg-white/50 max-md:hidden" aria-hidden="true"></i>';
  $('#rail').innerHTML = FEATURES.map(
    (f, i) =>
      `<button type="button" data-i="${i}" aria-label="${f.t.join(' ')}" class="grid size-11 cursor-pointer place-items-center rounded-full border border-white/35 bg-white/4 text-white transition-[background-color,box-shadow] duration-300 hover:bg-white/12 aria-[current=step]:border-white aria-[current=step]:bg-glow/45 aria-[current=step]:shadow-[0_0_18px_var(--glow)] motion-reduce:transition-none ${FOCUS}">${ICONS[f.ic]}</button>`,
  ).join(sep + sep);

  const chev = '<svg viewBox="0 0 12 8" fill="#fff" aria-hidden="true" class="h-2 w-3 flex-none transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"><circle cx="1" cy="1" r="1"/><circle cx="6" cy="6" r="1"/><circle cx="11" cy="1" r="1"/><circle cx="3.5" cy="3.5" r="1"/><circle cx="8.5" cy="3.5" r="1"/></svg>';
  $('#faq').innerHTML = FAQ.map(
    ([q, a]) => `
    <details class="group border-t border-white/25 last:border-b">
      <summary class="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-5 rounded-sm py-4 text-[17px] [&::-webkit-details-marker]:hidden ${FOCUS}">${q}${chev}</summary>
      <p class="m-0 mb-5 max-w-[64ch] text-soft">${a}</p>
    </details>`,
  ).join('');
}
