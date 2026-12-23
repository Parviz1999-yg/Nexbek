(()=> {
'use strict';
const canvas=document.getElementById('cv');
if(!canvas) return;
const ctx=canvas.getContext('2d');
const W=720,H=1280,D=110;
const $=id=>document.getElementById(id);
const scenes=[
 {a:0,b:15,title:'🌌 Raqamli olam',line:'Bir kuni, raqamli olamda...',voice:'Raqamli olamning sokin bag‘rida, kichik bir robot asta-sekin uyg‘ona boshladi.',bg:['#ffe27c','#ffad64']},
 {a:15,b:35,title:'🤖 Uyg‘onish',line:'Hmm... Bu nima? 😯',voice:'NEXBEK: Hmm... Bu nima? Men qayerdaman? Atrofimdagi bu chiroqlar juda qiziq ekan.',bg:['#ff9b75','#ff6b83']},
 {a:35,b:50,title:'🌀 Sirli portal',line:'Voy! Bu qayerga olib boradi?',voice:'Uning qarshisida sirli portal paydo bo‘ldi. NEXBEK qiziqish bilan unga yaqinlashdi.',bg:['#a9a1ff','#69c7f4']},
 {a:50,b:75,title:'🌳 Yangi olam',line:'Bu tovushlar... ajoyib! 😍',voice:'NEXBEK: Bu tovushlar... juda ajoyib ekan! Shamol ham gapiradimi? Men bu olamni yaxshiroq bilmoqchiman.',bg:['#8ce0b2','#52b99a']},
 {a:75,b:100,title:'🦋 Kapalak bilan uchrashuv',line:'Sen ham raqamlimisan? 🥹',voice:'NEXBEK: Sen ham raqamlimisan? Yo‘qmi? Unda... sen bilan tanishsak bo‘ladimi?',bg:['#9bd5ff','#8a9cff']},
 {a:100,b:110,title:'⭐ Davomi bor...',line:'Bu hali boshlanishi edi! ✨',voice:'Ba’zan eng katta sarguzashtlar oddiy bir savoldan boshlanadi. NEXBEK uchun esa bu hali boshlanishi edi.',bg:['#e0a8ff','#9d8cff']}
];
let time=0,playing=false,lastFrame=0,raf=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,p)=>a+(b-a)*clamp(p,0,1);
const smooth=p=>{p=clamp(p,0,1);return p*p*(3-2*p)};
const pulse=(t,s=1)=>Math.sin(t*s);
function currentScene(){return Math.max(0,scenes.findIndex((s,i)=>time>=s.a&&(time<s.b||i===scenes.length-1)));}
function segment(a,b){return smooth((time-a)/(b-a));}
function setScene(){
 const i=currentScene(),s=scenes[i];
 $('sceneTitle').textContent=s.title;$('bubble').textContent=s.line;$('voice').textContent=s.voice;
 document.querySelectorAll('.scenes button').forEach((b,j)=>b.classList.toggle('active',i===j));
}
scenes.forEach((s,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+s.title.replace(/^\\S+ /,'');b.addEventListener('click',()=>seek(s.a));$('scenes').appendChild(b);});
function rounded(x,y,w,h,r,fill,stroke='#435575',lw=7){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();}
}
function background(scene,t){
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,scene.bg[0]);grad.addColorStop(1,scene.bg[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(W/2,H*.48);ctx.globalAlpha=.25;
 for(let i=0;i<20;i++){ctx.rotate(Math.PI/10);ctx.fillStyle=i%2?'#fff':'#fff9';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-30,-1000);ctx.lineTo(30,-1000);ctx.closePath();ctx.fill();}
 ctx.restore();
 for(let i=0;i<24;i++){const x=(i*139+t*(i%2?13:-7)+W*3)%W,y=(i*83+Math.sin(t*.7+i)*26)%H;ctx.fillStyle='#fff';ctx.globalAlpha=.35+.35*(.5+.5*Math.sin(t*2+i));ctx.beginPath();ctx.arc(x,y,2+i%4,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;
}
function drawGround(kind){
 ctx.fillStyle=kind==='digital'?'#55b77c':kind==='portal'?'#7884c7':'#438f69';
 ctx.beginPath();ctx.moveTo(0,930);ctx.quadraticCurveTo(150,850,340,930);ctx.quadraticCurveTo(540,1000,720,910);ctx.lineTo(720,1280);ctx.lineTo(0,1280);ctx.fill();
 if(kind==='nature'||kind==='forest'){
  for(let i=0;i<8;i++){const x=35+i*96;ctx.fillStyle=i%2?'#347e5e':'#3d986c';ctx.beginPath();ctx.arc(x,850,90,0,Math.PI*2);ctx.fill();ctx.fillRect(x-8,850,16,160);}
  for(let i=0;i<16;i++){ctx.fillStyle=i%2?'#fff9':'#f8ffbd';ctx.beginPath();ctx.arc((i*91+time*18)%W,350+(i*67)%490,4,0,7);ctx.fill();}
 }
}
function limb(x1,y1,x2,y2,width,metal='#9aabc0'){
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#435575';ctx.lineWidth=width+9;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 ctx.strokeStyle=metal;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 ctx.fillStyle='#eaf5ff';ctx.beginPath();ctx.arc(x2,y2,width*.52,0,Math.PI*2);ctx.fill();
}
function drawRobot(x,y,action,t){
 const gait=action==='walk'?Math.sin(t*8):action==='run'?Math.sin(t*15):0;
 const stride=action==='run'?46:action==='walk'?25:0;
 let bodyAngle=0,headTilt=0,bounce=0,armSwing=gait*.45,legL=gait*stride,legR=-gait*stride;
 let crouch=0,fall=0,armL=-.1,armR=.1;
 if(action==='idle')bounce=Math.sin(t*2.3)*3;
 if(action==='wake'){const p=segment(15,21);bounce=-12*Math.sin(p*Math.PI);armL=-.8*(1-p);armR=.8*(1-p);headTilt=-.12*(1-p);}
 if(action==='wonder'){headTilt=.13*Math.sin(t*2);armL=-.35;armR=.45;}
 if(action==='walk'){bounce=Math.abs(gait)*8;armL=armSwing;armR=-armSwing;}
 if(action==='run'){bounce=7+Math.abs(gait)*13;armL=armSwing*1.4;armR=-armSwing*1.4;bodyAngle=.08;}
 if(action==='stumble'){const p=segment(88,90);bodyAngle=lerp(.08,-.48,p);headTilt=-.2;armL=-1.5;armR=1.7;legL=-24;legR=44;bounce=-15;}
 if(action==='fall'){const p=segment(90,92);fall=smooth(p);bodyAngle=lerp(-.48,1.35,fall);headTilt=-.18;armL=-2.1;armR=2.0;crouch=fall*30;bounce=-20*fall;}
 if(action==='recover'){const p=segment(92,96);bodyAngle=lerp(1.35,0,smooth(p));crouch=lerp(30,0,smooth(p));armL=lerp(-1.7,-.2,p);armR=lerp(1.7,.2,p);bounce=-8*Math.sin(p*Math.PI);}
 if(action==='cheer'){bounce=Math.abs(Math.sin(t*6))*18;armL=-2.1;armR=2.1;legL=-12;legR=12;}
 ctx.save();ctx.translate(x,y+bounce);ctx.rotate(bodyAngle);
 // shadow follows the body
 ctx.fillStyle='#26345b30';ctx.beginPath();ctx.ellipse(0,214,125,23,0,0,7);ctx.fill();
 const metal=ctx.createLinearGradient(-110,0,110,0);metal.addColorStop(0,'#8293a9');metal.addColorStop(.28,'#f8fcff');metal.addColorStop(.62,'#bdcbd9');metal.addColorStop(1,'#71849e');
 // legs with articulated knee joints
 const hipY=115+crouch*.35;
 const kneeLX=-49+legL*.42,kneeRX=49+legR*.42;
 const footLX=-60+legL,footRX=60+legR;
 limb(-38,hipY,kneeLX,165+crouch*.4,22);
 limb(kneeLX,165+crouch*.4,footLX,205+crouch,23);
 limb(38,hipY,kneeRX,165+crouch*.4,22);
 limb(kneeRX,165+crouch*.4,footRX,205+crouch,23);
 // feet
 ctx.fillStyle='#dce7f2';rounded(footLX-28,192+crouch,57,28,13,'#dce7f2');
 rounded(footRX-28,192+crouch,57,28,13,'#dce7f2');
 // arms behind torso; elbow positions respond to action
 const lElbowX=-120+Math.sin(armL)*18,lElbowY=42+Math.cos(armL)*25;
 const rElbowX=120-Math.sin(armR)*18,rElbowY=42+Math.cos(armR)*25;
 limb(-76,15,lElbowX,lElbowY,24);limb(lElbowX,lElbowY,lElbowX+Math.cos(armL)*36,lElbowY+Math.sin(armL)*48,22);
 limb(76,15,rElbowX,rElbowY,24);limb(rElbowX,rElbowY,rElbowX-Math.cos(armR)*36,rElbowY+Math.sin(armR)*48,22);
 // torso
 rounded(-86,-5,172,150,48,metal);
 rounded(-52,38,104,68,20,'#263b62','#52678a',4);
 ctx.fillStyle='#8ff1ff';ctx.font='1000 32px system-ui';ctx.textAlign='center';ctx.fillText('NEX',0,83);
 // neck
 ctx.fillStyle='#8c9eb4';ctx.fillRect(-24,-26,48,30);
 // head
 ctx.save();ctx.translate(0,-98);ctx.rotate(headTilt);
 rounded(-112,-94,224,180,60,metal);
 rounded(-92,-75,184,135,45,'#243b5b','#435575',5);
 const blink=(Math.sin(t*2.7+1.1)>.985)?3:22;
 const eyeY=action==='sleep'?4:action==='fall'?16:blink;
 ctx.fillStyle='#7ceaff';ctx.shadowColor='#55dfff';ctx.shadowBlur=19;
 if(action==='wonder'||action==='stumble'){ctx.beginPath();ctx.arc(-42,-20,15,0,7);ctx.arc(42,-20,15,0,7);ctx.fill();}
 else {ctx.beginPath();ctx.ellipse(-42,-20,14,eyeY,0,0,7);ctx.ellipse(42,-20,14,eyeY,0,0,7);ctx.fill();}
 ctx.shadowBlur=0;ctx.strokeStyle='#8ceaff';ctx.lineWidth=7;ctx.lineCap='round';
 if(action==='sleep'){ctx.beginPath();ctx.moveTo(-25,28);ctx.quadraticCurveTo(0,17,25,28);ctx.stroke();}
 else if(action==='stumble'||action==='fall'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,34,10,0,7);ctx.fill();}
 else {ctx.beginPath();ctx.moveTo(-20,32);ctx.quadraticCurveTo(0,49,20,32);ctx.stroke();}
 ctx.restore();ctx.restore();
}
function butterfly(x,y,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*7)*.16);
 const flap=Math.abs(Math.sin(t*13))*.75+.2;
 ctx.fillStyle='#ff69b4';ctx.beginPath();ctx.ellipse(-17,0,19,27, -.4,0,7);ctx.ellipse(17,0,19,27,.4,0,7);ctx.fill();
 ctx.fillStyle='#fff3a5';ctx.beginPath();ctx.ellipse(-14,-17,10,14,-.4,0,7);ctx.ellipse(14,-17,10,14,.4,0,7);ctx.fill();
 ctx.strokeStyle='#39476b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(0,17);ctx.stroke();
 ctx.restore();
}
function draw(){
 const i=currentScene(),s=scenes[i],t=time;
 background(s,t);
 if(i<2)drawGround('digital');else if(i===2)drawGround('portal');else drawGround('nature');
 if(i===2){
  ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=42;ctx.strokeStyle='#fff';ctx.lineWidth=17;ctx.beginPath();ctx.ellipse(360,610,145,290,0,0,7);ctx.stroke();ctx.restore();
  ctx.fillStyle='#fff8';ctx.beginPath();ctx.ellipse(360,610,125,270,0,0,7);ctx.fill();
 }
 if(i===3){ctx.font='58px serif';ctx.fillText('🍃',90+Math.sin(t)*25,660);ctx.fillText('🌼',550,840);}
 // Movement is timeline-driven: approach, walk, run, stumble, fall, recover.
 let x=360,y=900,action='idle';
 if(t<15){action='idle';}
 else if(t<22){action='wake';}
 else if(t<35){action='wonder';}
 else if(t<43){action='walk';x=lerp(360,470,segment(35,43));}
 else if(t<50){action='wonder';x=470;}
 else if(t<76){action='walk';x=lerp(210,410,segment(50,76));}
 else if(t<85){action='walk';x=lerp(410,490,segment(76,85));}
 else if(t<88){action='run';x=lerp(490,565,segment(85,88));}
 else if(t<90){action='stumble';x=565;}
 else if(t<92){action='fall';x=565;y=925;}
 else if(t<96){action='recover';x=565;y=925;}
 else if(t<100){action='wonder';x=540;}
 else {action='cheer';x=360;}
 drawRobot(x,y,action,t);
 if(i>=4){
  const bx=t<85?500+Math.sin(t*2)*32:lerp(500,650,segment(85,89));
  const by=580+Math.cos(t*2.3)*48;
  butterfly(bx,by,t);
  if(i===4){ctx.font='48px serif';ctx.fillText('💗',bx+38,by-55);}
 }
 if(i===5){for(let j=0;j<32;j++){const px=(j*97+t*30)%W,py=(j*57+t*45)%H;ctx.font='30px serif';ctx.fillText(['✨','🎉','⭐','💫'][j%4],px,py);}}
 ctx.font='62px serif';ctx.textAlign='right';ctx.fillText(s.title.split(' ')[0],660,1140);
}
function update(){
 $('time').textContent='0'+Math.floor(time/60)+':'+('0'+Math.floor(time%60)).slice(-2)+' / 01:50';
 $('fill').style.width=(time/D*100)+'%';
}
function seek(v){time=clamp(v,0,D);setScene();draw();update();}
function frame(now){
 if(!playing)return;
 if(!lastFrame)lastFrame=now;
 time+=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
 if(time>=D){time=D;playing=false;$('play').textContent='▶ QAYTA IJRO';$('state').textContent='Yakunlandi';}
 setScene();draw();update();
 if(playing)raf=requestAnimationFrame(frame);
}
$('play').addEventListener('click',()=>{
 if(time>=D)time=0;
 playing=!playing;$('play').textContent=playing?'Ⅱ PAUZA':'▶ DAVOM ETISH';
 $('state').textContent=playing?'Ijro etilmoqda':'Pauza';lastFrame=0;
 if(playing)raf=requestAnimationFrame(frame);else cancelAnimationFrame(raf);
});
$('restart').addEventListener('click',()=>{playing=false;cancelAnimationFrame(raf);$('play').textContent='▶ BOSHLASH';$('state').textContent='Tayyor';seek(0);});
$('prev').addEventListener('click',()=>seek(time-5));
$('next').addEventListener('click',()=>seek(time+5));
setScene();draw();update();
})();