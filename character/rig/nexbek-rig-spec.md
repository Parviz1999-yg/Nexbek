# NEXBEK Rive Rig Specification

**Status:** Initial production contract; not yet authored in Rive Editor.

## Identity lock

The rig must preserve the Serial Bible design:
- Smooth silver metallic body.
- Rounded head slightly larger than the torso.
- Large expressive blue illuminated eyes.
- Illuminated NEX chest emblem.
- Compact rounded mechanical arms and legs.
- Head, eye design, body proportions, metal finish and chest emblem must remain consistent between episodes.

## Artboard and state machine

- Artboard: NEXBEK
- State machine: NEXBEK
- Canvas composition: portrait 9:16
- Character root pivot: pelvis/center of mass
- Neutral pose: upright, feet parallel, arms relaxed, head facing camera

These names are integration targets. Confirm them in the Rive Editor before connecting runtime inputs.

## Proposed hierarchy

~~~text
NEXBEK_ROOT
├── BODY
│   ├── TORSO
│   │   ├── CHEST_PANEL
│   │   └── NEX_EMBLEM
│   ├── NECK
│   ├── HEAD
│   │   ├── HEAD_SHELL
│   │   ├── FACE_PANEL
│   │   ├── EYE_LEFT
│   │   ├── EYE_RIGHT
│   │   └── MOUTH
│   ├── ARM_LEFT
│   │   ├── SHOULDER_LEFT
│   │   ├── ELBOW_LEFT
│   │   └── HAND_LEFT
│   ├── ARM_RIGHT
│   │   ├── SHOULDER_RIGHT
│   │   ├── ELBOW_RIGHT
│   │   └── HAND_RIGHT
│   ├── LEG_LEFT
│   │   ├── HIP_LEFT
│   │   ├── KNEE_LEFT
│   │   └── FOOT_LEFT
│   └── LEG_RIGHT
│       ├── HIP_RIGHT
│       ├── KNEE_RIGHT
│       └── FOOT_RIGHT
└── FACE_EFFECTS
    ├── EYE_GLOW
    └── BLINK
~~~

## State-machine contract

| State | Purpose | Visual requirement |
|---|---|---|
| idle | Neutral rest | Subtle breathing/bob, occasional blink |
| wake | First activation | Eyes power on, head and torso lift |
| wonder | Curiosity | Head tilt, eye focus, slight arm movement |
| walk | Normal walking | Alternating gait, planted feet, counter-swinging arms |
| run | Running | Faster gait, stronger body lean, controlled bounce |
| stumble | Losing balance | Uneven step, arms react, torso counter-rotates |
| fall | Falling | Controlled body tilt and safe landing pose |
| recover | Getting up | Weight shift, push-up, return to neutral |
| cheer | Positive reaction | Both arms rise, small celebratory bounce |
| talk | Dialogue | Subtle mouth movement and attentive head/eye motion |

## Animation quality gates

1. Feet must not slide during planted portions of walk/run.
2. Knees and elbows must bend naturally; no limb detachment or joint popping.
3. Body mass and head inertia must be visible in starts, stops, turns and falls.
4. Use anticipation, follow-through, squash/stretch sparingly and consistently.
5. Blend between states; do not snap between unrelated poses.
6. Eye and mouth expressions must remain readable at phone-screen size.
7. Chest emblem, head silhouette and body proportions must not deform between states.

## Runtime inputs to define in Rive

Initial proposed inputs:
- Triggers: wake, stumble, fall, recover, cheer.
- Boolean: isMoving, isRunning, isTalking.
- Number: movementSpeed, lookDirection, emotion.

Exact input types and names must be verified against the authored Rive file before JavaScript binding.
