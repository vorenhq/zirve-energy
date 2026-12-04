# ZİRVE Energy

Hayali bir enerji içeceği markası için kaydırmaya bağlı, 3D bir lansman sayfası. Kutular gerçek zamanlı Three.js sahnesinde döner; tat seçimi, özellikler ve slogan sahneleri kaydırmayla ilerler.

> **Not:** ZİRVE kurgusal bir markadır ve bu proje bir konsept çalışmadır. Gerçek bir markanın adı, logosu veya ambalajı kullanılmamıştır; kutu modeli ve etiketleri kodla üretilir.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu: http://localhost:5173
npm run build    # tip kontrolü + üretim derlemesi → dist/
npm run preview  # derlemeyi yerelde sun
```

## Teknolojiler

- Vite + TypeScript
- Three.js (3D sahne, GLTF kutu modeli, bloom)
- GSAP ScrollTrigger + Lenis (kaydırmaya bağlı sahneler, yumuşak kaydırma)
- Tailwind CSS v4
- Yerel yazı tipleri: Archivo, Geist (@fontsource)

## Yayın

`main` dalına her push'ta GitHub Actions projeyi derler ve GitHub Pages'e yayınlar (`.github/workflows/deploy.yml`).

Ayrıntılı teknik notlar: [`docs/teknik-notlar.md`](docs/teknik-notlar.md) · Varlık lisansları: [`ASSETS-LICENSES.md`](ASSETS-LICENSES.md)
