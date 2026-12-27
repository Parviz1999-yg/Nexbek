import { ENGINE_CONFIG } from "../core/config.js?v=scene002";

const TRIGGERS = new Set(["wake", "stumble", "fall", "recover", "cheer"]);
const BOOL_INPUTS = { walk: "isMoving", run: "isRunning", talk: "isTalking" };

export class RiveCharacter {
  constructor(canvas, fallbackCharacter) {
    Object.assign(this, {
      canvas, fallbackCharacter, instance: null, status: "fallback",
      requestedState: "idle", inputs: [], inputMap: new Map(),
      lastTrigger: "", blinkTrigger: null, blinkTimer: null,
      activeStateMachine: ""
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
          this.inputs = this.instance.stateMachineInputs?.(ENGINE_CONFIG.stateMachine) || [];
          this.inputMap = new Map(this.inputs.map((input) => [input.name, input]));

          console.info("NEXBEK: Rive fayli yuklandi.", {
            activeArtboard: this.instance.activeArtboard,
            requestedStateMachine: ENGINE_CONFIG.stateMachine,
            availableStateMachines: (artboard?.stateMachines || []).map((machine) => machine.name),
            activeStateMachine: this.activeStateMachine,
            stateMachineInputs: this.inputs.map((input) => ({ name: input.name, type: input.type })),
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
    this.status = "destroyed";
  }
}
