import { ENGINE_CONFIG } from "../core/config.js";
const TRIGGERS=new Set(["wake","stumble","fall","recover","cheer"]);
const BOOL_INPUTS={walk:"isMoving",run:"isRunning",talk:"isTalking"};
export class RiveCharacter{
 constructor(canvas,fallbackCharacter){Object.assign(this,{canvas,fallbackCharacter,instance:null,status:"fallback",requestedState:"idle",inputs:[],inputMap:new Map(),lastTrigger:""});}
 load(){return new Promise(resolve=>{if(!window.rive?.Rive){this.status="runtime-unavailable";resolve(false);return;}
 this.instance=new window.rive.Rive({src:ENGINE_CONFIG.riveAsset,canvas:this.canvas,autoplay:true,artboard:ENGINE_CONFIG.artboard,stateMachine:ENGINE_CONFIG.stateMachine,
 onLoad:()=>{this.instance.resizeDrawingSurfaceToCanvas();this.inputs=this.instance.stateMachineInputs(ENGINE_CONFIG.stateMachine)||[];this.inputMap=new Map(this.inputs.map(input=>[input.name,input]));this.canvas.hidden=false;this.fallbackCharacter.visible=false;this.status="loaded";this.playState(this.requestedState);resolve(true);},
 onLoadError:()=>{this.status="asset-missing";resolve(false);}});});}
 playState(name){this.requestedState=name;if(this.status!=="loaded")return;
 for(const [state,inputName] of Object.entries(BOOL_INPUTS)){const input=this.inputMap.get(inputName);if(input)input.value=name===state;}
 if(TRIGGERS.has(name)&&this.lastTrigger!==name){const trigger=this.inputMap.get(name);if(trigger?.fire)trigger.fire();this.lastTrigger=name;}
 if(!TRIGGERS.has(name))this.lastTrigger="";
 }
 resize(){this.instance?.resizeDrawingSurfaceToCanvas();}
 destroy(){this.instance?.cleanup?.();this.instance=null;this.inputs=[];this.inputMap.clear();}
}
