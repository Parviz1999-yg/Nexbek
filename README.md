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
- Ssenariy va motion cue timeline: [episodes/001-birinchi-uygonish/episode.json](episodes/001-birinchi-uygonish/episode.json).

## Ishlab chiqarish rejasi va holati

| Bosqich | Ishlar | Holat / chiqish mezoni |
|---|---|---|
| 0. Platforma | Rive + PixiJS + JS arxitekturasi, brauzer runtime, GitHub Pages | Modul skeleti va JSON timeline mavjud; brauzer smoke-testlari hali kerak |
| 1. Personaj dizayni | Turnaround, rang/material palitrasi, mimika varaqasi, proporsiyalarni tasdiqlash | Qatlamli SVG front master va import/rig xaritasi tayyor; turnaround va dizayn tasdiqlari kutilmoqda |
| 2. Rive modeli va rig | Qatlamli vektor model, skelet/jointlar, yuz boshqaruvi, state machine va animatsiyalar | SVG import manbasi va rig/mimika spetsifikatsiyasi tayyor; Rive Editor’da rig va animatsiya hali bajarilmagan; .riv yo‘q |
| 3. PixiJS sahnalari | 6 sahna foni, qatlamlar, kamera, muhit animatsiyasi, zarrachalar va o‘tishlar | Hozircha rangli vaqtinchalik fonlar; sahna bezaklari va muhit animatsiyasi hali kerak |
| 4. Epizod rejissyori | JSON timeline, Rive state inputlari, pause/play/seek/restart, subtitr va audio sinxroni | JSON sahnalar va motion cue’lar ishlatilmoqda; JS adapter trigger/boolean inputlarini nom bo‘yicha ulashga tayyor; haqiqiy Rive inputlari fayl bilan tekshirilmagan |
| 5. Ovoz | NEXBEK va hikoyachi uchun bepul TTS sinovlari, dialog/narratsiya/SFX | Ovoz ID va litsenziya shartlari qayd etilgandan keyin tanlanadi |
| 6. Eksport va QC | 1080×1920, 30 FPS eksport yo‘li; Android Chrome va desktop tekshiruvi | Eksport pipeline’i va qurilma sinovlari hali bajarilmagan |

### Joriy ish tartibi

1. SVG front master va pivot xaritasini ko‘rib chiqish; A1–A4 dizayn tasdig‘ini olish.
2. 3/4, yon va orqa ko‘rinishlarni yaratib, proporsiyalarni tekshirish.
3. Ko‘z qovoqlari, og‘iz shakllari va mimika variantlarini alohida vektor qatlamlariga ajratish.
4. Rive Editor’da SVG’ni import qilish, qatlamlarni saqlash va rig qurish.
5. Walk/run foot locking, IK, stumble/fall/recover va expression blend testlarini bajarish.
6. Rive runtime’ni PixiJS sahnasi bilan bog‘lash va state machine inputlarini haqiqiy fayl bilan tekshirish.
7. Birinchi epizodning olti sahnasini muhit, effekt va kamera harakatlari bilan boyitish.
8. Ovoz, subtitr, musiqa va effektlarni sinxronlash; eksport va QC.

**Ish qoidasi:** har bir bosqich natijasi va tekshiruv holati shu README hamda tegishli hujjatlarda yangilanadi. Tugallanmagan ish “bajarildi” deb belgilanmaydi.

## Repository

~~~text
character/model/source/  Layered SVG master and rig-preparation map
character/rig/           Rive hierarchy and animation contract
engine/core/             Runtime configuration
engine/character/        Rive runtime adapter
engine/director/         JSON timeline and episode control
engine/renderer/         PixiJS stage renderer
episodes/                Episode data and motion cues
assets/                  Background, audio and effects
docs/                    Series Bible and production documentation
~~~

## 2026-12-25 dizayn tadqiqoti yangilanishi

- `character/model/source/nexbek-expression-sheet.svg` qo‘shildi: 6 ta yuz ifodasi — neytral, qiziquvchan, hayratlangan, xursand, xavotirli va kulimsirash.
- `character/model/source/nexbek-turnaround-study.svg` qo‘shildi: old, 3/4, yon va orqa ko‘rinishlarning dastlabki eskizi.
- Yon/orqa ko‘rinishlar hamda mimika varaqasi dizayn taklifi; hali yakuniy model yoki tasdiqlangan geometriya emas.

## 2026-12-25 texnik yangilanish\n\n- SVG import manbasidan bo‘sh glowBlue filter havolalari va noto‘g‘ri Inkscape namespace olib tashlandi.\n- PixiJS fallback robotiga blink, hayrat ifodasi, holatga mos og‘iz shakli va vaqtga bog‘liq yurish/yugurish sikli qo‘shildi. Bu Rive rig o‘rnini bosmaydi.\n- Rive adapteri yuklangan state machine inputlarini topib, mavjud bo‘lsa boolean va trigger inputlariga holatlarni uzatadi. Input nomlari Rive faylida aynan shu nomlarda yaratilishi shart.\n- Rig spetsifikatsiyasi pivotlar, yuz ifodalari, state machine inputlari va sifat mezonlari bilan kengaytirildi.\n\n## Texnik holat

- PixiJS vaqtinchalik personaj — faqat fallback; tasdiqlangan NEXBEK modeli emas.
- Qatlamli SVG front-view manba mavjud, ammo u hali tasdiqlangan turnaround emas.
- Rive .riv modeli, rig, animatsiya va state machine hali yaratilmagan.
- JSON motion cue’lar PixiJS fallback harakatlarini boshqaradi; Rive state-machine inputlari hali ulanmagan.
- Ovozlar hali tanlanmagan; mavjud Voice Bible bo‘yicha sinovdan o‘tkaziladi.
- Yakuniy video eksport pipeline’i hali qurilmagan.
- GitHub Pages deploy muvaffaqiyati brauzer ichidagi to‘liq funksional smoke-test o‘rnini bosmaydi.

## Litsenziya va tashqi resurslar

Rive va PixiJS runtime versiyalari kodda aniq pin qilinadi. Tashqi shrift, audio, tasvir va AI xizmatlari uchun litsenziya hamda tijoriy foydalanish shartlari alohida tekshiriladi. Katta video fayllar Git tarixiga qo‘shilmaydi.
