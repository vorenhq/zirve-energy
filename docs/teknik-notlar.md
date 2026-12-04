# ZİRVE Energy — lansman sayfası

Hayali bir enerji içeceği markası için kaydırmaya bağlı 3D lansman sayfası.
Vite + TypeScript + Three.js + GSAP ScrollTrigger + Lenis + Tailwind v4.

## Çalıştırma

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # tip kontrolü + üretim derlemesi (dist/)
npm run preview      # derlemeyi yerelde sun
```

Kontroller (dev sunucusu açıkken):

```bash
npm run shots                    # Playwright: 1440×900 ve 390×844, her sahne → shots/
node scripts/shots.mjs --reduce  # prefers-reduced-motion
node scripts/shots.mjs --query=fps=20   # zayıf cihaz → poster yedeği
npm run contrast                 # 5 tat × panel metinleri, WCAG AA (en kötü piksel)
npm run can                      # public/can.glb'yi yeniden üret
```

Playwright sistemdeki Google Chrome'u kullanır (`channel: 'chrome'`), ayrı tarayıcı indirmez.

## Vercel'e yayınlama

Vite projesi olarak otomatik tanınır, ek ayar gerekmez.

1. Projeyi bir Git deposuna (GitHub/GitLab) gönder.
2. vercel.com → **Add New → Project** → depoyu seç.
3. Framework Preset: **Vite** · Build Command: `npm run build` · Output Directory: `dist`.
4. **Deploy**.

CLI ile: `npm i -g vercel` → proje klasöründe `vercel` (önizleme), `vercel --prod` (canlı).
Ortam değişkeni yok; form hiçbir yere veri göndermez.

## Yapı

```
index.html              sayfa iskeleti (Tailwind class'ları)
src/main.ts             açılış, tat seçimi, kontroller, kare döngüsü, kalite yöneticisi
src/styles.css          Tailwind + @theme token'ları, tat renkleri (--glow/--deep), arka plan gradyanları
src/data/content.ts     tatlar (FLAVORS), özellikler, SSS, ikonlar — tüm metin burada
src/scroll/scenes.ts    Lenis + tek ScrollTrigger zaman çizelgesi → SceneState
src/gl/stage.ts         Three.js sahnesi: kutular, kaideler, ışıklar, bloom
src/gl/textures.ts      etiket ve kapak dokuları (canvas ile çizilir)
src/audio/sound.ts      Web Audio: ortam sesi, whoosh, blip (varsayılan kapalı)
src/ui/render.ts        veriden üretilen HTML (özellikler, ikon sütunu, SSS)
src/ui/menu.ts          MENÜ katmanı (odak tuzağı, Escape)
scripts/build-can-glb.mjs  kutu geometrisini prosedürel üretir → public/can.glb
public/poster.webp      WebGL yoksa / cihaz yavaşsa gösterilen görsel
_prototype/             orijinal tek dosyalık prototip (yalnızca referans, yayınlanmaz)
```

Sahne zamanlaması (`#exp` ilerlemesi 0–1): giriş/karusel 0–.12 · odak .03–.26 ·
özellikler .24–.77 (4 adım) · slogan .76–.93 · çıkış .93–1. Değerler prototiple aynıdır.

## Prototipe göre iyileştirmeler

- Lenis yumuşak kaydırma + GSAP ScrollTrigger zaman çizelgesi (reduced-motion'da ikisi de yerel kaydırmaya döner).
- Hafif bloom: HDR eşiği 2.2; yalnızca ışıklı halkalar (×4 parlaklık) ve en sert parlak noktalar parlar.
- Kalite yöneticisi: FPS < 50 → piksel oranı 1.5 → 1.25 → 1 → bloom kapalı; en altta < 30 → poster.
  Piksel oranı en fazla 2. Ekran dışındayken (SSS ve sonrası) 3D çizim durur.
- Telefon: metinler alt kartta, karuselde 3 kutu, oklar kaydırma çubuğunun yanında, başlık taşmıyor.
- Erişilebilirlik: odak halkaları, 44 px dokunma alanları, aria etiketleri, `aria-current="step"`,
  ekran okuyucuya tat duyurusu, menüde odak tuzağı, gizli paneller `inert`, atlama bağlantısı.
- Kontrast: parlak tatlarda (mango, kivi) panel arkasına koyu geçiş → 5 tadın hepsinde AA.
- Etiket: dikey "ZİRVE" artık "ENERGY" satırına taşmıyor; arka yüzde uzun başlık kesilmiyor.
- Yakın planda kutu soluk görünmesin diye pozlama ve renkli dolgu ışığı odakta azaltılır.
- Yazı tipleri yerel (@fontsource, yalnızca latin + latin-ext), Google Fonts isteği yok.
- Etiket dokuları masaüstünde 0.75×, telefonda 0.5× çözünürlükte (GPU belleği).

## Bilinen notlar

- `can.txt` ve `top.png` kullanılmıyor: kaynakları ve lisansları belirsiz olduğu için kutu ve kapak
  kodda üretiliyor (bkz. `ASSETS-LICENSES.md`). Ölçüler orijinal geometriyle aynı.
- Etiketler çalışma anında canvas ile çizildiği için KTX2 gibi sıkıştırılmış doku formatına
  dönüştürülmüyor; bunun yerine çözünürlükleri düşürüldü. İlk yükleme yaklaşık 450 KB (gzip).
- FPS ölçümleri Apple M1'de yapıldı; gerçek orta seviye bir telefonda doğrulanmadı.
