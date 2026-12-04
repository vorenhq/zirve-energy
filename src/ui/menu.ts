// Tam ekran MENÜ katmanı: odak tuzağı, Escape ile kapanma, odak geri dönüşü.
import { $ } from '../lib/util';

export function initMenu(onNavigate: (a: HTMLAnchorElement) => void) {
  const nav = $('#nav');
  const btn = $<HTMLButtonElement>('#menuBtn');
  const page = [$('main'), $('header'), $('#sss').parentElement!];
  const focusables = () => [...nav.querySelectorAll<HTMLElement>('a,button')];

  const open = () => {
    nav.inert = false;
    nav.classList.remove('opacity-0', 'pointer-events-none');
    btn.setAttribute('aria-expanded', 'true');
    page.forEach((p) => (p.inert = true));
    focusables()[1]?.focus();
  };
  const close = (restore = true) => {
    if (nav.inert) return;
    nav.inert = true;
    nav.classList.add('opacity-0', 'pointer-events-none');
    btn.setAttribute('aria-expanded', 'false');
    page.forEach((p) => (p.inert = false));
    if (restore) btn.focus();
  };

  btn.addEventListener('click', open);
  $('#navClose').addEventListener('click', () => close());
  addEventListener('keydown', (e) => {
    if (nav.inert) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables();
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  nav.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    e.preventDefault();
    close(false);
    onNavigate(a);
  });
}
