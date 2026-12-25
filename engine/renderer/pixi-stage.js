import { Application, Container, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.mjs";
import { ENGINE_CONFIG, COLORS } from "../core/config.js";
const part=(x,y,w,h,r=16)=>{const g=new Graphics();g.roundRect(-w/2,0,w,h,r).fill(COLORS.silver).stroke({color:COLORS.ink,width:6});g.position.set(x,y);return g;};
function createFallbackRobot(){
 const root=new Container(),shadow=new Graphics().ellipse(0,0,112,18).fill({color:COLORS.ink,alpha:.2});shadow.y=210;root.addChild(shadow);
 const leftLeg=part(-40,105,25,92),rightLeg=part(40,105,25,92);leftLeg.pivot.set(0,9);rightLeg.pivot.set(0,9);root.addChild(leftLeg,rightLeg);
 const leftArm=part(-78,5,24,82),rightArm=part(78,5,24,82);leftArm.pivot.set(0,9);rightArm.pivot.set(0,9);root.addChild(leftArm,rightArm);
 const torso=new Graphics().roundRect(-82,-5,164,145,44).fill(COLORS.silver).stroke({color:COLORS.ink,width:7});
 const chest=new Graphics().roundRect(-50,35,100,65,18).fill(COLORS.chest).stroke({color:0x52678a,width:4});
 const emblem=new Graphics().roundRect(-28,51,56,28,7).fill(COLORS.blue);root.addChild(torso,chest,emblem);
 const head=new Container(),shell=new Graphics().roundRect(-108,-90,216,178,56).fill(0xf8fcff).stroke({color:COLORS.ink,width:7}),face=new Graphics().roundRect(-89,-71,178,137,42).fill(0x243b5b).stroke({color:0x435575,width:5});
 const leftEye=new Container(),rightEye=new Container();for(const [eye,x] of [[leftEye,-38],[rightEye,38]]){eye.position.set(x,-18);eye.addChild(new Graphics().ellipse(0,0,15,24).fill(COLORS.blue));eye.addChild(new Graphics().ellipse(-5,-9,5,7).fill(0xffffff));}
 const mouth=new Graphics().moveTo(-18,29).quadraticCurveTo(0,44,18,29).stroke({color:COLORS.blue,width:5,cap:"round"});
 head.addChild(shell,face,leftEye,rightEye,mouth);head.position.set(0,-100);root.addChild(head);
 root.userData={leftArm,rightArm,leftLeg,rightLeg,head,shadow,leftEye,rightEye,mouth};return root;
}
export class PixiStage{
 constructor(host){Object.assign(this,{host,app:null,character:null,background:null,time:0,sceneIndex:0,motionState:"idle",stateElapsed:0});}
 async init(){this.app=new Application();await this.app.init({width:ENGINE_CONFIG.width,height:ENGINE_CONFIG.height,backgroundAlpha:0,antialias:true,autoDensity:true,resolution:Math.min(window.devicePixelRatio||1,2)});this.app.canvas.className="pixi-canvas";this.host.appendChild(this.app.canvas);this.background=new Graphics();this.app.stage.addChild(this.background);this.character=createFallbackRobot();this.character.position.set(360,890);this.app.stage.addChild(this.character);this.app.ticker.add(()=>this.renderFrame());return this;}
 setTime(seconds,sceneIndex,motionState="idle",stateElapsed=0){Object.assign(this,{time:seconds,sceneIndex,motionState,stateElapsed});}
 renderFrame(){
  if(!this.app)return;const t=this.time,s=this.motionState,e=this.stateElapsed,p=this.character.userData;
  const palettes=[[0xffe27c,0xffad64],[0xff9b75,0xff6b83],[0xa9a1ff,0x69c7f4],[0x8ce0b2,0x52b99a],[0x9bd5ff,0x8a9cff],[0xe0a8ff,0x9d8cff]],colors=palettes[this.sceneIndex]||palettes[0];
  this.background.clear().rect(0,0,720,1280).fill(colors[0]).rect(0,760,720,520).fill(colors[1]);
  const fast=s==="run",gait=Math.sin(e*(fast?15:8));let stride=0,bounce=Math.sin(t*2.2)*2,arm=0,tilt=0,headTilt=0;
  if(s==="wake"){const q=Math.min(1,e/7);bounce=12*(1-q);tilt=-.08*(1-q);arm=-.18*q;}
  if(s==="walk"||fast){stride=gait*(fast?.85:.48);bounce=(fast?8:3)+Math.abs(gait)*(fast?13:7);arm=stride*(fast?1.4:.85);tilt=fast?.08:.025;}
  if(s==="stumble"){const q=Math.sin(e*5);stride=-.35+q*.22;arm=q*.9;tilt=.18+q*.12;bounce=7;}
  if(s==="wonder"){headTilt=Math.sin(t*2.1)*.12;arm=-.25;tilt=Math.sin(t*1.5)*.025;}
  if(s==="fall"){const q=Math.min(1,e/2);tilt=q*1.2;bounce=20*q;arm=.8*q;}
  if(s==="recover"){const q=Math.min(1,e/4);tilt=1.2*(1-q);bounce=18*(1-q);arm=-.4*(1-q);}
  if(s==="cheer"){bounce=Math.abs(Math.sin(t*6))*18;arm=1.1;}
  p.leftArm.rotation=-arm-(s==="cheer"?1.1:0);p.rightArm.rotation=arm+(s==="cheer"?1.1:0);p.leftLeg.rotation=stride;p.rightLeg.rotation=-stride;p.head.rotation=headTilt+(s==="stumble"?-.1:0);p.shadow.scale.x=fast?.72:s==="fall"?.68:1;
  const blink=(Math.sin(t*1.7)>.985||(s==="wake"&&e<1.2))?.12:1;p.leftEye.scale.y=blink;p.rightEye.scale.y=blink;p.mouth.clear();
  if(s==="wonder"||s==="wake")p.mouth.ellipse(0,32,8,10).stroke({color:COLORS.blue,width:5});else p.mouth.moveTo(-18,29).quadraticCurveTo(0,s==="cheer"?52:44,18,29).stroke({color:COLORS.blue,width:5,cap:"round"});
  this.character.y=890+bounce;this.character.rotation=tilt;let x=360;if(t>=35&&t<50)x=360+(t-35)/15*100;else if(t>=50&&t<85)x=210+(t-50)/35*280;else if(t>=85&&t<90)x=490+(t-85)/5*75;this.character.x=x;
 }
 destroy(){this.app?.destroy(true);this.app=null;}
}
