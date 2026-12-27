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
      blinkTimer: null,
      activeStateMachine: ""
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

      const fail = (stage, error) => {
        if (settled) return;
        settled = true;
        this.status = "asset-load-error";
        console.error("NEXBEK: Rive yuklash xatosi (" + stage + ").", {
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
          this.instance.resizeDrawingSurfaceToCanvas();

          const contents = this.instance.contents;
          console.info("NEXBEK: Rive fayli yuklandi.", {
            activeArtboard: this.instance.activeArtboard,
            artboards: (contents?.artboards || []).map((artboard) => ({
              name: artboard.name,
              animations: artboard.animations || [],
              stateMachines: (artboard.stateMachines || []).map((machine) => ({
                name: machine.name,
                inputs: machine.inputs || []
              }))
            }))
          });

          const machineNames = (this.instance.stateMachineNames || []);
          this.activeStateMachine = machineNames.includes(ENGINE_CONFIG.stateMachine)
            ? ENGINE_CONFIG.stateMachine
            : "";

          if (this.activeStateMachine) {
            this.inputs = this.instance.stateMachineInputs?.(this.activeStateMachine) || [];
            this.inputMap = new Map(this.inputs.map((input) => [input.name, input]));
            console.info("NEXBEK: State Machine inputlari:", this.inputs.map((input) => ({
              name: input.name,
              type: input.type
            })));
          } else {
            console.warn("NEXBEK: Tanlangan Artboardda so‘ralgan State Machine topilmadi.", {
              requested: ENGINE_CONFIG.stateMachine,
              available: machineNames
            });
          }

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

          this.canvas.hidden = false;
          if (this.fallbackCharacter) this.fallbackCharacter.visible = false;
          this.status = "loaded";
          this.playState(this.requestedState);
          console.info("NEXBEK: Rive modeli muvaffaqiyatli ishga tushdi.");
          settled = true;
          resolve(true);
        } catch (error) {
          fail("finalize", error);
        }
      };

      // Avval Artboard nomini bermasdan faylni ochamiz. Shu yo‘l bilan
      // runtime fayldagi haqiqiy Artboard/State Machine nomlarini qaytaradi.
      const probe = new window.rive.Rive({
        src: ENGINE_CONFIG.riveAsset,
        canvas: this.canvas,
        autoplay: false,
        autoBind: true,
        onLoad: () => {
          if (settled) return;
          const artboards = this.instance?.contents?.artboards || [];
          const requestedArtboard = artboards.find(
            (item) => item.name === ENGINE_CONFIG.artboard
          );
          const selectedArtboard = requestedArtboard || artboards[0];

          if (!selectedArtboard) {
            fail("inspection", new Error("Faylda Artboard topilmadi."));
            return;
          }

          const machines = selectedArtboard.stateMachines || [];
          const requestedMachine = machines.find(
            (item) => item.name === ENGINE_CONFIG.stateMachine
          );
          console.info("NEXBEK: Artboard tekshiruvi:", {
            requestedArtboard: ENGINE_CONFIG.artboard,
            selectedArtboard: selectedArtboard.name,
            requestedStateMachine: ENGINE_CONFIG.stateMachine,
            availableStateMachines: machines.map((item) => item.name),
            selectedStateMachine: requestedMachine?.name || null
          });

          probe.cleanup?.();
          this.instance = new window.rive.Rive({
            src: ENGINE_CONFIG.riveAsset,
            canvas: this.canvas,
            autoplay: true,
            autoBind: true,
            artboard: selectedArtboard.name,
            ...(requestedMachine ? { stateMachine: requestedMachine.name } : {}),
            onLoad: finish,
            onLoadError: (error) => fail("final-load", error)
          });
        },
        onLoadError: (error) => fail("file-probe", error)
      });
      this.instance = probe;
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
    if (this.status !== "loaded" || !this.activeStateMachine) return;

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
    this.activeStateMachine = "";
    this.status = "destroyed";
  }
}
