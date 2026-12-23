# NEXBEK — Raqamli olamdan kelgan mehmon

NEXBEK — qisqa, oilaviy auditoriyaga mo‘ljallangan animatsion serial. Ishlab chiqarish brauzerda, Android Chrome’dan foydalanish imkonini saqlagan holda olib boriladi.

## Tasdiqlangan ishlab chiqarish yo‘li

**Professional gibrid: Rive + PixiJS + JavaScript.**

- **Rive:** doimiy NEXBEK modeli, skelet (rig), mimika, animatsiya kliplari va state machine.
- **PixiJS:** sahna, fonlar, muhit, kamera kompozitsiyasi, zarrachalar va vizual effektlar.
- **JavaScript:** epizod rejissyori, timeline, sahna almashinuvi, ovoz/subtitr sinxronizatsiyasi va boshqaruv.

**Tasdiqlangan personaj yo‘nalishi: A — hajmli 3D ko‘rinishdagi 2D personaj.** NEXBEK 2D rig bilan animatsiya qilinadi; hajm hissi metall gradientlar, yorug‘lik, yumshoq soya va qatlamli vektor shakllari orqali beriladi. Uslub yorqin, jonli, o‘ynoqi va telefon ekranida aniq o‘qiladigan bo‘lishi kerak. To‘liq 3D ishlab chiqarishga o‘tish shart emas.

Arxitektura: [docs/production-architecture.md](docs/production-architecture.md). Ovoz standartlari: [docs/voice-bible.md](docs/voice-bible.md). Personaj dizayn topshirig‘i: [docs/character-design-brief.md](docs/character-design-brief.md).

## Birinchi epizod

**001 — Birinchi uyg‘onish**
- 110 soniya; 9:16; 1080×1920 eksport maqsadi; 30 FPS.
- Olti sahna: raqamli olam, uyg‘onish, portal, tabiat, kapalak, yakun.
- Ssenariy va timeline: [episodes/001-birinchi-uygonish/episode.json](episodes/001-birinchi-uygonish/episode.json).

## Ishlab chiqarish rejasi va holati

| Bosqich | Ishlar | Holat / chiqish mezoni |
|---|---|---|
| 0. Platforma | Rive + PixiJS + JS arxitekturasi, brauzer runtime, GitHub Pages | Asosiy skelet mavjud; brauzer smoke-testlari hali yakunlanmagan |
| 1. Personaj dizayni | A yo‘nalishida old/yon/orqa turnaround, rang/material palitrasi, mimika varaqasi, proporsiyalarni tasdiqlash | **Hozirgi bosqich.** Yakuniy model tasdiqlanmaguncha rig qurilmaydi |
| 2. Rive modeli va rig | Qatlamli vektor model, skelet/jointlar, yuz boshqaruvi, state machine va animatsiyalar | .riv hali yo‘q; rig tugallangan deb hisoblanmaydi |
| 3. PixiJS sahnalari | 6 sahna foni, qatlamlar, kamera, muhit animatsiyasi, zarrachalar va o‘tishlar | Timeline bo‘yicha 6 sahna to‘g‘ri ishlashi kerak |
| 4. Epizod rejissyori | JSON timeline, Rive state inputlari, pause/play/seek/restart, subtitr va audio sinxroni | Ovoz va subtitr hali ulanmagan |
| 5. Ovoz | NEXBEK va hikoyachi uchun bepul TTS sinovlari, dialog/narratsiya/SFX | Ovoz ID va litsenziya shartlari qayd etilgandan keyin tanlanadi |
| 6. Eksport va QC | 1080×1920, 30 FPS eksport yo‘li; Android Chrome va desktop tekshiruvi | Yakuniy 90–120 soniyali video ko‘rib chiqishga tayyor bo‘lishi kerak |

### Joriy ish tartibi

1. A yo‘nalishi bo‘yicha NEXBEKning yagona vizual modelini ishlab chiqish.
2. Turnaround va mimika varaqasini ko‘rib, modelni tasdiqlash.
3. Tasdiqlangan model asosida Rive uchun qatlamlar va rig xaritasini yakunlash.
4. Rive Editor’da rig va zarur animatsiyalarni yaratish; .riv faylini repository’ga qo‘shish.
5. Rive runtime’ni PixiJS sahnasi bilan bog‘lash va state machine inputlarini haqiqiy fayl bilan tekshirish.
6. Birinchi epizodning olti sahnasini yakunlash.
7. Ovoz, subtitr, musiqa va effektlarni sinxronlash.
8. Eksport, Android Chrome sinovi va sifat nazoratidan o‘tkazish.

**Ish qoidasi:** har bir bosqich natijasi va tekshiruv holati shu README hamda tegishli hujjatlarda yangilanadi. Tugallanmagan ish “bajarildi” deb belgilanmaydi.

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

## Texnik holat

- PixiJS vaqtinchalik personaj — faqat fallback; tasdiqlangan NEXBEK modeli emas.
- Rive .riv modeli hali yaratilmagan. Rive rig va animatsiya tugallanmadi.
- Ovozlar hali tanlanmagan; mavjud ovoz Bible bo‘yicha sinovdan o‘tkaziladi.
- Yakuniy video eksport pipeline’i hali qurilmagan.
- GitHub Pages brauzer smoke-testlari bajarilmaguncha deploy to‘liq tasdiqlangan hisoblanmaydi.

## Litsenziya va tashqi resurslar

Rive va PixiJS runtime versiyalari kodda aniq pin qilinadi. Tashqi shrift, audio, tasvir va AI xizmatlari uchun litsenziya hamda tijoriy foydalanish shartlari alohida tekshiriladi. Katta video fayllar Git tarixiga qo‘shilmaydi.