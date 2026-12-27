import { Application, Container, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.mjs";
import { ENGINE_CONFIG } from "../core/config.js?v=scene002";
import { createNexbekCharacter } from "../character/nexbek-vector.js?v=vector006";

function createDigitalWorld() {
  const root = new Container();

  const atmosphere = new Graphics();
  atmosphere.circle(360, 520, 390).fill({ color: 0x8b8cff, alpha: 0.18 });
  atmosphere.circle(120, 360, 190).fill({ color: 0x5ce9f2, alpha: 0.16 });
  atmosphere.circle(620, 430, 210).fill({ color: 0x4ca9ff, alpha: 0.12 });
  root.addChild(atmosphere);

  const lightColumns = new Graphics();
  for (let i = 0; i < 9; i++) {
    const x = 45 + i * 79;
    lightColumns.rect(x, 120 + (i % 3) * 24, 3, 720 - (i % 3) * 34).fill({ color: i % 2 ? 0x91f6ff : 0xd9f4ff, alpha: 0.12 });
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
  const middleHalo = new Graphics().circle(360, 430, 98).stroke({ color: 0x55dfff, width: 5, alpha: 0.52 });
  const innerHalo = new Graphics().circle(360, 430, 68).stroke({ color: 0xffffff, width: 3, alpha: 0.66 });
  const coreGlow = new Graphics().circle(360, 430, 52).fill({ color: 0x69dff2, alpha: 0.2 });
  const coreSpark = new Graphics().star(360, 430, 8, 25, 11).fill({ color: 0xffffff, alpha: 0.72 });
  energyCore.addChild(outerHalo, middleHalo, innerHalo, coreGlow, coreSpark);
  root.addChild(energyCore);

  const lightBeams = new Graphics();
  lightBeams.poly([360, 20, 155, 1035, 360, 930]).fill({ color: 0x5bcfff, alpha: 0.045 });
  lightBeams.poly([360, 20, 565, 1035, 360, 930]).fill({ color: 0x5bcfff, alpha: 0.045 });
  root.addChildAt(lightBeams, 0);

  const floorGrid = new Graphics();
  floorGrid.moveTo(0, 930).lineTo(720, 930);
  for (let i = 0; i <= 12; i++) {
    const x = i * 60;
    floorGrid.moveTo(360 + (x - 360) * 0.12, 930).lineTo(x, 1270);
  }
  for (let i = 0; i < 7; i++) {
    const y = 950 + i * i * 7;
    floorGrid.moveTo(0, y).lineTo(720, y);
  }
  floorGrid.stroke({ color: 0x63dfff, width: 2, alpha: 0.12 });
  root.addChild(floorGrid);

  const horizon = new Graphics();
  horizon.ellipse(360, 930, 310, 46).stroke({ color: 0x65eaff, width: 3, alpha: 0.2 });
  horizon.ellipse(360, 930, 250, 28).stroke({ color: 0xc7faff, width: 2, alpha: 0.14 });
  root.addChild(horizon);

  const platform = new Container();
  const platformGlow = new Graphics().ellipse(360, 1095, 210, 43).fill({ color: 0x6cefff, alpha: 0.16 });
  const platformOuter = new Graphics().ellipse(360, 1094, 178, 28).fill({ color: 0x273d91, alpha: 0.48 }).stroke({ color: 0x9cf8ff, width: 4, alpha: 0.82 });
  const platformInner = new Graphics().ellipse(360, 1088, 132, 16).stroke({ color: 0xffffff, width: 3, alpha: 0.72 });
  platform.addChild(platformGlow, platformOuter, platformInner);
  root.addChild(platform);

  const particles = [];
  for (let i = 0; i < 26; i++) {
    const size = 2 + (i % 4);
    const glow = new Graphics().circle(0, 0, size * 3).fill({ color: 0x9df8ff, alpha: 0.12 });
    const dot = new Graphics().circle(0, 0, size).fill({ color: 0xd7ffff, alpha: 0.88 });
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

function createAwakeningWorld() {
  const root = new Container();

  const atmosphere = new Graphics();
  atmosphere.rect(0, 0, 720, 1280).fill(0x08182f);
  atmosphere.circle(360, 610, 430).fill({ color: 0x12628c, alpha: 0.09 });
  atmosphere.circle(360, 610, 310).fill({ color: 0x31bce8, alpha: 0.08 });
  atmosphere.circle(360, 610, 205).fill({ color: 0x8ceeff, alpha: 0.07 });
  root.addChild(atmosphere);

  const rays = new Graphics();
  for (let i = 0; i < 11; i++) {
    const x = 360 + (i - 5) * 34;
    const spread = 32 + Math.abs(i - 5) * 18;
    rays.poly([x - 5, 0, x + 5, 0, 360 + spread, 1000, 360 - spread, 1000])
      .fill({ color: i % 2 ? 0x5bdfff : 0xc9f8ff, alpha: 0.025 });
  }
  root.addChild(rays);

  const halo = new Container();
  const outer = new Graphics().ellipse(360, 630, 190, 250)
    .stroke({ color: 0x5ce6ff, width: 5, alpha: 0.34 });
  const middle = new Graphics().ellipse(360, 630, 145, 205)
    .stroke({ color: 0xa7f5ff, width: 3, alpha: 0.3 });
  const inner = new Graphics().ellipse(360, 630, 104, 160)
    .stroke({ color: 0xffffff, width: 2, alpha: 0.25 });
  halo.addChild(outer, middle, inner);
  root.addChild(halo);

  const core = new Graphics();
  core.circle(360, 630, 125).fill({ color: 0x4edcff, alpha: 0.055 });
  core.circle(360, 630, 78).fill({ color: 0xa6f7ff, alpha: 0.055 });
  core.circle(360, 630, 26).fill({ color: 0xe8fdff, alpha: 0.11 });
  root.addChild(core);

  const floor = new Container();
  floor.addChild(new Graphics().ellipse(360, 1095, 240, 52)
    .fill({ color: 0x38c9ed, alpha: 0.09 }));
  floor.addChild(new Graphics().ellipse(360, 1095, 185, 29)
    .stroke({ color: 0x83efff, width: 4, alpha: 0.62 }));
  floor.addChild(new Graphics().ellipse(360, 1090, 132, 17)
    .stroke({ color: 0xe0fbff, width: 2, alpha: 0.48 }));
  root.addChild(floor);

  const particles = [];
  for (let i = 0; i < 30; i++) {
    const radius = 2 + (i % 3);
    const node = new Container();
    node.addChild(new Graphics().circle(0, 0, radius * 3).fill({ color: 0x5de5ff, alpha: 0.11 }));
    node.addChild(new Graphics().circle(0, 0, radius).fill({ color: 0xe4fcff, alpha: 0.8 }));
    node.x = 75 + ((i * 113) % 570);
    node.y = 190 + ((i * 71) % 800);
    root.addChild(node);
    particles.push({ node, baseY: node.y, phase: i * 0.61, speed: 10 + (i % 4) * 5 });
  }

  return { root, halo, core, floor, particles };
}


function createPortalWorld() {
  const root = new Container();
  const atmosphere = new Graphics();
  atmosphere.rect(0, 0, 720, 1280).fill(0x071629);
  atmosphere.circle(360, 590, 420).fill({ color: 0x12618b, alpha: 0.13 });
  atmosphere.circle(360, 590, 280).fill({ color: 0x25b9df, alpha: 0.1 });
  root.addChild(atmosphere);

  const beams = new Graphics();
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18;
    const x1 = 360 + Math.cos(angle) * 145;
    const y1 = 590 + Math.sin(angle) * 190;
    const x2 = 360 + Math.cos(angle) * 430;
    const y2 = 590 + Math.sin(angle) * 520;
    beams.moveTo(x1, y1).lineTo(x2, y2);
  }
  beams.stroke({ color: 0x61eaff, width: 3, alpha: 0.12 });
  root.addChild(beams);

  const portal = new Container();
  const backGlow = new Graphics().ellipse(360, 590, 185, 245)
    .fill({ color: 0x20c9f2, alpha: 0.12 });
  const outer = new Graphics().ellipse(360, 590, 156, 218)
    .stroke({ color: 0x5ceaff, width: 15, alpha: 0.72 });
  const middle = new Graphics().ellipse(360, 590, 132, 192)
    .stroke({ color: 0xc5faff, width: 6, alpha: 0.78 });
  const inner = new Graphics().ellipse(360, 590, 108, 168)
    .stroke({ color: 0x38c9f2, width: 9, alpha: 0.72 });
  const core = new Graphics().ellipse(360, 590, 96, 155)
    .fill({ color: 0x0c4165, alpha: 0.92 });
  const innerLight = new Graphics().ellipse(360, 590, 78, 132)
    .fill({ color: 0x42d7f4, alpha: 0.2 });
  portal.addChild(backGlow, core, innerLight, outer, middle, inner);
  root.addChild(portal);

  const ground = new Graphics();
  ground.ellipse(360, 1095, 245, 54).fill({ color: 0x22bfe8, alpha: 0.1 });
  ground.ellipse(360, 1095, 188, 30).stroke({ color: 0x8df2ff, width: 4, alpha: 0.58 });
  root.addChild(ground);

  const particles = [];
  for (let i = 0; i < 36; i++) {
    const r = 2 + (i % 3);
    const node = new Container();
    node.addChild(new Graphics().circle(0, 0, r * 3).fill({ color: 0x54e4ff, alpha: 0.14 }));
    node.addChild(new Graphics().circle(0, 0, r).fill({ color: 0xe8fdff, alpha: 0.9 }));
    const angle = i * 2.399;
    const radius = 175 + (i % 6) * 31;
    node.x = 360 + Math.cos(angle) * radius;
    node.y = 590 + Math.sin(angle) * radius * 1.25;
    root.addChild(node);
    particles.push({ node, angle, radius, speed: 0.16 + (i % 5) * 0.035, phase: i * 0.7 });
  }

  return { root, portal, particles, ground };
}

export class PixiStage {
  constructor(host) {
    Object.assign(this, {
      host, app: null, character: null, characterRig: null, background: null, digitalWorld: null, awakeningWorld: null, portalWorld: null,
      time: 0, sceneIndex: 0, motionState: "idle", stateElapsed: 0
    });
  }

  async init(onProgress = () => {}) {
    onProgress(24, "PixiJS dvigateli ishga tushirilmoqda");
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
    onProgress(38, "Sahna oynasi tayyorlanmoqda");
    this.host.appendChild(this.app.canvas);

    this.background = new Graphics();
    this.app.stage.addChild(this.background);

    this.digitalWorld = createDigitalWorld();
    this.app.stage.addChild(this.digitalWorld.root);
    onProgress(50, "Raqamli muhit tayyorlanmoqda");

    this.awakeningWorld = createAwakeningWorld();
    this.awakeningWorld.root.visible = false;
    this.app.stage.addChild(this.awakeningWorld.root);

    this.portalWorld = createPortalWorld();
    this.portalWorld.root.visible = false;
    this.app.stage.addChild(this.portalWorld.root);
    onProgress(62, "Portal va sahna qatlamlari tayyorlanmoqda");

    this.characterRig = createNexbekCharacter(this.host);
    onProgress(72, "NEXBEK personaji yuklanmoqda");
    await this.characterRig.load();
    onProgress(94, "Personaj animatsiyasi tayyorlanmoqda");

    this.app.ticker.add(() => this.renderFrame());
    onProgress(100, "Tayyor");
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
    world.root.y = Math.sin(t * 0.42) * 2.5;\n    world.energyCore.rotation = Math.sin(t * 0.32) * 0.035;
    world.energyCore.scale.set(1 + Math.sin(t * 1.4) * 0.018);
    world.platform.scale.x = 1 + Math.sin(t * 2.1) * 0.025;

    for (const particle of world.particles) {
      const y = particle.baseY - ((t * particle.speed + particle.phase * 38) % 980);
      particle.node.y = y < 90 ? y + 980 : y;
      particle.node.x += Math.sin(t * 0.8 + particle.phase) * 0.12;
      particle.node.alpha = 0.52 + (Math.sin(t * 2.2 + particle.phase) + 1) * 0.22;
    }
  }

  renderAwakeningWorld() {
    const t = this.time;
    const world = this.awakeningWorld;
    this.background.clear().rect(0, 0, 720, 1280).fill(0x08182f);
    world.root.visible = true;
    world.root.alpha = Math.min(1, Math.max(0, (t - 15) / 1.2));
    world.halo.rotation = Math.sin(t * 0.65) * 0.035;
    world.halo.scale.set(1 + Math.sin(t * 1.15) * 0.025);
    world.core.alpha = 0.78 + (Math.sin(t * 2.1) + 1) * 0.11;
    world.floor.scale.x = 1 + Math.sin(t * 1.8) * 0.035;
    for (const particle of world.particles) {
      const y = particle.baseY - ((t * particle.speed + particle.phase * 34) % 900);
      particle.node.y = y < 120 ? y + 900 : y;
      particle.node.x += Math.sin(t * 0.7 + particle.phase) * 0.1;
      particle.node.alpha = 0.4 + (Math.sin(t * 1.8 + particle.phase) + 1) * 0.25;
    }
  }


  renderPortalWorld() {
    const t = Math.max(0, this.time - 35);
    const world = this.portalWorld;
    this.background.clear().rect(0, 0, 720, 1280).fill(0x071629);
    world.root.visible = true;
    world.root.alpha = Math.min(1, t / 1.1);
    world.portal.rotation = Math.sin(t * 0.7) * 0.045 + t * 0.055;
    const pulse = 1 + Math.sin(t * 2.3) * 0.025;
    world.portal.scale.set(pulse);
    world.ground.scale.x = 1 + Math.sin(t * 1.7) * 0.035;
    for (const particle of world.particles) {
      const angle = particle.angle + t * particle.speed;
      particle.node.x = 360 + Math.cos(angle) * particle.radius;
      particle.node.y = 590 + Math.sin(angle) * particle.radius * 1.25;
      particle.node.alpha = 0.45 + (Math.sin(t * 2 + particle.phase) + 1) * 0.25;
    }
  }

  renderFrame() {
    if (!this.app || !this.characterRig) return;
    const t = this.time;
    if (this.sceneIndex === 0) {
      this.awakeningWorld.root.visible = false;
      this.portalWorld.root.visible = false;
      this.renderDigitalWorld();
    } else if (this.sceneIndex === 1) {
      this.digitalWorld.root.visible = false;
      this.portalWorld.root.visible = false;
      this.renderAwakeningWorld();
    } else if (this.sceneIndex === 2) {
      this.digitalWorld.root.visible = false;
      this.awakeningWorld.root.visible = false;
      this.renderPortalWorld();
    } else {
      this.digitalWorld.root.visible = false;
      this.awakeningWorld.root.visible = false;
      this.portalWorld.root.visible = false;
      const palettes = [
        [0xffe27c, 0xffad64], [0xff9b75, 0xff6b83], [0xa9a1ff, 0x69c7f4],
        [0x8ce0b2, 0x52b99a], [0x9bd5ff, 0x8a9cff], [0xe0a8ff, 0x9d8cff]
      ];
      const colors = palettes[this.sceneIndex] || palettes[0];
      this.background.clear().rect(0, 0, 720, 1280).fill(colors[0]).rect(0, 760, 720, 520).fill(colors[1]);
    }

    this.characterRig.updateMotion(this.motionState, this.stateElapsed, t);
    let x = 360;
    if (t >= 35 && t < 50) x = 360 + ((t - 35) / 15) * 100;
    else if (t >= 50 && t < 85) x = 210 + ((t - 50) / 35) * 280;
    else if (t >= 85 && t < 90) x = 490 + ((t - 85) / 5) * 75;
    this.characterRig.setOffset(x - 360);
  }

  destroy() {
    this.characterRig?.destroy();
    this.characterRig = null;
    this.app?.destroy(true);
    this.app = null;
  }
}
