# NEXBEK Front Master — Rig Preparation Map

**Asset:** `character/model/source/nexbek-front-master.svg`  
**Status:** First layered vector construction draft; not a final approved character and not a Rive `.riv` file.  
**Canvas:** 900 × 1000 SVG viewBox. Front-facing neutral pose.  
**Root pivot:** (450, 700), pelvis / center of mass.

## What is included

The SVG uses individually named groups so the artwork can be inspected and imported as a starting point for Rive. The main groups are:

| SVG group ID | Purpose | Rig treatment |
|---|---|---|
| `NEXBEK_ROOT` | Character master | Global transform; root pivot at (450,700) |
| `GROUND_SHADOW` | Contact shadow | Keep outside deforming skeleton; animate opacity/scale in scene if needed |
| `LEG_LEFT`, `LEG_RIGHT` | Leg assemblies | Separate chains; hip pivot at each group origin |
| `LEG_*_UPPER` | Thigh artwork | Rigid bone / no mesh deformation |
| `LEG_*_KNEE` | Knee joint cap | Parent to lower leg or knee joint; preserve overlap |
| `LEG_*_LOWER` | Shin artwork | Rigid bone |
| `FOOT_LEFT`, `FOOT_RIGHT` | Feet | Independent foot pivots; foot roll required for walk/run |
| `ARM_LEFT`, `ARM_RIGHT` | Arm assemblies | Shoulder pivot at each group origin |
| `ARM_*_UPPER` | Upper arm | Rigid bone |
| `ARM_*_ELBOW` | Elbow cap | Parent to lower arm; overlap upper arm |
| `ARM_*_LOWER` | Forearm | Rigid bone |
| `HAND_LEFT`, `HAND_RIGHT` | Hands | Independent wrist pivots |
| `TORSO` | Main body | Parent to root; slight squash/tilt only |
| `CHEST_PANEL` | Chest plate | Child of torso; rigid |
| `NEX_EMBLEM` | NEX insignia | Child of chest panel; do not deform or redraw |
| `NECK` | Neck connector | Parent between torso and head |
| `HEAD` | Head assembly | Head pivot at (450,330) in canvas coordinates |
| `HEAD_SHELL` | Outer head shell | Rigid; identity silhouette lock |
| `HEAD_SIDE_LIGHTS` | Side indicators | Child of head shell |
| `FACE_PANEL` | Face screen | Child of head; rigid |
| `EYE_LEFT`, `EYE_RIGHT` | Eyes | Independent eye groups; allow look direction and blink |
| `MOUTH` | Mouth line | Replace with expression set / mouth shapes for talk |
| `BROW_LEFT`, `BROW_RIGHT` | Brow accents | Independent opacity/rotation for emotion |

## Pivot coordinates

Coordinates are in the SVG canvas (900 × 1000). The limb subgroups already use local transforms around the parent group origin.

| Part | Canvas pivot |
|---|---:|
| Character root / pelvis | (450, 700) |
| Torso center | (450, 520) |
| Neck | (450, 455) |
| Head | (450, 330) |
| Left shoulder | (326, 488) |
| Right shoulder | (574, 488) |
| Left hip | (382, 690) |
| Right hip | (518, 690) |
| Left elbow | approximately (298, 575) |
| Right elbow | approximately (602, 575) |
| Left knee | (382, 790) |
| Right knee | (518, 790) |
| Left ankle / foot root | (382, 906) |
| Right ankle / foot root | (518, 906) |

## Rive hierarchy target

Use this as a proposed hierarchy, not an already authored rig:

~~~text
NEXBEK_ROOT
├── TORSO
│   ├── CHEST_PANEL
│   │   └── NEX_EMBLEM
│   ├── NECK
│   └── HEAD
│       ├── HEAD_SHELL
│       │   └── HEAD_SIDE_LIGHTS
│       ├── FACE_PANEL
│       ├── EYE_LEFT
│       ├── EYE_RIGHT
│       ├── MOUTH
│       ├── BROW_LEFT
│       └── BROW_RIGHT
├── ARM_LEFT
│   ├── ARM_LEFT_UPPER
│   ├── ARM_LEFT_ELBOW
│   ├── ARM_LEFT_LOWER
│   └── HAND_LEFT
├── ARM_RIGHT
│   ├── ARM_RIGHT_UPPER
│   ├── ARM_RIGHT_ELBOW
│   ├── ARM_RIGHT_LOWER
│   └── HAND_RIGHT
├── LEG_LEFT
│   ├── LEG_LEFT_UPPER
│   ├── LEG_LEFT_KNEE
│   ├── LEG_LEFT_LOWER
│   └── FOOT_LEFT
└── LEG_RIGHT
    ├── LEG_RIGHT_UPPER
    ├── LEG_RIGHT_KNEE
    ├── LEG_RIGHT_LOWER
    └── FOOT_RIGHT
~~~

## Import and rig procedure

1. Open the SVG in a vector editor and confirm every named group remains independently selectable.
2. If the editor flattens or renames groups, restore the IDs from this map before import.
3. Import into Rive as editable vector artwork; do not rasterize or flatten the character.
4. Re-parent the artwork into the hierarchy above and move each bone origin to the listed pivot.
5. Keep joint caps above the adjoining limb artwork so no gaps appear at extreme poses.
6. Create separate eye-lid shapes for blink; the current SVG has eye artwork but no eyelid artwork.
7. Create mouth-shape variants (neutral, smile, open, worried) for dialogue and expressions.
8. Test front-view walk, run, stumble, fall and recover poses at phone-screen scale.
9. Save the editable Rive project and export `character/model/nexbek.riv` only after the model is approved.

## Known gaps — do not mark rig complete

- This is one front-view construction draft; no turnaround, 3/4, side or back artwork yet.
- No eyelid/eyebrow deformation set or mouth-shape library yet.
- No mesh deformation, bones, constraints, foot locking, inverse kinematics or Rive state machine has been authored.
- Metallic gradients are simple SVG fills. Verify their appearance after Rive import.
- The NEX chest mark is a vector approximation; review its legibility at 9:16 mobile size.
- The SVG is a source artwork draft, not the final canonical model and not a runtime `.riv` asset.

## Acceptance checklist

- [ ] A1 — turnaround proportions and silhouette accepted.
- [ ] A2 — face and expression language accepted.
- [ ] A3 — silver/blue material palette accepted.
- [ ] A4 — layered construction and rig pivots accepted.
- [ ] Rive import preserves named vector groups.
- [ ] Rig test passes: idle, wake, wonder, walk, run, stumble, fall, recover, cheer and talk.
