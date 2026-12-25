# NEXBEK — Rive Rig and Expression Build Sheet

**Status:** Master SVG now contains editable facial alternative layers; Rive Editor rig, import validation and .riv export are still pending.

## Fixed identity
Silver smooth metallic body; rounded oversized head; dark face panel; large luminous blue eyes; illuminated NEX chest mark. Keep silhouette, eye spacing, head/body ratio, chest mark and material palette constant.

## Import source
- Master: `character/model/source/nexbek-front-master.svg`
- Face component source: `character/model/source/nexbek-face-components.svg`
- Canvas: 900×1000; viewBox 0 0 900 1000.
- Root: NEXBEK_ROOT; pelvis/root pivot: approximately (450,700).
- Body groups: TORSO, NECK, HEAD, ARM_LEFT, ARM_RIGHT, LEG_LEFT, LEG_RIGHT.
- Facial groups: EYE_LEFT, EYE_RIGHT, MOUTH, BROW_LEFT, BROW_RIGHT.
- Import as editable vector shapes. Preserve group names. Do not flatten the whole SVG into one image.

## Rig hierarchy and pivots
- Root/pelvis: (450,700), global translation and body lean.
- Torso: (450,520), secondary rotation and squash/stretch.
- Neck/head: (450,455)/(450,330); head follow-through.
- Shoulder pivots: left (326,488), right (574,488).
- Elbow pivots: local (-28,87)/(28,87) within arm groups.
- Hip pivots: left (382,690), right (518,690).
- Knee pivots: local (0,100) within each leg.
- Ankle/foot pivots: local (0,216) within each leg.
- Use constraints/IK for foot placement; do not animate the full leg as one rigid piece.

## Facial component library
The master SVG now contains named eye, eyelid, mouth and brow alternatives under the corresponding facial groups. The standalone face sheet remains the visual reference library. The alternatives are source layers, not an already animated face rig; import them into Rive and validate that opacity-hidden layers remain independently selectable.

| Component ID | Shape / purpose |
|---|---|
| EYE_OPEN | Default luminous eye |
| EYE_HALF | Relaxed / sleepy eyelid mask |
| EYE_CLOSED | Blink pose |
| MOUTH_NEUTRAL | Resting mouth |
| MOUTH_SMILE | Friendly smile |
| MOUTH_OPEN | Surprise / emphasis |
| MOUTH_TALK_A | Open vowel pose |
| MOUTH_TALK_O | Rounded vowel pose |
| BROW_NEUTRAL | Calm baseline |
| BROW_RAISED | Curious / surprised |
| BROW_SOFT | Gentle friendly expression |
| BROW_WORRIED | Concern |
| BROW_ASYMMETRIC | Playful curiosity |

Implementation rules:
- Keep left/right eye geometry independently addressable; retain the same eye spacing and screen position.
- Eye alternatives are grouped under EYE_LEFT / EYE_RIGHT; animate visibility/opacity between OPEN, HALF, CLOSED and SURPRISED. Use eyelid masks or replacement shapes for blink; do not scale the eyeball vertically to fake a blink.
- Mouth variants are grouped under MOUTH and share one anchor; animate visibility/opacity so swaps do not jump.
- Use discrete viseme states for the first pass (neutral, A, O); add morphing only if it remains stable after Rive import.
- Brow alternatives are grouped under BROW_LEFT / BROW_RIGHT; switch or subtly transform around their pivots and avoid changing the face silhouette.
- Build expression presets from combinations of eyes, mouth and brows: idle, curious, surprised, happy, worried, speaking.
- Blink must close briefly and reopen; stagger occasional blinks and never hold a closed-eye state.

## State machine
Artboard and machine names: NEXBEK / NEXBEK.
States: idle, wake, wonder, walk, run, stumble, fall, recover, cheer, talk.
Inputs to create exactly:
- Triggers: wake, stumble, fall, recover, cheer.
- Booleans: isMoving, isRunning, isTalking.
- Numbers: movementSpeed, lookDirection, emotion.
The JavaScript adapter currently binds boolean and trigger inputs by these names. Number inputs are reserved for the next integration pass.

## Motion quality gates
1. Walk/run must use foot IK or pinned foot contacts; no skating.
2. Knees and elbows bend with no joint pops.
3. Starts/stops show anticipation and follow-through.
4. Fall has a readable center-of-mass arc and controlled landing; recovery shifts weight before standing.
5. State transitions blend; no abrupt pose snaps.
6. Expressions remain readable at 9:16 phone preview size.
7. Test at 30 FPS on desktop and Android Chrome.

## Manual editor boundary
Rive Editor import, bone placement, constraints, state machine creation and .riv export require the graphical Rive Editor. The repository contains prepared source and exact build contract, but no claim is made that the Rive rig is authored.
