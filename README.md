# NEXBEK — Raqamli olamdan kelgan mehmon

NEXBEK — qisqa, oilaviy auditoriyaga mo‘ljallangan animatsion serial. Ishlab chiqarish brauzerda, Android Chrome’dan foydalanish imkonini saqlagan holda olib boriladi.

## Tasdiqlangan ishlab chiqarish yo‘li

**Professional gibrid: Rive + PixiJS + JavaScript.**

- **Rive:** doimiy NEXBEK modeli, skelet (rig), mimika, animatsiya kliplari va state machine.
- **PixiJS:** sahna, fonlar, muhit, kamera kompozitsiyasi, zarrachalar va vizual effektlar.
- **JavaScript:** epizod rejissyori, timeline, sahna almashinuvi, ovoz/subtitr sinxronizatsiyasi va boshqaruv.

Arxitektura va bosqichlar: [docs/production-architecture.md](docs/production-architecture.md). Ovoz standartlari: [docs/voice-bible.md](docs/voice-bible.md).

## Birinchi epizod

**001 — Birinchi uyg‘onish**
- 110 soniya; 9:16; 1080×1920 eksport maqsadi; 30 FPS.
- Olti sahna: raqamli olam, uyg‘onish, portal, tabiat, kapalak, yakun.
- Ssenariy va timeline: [episodes/001-birinchi-uygonish/episode.json](episodes/001-birinchi-uygonish/episode.json).

## Repository

~~~text
character/       Rive modeli, rig va mimika
engine/core/     Umumiy konfiguratsiya
engine/character Rive runtime adapter
engine/director/ Epizod timeline va boshqaruv
engine/renderer/ PixiJS sahna renderer
episodes/        Epizod ma’lumotlari
assets/          Fon, audio va effektlar
docs/            Serial Bible va ishlab chiqarish hujjatlari
~~~

## Ish holati

- Phase 0: gibrid arxitektura va modul skeleti — amalga oshirilmoqda.
- PixiJS vaqtinchalik personaj — faqat fallback; tasdiqlangan NEXBEK modeli emas.
- Rive .riv modeli hali yaratilmagan. Rive rig va animatsiya tugallandi deb hisoblanmaydi.
- Ovozlar hali tanlanmagan; mavjud ovoz Bible bo‘yicha sinovdan o‘tkaziladi.
- Yakuniy video eksport pipeline’i keyingi bosqichda quriladi.

## Litsenziya va tashqi resurslar

Rive va PixiJS runtime versiyalari kodda aniq pin qilinadi. Tashqi shrift, audio, tasvir va AI xizmatlari uchun litsenziya hamda tijoriy foydalanish shartlari alohida tekshiriladi. Katta video fayllar Git tarixiga qo‘shilmaydi.
