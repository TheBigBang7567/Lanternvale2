import test from 'node:test';
import assert from 'node:assert/strict';
import {groundHeight,terrainHeight,locations,routes,structures,discoveries,bounds} from './region/layout.js';
import {RegionCharacterController} from './region/character-controller.js';
import {RegionProgression} from './region/progression.js';
import {SaveManager,newProfile,validSave,migrateSave} from './starting/save-manager.js';
const solids=()=>structures.filter(s=>s.id!=='root-seal').map(s=>({id:s.id,minX:s.x-s.w/2,maxX:s.x+s.w/2,minZ:s.z-s.d/2,maxZ:s.z+s.d/2,minY:groundHeight(s.x,s.z)+(s.bottom||0),maxY:groundHeight(s.x,s.z)+(s.bottom||0)+s.h,enabled:true}));
function walk(controller,p,to){let steps=0;while(Math.hypot(p.x-to[0],p.z-to[1])>.13&&steps++<1500){const distance=Math.hypot(to[0]-p.x,to[1]-p.z);const step=Math.min(distance,3.2/60);controller.move(p,(to[0]-p.x)/distance*step,(to[1]-p.z)/distance*step,1/60);}return steps<1500;}
test('actual controller traverses every authored route both ways on the triangle-matched terrain',()=>{
 for(const route of routes)for(const points of [route.points,[...route.points].reverse()]){const p={x:points[0][0],y:groundHeight(...points[0]),z:points[0][1]},c=new RegionCharacterController(solids());for(const target of points.slice(1))assert.ok(walk(c,p,target),route.id+JSON.stringify(target)+JSON.stringify(p));assert.ok(c.grounded);}
});
test('world heightfield has elevation, no missing samples and seven physical location anchors',()=>{
 assert.equal(locations.length,7);for(let z=bounds.minZ;z<=bounds.maxZ;z+=2)for(let x=bounds.minX;x<=bounds.maxX;x+=2)assert.ok(Math.abs(groundHeight(x,z)-terrainHeight(x,z))<1e-6);
 assert.ok(groundHeight(44,66)-groundHeight(-30,-30)>4);
});
test('swept movement blocks walls, slides along them, jumps and lands without sinking',()=>{
 const wall={minX:1,maxX:2,minZ:-3,maxZ:3,minY:0,maxY:3};const c=new RegionCharacterController([wall]);const p={x:0,y:0,z:0};c.move(p,10,1,1);assert.ok(p.x<.66);assert.ok(p.z>.5);assert.ok(c.jump());assert.equal(c.jump(),false);let apex=p.y;for(let i=0;i<120;i++){c.move(p,0,0,1/60);apex=Math.max(apex,p.y);}assert.ok(apex>.8);assert.equal(c.grounded,true);assert.ok(Math.abs(p.y-groundHeight(p.x,p.z))<1e-6);
});
test('low steps support feet and cave ceiling stops upward travel',()=>{
 const step={minX:1,maxX:3,minZ:-1,maxZ:1,minY:0,maxY:.3};let c=new RegionCharacterController([step]),p={x:0,y:0,z:0};c.move(p,2,0,.6);assert.ok(p.x>1.5);assert.equal(p.y,.3);
 c=new RegionCharacterController([{minX:-2,maxX:2,minZ:-2,maxZ:2,minY:2,maxY:3}]);p={x:0,y:0,z:0};c.jump();for(let i=0;i<20;i++)c.move(p,0,0,1/60);assert.ok(p.y<=.201);
});
test('three lantern completions and checkpoint/location discoveries survive actual save/read transaction',()=>{
 const data=newProfile(),progress=new RegionProgression();for(const l of locations)progress.visit(l.x,l.z);for(const d of discoveries){assert.ok(progress.complete(d.id));assert.equal(progress.complete(d.id),false);}progress.activate('grove-lamp');data.world.region=progress.snapshot();data.location='Ancient Grove';data.player.position=[44,groundHeight(44,66),66];let storage=new Map();const saves=new SaveManager({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)});saves.write(0,data);const loaded=saves.read(0).data;const restored=new RegionProgression(loaded.world.region);assert.equal(restored.state.completed.length,3);assert.equal(restored.state.discovered.length,7);assert.equal(restored.checkpoint().id,'ancient-grove');assert.ok(validSave(loaded));
});
test('legacy version-one saves migrate without rewriting originals or dropping progress',()=>{
 const old={...newProfile(),version:1};old.tutorial.completed=['move'];old.inventory=[{id:'legacy',quantity:1}];const raw=JSON.stringify(old);const map=new Map([['lantern-vale.save.0',raw]]);const saves=new SaveManager({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)});const next=saves.read(0).data;assert.equal(next.version,2);assert.deepEqual(next.inventory,old.inventory);assert.deepEqual(next.tutorial,old.tutorial);assert.equal(map.get('lantern-vale.save.0'),raw);assert.equal(migrateSave(next),next);assert.ok(validSave(next));assert.equal(validSave({...next,world:{...next.world,region:{...next.world.region,checkpoint:'nonexistent'}}}),false);
});

test('rendered terrain normals face up and the camera contracts against real terrain/solid geometry',async()=>{
 const {NullEngine}=await import('@babylonjs/core/Engines/nullEngine.js');const {Scene}=await import('@babylonjs/core/scene.js');
 const {ArcRotateCamera}=await import('@babylonjs/core/Cameras/arcRotateCamera.js');const {Vector3}=await import('@babylonjs/core/Maths/math.vector.js');
 const {RegionWorld}=await import('./region/world-manager.js');const {RegionCameraController}=await import('./region/camera-controller.js');
 const engine=new NullEngine(),scene=new Scene(engine);
 try{const world=new RegionWorld(scene,{ui:false});const terrain=scene.getMeshByName('Region 01 continuous heightfield');const normals=terrain.getVerticesData('normal');assert.ok(normals[1]>.9);
  const camera=new ArcRotateCamera('test',Math.PI,1.2,8,new Vector3(-40,groundHeight(-40,26)+1,26),scene);const controller=new RegionCameraController(scene,camera);scene.meshes.forEach(m=>m.computeWorldMatrix(true));controller.update();assert.ok(camera.radius<4,'hamlet wall obstructs the camera');assert.ok(camera.radius>.3);controller.suspend(true);assert.ok(camera.radius>=7.9);controller.dispose();world.dispose();
 }finally{scene.dispose();engine.dispose();}
});

test('provisional encounter telegraphs, can be sidestepped, reacts to lantern and restores defeat',async()=>{
 const {RegionalEncounter}=await import('./region/creature-encounter.js');const {Vector3}=await import('@babylonjs/core/Maths/math.vector.js');
 let damage=0;const root={position:new Vector3(43,groundHeight(43,-24),-24),rotation:{y:0},setEnabled(v){this.enabled=v;}};
 const actor={root,groups:[]};const encounter=new RegionalEncounter({scene:{pickWithRay:()=>null},world:{solids:[]},load:async()=>actor,animate:()=>{},damage:n=>damage+=n,notice:()=>{}});
 await encounter.prepare();encounter.playerRoot={position:new Vector3(43,root.position.y,-22)};
 encounter.tick(.01,encounter.playerRoot.position,false);assert.equal(encounter.state,'charge');encounter.tick(1.11,encounter.playerRoot.position,false);assert.equal(damage,12);
 encounter.tick(1.41,encounter.playerRoot.position,false);assert.equal(encounter.state,'charge');encounter.playerRoot.position.x=46;encounter.tick(1.11,encounter.playerRoot.position,false);assert.equal(damage,12,'ordinary lateral movement avoids fixed lunge');
 encounter.playerRoot.position.x=43;encounter.tick(1.41,encounter.playerRoot.position,false);encounter.tick(.1,encounter.playerRoot.position,true);assert.equal(encounter.state,'stagger');assert.equal(damage,12);
 encounter.hit(65);assert.equal(encounter.defeated,true);encounter.restore(true);assert.equal(root.enabled,false);encounter.restore(false);assert.equal(encounter.hp,65);assert.equal(root.enabled,true);
});
