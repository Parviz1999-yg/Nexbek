# NEXBEK — Rive Rig and Expression Build Sheet

**Status:** Source preparation updated; Rive Editor rig and .riv export are still pending.

## Fixed identity
Silver smooth metallic body; rounded oversized head; dark face panel; large luminous blue eyes; illuminated NEX chest mark. Keep silhouette, eye spacing, head/body ratio, chest mark and material palette constant.

## Import source
- Master: character/model/source/nexbek-front-master.svg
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

## Facial expression shapes
Create named alternatives, not destructive edits:
- Eyes: EYE_OPEN, EYE_HALF, EYE_CLOSED, EYE_SURPRISED.
- Mouth: MOUTH_NEUTRAL, MOUTH_SMILE, MOUTH_OPEN, MOUTH_TALK_A, MOUTH_TALK_O.
- Brows: BROW_NEUTRAL, BROW_RAISED, BROW_WORRIED.
- Expression blends: idle, curious, surprised, happy, worried, speaking.
- Blink: short close-open cycle; stagger occasional blinks; never hold a blink.

## State machine
Artboard and machine names: NEXBEK / NEXBEK.
States: idle, wake, wonder, walk, run, stumble, fall, recover, cheer, talk.
Inputs to create exactly:
- Triggers: wake, stumble, fall, recover, cheer.
- Booleans: isMoving, isRunning, isTalking.
- Numbers: movementSpeed, lookDirection, emotion.
The JavaScript adapter now binds boolean and trigger inputs by these names. Number inputs are reserved for the next integration pass.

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
