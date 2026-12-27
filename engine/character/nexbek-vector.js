const SVG_NS = "http://www.w3.org/2000/svg";
const SOURCE = "./character/model/source/nexbek-front-master.svg?v=vector002";

function wrapSvgGroup(svg, id, wrapperId) {
  const node = svg.querySelector(`[id="${id}"]`);
  if (!node || !node.parentNode) throw new Error("NEXBEK SVG rig group missing: " + id);
  const wrapper = document.createElementNS(SVG_NS, "g");
  wrapper.setAttribute("id", wrapperId);
  node.parentNode.insertBefore(wrapper, node);
  wrapper.appendChild(node);
  return wrapper;
}

function opacity(svg, id, value) {
  const node = svg.querySelector(`[id="${id}"]`);
  if (node) node.setAttribute("opacity", String(value));
}

export class NexbekVectorCharacter {
  constructor(host) {
    this.host = host;
    this.layer = null;
    this.svg = null;
    this.rig = {};
    this.offset = 0;
    this.status = "not-loaded";
  }

  async load() {
    const response = await fetch(SOURCE, { cache: "no-cache" });
    if (!response.ok) throw new Error("NEXBEK SVG source could not be loaded: " + response.status);
    const source = await response.text();
    const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
    if (parsed.querySelector("parsererror")) throw new Error("NEXBEK SVG source is invalid.");
    const svg = document.importNode(parsed.documentElement, true);
    svg.setAttribute("viewBox", "112.5 -64 675 1200");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.removeAttribute("role");
    svg.style.display = "block";
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.overflow = "visible";

    const root = wrapSvgGroup(svg, "NEXBEK_ROOT", "NEXBEK_MOTION_ROOT");
    this.rig.root = root;
    this.rig.shadow = wrapSvgGroup(svg, "GROUND_SHADOW", "GROUND_SHADOW_MOTION");
    this.rig.head = wrapSvgGroup(svg, "HEAD", "HEAD_MOTION");
    this.rig.torso = wrapSvgGroup(svg, "TORSO", "TORSO_MOTION");
    this.rig.leftArm = wrapSvgGroup(svg, "ARM_LEFT", "ARM_LEFT_MOTION");
    this.rig.rightArm = wrapSvgGroup(svg, "ARM_RIGHT", "ARM_RIGHT_MOTION");
    this.rig.leftLeg = wrapSvgGroup(svg, "LEG_LEFT", "LEG_LEFT_MOTION");
    this.rig.rightLeg = wrapSvgGroup(svg, "LEG_RIGHT", "LEG_RIGHT_MOTION");

    this.layer = document.createElement("div");
    this.layer.className = "nexbek-character-layer";
    this.layer.setAttribute("aria-label", "NEXBEK mustaqil animatsion personaji");
    this.layer.appendChild(svg);
    this.host.appendChild(this.layer);
    this.svg = svg;
    this.status = "loaded";
    this.updateMotion("idle", 0, 0);
    return true;
  }

  setOffset(pixels) {
    this.offset = (Number(pixels) || 0) * (675 / 720);
  }

  updateMotion(state = "idle", elapsed = 0, episodeTime = 0) {
    if (!this.svg || this.status !== "loaded") return;
    const t = episodeTime;
    const fast = state === "run";
    const gait = Math.sin(elapsed * (fast ? 14 : 7));
    let bob = Math.sin(t * 2.1) * 1.2;
    let bodyTilt = 0;
    let armSwing = 0;
    let legSwing = 0;
    let headTilt = Math.sin(t * 1.1) * 1.0;

    if (state === "wake") {
      const p = Math.min(1, elapsed / 4);
      bob = 7 * (1 - p);
      headTilt = -7 * (1 - p);
      armSwing = -10 * p;
    } else if (state === "wonder") {
      headTilt = Math.sin(t * 2.2) * 6;
      armSwing = -13;
    } else if (state === "walk" || fast) {
      legSwing = gait * (fast ? 22 : 13);
      armSwing = gait * (fast ? 25 : 14);
      bob = Math.abs(gait) * (fast ? 7 : 4);
      bodyTilt = fast ? 3.5 : 1.2;
    } else if (state === "stumble") {
      const wobble = Math.sin(elapsed * 11);
      bodyTilt = 9 + wobble * 7;
      armSwing = wobble * 32;
      legSwing = -15 + wobble * 10;
      bob = 6;
    } else if (state === "fall") {
      const p = Math.min(1, elapsed / 1.7);
      bodyTilt = 72 * p;
      bob = 24 * p;
      armSwing = 46 * p;
      legSwing = -12 * p;
    } else if (state === "recover") {
      const p = Math.min(1, elapsed / 2.6);
      bodyTilt = 72 * (1 - p);
      bob = 24 * (1 - p);
      armSwing = -28 * (1 - p);
    } else if (state === "cheer") {
      bob = -Math.abs(Math.sin(t * 5.5)) * 11;
      armSwing = 64;
    }

    this.rig.root.setAttribute("transform", `translate(${this.offset} ${bob}) rotate(${bodyTilt} 450 700)`);
    this.rig.shadow.setAttribute("transform", "translate(0 62)");
    this.rig.head.setAttribute("transform", `rotate(${headTilt} 450 330)`);
    const breath = state === "idle" ? 1 + Math.sin(t * 1.55) * 0.006 : 1;
    this.rig.torso.setAttribute("transform", `translate(450 520) scale(1 ${breath}) translate(-450 -520)`);
    this.rig.leftArm.setAttribute("transform", `rotate(${-armSwing} 326 488)`);
    this.rig.rightArm.setAttribute("transform", `rotate(${armSwing} 574 488)`);
    this.rig.leftLeg.setAttribute("transform", `rotate(${legSwing} 382 690)`);
    this.rig.rightLeg.setAttribute("transform", `rotate(${-legSwing} 518 690)`);

    const phase = t % 4.8;
    const blinking = phase > 4.52 && phase < 4.68;
    const surprised = state === "wake" && elapsed < 1.1;
    for (const side of ["LEFT", "RIGHT"]) {
      opacity(this.svg, `EYE_${side}_OPEN`, blinking ? 0 : surprised ? 0 : 1);
      opacity(this.svg, `EYE_${side}_HALF`, 0);
      opacity(this.svg, `EYE_${side}_CLOSED`, blinking ? 1 : 0);
      opacity(this.svg, `EYE_${side}_SURPRISED`, surprised ? 1 : 0);
      opacity(this.svg, `BROW_${side}_NEUTRAL`, state === "wonder" ? 0 : 1);
      opacity(this.svg, `BROW_${side}_RAISED`, state === "wonder" || surprised ? 1 : 0);
      opacity(this.svg, `BROW_${side}_WORRIED`, state === "stumble" || state === "fall" ? 1 : 0);
    }

    const mouthMode = state === "wake" || state === "wonder" ? "OPEN"
      : state === "fall" || state === "stumble" ? "TALK_O"
      : state === "talk" ? "TALK_A" : "SMILE";
    for (const mode of ["NEUTRAL", "SMILE", "OPEN", "TALK_A", "TALK_O"]) {
      opacity(this.svg, `MOUTH_${mode}`, mode === mouthMode ? 1 : 0);
    }
  }

  destroy() {
    this.layer?.remove();
    this.layer = null;
    this.svg = null;
    this.rig = {};
    this.status = "destroyed";
  }
}

export function createNexbekCharacter(host) {
  return new NexbekVectorCharacter(host);
}
