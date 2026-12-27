# NEXBEK Character Model

## Canonical runtime asset

- `nexbek.riv` — asosiy Rive personaj fayli; runtime’da ishlatiladigan yagona production asset.
- Artboard: `torso`.
- State Machine: `tajrba`.
- View Model: `ViewModel1`; `blink` Trigger runtime’da ulanadi.

Rive fayli personajning o‘zini saqlaydi. Epizod fonlari, sahna yoritilishi va muhit effektlari Rive ichiga joylanmaydi — ular PixiJS tomonidan shaffof personaj canvas’i ostida chiziladi.

## Source and design assets

- [Layered front master](source/nexbek-front-master.svg)
- [Turnaround study](source/nexbek-turnaround-study.svg)
- [Expression sheet](source/nexbek-expression-sheet.svg)
- [Facial component library](source/nexbek-face-components.svg)
- [Rig preparation map](source/nexbek-rig-prep-map.md)
- [Rive rig contract](../rig/nexbek-rig-spec.md)

## Continuity requirements

Preserve the smooth silver body, rounded oversized head, luminous blue eyes, illuminated NEX chest emblem and compact mechanical limbs. Expressions, poses and motion may change; the canonical silhouette and material identity must not.

## Runtime behavior

The Rive canvas is transparent and layered above the PixiJS scene. If the Rive runtime or asset fails to load, the failed canvas is hidden so it cannot cover the scene with a black rectangle; the PixiJS fallback is then enabled. The fallback is a resilience mechanism, not the canonical character.

## Verification status

The Rive file, artboard and state machine were previously confirmed in browser console output. Recheck the live site after each runtime or asset change. A successful GitHub Pages deployment alone does not certify visual correctness.