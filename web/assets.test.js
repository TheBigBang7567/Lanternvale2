import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NullEngine, Scene, SceneLoader } from '@babylonjs/core';
import '@babylonjs/loaders/glTF/index.js';
for (const [name,path,count] of [
 ['player','Characters/KayKit/Adventurers/Rogue_Hooded.glb',76],
 ['enemy','Enemies/KayKit/Skeletons/Skeleton_Warrior.glb',95],
]) test(`${name} GLB imports in Babylon NullEngine with expected combat clips`,async()=>{
 const engine=new NullEngine();const scene=new Scene(engine);
 try{
  const data=readFileSync(new URL('../Assets/_Project/Art/'+path,import.meta.url));
  const result=await SceneLoader.ImportMeshAsync('','','data:;base64,'+data.toString('base64'),scene,undefined,'.glb');
  assert.equal(result.animationGroups.length,count);assert.ok(result.meshes.length>1);
  for(const clip of ['Idle','Running_A','Block','Hit_A','Death_A','Dodge_Backward','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Stab','Jump_Idle'])assert.ok(result.animationGroups.some(g=>g.name===clip),clip);
  const bounds=result.meshes[0].getHierarchyBoundingVectors(true);assert.ok(Number.isFinite(bounds.max.y)&&bounds.max.y>bounds.min.y);
 }finally{engine.dispose();}
});
