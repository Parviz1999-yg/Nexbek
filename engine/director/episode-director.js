import { ENGINE_CONFIG } from "../core/config.js";

export const EPISODE_SCENES = [
  { id: "digital-world", start: 0, end: 15, title: "🌌 Raqamli olam", subtitle: "Bir kuni, raqamli olamda..." },
  { id: "awakening", start: 15, end: 35, title: "🤖 Uyg‘onish", subtitle: "Hmm... Bu nima?" },
  { id: "portal", start: 35, end: 50, title: "🌀 Sirli portal", subtitle: "Voy! Bu qayerga olib boradi?" },
  { id: "nature", start: 50, end: 75, title: "🌳 Yangi olam", subtitle: "Bu tovushlar... ajoyib!" },
  { id: "butterfly", start: 75, end: 100, title: "🦋 Kapalak bilan uchrashuv", subtitle: "Sen ham raqamlimisan?" },
  { id: "ending", start: 100, end: 110, title: "⭐ Davomi bor...", subtitle: "Bu hali boshlanishi edi!" }
];

export class EpisodeDirector {
  constructor({ stage, character, ui }) {
    Object.assign(this, { stage, character, ui });
    this.time = 0; this.playing = false; this.frame = 0;
    this.lastTimestamp = 0; this.sceneIndex = 0;
  }
  getSceneIndex() {
    return Math.max(0, EPISODE_SCENES.findIndex((s, i) =>
      this.time >= s.start && (this.time < s.end || i === EPISODE_SCENES.length - 1)));
  }
  seek(seconds) {
    this.time = Math.max(0, Math.min(ENGINE_CONFIG.durationSeconds, seconds));
    this.update();
  }
  play() {
    if (this.time >= ENGINE_CONFIG.durationSeconds) this.seek(0);
    if (this.playing) return;
    this.playing = true; this.lastTimestamp = 0;
    this.frame = requestAnimationFrame((ts) => this.tick(ts));
  }
  pause() {
    this.playing = false; cancelAnimationFrame(this.frame);
    this.ui.play.textContent = "▶ DAVOM ETISH";
    this.ui.status.textContent = "Pauza";
  }
  restart() {
    this.pause(); this.seek(0);
    this.ui.play.textContent = "▶ BOSHLASH";
    this.ui.status.textContent = "Tayyor";
  }
  tick(timestamp) {
    if (!this.playing) return;
    if (!this.lastTimestamp) this.lastTimestamp = timestamp;
    this.time = Math.min(ENGINE_CONFIG.durationSeconds,
      this.time + Math.min(0.05, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp; this.update();
    if (this.time >= ENGINE_CONFIG.durationSeconds) {
      this.playing = false; this.ui.play.textContent = "▶ QAYTA IJRO";
      this.ui.status.textContent = "Yakunlandi"; return;
    }
    this.frame = requestAnimationFrame((ts) => this.tick(ts));
  }
  update() {
    this.sceneIndex = this.getSceneIndex();
    const scene = EPISODE_SCENES[this.sceneIndex];
    this.stage.setTime(this.time, this.sceneIndex);
    this.character?.playState(this.motionState());
    this.ui.title.textContent = scene.title;
    this.ui.subtitle.textContent = scene.subtitle;
    const whole = Math.floor(this.time);
    this.ui.time.textContent = String(Math.floor(whole / 60)).padStart(2, "0") +
      ":" + String(whole % 60).padStart(2, "0") + " / 01:50";
    this.ui.progress.style.width = (this.time / ENGINE_CONFIG.durationSeconds * 100) + "%";
    this.ui.sceneButtons.forEach((b, i) => b.classList.toggle("active", i === this.sceneIndex));
  }
  motionState() {
    const t = this.time;
    if (t < 15) return "idle";
    if (t < 22) return "wake";
    if (t < 35) return "wonder";
    if (t < 85) return "walk";
    if (t < 88) return "run";
    if (t < 92) return "fall";
    if (t < 96) return "recover";
    if (t < 100) return "wonder";
    return "cheer";
  }
}
