# Varlık lisansları

| Varlık | Dosya | Kaynak | Lisans | Not |
|---|---|---|---|---|
| Kutu geometrisi | `public/can.glb` | Bu projede üretildi (`scripts/build-can-glb.mjs`, prosedürel lathe) | Proje sahibine ait | Ölçüler prototipteki kutuyla aynı; harici modelden köşe verisi kopyalanmadı |
| Kutu etiketleri | çalışma anında canvas | `src/gl/textures.ts` → `drawLabel()` | Proje sahibine ait | Hayali marka "ZİRVE"; gerçek marka adı/logosu yok |
| Üst kapak dokusu | çalışma anında canvas | `src/gl/textures.ts` → `drawLid()` | Proje sahibine ait | `top.png` yerine kodda çizildi |
| Poster | `public/poster.webp` | Bu projenin 3D sahnesinden ekran görüntüsü (`scripts/shots.mjs --poster`) | Proje sahibine ait | |
| Ortam yansıması | çalışma anında | three.js `RoomEnvironment` | MIT (three.js) | |
| Archivo (800/900 italik) | `@fontsource/archivo` | Omnibus-Type, Google Fonts | SIL OFL 1.1 | yerel paket |
| Geist (300/400/500) | `@fontsource/geist` | Vercel | SIL OFL 1.1 | yerel paket |
| İkonlar (yaprak, damla, şimşek, bitki) | `src/data/content.ts` | Prototipteki el yazımı SVG'ler | Proje sahibine ait | |
| Sesler | Web Audio ile üretilir | `src/audio/sound.ts` | Proje sahibine ait | ses dosyası yok |

## Kullanılmayanlar

| Dosya | Neden |
|---|---|
| `_prototype/can.txt` | `monster_ultra_white.fbx`'ten türetilmiş görünüyor; model kaynağı ve lisansı belirsiz. Yalnızca ölçü referansı olarak incelendi. |
| `_prototype/top.png` | Kaynağı belirsiz fotoğraf (aynı Blender paketinden). Kodda çizilen kapakla değiştirildi. |
| `monster_ultra_white.fbx` / `.jpg` | Gerçek bir markanın ambalajı; projede hiçbir yerde kullanılmıyor. |

Referans site (ciaoenergy.com) yalnızca düzen, sahne akışı ve HUD dili için incelendi; metin, görsel ve kod alınmadı.
