import { ENGINE_CONFIG } from "../core/config.js?v=scene003";

export class EpisodeDirector {
  constructor({ stage, character, ui, episode }) {
    if (!episode?.scenes?.length) throw new Error("Episode timeline is missing scenes.");
    Object.assign(this, { stage, character, ui, episode });
    this.scenes = episode.scenes;
    this.duration = Number(episode.durationSeconds) || ENGINE_CONFIG.durationSeconds;
    this.time = 0;
    this.playing = false;
    this.frame = 0;
    this.lastTimestamp = 0;
    this.sceneIndex = 0;
  }

  getSceneIndex() {
    const found = this.scenes.findIndex((scene, index) =>
      this.time >= scene.start &&
      (this.time < scene.end || index === this.scenes.length - 1)
    );
    return found < 0 ? 0 : found;
  }

  getMotionCue(scene) {
    const cues = scene.motionCues || [];
    const index = cues.findIndex((cue, cueIndex) =>
      this.time >= cue.start &&
      (this.time < cue.end || cueIndex === cues.length - 1)
    );
    return cues[index < 0 ? 0 : index] || { state: "idle", start: this.time };
  }

  seek(seconds) {
    this.time = Math.max(0, Math.min(this.duration, Number(seconds) || 0));
    this.update();
  }

  play() {
    if (this.time >= this.duration) this.seek(0);
    if (this.playing) return;
    this.playing = true;
    this.lastTimestamp = 0;
    this.ui.play.textContent = "Ⅱ PAUZA";
    this.ui.status.textContent = "Ijro etilmoqda";
    this.frame = requestAnimationFrame((timestamp) => this.tick(timestamp));
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.frame);
    this.ui.play.textContent = "▶ DAVOM ETISH";
    this.ui.status.textContent = "Pauza";
  }

  restart() {
    this.pause();
    this.seek(0);
    this.ui.play.textContent = "▶ BOSHLASH";
    this.ui.status.textContent = "Tayyor";
  }

  tick(timestamp) {
    if (!this.playing) return;
    if (!this.lastTimestamp) this.lastTimestamp = timestamp;
    const elapsed = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
    this.time = Math.min(this.duration, this.time + elapsed);
    this.lastTimestamp = timestamp;
    this.update();

    if (this.time >= this.duration) {
      this.playing = false;
      this.ui.play.textContent = "▶ QAYTA IJRO";
      this.ui.status.textContent = "Yakunlandi";
      return;
    }
    this.frame = requestAnimationFrame((nextTimestamp) => this.tick(nextTimestamp));
  }

  update() {
    this.sceneIndex = this.getSceneIndex();
    const scene = this.scenes[this.sceneIndex];
    const cue = this.getMotionCue(scene);
    const state = cue.state || "idle";
    const stateElapsed = Math.max(0, this.time - cue.start);
    this.stage.setTime(this.time, this.sceneIndex, state, stateElapsed);
    if (this.character?.updateMotion) this.character.updateMotion(state, stateElapsed, this.time);
    else this.character?.playState(state);

    this.ui.title.textContent = scene.title || scene.id;
    this.ui.subtitle.textContent = scene.subtitle || "";
    if (this.ui.voiceText) this.ui.voiceText.textContent = scene.narration || "Ovoz matni tayyorlanmoqda.";
    const whole = Math.floor(this.time);
    const minutes = String(Math.floor(whole / 60)).padStart(2, "0");
    const seconds = String(whole % 60).padStart(2, "0");
    const total = Math.floor(this.duration);
    const totalTime = String(Math.floor(total / 60)).padStart(2, "0") +
      ":" + String(total % 60).padStart(2, "0");
    this.ui.time.textContent = minutes + ":" + seconds + " / " + totalTime;
    this.ui.progress.style.width = (this.time / this.duration * 100) + "%";
    this.ui.sceneButtons.forEach((button, index) =>
      button.classList.toggle("active", index === this.sceneIndex)
    );
  }
}
