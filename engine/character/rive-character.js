import { ENGINE_CONFIG } from "../core/config.js?v=scene003";

const TRIGGERS = new Set(["wake", "stumble", "fall", "recover", "cheer"]);
const BOOL_INPUTS = { walk: "isMoving", run: "isRunning", talk: "isTalking" };

export class RiveCharacter {
  constructor(canvas, fallbackCharacter) {
    Object.assign(this, {
      canvas, fallbackCharacter, instance: null, status: "fallback",
      requestedState: "idle", inputs: [], inputMap: new Map(),
      lastTrigger: "", blinkTrigger: null, blinkTimer: null,
      activeStateMachine: "", animationNames: [], idleAnimationName: "", activeTimeline: "",
      activeMotion: "idle"
    });
  }

  load() {
    return new Promise((resolve) => {
      if (!window.rive?.Rive) {
        this.status = "runtime-unavailable";
        this.canvas.hidden = true;
        console.error("NEXBEK: Rive runtime global topilmadi.");
        resolve(false);
        return;
      }

      let settled = false;
      const fail = (error) => {
        if (settled) return;
        settled = true;
        this.status = "asset-load-error";
        this.canvas.hidden = true;
        if (this.fallbackCharacter) this.fallbackCharacter.visible = false;
        console.error("NEXBEK: Rive yuklash xatosi.", {
          asset: ENGINE_CONFIG.riveAsset,
          requestedArtboard: ENGINE_CONFIG.artboard,
          requestedStateMachine: ENGINE_CONFIG.stateMachine,
          error
        });
        resolve(false);
      };

      const finish = () => {
        if (settled || !this.instance) return;
        try {
          this.canvas.hidden = false;
          this.canvas.style.background = "transparent";
          this.canvas.style.backgroundColor = "transparent";
          this.instance.resizeDrawingSurfaceToCanvas();

          const contents = this.instance.contents;
          const artboard = (contents?.artboards || []).find(
            (item) => item.name === ENGINE_CONFIG.artboard
          );
          this.activeStateMachine = ENGINE_CONFIG.stateMachine;
          this.animationNames = this.instance.animationNames || artboard?.animations || [];
          this.idleAnimationName = this.animationNames.find((name) => /tinch|idle|rest|breath/i.test(name)) || "";
          this.inputs = this.instance.stateMachineInputs?.(ENGINE_CONFIG.stateMachine) || [];
          this.inputMap = new Map(this.inputs.map((input) => [input.name, input]));

          console.info("NEXBEK: Rive fayli yuklandi.", {
            activeArtboard: this.instance.activeArtboard,
            requestedStateMachine: ENGINE_CONFIG.stateMachine,
            availableStateMachines: (artboard?.stateMachines || []).map((machine) => machine.name),
            artboardDiagnostics: (contents?.artboards || []).map((item) => ({
              name: item.name,
              animations: item.animations || [],
              stateMachines: (item.stateMachines || []).map((machine) => machine.name)
            })),
            activeStateMachine: this.activeStateMachine,
            stateMachineInputs: this.inputs.map((input) => ({ name: input.name, type: input.type })),
            animationNames: this.animationNames,
            selectedIdleAnimation: this.idleAnimationName || null,
            artboards: (contents?.artboards || []).map((item) => item.name)
          });

          const viewModel = this.instance.viewModelInstance;
          if (viewModel) {
            try {
              this.blinkTrigger = viewModel.trigger("blink");
              if (this.blinkTrigger) {
                this.startBlinkLoop();
                console.info('NEXBEK: "blink" Trigger ulandi.');
              } else {
                console.warn('NEXBEK: View Model ichida "blink" Trigger topilmadi.');
              }
            } catch (error) {
              console.warn('NEXBEK: "blink" Trigger ulanmadi:', error);
            }
          } else {
            console.warn("NEXBEK: View Model Instance topilmadi; blink avtomatik ishlamaydi.");
          }

          if (this.fallbackCharacter) this.fallbackCharacter.visible = false;
          this.status = "loaded";
          requestAnimationFrame(() => {
            if (this.instance && this.status === "loaded") {
              this.instance.resizeDrawingSurfaceToCanvas();
              this.instance.drawFrame?.();
            }
          });
          this.instance.play(ENGINE_CONFIG.stateMachine);
          this.playState(this.requestedState);
          this.updateMotion(this.requestedState, 0, 0);
          console.info("NEXBEK: Rive modeli muvaffaqiyatli ishga tushdi.");
          settled = true;
          resolve(true);
        } catch (error) {
          fail(error);
        }
      };

      this.canvas.hidden = true;
      this.canvas.style.background = "transparent";
      this.canvas.style.backgroundColor = "transparent";
      const layout = window.rive.Layout && window.rive.Fit && window.rive.Alignment
        ? new window.rive.Layout({
            fit: window.rive.Fit.Contain,
            alignment: window.rive.Alignment.Center
          })
        : undefined;

      this.instance = new window.rive.Rive({
        src: ENGINE_CONFIG.riveAsset,
        canvas: this.canvas,
        autoplay: false,
        autoBind: true,
        artboard: ENGINE_CONFIG.artboard,
        stateMachine: ENGINE_CONFIG.stateMachine,
        layout,
        useOffscreenRenderer: true,
        onLoad: finish,
        onLoadError: fail
      });
    });
  }

  startBlinkLoop() {
    this.stopBlinkLoop();
    const scheduleNextBlink = () => {
      const delay = 3200 + Math.random() * 3300;
      this.blinkTimer = window.setTimeout(() => {
        if (this.status === "loaded" && this.blinkTrigger) this.blinkTrigger.trigger();
        if (this.status === "loaded") scheduleNextBlink();
      }, delay);
    };
    scheduleNextBlink();
  }

  stopBlinkLoop() {
    if (this.blinkTimer !== null) {
      window.clearTimeout(this.blinkTimer);
      this.blinkTimer = null;
    }
  }

  playState(name) {
    this.requestedState = name;
    if (this.status !== "loaded" || !this.activeStateMachine) return;

    for (const [state, inputName] of Object.entries(BOOL_INPUTS)) {
      const input = this.inputMap.get(inputName);
      if (input) input.value = name === state;
    }

    if (TRIGGERS.has(name) && this.lastTrigger !== name) {
      const trigger = this.inputMap.get(name);
      if (trigger?.fire) trigger.fire();
      else if (trigger?.trigger) trigger.trigger();
      this.lastTrigger = name;
    }
    if (!TRIGGERS.has(name)) this.lastTrigger = "";
  }

  updateMotion(name, elapsed = 0, episodeTime = 0) {
    if (this.status !== "loaded") return;
    this.playState(name);
    const isIdle = name === "idle";
    if (isIdle) {
      if (this.activeTimeline !== this.idleAnimationName && this.idleAnimationName) {
        if (this.activeTimeline) this.instance.stop(this.activeTimeline);
        this.instance.play(this.idleAnimationName);
        this.activeTimeline = this.idleAnimationName;
      }
    } else if (this.activeTimeline) {
      this.instance.stop(this.activeTimeline);
      this.activeTimeline = "";
    }

    this.activeMotion = name;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    let x = 0, y = 0, rotate = 0, scale = 1;
    const wave = Math.sin(episodeTime * 2.4);
    if (name === "wake") {
      const q = clamp(elapsed / 3);
      y = 12 * (1 - q);
      rotate = -1.8 * (1 - q);
      scale = 0.985 + q * 0.015;
    } else if (name === "wonder") {
      rotate = wave * 2.2;
      y = Math.sin(episodeTime * 3.2) * 2;
    } else if (name === "walk" || name === "run") {
      const speed = name === "run" ? 13 : 7;
      const amplitude = name === "run" ? 9 : 4;
      y = Math.abs(Math.sin(elapsed * speed)) * amplitude;
      rotate = Math.sin(elapsed * speed / 2) * (name === "run" ? 2.4 : 1.1);
      x = Math.min(78, Math.max(-78, (episodeTime - 50) * (name === "run" ? 3 : 1.2)));
    } else if (name === "stumble") {
      y = Math.abs(Math.sin(elapsed * 9)) * 13;
      rotate = 7 + Math.sin(elapsed * 8) * 5;
      x = 10;
    } else if (name === "fall") {
      const q = clamp(elapsed / 1.6);
      y = 92 * q;
      rotate = 82 * q;
      scale = 1 - 0.035 * q;
    } else if (name === "recover") {
      const q = clamp(elapsed / 2.5);
      y = 92 * (1 - q);
      rotate = 82 * (1 - q);
    } else if (name === "cheer") {
      y = -Math.abs(Math.sin(episodeTime * 6)) * 15;
      rotate = Math.sin(episodeTime * 4) * 2;
    }
    this.canvas.style.transformOrigin = "50% 72%";
    this.canvas.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rotate}deg) scale(${scale})`;
  }

  resize() {
    this.instance?.resizeDrawingSurfaceToCanvas();
  }

  destroy() {
    this.stopBlinkLoop();
    this.instance?.cleanup?.();
    this.instance = null;
    this.inputs = [];
    this.inputMap.clear();
    this.blinkTrigger = null;
    this.activeStateMachine = "";
    this.animationNames = [];
    this.idleAnimationName = "";
    this.activeTimeline = "";
    this.canvas.style.transform = "";
    this.status = "destroyed";
  }
}
