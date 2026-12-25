# NEXBEK — Rive uchun alohida SVG qismlar

Bu papkadagi SVG fayllar `nexbek-front-master.svg` manbasidan ajratildi. Har bir fayl bir xil `900×1000` viewBox va asl koordinatalarni saqlaydi. Rive’da ularni bir xil artboard koordinatasida joylashtirish ko‘zda tutilgan.

## Fayllar
- `head.svg` — bosh, yuz paneli, ko‘zlar, qoshlar va og‘iz variantlari.
- `neck.svg` — bo‘yin.
- `torso.svg` — tana, ko‘krak paneli va NEX belgisi.
- `arm-left.svg`, `arm-right.svg` — qo‘llar va ularning ichki guruhlari.
- `leg-left.svg`, `leg-right.svg` — oyoqlar va ularning ichki guruhlari.
- `ground-shadow.svg` — dekorativ soya.

## Rive import tartibi
1. Har bir SVG’ni alohida import qiling.
2. Barchasini bir xil artboard koordinatasida, masshtabini o‘zgartirmasdan joylashtiring.
3. Hierarchy’da har bir SVG alohida obyekt bo‘lib ko‘rinishini tekshiring.
4. Qismlar mos tushgach, artboard nomini `NEXBEK` deb o‘zgartiring.
5. Hozircha suyaklar yaratilmang: avval qatlamlar va pivotlar tekshiriladi.

## Muhim texnik eslatma
Rive SVG importeri ayrim ichki guruhlarni bitta drawable sifatida birlashtirishi mumkin. Bu ajratish bosh/tana/qo‘l/oyoqni alohida obyektga chiqaradi; tirsak, tizza, ko‘z va og‘izning ichki animatsiyasi uchun qo‘shimcha qatlam ajratish talab qilinishi mumkin.
