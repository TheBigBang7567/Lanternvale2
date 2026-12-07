import './style.css';
import { Engine, Scene, Vector3, Color3, Color4, ArcRotateCamera, HemisphericLight, DirectionalLight, PointLight, MeshBuilder, StandardMaterial, TransformNode, SceneLoader, ShadowGenerator, GlowLayer } from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import heroUrl from '../Assets/_Project/Art/Characters/KayKit/Adventurers/Rogue_Hooded.glb?url';
import enemyUrl from '../Assets/_Project/Art/Enemies/KayKit/Skeletons/Skeleton_Warrior.glb?url';
import { CounterWindow, profiles, canParry, judgmentEligible } from './combat.js';
const $ = id => document.getElementById(id);
const canvas = $('game');
const engine = new Engine(canvas, true, { stencil: true });
engine.setHardwareScalingLevel(Math.min(window.devicePixelRatio || 1, 1.8) === 1 ? 1 : .8);
const scene = new Scene(engine);
scene.clearColor = new Color4(.035,.07,.09,1);
scene.fogMode = Scene.FOGMODE_EXP2; scene.fogDensity = .027; scene.fogColor = new Color3(.06,.12,.15);
const camera = new ArcRotateCamera('camera', -Math.PI/2, 1.12, 8, new Vector3(0,1,0), scene);
camera.lowerRadiusLimit = 4; camera.upperRadiusLimit = 13; camera.lowerBetaLimit = .35; camera.upperBetaLimit = 1.4;
camera.attachControl(canvas,true); camera.inputs.attached.pointers.buttons = [2]; camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
camera.wheelPrecision = 35; camera.panningSensibility = 0;
const ambient = new HemisphericLight('moon ambient',new Vector3(0,1,0),scene); ambient.intensity=.65; ambient.diffuse=new Color3(.43,.62,.73); ambient.groundColor=new Color3(.12,.17,.19);
const moon = new DirectionalLight('moon',new Vector3(-.4,-1,.4),scene); moon.position.set(12,25,-10); moon.intensity=1.1; moon.diffuse=new Color3(.56,.72,.83);
const shadows = new ShadowGenerator(1024,moon); shadows.useBlurExponentialShadowMap=true; shadows.blurKernel=20;
new GlowLayer('lantern bloom',scene,{blurKernelSize:40}).intensity=.5;
function material(name,color,emissive){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=new Color3(.03,.03,.03);if(emissive)m.emissiveColor=Color3.FromHexString(emissive);return m;}
const groundMat=material('wet slate','#263b3c'),rockMat=material('old stone','#34464a'),woodMat=material('blackened timber','#26312f'),goldMat=material('lantern gold','#b48645','#efac48');
const floor=MeshBuilder.CreateGround('crossing',{width:70,height:70,subdivisions:1},scene);floor.material=groundMat;floor.receiveShadows=true;
function box(name,pos,size,mat){const m=MeshBuilder.CreateBox(name,{width:size[0],height:size[1],depth:size[2]},scene);m.position.copyFromFloats(...pos);m.material=mat;m.receiveShadows=true;shadows.addShadowCaster(m);return m;}
// Deterministic scenery; boundary collision is handled by the arena radius.
let seed=71;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let i=0;i<40;i++){const angle=random()*Math.PI*2,r=12+random()*21;const x=Math.cos(angle)*r,z=Math.sin(angle)*r;const h=5+random()*6;const trunk=MeshBuilder.CreateCylinder('ancient trunk',{height:h,diameterTop:.25,diameterBottom:.8,tessellation:5},scene);trunk.position.set(x,h/2,z);trunk.material=woodMat;shadows.addShadowCaster(trunk);for(let n=0;n<2;n++){const crown=MeshBuilder.CreateCylinder('pine silhouette',{height:4,diameterTop:0,diameterBottom:4-n,tessellation:6},scene);crown.position.set(x,h-1+n*1.5,z);crown.material=woodMat;}}
for(let i=0;i<28;i++){let z=(i%14)*1.2-7.5,x=i<14?-1.3:1.3;const tile=box('broken path',[x,.035,z],[2.3,.08,1.08],rockMat);tile.rotation.y=(random()-.5)*.14;}
for(const side of [-1,1])for(let i=0;i<5;i++){box('ruined wall',[side*10, .6,i*2.6-5],[1,1.2,2.4],rockMat);}
for(const [x,z] of [[-4,-5],[4,4],[-5,6],[5,-6]]){box('lantern post',[x,1,z],[.15,2,.15],woodMat);box('lantern chamber',[x,2.1,z],[.28,.4,.28],goldMat);const light=new PointLight('wayside flame',new Vector3(x,2.1,z),scene);light.diffuse=new Color3(1,.59,.2);light.intensity=3;light.range=8;}
const ringMat=material('counter glow','#ca9a46','#e4b558');ringMat.alpha=.75;
const ring=MeshBuilder.CreateTorus('parry aura',{diameter:1.9,thickness:.04,tessellation:48},scene);ring.material=ringMat;ring.isVisible=false;
const impactOrb=MeshBuilder.CreateSphere('lantern pulse',{diameter:1,segments:12},scene);impactOrb.material=goldMat;impactOrb.isVisible=false;
let player,foe,time=0,started=false,paused=false,hp=100,enemyHp=100,power=100,enemyPhase='approach',enemyUntil=0,parryUntil=0,recoveryUntil=0,dodgeUntil=0,busyUntil=0,nextStrike=0,vulnerableUntil=0,attack=null,execution=null,noticeUntil=0,pulseUntil=0,boss=false,currentWeapon='daggers',enemyFlash=0,deadShown=false;
const counter=new CounterWindow(),keys=new Set();
let freezeUntil=0, audio;
function sound(frequency=520){
 try { if(!audio)return; const oscillator=audio.createOscillator(),gain=audio.createGain(); oscillator.type='triangle'; oscillator.frequency.setValueAtTime(frequency,audio.currentTime); oscillator.frequency.exponentialRampToValueAtTime(frequency*.4,audio.currentTime+.14); gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+.18); } catch { /* Audio may be unavailable; combat remains usable. */ }
}
function impactFeedback(frequency){freezeUntil=performance.now()+35;sound(frequency);}

const lantern=new PointLight('ancient lantern',new Vector3(0,1,0),scene);lantern.diffuse=new Color3(1,.65,.25);lantern.intensity=4;lantern.range=9;
function notice(text,duration=2){$('notice').textContent=text;noticeUntil=time+duration;}
function animate(actor,prefix,loop=false,speed=1){if(!actor)return;const group=actor.groups.find(g=>g.name===prefix)||actor.groups.find(g=>g.name.includes(prefix));if(!group)return;if(actor.active===group&&loop)return;actor.groups.forEach(g=>g.stop());group.start(loop,speed);actor.active=group;}
async function loadActor(url,name,height,pos){const result=await SceneLoader.ImportMeshAsync('', '',url,scene);const pivot=new TransformNode(name,scene);const root=result.meshes[0];root.parent=pivot;const bounds=root.getHierarchyBoundingVectors(true);const extent=bounds.max.y-bounds.min.y;root.scaling.scaleInPlace(height/extent);root.position.y=-bounds.min.y*height/extent;pivot.position.copyFrom(pos);result.meshes.forEach(m=>shadows.addShadowCaster(m));result.animationGroups.forEach(g=>g.stop());return {root:pivot,groups:result.animationGroups,active:null};}
const distance=()=>Vector3.Distance(player.root.position,foe.root.position);
function face(actor,target){const d=target.subtract(actor.root.position);actor.root.rotation.y=Math.atan2(d.x,d.z);}
function facingDot(){const d=foe.root.position.subtract(player.root.position).normalize();return Vector3.Dot(d,new Vector3(Math.sin(player.root.rotation.y),0,Math.cos(player.root.rotation.y)));}
function hitFoe(damage){if(enemyHp<=0)return;impactFeedback(280);enemyHp=Math.max(0,enemyHp-damage);enemyFlash=time+.12;animate(foe,'Hit_A');pulseUntil=time+.12;impactOrb.position.copyFrom(foe.root.position).addInPlace(new Vector3(0,1,0));if(!enemyHp){enemyPhase='dead';counter.clear();animate(foe,'Death_A');notice('The crossing falls silent. Reset to practice again.',5);}else{enemyPhase='stagger';enemyUntil=Math.max(enemyUntil,time+.45);}}
function availableJudgment(){return judgmentEligible({boss,health:enemyHp,vulnerableUntil,now:time,distance:distance(),power});}
function action(name){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch{} if(!started||paused||hp<=0||enemyHp<=0||execution)return;
if(name==='judgment'){if(!availableJudgment()){notice('Judgment needs a vulnerable practice proxy below 25% health.');return;}power-=50;counter.clear();attack=null;execution={start:time,hit:false,alpha:camera.alpha,beta:camera.beta,radius:camera.radius};enemyPhase='execution';notice('LANTERN’S JUDGMENT',3);animate(player,'Spellcast_Raise');return;}
if(time<busyUntil||time<recoveryUntil)return;
if(name==='parry'){parryUntil=time+.22;recoveryUntil=time+.58;counter.clear();animate(player,'Block');notice('Parry',.3);}
if(name==='dodge'){dodgeUntil=time+.32;busyUntil=time+.42;animate(player,'Dodge_Backward');}
if(name==='attack'&&time>=nextStrike){nextStrike=time+.65;busyUntil=time+.5;parryUntil=0;attack={start:time,impacts:[.23],index:0,damage:14,reach:2.8,duration:.5};animate(player,'1H_Melee_Attack');}
if(name==='riposte'){if(!counter.consume(foe,time)){notice('Parry first to open a counter.');return;}const p=profiles[currentWeapon];attack={start:time,...p,index:0};busyUntil=time+p.duration;parryUntil=0;animate(player,p.clip);notice(p.name.toUpperCase()+' · RIPOSTE',1.4);}
}
function reset(){hp=100;enemyHp=100;power=100;enemyPhase='approach';enemyUntil=time+1;parryUntil=recoveryUntil=dodgeUntil=busyUntil=nextStrike=vulnerableUntil=0;counter.clear();attack=null;if(execution){camera.alpha=execution.alpha;camera.beta=execution.beta;camera.radius=execution.radius;}execution=null;deadShown=false;player.root.position.set(0,0,-4);foe.root.position.set(0,0,3);face(player,foe.root.position);face(foe,player.root.position);animate(player,'Idle',true);animate(foe,'Idle',true);notice('Read the wind-up. Trust your light.',3);}
function update(dt){time+=dt;const distanceNow=distance();if(time>noticeUntil)$('notice').textContent='';
if(execution){const elapsed=time-execution.start;camera.alpha+=dt*.5;camera.radius=5;camera.beta=1.1;lantern.intensity=8+Math.sin(elapsed*12)*2;if(elapsed>1.5&&!execution.hit){execution.hit=true;hitFoe(100);pulseUntil=time+.65;notice('LANTERN’S JUDGMENT',2);}if(elapsed>3){camera.alpha=execution.alpha;camera.beta=execution.beta;camera.radius=execution.radius;execution=null;animate(player,'Idle',true);}}
else if(hp>0&&enemyHp>0){
 if(time>=busyUntil&&time>=recoveryUntil){const dir=new Vector3();const forward=camera.getForwardRay().direction;forward.y=0;forward.normalize();const right=Vector3.Cross(Vector3.Up(),forward).normalize();if(keys.has('w'))dir.addInPlace(forward);if(keys.has('s'))dir.subtractInPlace(forward);if(keys.has('d'))dir.addInPlace(right);if(keys.has('a'))dir.subtractInPlace(right);if(dir.lengthSquared()){dir.normalize();player.root.position.addInPlace(dir.scale(dt*(keys.has('shift')?5.3:3.2)));player.root.rotation.y=Math.atan2(dir.x,dir.z);animate(player,'Running_A',true,keys.has('shift')?1.4:1);}else if(!attack)animate(player,'Idle',true);}
 if(time<dodgeUntil){const back=new Vector3(-Math.sin(player.root.rotation.y),0,-Math.cos(player.root.rotation.y));player.root.position.addInPlace(back.scale(dt*7));}
 const pos=player.root.position;if(pos.length()>10)pos.normalize().scaleInPlace(10);
 if(attack){while(attack.index<attack.impacts.length&&time-attack.start>=attack.impacts[attack.index]){attack.index++;if(distance()<=attack.reach&&facingDot()>.1)hitFoe(attack.damage);}if(time-attack.start>=attack.duration)attack=null;}
 face(foe,player.root.position);
 if(enemyPhase==='stagger'&&time>=enemyUntil)enemyPhase='approach';
 if(enemyPhase==='approach'){if(distanceNow>2){const dir=player.root.position.subtract(foe.root.position).normalize();foe.root.position.addInPlace(dir.scale(dt*1.65));animate(foe,'Walking_A',true);}else if(time>=enemyUntil){enemyPhase='windup';enemyUntil=time+.85;animate(foe,'1H_Melee_Attack',false,.65);}}
 else if(enemyPhase==='windup'&&time>=enemyUntil){if(distance()<=2.7&&time>=dodgeUntil){if(canParry(time,parryUntil,facingDot())){counter.open(foe,time,1.1);enemyPhase='stagger';enemyUntil=time+1.5;vulnerableUntil=time+3;recoveryUntil=0;parryUntil=0;animate(foe,'Hit_B');notice('PARRIED · E TO RIPOSTE',1.1);impactFeedback(950);pulseUntil=time+.12;impactOrb.position.copyFrom(foe.root.position).addInPlace(new Vector3(0,1,0));}else{hp=Math.max(0,hp-18);counter.clear();attack=null;recoveryUntil=time+.3;animate(player,hp?'Hit_A':'Death_A');notice(hp?'Your guard breaks.':'Your light fades. Reset to try again.',3);enemyPhase='recover';enemyUntil=time+1.3;}}else{enemyPhase='recover';enemyUntil=time+.8;}}
 else if(enemyPhase==='recover'&&time>=enemyUntil)enemyPhase='approach';
}
if(enemyHp<=0&&hp>0&&!execution&&time>busyUntil)animate(player,'Idle',true);
lantern.position.copyFrom(player.root.position).addInPlace(new Vector3(.35,1.3,0));if(!execution)lantern.intensity=4+Math.sin(time*7)*.2;
ring.position.copyFrom(player.root.position);ring.position.y=.08;ring.isVisible=time<parryUntil||counter.available(foe,time);ring.scaling.setAll(counter.available(foe,time)?1.2:1);
impactOrb.isVisible=time<pulseUntil;if(impactOrb.isVisible)impactOrb.scaling.setAll(execution?2+(time-execution.start):.7);
const pulse=enemyPhase==='windup'?.5+Math.sin(time*24)*.3:0;for(const m of foe.root.getChildMeshes()){if(m.material&&m.material.emissiveColor)m.material.emissiveColor.set(time<enemyFlash?.5:pulse,0,0);}
camera.target.copyFrom(player.root.position).addInPlace(new Vector3(0,1.1,0));
$('health').style.width=hp+'%';$('enemy-health').style.width=enemyHp+'%';$('energy').style.width=power+'%';$('hp-value').textContent=hp;$('power-value').textContent=power;$('counter').classList.toggle('available',counter.available(foe,time));$('judge').classList.toggle('available',availableJudgment());$('enemy-state').textContent=enemyPhase==='windup'?'INCOMING · PARRY AT IMPACT':enemyPhase==='stagger'?'STAGGERED · COUNTER WINDOW':enemyHp===0?'Encounter complete':boss?'Judgment proxy · below 25% + parry to execute':'Read the wind-up. Stay within striking distance.';
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerdown',e=>{canvas.focus();if(e.button===0)action('attack');});
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement||$('instructions').open)return;const key=e.key.toLowerCase();if([' ','w','a','s','d','q','e','f','p','escape'].includes(key))e.preventDefault();keys.add(key);if(e.repeat)return;if(key==='p'||key==='escape'){paused=!paused;notice(paused?'PAUSED · P TO RESUME':'',100);}const actions={q:'parry',e:'riposte',f:'judgment',' ':'dodge'};if(actions[key])action(actions[key]);});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();if(started){paused=true;notice('PAUSED · P TO RESUME',100);}});
$('help').onclick=()=>{paused=true;keys.clear();$('instructions').showModal();};$('close-help').onclick=()=>{$('instructions').close();paused=false;canvas.focus();};$('instructions').addEventListener('close',()=>{paused=false;canvas.focus();});
$('weapon').onchange=e=>{if(execution){e.target.value=currentWeapon;return;}currentWeapon=e.target.value;counter.clear();notice(profiles[currentWeapon].name+' discipline');canvas.focus();};
$('boss-mode').onchange=e=>{boss=e.target.checked;$('enemy-name').textContent=boss?'JUDGMENT PRACTICE · SKELETON PROXY':'HOLLOW SENTINEL';reset();canvas.focus();};$('reset').onclick=()=>{if(started){reset();paused=false;canvas.focus();}};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{action(b.dataset.action);canvas.focus();});
window.addEventListener('resize',()=>engine.resize());
async function boot(){
try{[player,foe]=await Promise.all([loadActor(heroUrl,'wanderer',1.9,new Vector3(0,0,-4)),loadActor(enemyUrl,'sentinel',2,new Vector3(0,0,3))]);started=true;reset();$('loading').classList.add('hidden');canvas.tabIndex=0;canvas.focus();engine.runRenderLoop(()=>{scene.animationsEnabled=!paused&&performance.now()>=freezeUntil;if(scene.animationsEnabled)update(Math.min(engine.getDeltaTime()/1000,.05));scene.render();});}
catch(error){console.error(error);$('load-message').textContent='Unable to load the 3D scene. Please reload or check WebGL support.';}

}
boot();
