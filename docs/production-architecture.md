# NEXBEK — Professional Hybrid Production Architecture

**Status:** Active implementation  
**Stack:** Rive + PixiJS + JavaScript  
**First episode:** 001 — Birinchi uyg‘onish

## Separation of responsibilities

- **Rive** owns the canonical NEXBEK character: vector layers, rig, face, expressions, character animation and state machine.
- **PixiJS** owns the world: backgrounds, environment layers, lighting, particles, props, stage composition and scene effects.
- **JavaScript** owns the episode: JSON timeline, scene changes, motion requests, subtitles, playback controls and audio synchronization.

The Rive canvas is transparent and sits above the PixiJS canvas. The character is therefore independent of any particular background and can be reused across episodes. A failed Rive canvas is hidden; the PixiJS fallback is only a recovery path.

## Runtime identifiers

| Item | Production value |
|---|---|
| Rive asset | `character/model/nexbek.riv` |
| Artboard | `torso` |
| State Machine | `tajrba` |
| View Model | `ViewModel1` |
| Blink Trigger | `blink` |
| Rive Web runtime | `@rive-app/webgl2@2.61.0` |
| PixiJS | `8.6.6` |
| Stage | 9:16; 720×1280 internal renderer |
| Target export | 1080×1920, 30 FPS |

The spelling `tajrba` is intentional: it matches the actual Rive file. Do not silently normalize it to `tajriba`.

## First episode

**001 — Birinchi uyg‘onish**, 110 seconds, six scenes:

1. Digital world (0–15s)
2. Awakening (15–35s)
3. Portal (35–50s)
4. Nature (50–75s)
5. Butterfly encounter (75–100s)
6. Ending (100–110s)

The scene schedule and motion cues live in `episodes/001-birinchi-uygonish/episode.json`. The first scene uses a bright digital environment with animated energy core, luminous circuit paths, floating particles and a platform. The portal is reserved for the later portal scene; it is not part of the opening shot.

## Runtime and delivery

- Static browser app hosted on GitHub Pages.
- Android Chrome is the first mobile playback target.
- Rive is pinned to a specific runtime version; no floating `latest` dependency.
- PixiJS is pinned to 8.6.6.
- Timeline is data-driven; scene timings are not duplicated in the renderer.
- The live preview begins at scene one after the engine is ready.

## Quality gates

### Character
- Correct artboard and state machine load.
- Transparent rendering over the PixiJS stage.
- Eyes remain visible between blinks.
- Body breathing and blink loop remain stable.
- No detached limbs or unwanted background pixels.

### Scene
- Digital environment animates without obscuring NEXBEK.
- Character and environment have consistent scale and grounding.
- Scene changes follow JSON start/end times.
- Mobile canvas remains 9:16 and responsive.

### Episode and audio
- Play, pause, restart, seek and scene navigation work.
- Narration text follows the timeline.
- Voice, music and SFX remain replaceable until final selection.
- Final audio mix and 1080×1920 video export are separate acceptance gates.

## Current implementation state

- The Rive asset is present at `character/model/nexbek.riv`.
- The Rive adapter loads the `torso` artboard and `tajrba` state machine, binds available state-machine inputs by their actual names and triggers the View Model `blink` input when available.
- PixiJS renders the scene independently from the character.
- The opening digital-world environment is animated by the PixiJS ticker and the episode timeline.
- Episode narration strings are synchronized with the scene UI.
- Final TTS voices, music/SFX mix, complete episode animation polish and video export still require production and device QC.

## Risks and constraints

- State-machine input names must be checked against the actual Rive file; only matching inputs can be driven by code.
- A successful Pages deployment confirms publication, not that the mobile browser rendered every frame correctly.
- Android GPU/memory performance must be checked on the target device.
- Keep large rendered video files out of Git history.