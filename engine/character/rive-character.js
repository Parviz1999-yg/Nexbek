import { ENGINE_CONFIG } from "../core/config.js";

const TRIGGERS = new Set(["wake", "stumble", "fall", "recover", "cheer"]);
const BOOL_INPUTS = { walk: "isMoving", run: "isRunning", talk: "isTalking" };

export class RiveCharacter {
  constructor(canvas, fallbackCharacter) {
    Object.assign(this, {
      canvas,
      fallbackCharacter,
      instance: null,
      status: "fallback",
      requestedState: "idle",
      inputs: [],
      inputMap: new Map(),
      lastTrigger: "",
      blinkTrigger: null,
      blinkTimer: null
    });
  }

  load() {
    return new Promise((resolve) => {
      if (!window.rive?.Rive) {
        this.status = "runtime-unavailable";
        console.error("NEXBEK: Rive runtime global topilmadi.");
        resolve(false);
        return;
      }

      try {
        this.instance = new window.rive.Rive({
          src: ENGINE_CONFIG.riveAsset,
          canvas: this.canvas,
          autoplay: true,
          autoBind: true,
          artboard: ENGINE_CONFIG.artboard,
          stateMachine: ENGINE_CONFIG.stateMachine,
          onLoad: () => {
            this.instance.resizeDrawingSurfaceToCanvas();

            // View Model Trigger: Rive Editor'dagi "blink" xususiyati.
            const viewModel = this.instance.viewModelInstance;
            if (viewModel) {
              try {
                this.blinkTrigger = viewModel.trigger("blink");
                if (this.blinkTrigger) this.startBlinkLoop();
                else console.warn('NEXBEK: View Model ichida "blink" Trigger topilmadi.');
              } catch (error) {
                console.warn('NEXBEK: "blink" Trigger ulanmadi:', error);
              }
            } else {
              console.warn("NEXBEK: avtomatik bog‘langan View Model Instance topilmadi. Rive eksportida Export Instance tekshirilsin.");
            }

            // Eski State Machine inputlari boshqa harakatlar uchun saqlanadi.
            this.inputs = this.instance.stateMachineInputs?.(ENGINE_CONFIG.stateMachine) || [];
            this.inputMap = new Map(this.inputs.map((input) => [input.name, input]));

            this.canvas.hidden = false;
            if (this.fallbackCharacter) this.fallbackCharacter.visible = false;
            this.status = "loaded";
            this.playState(this.requestedState);
            console.info("NEXBEK: Rive modeli muvaffaqiyatli yuklandi.");
            resolve(true);
          },
          onLoadError: (error) => {
            this.status = "asset-load-error";
            console.error("NEXBEK: .riv faylini Rive runtime o‘qiy olmadi:", error);
            resolve(false);
          }
        });
      } catch (error) {
        this.status = "initialization-error";
        console.error("NEXBEK: Rive ishga tushmadi:", error);
        resolve(false);
      }
    });
  }

  startBlinkLoop() {
    this.stopBlinkLoop();
    const scheduleNextBlink = () => {
      const delay = 2800 + Math.random() * 3700;
      this.blinkTimer = window.setTimeout(() => {
        if (this.status === "loaded" && this.blinkTrigger) {
          this.blinkTrigger.trigger();
        }
        scheduleNextBlink();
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
    if (this.status !== "loaded") return;

    for (const [state, inputName] of Object.entries(BOOL_INPUTS)) {
      const input = this.inputMap.get(inputName);
      if (input) input.value = name === state;
    }

    if (TRIGGERS.has(name) && this.lastTrigger !== name) {
      const trigger = this.inputMap.get(name);
      if (trigger?.fire) trigger.fire();
      this.lastTrigger = name;
    }
    if (!TRIGGERS.has(name)) this.lastTrigger = "";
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
  }
}
