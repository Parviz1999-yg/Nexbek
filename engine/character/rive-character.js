import { ENGINE_CONFIG } from "../core/config.js";

export class RiveCharacter {
  constructor(canvas, fallbackCharacter) {
    this.canvas = canvas;
    this.fallbackCharacter = fallbackCharacter;
    this.instance = null;
    this.status = "fallback";
    this.requestedState = "idle";
  }

  load() {
    return new Promise((resolve) => {
      if (!window.rive?.Rive) {
        this.status = "runtime-unavailable";
        resolve(false);
        return;
      }
      this.instance = new window.rive.Rive({
        src: ENGINE_CONFIG.riveAsset,
        canvas: this.canvas,
        autoplay: true,
        artboard: ENGINE_CONFIG.artboard,
        stateMachine: ENGINE_CONFIG.stateMachine,
        onLoad: () => {
          this.instance.resizeDrawingSurfaceToCanvas();
          this.canvas.hidden = false;
          this.fallbackCharacter.visible = false;
          this.status = "loaded";
          resolve(true);
        },
        onLoadError: () => {
          this.status = "asset-missing";
          resolve(false);
        }
      });
    });
  }

  resize() { this.instance?.resizeDrawingSurfaceToCanvas(); }
  playState(name) { this.requestedState = name; }
  destroy() { this.instance?.cleanup?.(); this.instance = null; }
}
