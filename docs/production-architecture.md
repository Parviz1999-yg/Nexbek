# NEXBEK — Professional Hybrid Production Architecture

**Decision date:** 2026-12-23  
**Status:** Approved direction; implementation in progress  
**Stack:** Rive + PixiJS + JavaScript

## Responsibilities

- **Rive:** canonical NEXBEK 2D character, layered vector artwork, skeletal rig, facial expressions, animation clips, and state machine.
- **PixiJS:** episode stage, backgrounds, scene composition, particles, environmental animation, transitions, and visual effects.
- **JavaScript:** episode director, timeline, scene transitions, character state requests, audio/subtitle synchronization, playback controls, and export orchestration.

The Rive character will render on a transparent canvas above the PixiJS scene. Until the approved .riv asset exists, a temporary PixiJS character is shown. It is a development fallback, not the canonical model.

## Runtime and delivery

- Browser-first static site hosted on GitHub Pages.
- Android Chrome is the first playback and screen-recording target.
- Vertical composition: 9:16; 1080×1920 export target.
- Timeline target: 30 FPS.
- First episode: 001-birinchi-uygonish, 110 seconds.
- External runtime dependencies use pinned versions, not floating latest URLs.

## Repository architecture

```text
character/model/       Approved .riv character asset and source
character/rig/         Rig specification and state-machine contract
character/expressions/ Expression references
engine/core/           Shared runtime configuration
engine/character/      Rive integration
engine/director/       Episode timeline and orchestration
engine/renderer/       PixiJS stage and effects
engine/audio/          Voice, music and SFX synchronization
episodes/001-.../      Episode data, script and storyboard
assets/backgrounds/    Reusable backgrounds
assets/audio/          Voice, music and SFX
docs/                  Serial Bible and production documentation
```

## Work plan and acceptance gates

### Phase 0 — Foundation
- Approve the hybrid stack and responsibility boundaries.
- Add modular runtime, renderer, character adapter, and episode director.
- Preserve existing serial and character decisions.
- Acceptance: GitHub Pages loads the modular app; controls and timeline work; no local build tooling is required.

### Phase 1 — Character design and Rive rig
- Lock the canonical design against the Serial Bible.
- Produce front/side/back views and expression sheet.
- Build layered vector artwork and skeletal rig in Rive.
- Define artboard NEXBEK and state machine NEXBEK.
- States: idle, wake, wonder, walk, run, stumble, fall, recover, cheer, talk.
- Acceptance: no foot sliding, stable proportions, readable expressions, smooth transitions, no detached limbs.

### Phase 2 — PixiJS scene system
- Build reusable backgrounds, environment layers, particles and transitions.
- Keep scene timing in episode data, not in drawing functions.
- Acceptance: six scenes run in correct order at the target frame rate.

### Phase 3 — Episode director and audio
- Connect timeline to Rive state-machine inputs.
- Add dialogue, narrator tracks, subtitles, music and SFX.
- Keep voice assets replaceable until final TTS voices are approved.
- Acceptance: seek, pause, resume, restart and audio/subtitle sync work.

### Phase 4 — Export and quality control
- Add a reliable 1080×1920, 30 FPS export/render path.
- Test on Android Chrome and desktop browsers.
- Check frame pacing, character continuity, audio clipping, subtitle safe areas and final playback.
- Acceptance: complete 90–120 second episode export is ready for review.

## Rive asset contract

The .riv file is not present yet. These names are the initial integration contract and must be confirmed in the Rive editor:
- Asset: character/model/nexbek.riv
- Artboard: NEXBEK
- State machine: NEXBEK
- State targets: idle, wake, wonder, walk, run, stumble, fall, recover, cheer, talk

Do not report the Rive rig as complete until the actual .riv file is authored, loaded and tested.

## Risks

- The actual Rive asset still needs to be authored.
- Free Rive export branding and plan restrictions must be checked before publishing.
- Android memory/GPU limits require performance tests.
- Large video exports should not be committed directly to Git history.
