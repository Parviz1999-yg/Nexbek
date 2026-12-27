import { Application, Container, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.mjs";
import { ENGINE_CONFIG, COLORS } from "../core/config.js?v=scene002";

const part = (x, y, w, h, r = 16) => {
  const graphic = new Graphics();
  graphic.roundRect(-w / 2, 0, w, h, r).fill(COLORS.silver).stroke({ color: COLORS.ink, width: 6 });
  graphic.position.set(x, y);
  return graphic;
};

function createFallbackRobot() {
  const root = new Container();
  const shadow = new Graphics().ellipse(0, 0, 112, 18).fill({ color: COLORS.ink, alpha: 0.2 });
  shadow.y = 210;
  root.addChild(shadow);

  const leftLeg = part(-40, 105, 25, 92);
  const rightLeg = part(40, 105, 25, 92);
  leftLeg.pivot.set(0, 9);
  rightLeg.pivot.set(0, 9);
  root.addChild(leftLeg, rightLeg);

  const leftArm = part(-78, 5, 24, 82);
  const rightArm = part(78, 5, 24, 82);
  leftArm.pivot.set(0, 9);
  rightArm.pivot.set(0, 9);
  root.addChild(leftArm, rightArm);

  const torso = new Graphics().roundRect(-82, -5, 164, 145, 44).fill(COLORS.silver).stroke({ color: COLORS.ink, width: 7 });
  const chest = new Graphics().roundRect(-50, 35, 100, 65, 18).fill(COLORS.chest).stroke({ color: 0x52678a, width: 4 });
  const emblem = new Graphics().roundRect(-28, 51, 56, 28, 7).fill(COLORS.blue);
  root.addChild(torso, chest, emblem);

  const head = new Container();
  const shell = new Graphics().roundRect(-108, -90, 216, 178, 56).fill(0xf8fcff).stroke({ color: COLORS.ink, width: 7 });
  const face = new Graphics().roundRect(-89, -71, 178, 137, 42).fill(0x243b5b).stroke({ color: 0x435575, width: 5 });
  const leftEye = new Container();
  const rightEye = new Container();
  for (const [eye, x] of [[leftEye, -38], [rightEye, 38]]) {
    eye.position.set(x, -18);
    eye.addChild(new Graphics().ellipse(0, 0, 15, 24).fill(COLORS.blue));
    eye.addChild(new Graphics().ellipse(-5, -9, 5, 7).fill(0xffffff));
  }
  const mouth = new Graphics().moveTo(-18, 29).quadraticCurveTo(0, 44, 18, 29).stroke({ color: COLORS.blue, width: 5, cap: "round" });
  head.addChild(shell, face, leftEye, rightEye, mouth);
  head.position.set(0, -100);
  root.addChild(head);
  root.userData = { leftArm, rightArm, leftLeg, rightLeg, head, shadow, leftEye, rightEye, mouth };
  return root;
}

function createDigitalWorld() {
  const root = new Container();

  const atmosphere = new Graphics();
  atmosphere.circle(360, 520, 390).fill({ color: 0x8b8cff, alpha: 0.18 });
  atmosphere.circle(120, 360, 190).fill({ color: 0x5ce9f2, alpha: 0.16 });
  atmosphere.circle(620, 430, 210).fill({ color: 0xff8fcb, alpha: 0.13 });
  root.addChild(atmosphere);

  const lightColumns = new Graphics();
  for (let i = 0; i < 9; i++) {
    const x = 45 + i * 79;
    lightColumns.rect(x, 120 + (i % 3) * 24, 3, 720 - (i % 3) * 34).fill({ color: i % 2 ? 0x91f6ff : 0xffd9ff, alpha: 0.12 });
  }
  root.addChild(lightColumns);

  const circuit = new Graphics();
  const paths = [
    [[0, 360], [90, 360], [130, 400], [130, 520], [210, 520]],
    [[720, 300], [625, 300], [590, 335], [590, 470], [520, 470]],
    [[0, 760], [110, 760], [150, 720], [230, 720]],
    [[720, 700], [620, 700], [580, 740], [500, 740]]
  ];
  for (const path of paths) {
    circuit.moveTo(path[0][0], path[0][1]);
    for (const point of path.slice(1)) circuit.lineTo(point[0], point[1]);
  }
  circuit.stroke({ color: 0xa9f7ff, width: 3, alpha: 0.38 });
  root.addChild(circuit);

  const energyCore = new Container();
  const outerHalo = new Graphics().circle(360, 430, 128).stroke({ color: 0x8cf7ff, width: 7, alpha: 0.56 });
  const middleHalo = new Graphics().circle(360, 430, 98).stroke({ color: 0xf4aaff, width: 5, alpha: 0.52 });
  const innerHalo = new Graphics().circle(360, 430, 68).stroke({ color: 0xffffff, width: 3, alpha: 0.66 });
  const coreGlow = new Graphics().circle(360, 430, 52).fill({ color: 0x69dff2, alpha: 0.2 });
  const coreSpark = new Graphics().star(360, 430, 8, 25, 11).fill({ color: 0xffffff, alpha: 0.72 });
  energyCore.addChild(outerHalo, middleHalo, innerHalo, coreGlow, coreSpark);
  root.addChild(energyCore);

  const platform = new Container();
  const platformGlow = new Graphics().ellipse(360, 1095, 210, 43).fill({ color: 0x6cefff, alpha: 0.16 });
  const platformOuter = new Graphics().ellipse(360, 1094, 178, 28).fill({ color: 0x273d91, alpha: 0.48 }).stroke({ color: 0x9cf8ff, width: 4, alpha: 0.82 });
  const platformInner = new Graphics().ellipse(360, 1088, 132, 16).stroke({ color: 0xffffff, width: 3, alpha: 0.72 });
  platform.addChild(platformGlow, platformOuter, platformInner);
  root.addChild(platform);

  const particles = [];
  for (let i = 0; i < 26; i++) {
    const size = 2 + (i % 4);
    const glow = new Graphics().circle(0, 0, size * 3).fill({ color: i % 3 === 0 ? 0xffb8eb : 0x9df8ff, alpha: 0.12 });
    const dot = new Graphics().circle(0, 0, size).fill({ color: i % 3 === 0 ? 0xffd1f2 : 0xd7ffff, alpha: 0.88 });
    const particle = new Container();
    particle.addChild(glow, dot);
    particle.x = 28 + ((i * 137) % 664);
    particle.y = 170 + ((i * 83) % 790);
    root.addChild(particle);
    particles.push({ node: particle, baseY: particle.y, phase: i * 0.73, speed: 8 + (i % 5) * 4 });
  }

  const stars = new Graphics();
  for (let i = 0; i < 48; i++) {
    const x = (i * 149) % 710 + 5;
    const y = (i * 97) % 930 + 40;
    stars.circle(x, y, i % 5 === 0 ? 3 : 1.7).fill({ color: 0xffffff, alpha: 0.45 + (i % 4) * 0.1 });
  }
  root.addChildAt(stars, 1);

  return { root, energyCore, platform, particles };
}

export class PixiStage {
  constructor(host) {
    Object.assign(this, {
      host, app: null, character: null, background: null, digitalWorld: null,
      time: 0, sceneIndex: 0, motionState: "idle", stateElapsed: 0
    });
  }

  async init() {
    this.app = new Application();
    await this.app.init({
      width: ENGINE_CONFIG.width,
      height: ENGINE_CONFIG.height,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2)
    });
    this.app.canvas.className = "pixi-canvas";
    this.host.appendChild(this.app.canvas);

    this.background = new Graphics();
    this.app.stage.addChild(this.background);

    this.digitalWorld = createDigitalWorld();
    this.app.stage.addChild(this.digitalWorld.root);

    this.character = createFallbackRobot();
    this.character.position.set(360, 890);
    this.character.visible = false;
    this.app.stage.addChild(this.character);

    this.app.ticker.add(() => this.renderFrame());
    return this;
  }

  setTime(seconds, sceneIndex, motionState = "idle", stateElapsed = 0) {
    Object.assign(this, { time: seconds, sceneIndex, motionState, stateElapsed });
  }

  renderDigitalWorld() {
    const t = this.time;
    const world = this.digitalWorld;
    this.background.clear().rect(0, 0, 720, 1280).fill(0x101a36);
    world.root.visible = true;
    world.energyCore.rotation = Math.sin(t * 0.32) * 0.035;
    world.energyCore.scale.set(1 + Math.sin(t * 1.4) * 0.018);
    world.platform.scale.x = 1 + Math.sin(t * 2.1) * 0.025;

    for (const particle of world.particles) {
      const y = particle.baseY - ((t * particle.speed + particle.phase * 38) % 980);
      particle.node.y = y < 90 ? y + 980 : y;
      particle.node.x += Math.sin(t * 0.8 + particle.phase) * 0.12;
      particle.node.alpha = 0.52 + (Math.sin(t * 2.2 + particle.phase) + 1) * 0.22;
    }
  }

  renderFrame() {
    if (!this.app || !this.character) return;
    const t = this.time;
    const s = this.motionState;
    const e = this.stateElapsed;
    const p = this.character.userData;

    if (this.sceneIndex === 0) {
      this.renderDigitalWorld();
    } else {
      this.digitalWorld.root.visible = false;
      const palettes = [
        [0xffe27c, 0xffad64], [0xff9b75, 0xff6b83], [0xa9a1ff, 0x69c7f4],
        [0x8ce0b2, 0x52b99a], [0x9bd5ff, 0x8a9cff], [0xe0a8ff, 0x9d8cff]
      ];
      const colors = palettes[this.sceneIndex] || palettes[0];
      this.background.clear().rect(0, 0, 720, 1280).fill(colors[0]).rect(0, 760, 720, 520).fill(colors[1]);
    }

    const fast = s === "run";
    const gait = Math.sin(e * (fast ? 15 : 8));
    let stride = 0;
    let bounce = Math.sin(t * 2.2) * 2;
    let arm = 0;
    let tilt = 0;
    let headTilt = 0;

    if (s === "wake") {
      const q = Math.min(1, e / 7);
      bounce = 12 * (1 - q);
      tilt = -0.08 * (1 - q);
      arm = -0.18 * q;
    }
    if (s === "walk" || fast) {
      stride = gait * (fast ? 0.85 : 0.48);
      bounce = (fast ? 8 : 3) + Math.abs(gait) * (fast ? 13 : 7);
      arm = stride * (fast ? 1.4 : 0.85);
      tilt = fast ? 0.08 : 0.025;
    }
    if (s === "stumble") {
      const q = Math.sin(e * 5);
      stride = -0.35 + q * 0.22;
      arm = q * 0.9;
      tilt = 0.18 + q * 0.12;
      bounce = 7;
    }
    if (s === "wonder") {
      headTilt = Math.sin(t * 2.1) * 0.12;
      arm = -0.25;
      tilt = Math.sin(t * 1.5) * 0.025;
    }
    if (s === "fall") {
      const q = Math.min(1, e / 2);
      tilt = q * 1.2;
      bounce = 20 * q;
      arm = 0.8 * q;
    }
    if (s === "recover") {
      const q = Math.min(1, e / 4);
      tilt = 1.2 * (1 - q);
      bounce = 18 * (1 - q);
      arm = -0.4 * (1 - q);
    }
    if (s === "cheer") {
      bounce = Math.abs(Math.sin(t * 6)) * 18;
      arm = 1.1;
    }

    p.leftArm.rotation = -arm - (s === "cheer" ? 1.1 : 0);
    p.rightArm.rotation = arm + (s === "cheer" ? 1.1 : 0);
    p.leftLeg.rotation = stride;
    p.rightLeg.rotation = -stride;
    p.head.rotation = headTilt + (s === "stumble" ? -0.1 : 0);
    p.shadow.scale.x = fast ? 0.72 : s === "fall" ? 0.68 : 1;
    const blink = Math.sin(t * 1.7) > 0.985 || (s === "wake" && e < 1.2) ? 0.12 : 1;
    p.leftEye.scale.y = blink;
    p.rightEye.scale.y = blink;
    p.mouth.clear();
    if (s === "wonder" || s === "wake") {
      p.mouth.ellipse(0, 32, 8, 10).stroke({ color: COLORS.blue, width: 5 });
    } else {
      p.mouth.moveTo(-18, 29).quadraticCurveTo(0, s === "cheer" ? 52 : 44, 18, 29)
        .stroke({ color: COLORS.blue, width: 5, cap: "round" });
    }

    this.character.y = 890 + bounce;
    this.character.rotation = tilt;
    let x = 360;
    if (t >= 35 && t < 50) x = 360 + ((t - 35) / 15) * 100;
    else if (t >= 50 && t < 85) x = 210 + ((t - 50) / 35) * 280;
    else if (t >= 85 && t < 90) x = 490 + ((t - 85) / 5) * 75;
    this.character.x = x;
  }

  destroy() {
    this.app?.destroy(true);
    this.app = null;
  }
}
