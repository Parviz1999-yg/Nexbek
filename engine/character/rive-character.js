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

      let settled = false;
      let retriedWithoutNamedArtboard = false;

      const fail = (error) => {
        if (settled) return;
        settled = true;
        this.status = "asset-load-error";
        console.error("NEXBEK: Rive fayli yuklanmadi.", {
          asset: ENGINE_CONFIG.riveAsset,
          requestedArtboard: ENGINE_CONFIG.artboard,
          requestedStateMachine: ENGINE_CONFIG.stateMachine,
          error
        });
        resolve(false);
      };

      const initializeLoadedFile = () => {
        if (settled) return;
        try {
          this.instance.resizeDrawingSurfaceToCanvas();

          const contents = this.instance.contents;
          console.info("NEXBEK: Rive fayli yuklandi.", {
            activeArtboard: this.instance.activeArtboard,
            artboards: contents?.artboards?.map((item) => ({
              name: item.name,
              stateMachines: item.stateMachines?.map((machine) => machine.name)
            })) || []
          });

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
            console.warn("NEXBEK: View Model Instance topilmadi; blink avtomatik ishlamaydi.");
          }

          this.inputs = this.instance.stateMachineInputs?.(ENGINE_CONFIG.stateMachine) || [];
          this.inputMap = new Map(this.inputs.map((input) => [input.name, input]));
          console.info("NEXBEK: State Machine inputlari:", [...this.inputMap.keys()]);

          this.canvas.hidden = false;
          if (this.fallbackCharacter) this.fallbackCharacter.visible = false;
          this.status = "loaded";
          this.playState(this.requestedState);
          console.info("NEXBEK: Rive modeli muvaffaqiyatli ishga tushdi.");
          settled = true;
          resolve(true);
        } catch (error) {
          fail(error);
        }
      };

      const createInstance = (useNamedArtboard) => {
        const options = {
          src: ENGINE_CONFIG.riveAsset,
          canvas: this.canvas,
          autoplay: true,
          autoBind: true,
          stateMachine: ENGINE_CONFIG.stateMachine,
          onLoad: initializeLoadedFile,
          onLoadError: (error) => {
            // Birinchi urinishda nomlangan artboard ishlamasa, faylning default/first artboardini sinaymiz.
            if (useNamedArtboard && !retriedWithoutNamedArtboard && !settled) {
              retriedWithoutNamedArtboard = true;
              console.warn(
                'NEXBEK: "' + ENGINE_CONFIG.artboard +
                '" Artboard nomi bilan yuklash amalga oshmadi. Default Artboard sinab ko‘rilmoqda.',
                error
              );
              this.instance?.cleanup?.();
              this.instance = null;
              createInstance(false);
              return;
            }
            fail(error);
          }
        };

        if (useNamedArtboard) options.artboard = ENGINE_CONFIG.artboard;

        try {
          this.instance = new window.rive.Rive(options);
        } catch (error) {
          if (useNamedArtboard && !retriedWithoutNamedArtboard) {
            retriedWithoutNamedArtboard = true;
            createInstance(false);
          } else {
            fail(error);
          }
        }
      };

      createInstance(true);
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
    this.status = "destroyed";
  }
}
