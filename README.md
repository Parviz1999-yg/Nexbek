# NEXBEK — Raqamli olamdan kelgan mehmon

NEXBEK — oilaviy auditoriyaga mo‘ljallangan, qisqa epizodli animatsion serial. Ishlab chiqarish brauzerda, Android Chrome’ga mos vertikal sahna asosida olib boriladi.

**Jonli prototip:** https://parviz1999-yg.github.io/Nexbek/

## Ishlab chiqarish arxitekturasi

**Rive + PixiJS + JavaScript** — vazifalar aniq ajratilgan:

- **Rive:** NEXBEKning yagona asosiy personaj modeli, rig, yuz komponentlari, mimika va personaj animatsiyalari.
- **PixiJS:** personaj ortidagi shaffof sahna, muhit, fon, yorug‘lik, zarrachalar va effektlar.
- **JavaScript:** epizod rejissyori, JSON timeline, sahnalar, Rive boshqaruvi, subtitrlar va ijro tugmalari.

Rive personaj alohida shaffof canvas’da chiziladi. PixiJS sahnasi uning ostida ishlaydi. Eski animatikdagi vaqtinchalik robot asosiy qahramon emas; u faqat Rive yuklanmasa zaxira ko‘rinish sifatida qoladi.

## Birinchi epizod — «Birinchi uyg‘onish»

- Davomiyligi: 110 soniya.
- Format: 9:16; sahna renderer’i 720×1280, eksport maqsadi 1080×1920.
- Timeline: 30 FPS.
- Olti sahna: raqamli olam, uyg‘onish, portal, tabiat, kapalak bilan uchrashuv va yakun.
- Syujet va vaqtlar: [episode.json](episodes/001-birinchi-uygonish/episode.json).

### Birinchi sahna

0–15 soniya: NEXBEK hali uyg‘onmagan. U yorqin, rangli raqamli olam markazidagi energiya maydonida turadi. PixiJS fon qatlamlari, raqamli yo‘llar, nur zarralari va platformani harakatlantiradi; Rive esa haqiqiy NEXBEK modelini alohida qatlamda ko‘rsatadi. Sahna sayt ochilgach avtomatik ijro etiladi.

## Repozitoriy tuzilishi

```text
character/model/nexbek.riv       Asosiy Rive personaj modeli
character/model/source/          SVG manbalar va dizayn tadqiqotlari
character/rig/                   Rig spetsifikatsiyasi
engine/core/                     Umumiy konfiguratsiya
engine/character/                Rive runtime adapteri
engine/director/                 Epizod timeline va boshqaruvi
engine/renderer/                 PixiJS sahna renderer’i
episodes/001-birinchi-uygonish/  Birinchi epizod ma’lumotlari
assets/                          Audio va fon resurslari
docs/                            Ishlab chiqarish hujjatlari
```

## Amaldagi texnik identifikatorlar

- Rive asset: `character/model/nexbek.riv`
- Artboard: `torso`
- State Machine: `tajrba` (fayldagi nom aynan shunday)
- View Model: `ViewModel1`
- Blink Trigger: `blink`
- Rive runtime: `@rive-app/webgl2@2.61.0`
- PixiJS: `8.6.6`

## Ishlab chiqarish holati

| Yo‘nalish | Holat |
|---|---|
| Rive personaj va asosiy rig | Mavjud; Rive runtime bilan yuklanishi avval tekshirilgan |
| PixiJS sahna/personaj ajratilishi | Amalga oshirilgan |
| Birinchi raqamli olam sahnasi | Jonlantirilgan prototip |
| 110 soniyalik JSON timeline | Mavjud |
| Rive harakat inputlari | Runtime’da mavjud inputlar aniqlanadi; har bir motion cue bilan mosligi alohida tekshiriladi |
| Ovoz, musiqa va SFX | Hali yakuniy audio miks qilinmagan |
| 1080×1920 video eksport | Hali alohida eksport bosqichi talab etadi |
| Android Chrome yakuniy QC | Ushbu versiya deploy qilingach tekshiriladi |

## Sifat qoidalari

- NEXBEKning kumush korpusi, yumaloq boshi, ko‘k ko‘zlari va ko‘krakdagi NEX belgisi epizodlar davomida o‘zgarmaydi.
- Rive faqat personajni chizadi; fon va muhit PixiJS’da qoladi.
- Rive yuklanmasa, nosoz/bo‘sh canvas yashiriladi va zaxira ko‘rinish ishlatiladi.
- Har bir deploy muvaffaqiyati brauzerda vizual tekshiruv o‘rnini bosmaydi.
- Tugallanmagan audio, animatsiya yoki eksport “yakunlandi” deb belgilanmaydi.

Batafsil arxitektura: [docs/production-architecture.md](docs/production-architecture.md). Ovoz standartlari: [docs/voice-bible.md](docs/voice-bible.md).