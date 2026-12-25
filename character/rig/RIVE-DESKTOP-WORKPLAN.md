# NEXBEK — Rive rigging preparation

Status: SVG assembly is in progress; desktop rigging is deferred until a computer is available.

## Current confirmed state
- The following separate SVG parts have been imported and placed on the Rive artboard: head, torso, neck, left arm, right arm, left leg, right leg.
- The user confirms the parts are individually selectable in the Hierarchy.
- Some right-side parts may be grouped under a folder; this is acceptable as long as each part remains individually selectable.
- Bone experiments on Android became difficult and created unwanted extra bones. Do not continue rigging on the phone.
- Preserve the current Rive project. Do not delete parts or attempt a broad cleanup on mobile.

## Next session: desktop workflow
1. Open the existing Rive project on desktop and save a working copy/version before editing.
2. Inspect the artboard, hierarchy, part alignment, and stacking order. Confirm that the SVG parts overlap correctly at joints.
3. Remove only clearly identified accidental test bones, after confirming the imported SVG parts are untouched.
4. Plan the rig before drawing:
   - one central body/root control;
   - torso and neck/head chain;
   - left and right arm chains;
   - left and right leg chains.
5. Create bones from parent to child, checking the thick base and thin tip direction in the actual editor.
6. Bind/weight the relevant vector geometry to bones using Rive's supported rigging workflow. Do not assume that importing separate SVGs automatically creates a deformable skin.
7. Test small rotations at shoulders, elbows, hips, knees, neck, and head. Correct pivots and weights before creating animation clips.
8. Create and test the required state machine and animation clips only after the rig passes deformation tests.

## Target animation set
- Idle
- Wake
- Wonder
- Walk
- Run
- Stumble
- Fall
- Recover
- Cheer
- Talk

## Constraints
- Do not ask the user to perform complex bone rigging on Android.
- Do not claim a .riv rig or animation is complete until the project has been edited and tested in Rive.
- Preserve the approved production architecture: Rive for character rig/animation, PixiJS for stage and effects, JavaScript for episode direction.
