// Kutu dokuları tamamen kodda çizilir (harici görsel yok).
import { FEATURES, type Flavor } from '../data/content';
import { upper } from '../lib/util';

/**
 * Etiket tuvali. Düzen prototipteki label() ile aynıdır; yalnızca
 * çözünürlük `k` ile ölçeklenir (masaüstü 0.75, telefon 0.5 → GPU belleği).
 * u = 0.462 kutunun ön yüzü, u = 0.78 arka yüz (özellikler sahnesi).
 */
export function drawLabel(f: Flavor, k = 1): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(2048 * k);
  c.height = Math.round(1660 * k);
  const x = c.getContext('2d')!;
  x.scale(k, k);
  const W = 2048, H = 1660, cx = W * 0.462;

  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,.55)');
  g.addColorStop(0.07, f.can);
  g.addColorStop(0.93, f.can);
  g.addColorStop(1, 'rgba(0,0,0,.55)');
  x.fillStyle = f.can;
  x.fillRect(0, 0, W, H);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const sh = x.createLinearGradient(0, 0, W, 0);
  sh.addColorStop(0, 'rgba(0,0,0,.12)');
  sh.addColorStop(0.46, 'rgba(255,255,255,.1)');
  sh.addColorStop(1, 'rgba(0,0,0,.12)');
  x.fillStyle = sh;
  x.fillRect(0, 0, W, H);

  const display = (w: number, size: number) => `italic ${w} ${size}px Archivo, "Arial Black", sans-serif`;

  // dikey dev yazı
  x.save();
  // iyileştirme: yazı ENERGY satırına taşmasın (H*0.07–H*0.78 arasına sığdır)
  x.font = display(900, 420);
  const zw = x.measureText('ZİRVE').width;
  const zs = Math.min(1, (H * 0.71) / zw);
  x.translate(cx + 40, H * 0.425);
  x.rotate(-Math.PI / 2);
  x.fillStyle = f.hi;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = display(900, Math.floor(420 * zs));
  x.fillText('ZİRVE', 0, 0);
  x.restore();

  // tat adı dikey
  x.save();
  x.translate(cx - 250, H * 0.4);
  x.rotate(Math.PI / 2);
  x.fillStyle = f.hi;
  x.globalAlpha = 0.75;
  x.font = display(800, 58);
  x.textAlign = 'center';
  x.fillText(upper('Tadı: ' + f.name), 0, 0);
  x.restore();

  x.fillStyle = f.hi;
  x.textAlign = 'center';
  x.font = display(900, 150);
  x.fillText('ENERGY', cx, H * 0.86);
  x.font = '500 40px Geist, Arial, sans-serif';
  x.globalAlpha = 0.85;
  x.fillText('250 ml  |  Sıfır Bahane', cx, H * 0.905);
  x.globalAlpha = 1;

  // arka yüz
  x.save();
  x.translate(W * 0.78, 0);
  x.textAlign = 'left';
  x.fillStyle = f.hi;
  x.font = display(900, 72);
  ['MÜKEMMEL', 'ENERJİ.'].forEach((t, i) => x.fillText(t, -330, H * 0.2 + i * 74));
  FEATURES.forEach((t, i) => {
    const y = H * 0.36 + i * 190;
    x.font = display(900, 62);
    x.globalAlpha = 1;
    x.fillText(upper(t.t.join(' ')), -330, y, 560); // geniş başlık arka yüzde kesilmesin
    x.font = '500 40px Geist, Arial, sans-serif';
    x.globalAlpha = 0.7;
    const no = upper(t.no);
    x.fillText(no, -330, y + 52);
    x.fillRect(-330, y + 38, x.measureText(no).width, 4);
  });
  x.restore();
  return c;
}

/** Üst kapak: metal halkalar, açma halkası ve perçin. Üstten bakış. */
export function drawLid(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  const s = size / 512;
  x.scale(s, s);
  const C = 256;

  // zemin
  const base = x.createRadialGradient(C - 60, C - 80, 20, C, C, 260);
  base.addColorStop(0, '#f4f5f7');
  base.addColorStop(0.55, '#c9ccd1');
  base.addColorStop(1, '#8e9298');
  x.fillStyle = base;
  x.fillRect(0, 0, 512, 512);

  // eş merkezli presleme halkaları
  const ring = (r: number, w: number, light: string, dark: string) => {
    x.lineWidth = w;
    x.strokeStyle = dark;
    x.beginPath();
    x.arc(C, C + 1.5, r, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = light;
    x.beginPath();
    x.arc(C, C - 1.5, r, 0, Math.PI * 2);
    x.stroke();
  };
  ring(246, 6, 'rgba(255,255,255,.7)', 'rgba(0,0,0,.35)');
  ring(226, 3, 'rgba(255,255,255,.6)', 'rgba(0,0,0,.3)');
  ring(214, 2, 'rgba(255,255,255,.5)', 'rgba(0,0,0,.25)');

  // fırçalanmış metal dokusu (deterministik ince çizgiler)
  x.save();
  x.globalAlpha = 0.05;
  for (let i = 0; i < 140; i++) {
    const y = (i * 37) % 512;
    x.fillStyle = i % 2 ? '#fff' : '#000';
    x.fillRect(0, y, 512, 1);
  }
  x.restore();

  // açma halkası (gölge + gövde)
  const tab = (dx: number, dy: number, fill: string | CanvasGradient) => {
    x.save();
    x.translate(C + dx, C + dy);
    x.fillStyle = fill;
    x.beginPath();
    x.roundRect(-62, -150, 124, 220, 54);
    x.fill();
    x.restore();
  };
  tab(4, 6, 'rgba(0,0,0,.22)');
  const tg = x.createLinearGradient(C - 62, 0, C + 62, 0);
  tg.addColorStop(0, '#b8bcc2');
  tg.addColorStop(0.45, '#f7f8fa');
  tg.addColorStop(1, '#a7abb1');
  tab(0, 0, tg);
  // parmak deliği
  x.fillStyle = '#5c6066';
  x.beginPath();
  x.roundRect(C - 34, C - 124, 68, 66, 24);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.35)';
  x.beginPath();
  x.roundRect(C - 34, C - 124, 68, 6, 3);
  x.fill();
  // perçin
  const rv = x.createRadialGradient(C - 6, C - 8, 2, C, C, 26);
  rv.addColorStop(0, '#ffffff');
  rv.addColorStop(1, '#8d9197');
  x.fillStyle = rv;
  x.beginPath();
  x.arc(C, C, 24, 0, Math.PI * 2);
  x.fill();
  // içme ağzı (çentik)
  x.strokeStyle = 'rgba(0,0,0,.28)';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(C - 70, C + 110);
  x.quadraticCurveTo(C, C + 200, C + 70, C + 110);
  x.quadraticCurveTo(C, C + 140, C - 70, C + 110);
  x.stroke();
  return c;
}
