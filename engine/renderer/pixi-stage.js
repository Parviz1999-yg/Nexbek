import { Application, Container, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.mjs";
import { ENGINE_CONFIG, COLORS } from "../core/config.js";

const makePart = (x, y, w, h, radius = 16) => {
  const g = new Graphics();
  g.roundRect(-w / 2, 0, w, h, radius).fill(COLORS.silver)
    .stroke({ color: COLORS.ink, width: 6 });
  g.position.set(x, y);
  return g;
};

function createFallbackRobot() {
  const root = new Container();
  const shadow = new Graphics().ellipse(0, 0, 112, 18)
    .fill({ color: COLORS.ink, alpha: 0.2 });
  shadow.y = 210;
  root.addChild(shadow);

  const legs = new Container();
  const leftLeg = makePart(-40, 105, 22, 92);
  const rightLeg = makePart(40, 105, 22, 92);
  leftLeg.pivot.set(0, 8);
  rightLeg.pivot.set(0, 8);
  legs.addChild(leftLeg, rightLeg);
  root.addChild(legs);

  const arms = new Container();
  const leftArm = makePart(-78, 5, 22, 82);
  const rightArm = makePart(78, 5, 22, 82);
  leftArm.pivot.set(0, 8);
  rightArm.pivot.set(0, 8);
  arms.addChild(leftArm, rightArm);
  root.addChild(arms);

  const torso = new Graphics().roundRect(-82, -5, 164, 145, 44)
    .fill(COLORS.silver).stroke({ color: COLORS.ink, width: 7 });
  const chest = new Graphics().roundRect(-50, 35, 100, 65, 18)
    .fill(COLORS.chest).stroke({ color: 0x52678a, width: 4 });
  const emblem = new Graphics().roundRect(-28, 51, 56, 28, 7).fill(COLORS.blue);
  root.addChild(torso, chest, emblem);

  const head = new Container();
  const shell = new Graphics().roundRect(-108, -90, 216, 178, 56)
    .fill(0xf8fcff).stroke({ color: COLORS.ink, width: 7 });
  const face = new Graphics().roundRect(-89, -71, 178, 137, 42)
    .fill(0x243b5b).stroke({ color: 0x435575, width: 5 });
  const eyes = new Graphics();
  eyes.ellipse(-38, -18, 13, 22).fill(COLORS.blue);
  eyes.ellipse(38, -18, 13, 22).fill(COLORS.blue);
  const mouth = new Graphics().moveTo(-18, 29)
    .quadraticCurveTo(0, 44, 18, 29)
    .stroke({ color: COLORS.blue, width: 5, cap: "round" });
  head.addChild(shell, face, eyes, mouth);
  head.position.set(0, -100);
  root.addChild(head);

  root.userData = { leftArm, rightArm, leftLeg, rightLeg, head, shadow };
  return root;
}

export class PixiStage {
  constructor(host) {
    this.host = host;
    this.app = null;
    this.character = null;
    this.background = null;
    this.time = 0;
    this.sceneIndex = 0;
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
    this.character = createFallbackRobot();
    this.character.position.set(360, 890);
    this.app.stage.addChild(this.character);
    this.app.ticker.add(() => this.renderFrame());
    return this;
  }

  setTime(seconds, sceneIndex) {
    this.time = seconds;
    this.sceneIndex = sceneIndex;
  }

  renderFrame() {
    if (!this.app) return;
    const t = this.time;
    const palettes = [
      [0xffe27c, 0xffad64], [0xff9b75, 0xff6b83],
      [0xa9a1ff, 0x69c7f4], [0x8ce0b2, 0x52b99a],
      [0x9bd5ff, 0x8a9cff], [0xe0a8ff, 0x9d8cff]
    ];
    const [top, bottom] = palettes[this.sceneIndex] || palettes[0];
    this.background.clear().rect(0, 0, 720, 1280).fill(top);
    this.background.rect(0, 760, 720, 520).fill(bottom);

    const p = Math.sin(t * 2.2);
    const state = t < 15 ? "idle" : t < 22 ? "wake" : t < 35 ? "wonder" :
      t < 85 ? "walk" : t < 88 ? "run" : t < 92 ? "fall" :
      t < 96 ? "recover" : t < 100 ? "wonder" : "cheer";

    let stride = 0, bounce = p * 3, arm = 0, tilt = 0;
    if (state === "walk") {
      stride = Math.sin(t * 8) * 0.48;
      bounce = Math.abs(Math.sin(t * 8)) * 8;
      arm = stride * 0.8;
    } else if (state === "run") {
      stride = Math.sin(t * 15) * 0.85;
      bounce = 8 + Math.abs(Math.sin(t * 15)) * 13;
      arm = stride * 1.4;
      tilt = 0.08;
    } else if (state === "wonder") {
      tilt = Math.sin(t * 2) * 0.08;
      arm = -0.25;
    } else if (state === "fall") {
      tilt = Math.min(1.2, Math.max(0, (t - 90) / 2 * 1.2));
      bounce = 20;
    } else if (state === "recover") {
      tilt = 1.2 * (1 - Math.min(1, (t - 92) / 4));
    } else if (state === "cheer") {
      bounce = Math.abs(Math.sin(t * 6)) * 18;
      arm = 1.1;
    }

    const parts = this.character.userData;
    this.character.y = 890 + bounce;
    this.character.rotation = tilt;
    parts.leftArm.rotation = -arm - (state === "cheer" ? 1.1 : 0);
    parts.rightArm.rotation = arm + (state === "cheer" ? 1.1 : 0);
    parts.leftLeg.rotation = stride;
    parts.rightLeg.rotation = -stride;
    parts.head.rotation = state === "wonder" ? Math.sin(t * 2.1) * 0.12 : 0;
    parts.shadow.scale.x = state === "run" ? 0.78 : 1;

    if (t < 35) this.character.x = 360;
    else if (t < 50) this.character.x = 360 + ((t - 35) / 15) * 100;
    else if (t < 85) this.character.x = 210 + ((t - 50) / 35) * 280;
    else if (t < 92) this.character.x = 490 + ((t - 85) / 7) * 75;
    else this.character.x = 360;
  }

  destroy() {
    this.app?.destroy(true);
    this.app = null;
  }
}
