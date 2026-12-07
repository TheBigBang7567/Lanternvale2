import { Vector3,Quaternion } from '@babylonjs/core/Maths/math.vector.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { bounds,terrainStep,terrainHeight,groundHeight,locations,routes,structures,discoveries,locationAt } from './layout.js';
import { RegionCharacterController } from './character-controller.js';
import { RegionProgression } from './progression.js';

export class RegionWorld {
 constructor(scene,{ui=true}={}){
  this.scene=scene;this.solids=[];this.meshes=[];this.progression=new RegionProgression();this.elapsed=0;
  this.materials={};for(const [id,color]of Object.entries({earth:'#303e35',stone:'#53605a',road:'#62634e',wood:'#4a4536',amber:'#b89a55',water:'#294e56'})){const m=new StandardMaterial('region '+id,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=Color3.Black();if(id==='amber')m.emissiveColor=Color3.FromHexString('#9d6b29');this.materials[id]=m;}
  this.buildTerrain();this.buildRoads();this.plantForest();
  for(const s of structures)this.solid(s);
  this.bridge=this.solid({id:'inscription-bridge',x:30,z:23,w:16,d:3.5,h:.25,bottom:1,unlock:'river-inscription',appear:true},'wood');
  for(const l of locations){
   const y=groundHeight(l.x,l.z);this.solid({id:'checkpoint '+l.id,x:l.x+3,z:l.z,w:.65,d:.65,h:.25},'amber');
   this.solid({id:'landmark '+l.id,x:l.x-5,z:l.z+5,w:2,d:2,h:l.id==='ancient-grove'?9:l.id==='overgrown-ruins'?7:4},l.id==='hollow-marsh'?'wood':'stone');
  }
  // Water plane is non-colliding scenery; the channel floor is terrain, not a fall hole.
  const water=MeshBuilder.CreateGround('Whispering River shallow channel',{width:8,height:27},scene);water.position.set(30,-.15,23);water.material=this.materials.water;water.metadata={cameraSolid:false,combatOccluder:false};this.meshes.push(water);
  this.markers=discoveries.map(d=>{const m=MeshBuilder.CreateTorus(d.id,{diameter:.8,thickness:.055,tessellation:12},scene);m.position.set(d.x,groundHeight(d.x,d.z)+.7,d.z);m.rotation.x=Math.PI/2;m.material=this.materials.amber;m.isPickable=false;this.meshes.push(m);return m;});
  this.controller=new RegionCharacterController(this.solids);
  if(!ui){this.apply();return;}
  this.hud=document.createElement('section');this.hud.id='region-hud';this.hud.innerHTML='<small>REGION 01 · CONNECTED GRAYBOX</small><h3 id="region-location"></h3><p id="region-prompt"></p><small id="region-progress"></small><p id="region-creature"></p><button id="region-return">RETURN TO CHECKPOINT</button>';
  document.body.append(this.hud);
  this.apply();
 }
 add(mesh,material='stone',solid=false){mesh.material=this.materials[material];mesh.receiveShadows=true;mesh.metadata={cameraSolid:solid,combatOccluder:solid};this.meshes.push(mesh);return mesh;}
 decor(name,x,y,z,w,h,d,mat){const m=this.add(MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},this.scene),mat,false);m.position.set(x,y,z);return m;}
 solid(s,material='stone'){
  const bottom=groundHeight(s.x,s.z)+(s.bottom||0);
  const mesh=this.add(MeshBuilder.CreateBox(s.id,{width:s.w,height:s.h,depth:s.d},this.scene),material,true);mesh.position.set(s.x,bottom+s.h/2,s.z);
  const collider={id:s.id,minX:s.x-s.w/2,maxX:s.x+s.w/2,minZ:s.z-s.d/2,maxZ:s.z+s.d/2,minY:bottom,maxY:bottom+s.h,enabled:true,mesh,unlock:s.unlock,appear:s.appear};this.solids.push(collider);return collider;
 }
 plantForest(){
  const sources=this.scene.meshes.filter(m=>m.name.startsWith('tree_oak_primitive')&&m.getTotalVertices()>0).slice(0,2);
  const lineDistance=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
  let n=0;for(let z=-52;z<82;z+=11)for(let x=-62;x<68;x+=11){
   if(Math.hypot(x,z)<34||locations.some(l=>Math.hypot(x-l.x,z-l.z)<9)||routes.some(r=>r.points.slice(1).some((b,i)=>lineDistance(x,z,r.points[i],b)<4)))continue;
   for(const source of sources){source.computeWorldMatrix(true);const scale=new Vector3(),rotation=new Quaternion(),position=new Vector3();source.getWorldMatrix().decompose(scale,rotation,position);const tree=source.createInstance('regional forest '+n++);tree.scaling.copyFrom(scale);tree.rotationQuaternion=rotation;tree.position.set(x,groundHeight(x,z),z);tree.metadata={cameraSolid:true,combatOccluder:false};this.meshes.push(tree);}
   if(sources.length)this.solids.push({id:'tree trunk',minX:x-.3,maxX:x+.3,minZ:z-.3,maxZ:z+.3,minY:groundHeight(x,z),maxY:groundHeight(x,z)+3,enabled:true});
  }
 }
 buildTerrain(){const positions=[],indices=[],colors=[],nx=(bounds.maxX-bounds.minX)/terrainStep,nz=(bounds.maxZ-bounds.minZ)/terrainStep;
  for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){const px=bounds.minX+x*2,pz=bounds.minZ+z*2,y=terrainHeight(px,pz);positions.push(px,y,pz);const shade=.88+Math.sin(x*7+z*3)*.06;colors.push(shade,shade,shade,1);}
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const a=z*(nx+1)+x;indices.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}
  const data=new VertexData();data.positions=positions;data.indices=indices;data.colors=colors;const normals=[];VertexData.ComputeNormals(positions,indices,normals);data.normals=normals;const m=new Mesh('Region 01 continuous heightfield',this.scene);data.applyToMesh(m);this.add(m,'earth',true);
 }
 buildRoads(){for(const route of routes){const p=[],idx=[];let n=0;for(let segment=1;segment<route.points.length;segment++){const a=route.points[segment-1],b=route.points[segment],length=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.ceil(length/2),sx=-(b[1]-a[1])/length*1.3,sz=(b[0]-a[0])/length*1.3;for(let i=0;i<=steps;i++){const t=i/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;for(const sign of [-1,1])p.push(x+sx*sign,groundHeight(x+sx*sign,z+sz*sign)+.045,z+sz*sign);if(i>0)idx.push(n-2,n,n-1,n-1,n,n+1);n+=2;}}
   const d=new VertexData();d.positions=p;d.indices=idx;const normals=[];VertexData.ComputeNormals(p,idx,normals);d.normals=normals;const m=new Mesh(route.id,this.scene);d.applyToMesh(m);this.add(m,'road');m.material.backFaceCulling=false;
  }}
 apply(){for(const b of this.solids)if(b.unlock){const done=this.progression.state.completed.includes(b.unlock);b.enabled=b.appear?done:!done;b.mesh.setEnabled(b.enabled);}}
 load(state,position){this.progression.load(state);this.apply();this.controller.restore(position);}
 snapshot(){return this.progression.snapshot();}
 tick(dt,p,lantern,key){this.elapsed+=dt;const found=this.progression.visit(p.x,p.z);const location=locationAt(p.x,p.z);document.getElementById('region-location').textContent=location.name;
  const checkpoint=locations.find(l=>Math.hypot(l.x+3-p.x,l.z-p.z)<2.4);
  const discovery=discoveries.find(d=>Math.hypot(d.x-p.x,d.z-p.z)<2.8&&!this.progression.state.completed.includes(d.id));
  this.nearCheckpoint=checkpoint;this.nearDiscovery=lantern?discovery:null;
  this.markers.forEach((m,i)=>{m.isVisible=lantern&&!this.progression.state.completed.includes(discoveries[i].id)&&Math.hypot(m.position.x-p.x,m.position.z-p.z)<12;});
  const prompt=discovery?(lantern?`${key} · ${discovery.name} — ${discovery.benefit}`:'A lantern-shaped recess catches the light.'):checkpoint?`${key} · Rest and activate ${checkpoint.name} checkpoint`:'Follow the stone paths; regional routes are not quest-gated.';
  document.getElementById('region-prompt').textContent=prompt;document.getElementById('region-progress').textContent=`${this.progression.state.discovered.length}/7 locations · ${this.progression.state.completed.length}/3 lantern discoveries`;
  return found;
 }
 interact(){if(this.nearDiscovery){const d=this.nearDiscovery;if(this.progression.complete(d.id)){this.apply();return{type:'discovery',id:d.id,message:d.benefit,power:d.kind==='essence'?30:0};}}if(this.nearCheckpoint){this.progression.activate(this.nearCheckpoint.checkpoint);return{type:'checkpoint',message:'Checkpoint activated.'};}return null;}
 respawn(p){const c=this.progression.checkpoint();p.set(c.x+3,this.controller.floor(c.x+3,c.z,Infinity),c.z);this.controller.restore(p);}
 dispose(){this.hud?.remove();this.meshes.forEach(m=>m.dispose());Object.values(this.materials).forEach(m=>m.dispose());}
}
