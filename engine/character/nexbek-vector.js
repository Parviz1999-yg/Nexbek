import { Container, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.mjs";

const C = Object.freeze({
  shell: 0xdce6ef, highlight: 0xffffff, edge: 0x53647d,
  dark: 0x172943, face: 0x142b49, blue: 0x54dfff,
  blueLight: 0xb8f5ff, joint: 0x8296aa, shadow: 0x07152d
});

function rounded(x, y, w, h, radius, fill, stroke = C.edge, width = 5) {
  const g = new Graphics();
  g.roundRect(x, y, w, h, radius).fill(fill).stroke({ color: stroke, width });
  return g;
}

function makeEye() {
  const eye = new Container();
  eye.addChild(new Graphics().ellipse(0, 0, 17, 25).fill(C.blue).stroke({ color: C.blueLight, width: 2 }));
  eye.addChild(new Graphics().ellipse(-6, -9, 5, 8).fill(C.highlight));
  eye.addChild(new Graphics().ellipse(6, 9, 2.5, 3).fill(0x1597d2));
  return eye;
}

export function createNexbekCharacter() {
  const root = new Container();
  root.label = "NEXBEK independent vector character";

  const shadow = new Graphics().ellipse(0, 0, 105, 17).fill({ color: C.shadow, alpha: 0.32 });
  shadow.y = 218;
  root.addChild(shadow);

  const legs = new Container();
  const leftLeg = new Container();
  const rightLeg = new Container();
  for (const [limb, x] of [[leftLeg, -37], [rightLeg, 37]]) {
    limb.position.set(x, 105);
    limb.addChild(rounded(-15, 0, 30, 82, 14, C.shell, C.edge, 5));
    limb.addChild(new Graphics().roundRect(-12, 8, 7, 54, 4).fill({ color: C.highlight, alpha: 0.7 }));
    limb.addChild(new Graphics().circle(0, 12, 9).fill(C.joint).stroke({ color: C.edge, width: 3 }));
    const foot = new Container();
    foot.position.set(0, 72);
    foot.addChild(rounded(-24, 0, 49, 25, 12, 0xb9c9d8, C.edge, 5));
    foot.addChild(new Graphics().roundRect(-13, 5, 25, 4, 2).fill(C.blue));
    limb.addChild(foot);
    limb.pivot.set(0, 13);
    legs.addChild(limb);
  }
  root.addChild(legs);

  const arms = new Container();
  const leftArm = new Container();
  const rightArm = new Container();
  for (const [limb, x, side] of [[leftArm, -83, -1], [rightArm, 83, 1]]) {
    limb.position.set(x, -35);
    limb.addChild(rounded(-13, 0, 26, 79, 13, C.shell, C.edge, 5));
    limb.addChild(new Graphics().roundRect(-9, 8, 6, 49, 3).fill({ color: C.highlight, alpha: 0.72 }));
    limb.addChild(new Graphics().circle(0, 12, 10).fill(C.joint).stroke({ color: C.edge, width: 3 }));
    const hand = new Graphics().roundRect(-17, 68, 34, 27, 12).fill(0xc8d6e2).stroke({ color: C.edge, width: 4 });
    hand.roundRect(side < 0 ? -18 : 10, 76, 8, 17, 4).fill(0xb4c5d5);
    limb.addChild(hand);
    limb.pivot.set(0, 14);
    arms.addChild(limb);
  }
  root.addChild(arms);

  const torso = new Container();
  torso.addChild(rounded(-72, -53, 144, 157, 38, C.shell, C.edge, 7));
  torso.addChild(new Graphics().roundRect(-56, -42, 12, 112, 6).fill({ color: C.highlight, alpha: 0.65 }));
  torso.addChild(new Graphics().roundRect(53, -32, 8, 93, 4).fill({ color: 0x9aafc2, alpha: 0.7 }));
  torso.addChild(new Graphics().roundRect(-52, -18, 104, 80, 20).fill(0x203956).stroke({ color: 0x718ba7, width: 4 }));
  torso.addChild(new Graphics().roundRect(-39, -7, 78, 57, 15).fill(0x102b49).stroke({ color: 0x385b7d, width: 2 }));
  const emblemGlow = new Graphics().roundRect(-28, 3, 56, 34, 9).fill({ color: C.blue, alpha: 0.18 });
  const emblem = new Graphics().roundRect(-23, 8, 46, 24, 7).fill(C.blue).stroke({ color: C.blueLight, width: 2 });
  emblemGlow.filters = [];
  torso.addChild(emblemGlow, emblem);
  torso.addChild(new Graphics().circle(-46, 83, 5).fill(C.blue).circle(0, 83, 5).fill(C.blue).circle(46, 83, 5).fill(C.blue));
  root.addChild(torso);

  const neck = new Graphics().roundRect(-22, -82, 44, 34, 12).fill(C.joint).stroke({ color: C.edge, width: 4 });
  root.addChild(neck);

  const head = new Container();
  head.position.set(0, -142);
  head.addChild(rounded(-98, -83, 196, 166, 51, C.shell, C.edge, 7));
  head.addChild(new Graphics().roundRect(-82, -69, 164, 137, 42).fill(C.face).stroke({ color: 0x526c8c, width: 5 }));
  head.addChild(new Graphics().roundRect(-68, -59, 136, 5, 2).fill({ color: C.blue, alpha: 0.5 }));
  const leftEye = makeEye();
  const rightEye = makeEye();
  leftEye.position.set(-36, -8);
  rightEye.position.set(36, -8);
  head.addChild(leftEye, rightEye);

  const mouth = new Graphics();
  mouth.moveTo(-15, 35).quadraticCurveTo(0, 47, 15, 35).stroke({ color: C.blue, width: 4, cap: "round" });
  head.addChild(mouth);

  const leftEar = new Graphics().roundRect(-111, -31, 18, 57, 8).fill(0xaebfce).stroke({ color: C.edge, width: 4 });
  const rightEar = new Graphics().roundRect(93, -31, 18, 57, 8).fill(0xaebfce).stroke({ color: C.edge, width: 4 });
  leftEar.addChild(new Graphics().roundRect(-1, 12, 4, 18, 2).fill(C.blue));
  rightEar.addChild(new Graphics().roundRect(15, 12, 4, 18, 2).fill(C.blue));
  head.addChild(leftEar, rightEar);
  head.addChild(new Graphics().roundRect(-31, -91, 62, 10, 5).fill(0xb9c9d8).stroke({ color: C.edge, width: 3 }));
  root.addChild(head);

  root.scale.set(0.92);
  root.position.set(360, 880);

  function update(state = "idle", elapsed = 0, episodeTime = 0) {
    const t = episodeTime;
    const fast = state === "run";
    const gait = Math.sin(elapsed * (fast ? 14 : 7));
    let bob = Math.sin(t * 2.1) * 2;
    let bodyTilt = 0;
    let armSwing = 0;
    let legSwing = 0;
    let headTilt = Math.sin(t * 1.1) * 0.018;

    if (state === "wake") {
      const p = Math.min(1, elapsed / 4);
      bob = 10 * (1 - p);
      headTilt = -0.12 * (1 - p);
      armSwing = -0.16 * p;
    } else if (state === "wonder") {
      headTilt = Math.sin(t * 2.2) * 0.11;
      armSwing = -0.24;
    } else if (state === "walk" || fast) {
      legSwing = gait * (fast ? 0.7 : 0.38);
      armSwing = gait * (fast ? 0.62 : 0.34);
      bob = Math.abs(gait) * (fast ? 10 : 5);
      bodyTilt = fast ? 0.055 : 0.018;
    } else if (state === "stumble") {
      const wobble = Math.sin(elapsed * 11);
      bodyTilt = 0.16 + wobble * 0.12;
      armSwing = wobble * 0.65;
      legSwing = -0.28 + wobble * 0.18;
      bob = 7;
    } else if (state === "fall") {
      const p = Math.min(1, elapsed / 1.7);
      bodyTilt = 1.28 * p;
      bob = 28 * p;
      armSwing = 0.8 * p;
      legSwing = -0.18 * p;
    } else if (state === "recover") {
      const p = Math.min(1, elapsed / 2.6);
      bodyTilt = 1.28 * (1 - p);
      bob = 28 * (1 - p);
      armSwing = -0.5 * (1 - p);
    } else if (state === "cheer") {
      bob = -Math.abs(Math.sin(t * 5.5)) * 16;
      armSwing = 1.12;
    }

    torso.y = bob * 0.32;
    head.y = -142 + bob * 0.68;
    head.rotation = headTilt;
    leftArm.rotation = -armSwing - (state === "cheer" ? 0.9 : 0);
    rightArm.rotation = armSwing + (state === "cheer" ? 0.9 : 0);
    leftLeg.rotation = legSwing;
    rightLeg.rotation = -legSwing;
    root.rotation = bodyTilt;
    root.y = 880 + bob;
    shadow.scale.x = fast ? 0.74 : state === "fall" ? 0.68 : 1;

    const blinkPhase = (t % 4.6);
    const blink = blinkPhase > 4.38 && blinkPhase < 4.53 ? 0.12 : 1;
    leftEye.scale.y = blink;
    rightEye.scale.y = blink;
    mouth.clear();
    if (state === "wake" || state === "wonder") {
      mouth.ellipse(0, 38, 8, 10).stroke({ color: C.blue, width: 4 });
    } else if (state === "fall" || state === "stumble") {
      mouth.ellipse(0, 39, 10, 8).stroke({ color: C.blue, width: 4 });
    } else {
      mouth.moveTo(-15, 35).quadraticCurveTo(0, state === "cheer" ? 54 : 46, 15, 35)
        .stroke({ color: C.blue, width: 4, cap: "round" });
    }
  }

  return { root, update, updateMotion: update };
}
