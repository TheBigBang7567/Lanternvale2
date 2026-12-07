/** Development-only driver. Travels through the real game update/controller; NEVER teleports.
 * Accelerated simulation is not human playtesting or a hardware benchmark.
 */
import {SceneInstrumentation} from '@babylonjs/core/Instrumentation/sceneInstrumentation.js';
export function installRegionQA({update,intent,state,interact,jump,save,scene,engine}){
 const frames=[];let running=false;const instrumentation=new SceneInstrumentation(scene);instrumentation.captureFrameTime=true;
 scene.onAfterRenderObservable.add(()=>{frames.push({frameMs:engine.getDeltaTime(),cpuSceneMs:instrumentation.frameTimeCounter.current,drawCalls:engine._drawCalls?.current??null,activeMeshes:scene.getActiveMeshes().length});if(frames.length>180)frames.shift();});
 window.__regionQA={
  state,interact,jump,save,resetProfile(){frames.length=0;},
  profile(){const sorted=frames.map(f=>f.frameMs).sort((a,b)=>a-b);return{samples:frames.length,meanCpuSceneMs:frames.reduce((n,f)=>n+f.cpuSceneMs,0)/Math.max(1,frames.length),meanFrameMs:sorted.reduce((a,b)=>a+b,0)/Math.max(1,sorted.length),p95FrameMs:sorted[Math.floor(sorted.length*.95)],maxDrawCalls:Math.max(...frames.map(f=>f.drawCalls||0)),maxActiveMeshes:Math.max(...frames.map(f=>f.activeMeshes)),heapBytes:performance.memory?.usedJSHeapSize??null};},
  async travel(points){if(running)throw Error('A traversal is active');running=true;let steps=0;const visited=[];
   try{for(const [x,z]of points){let local=0;while(true){const p=state().position,dx=x-p[0],dz=z-p[2],distance=Math.hypot(dx,dz);if(distance<.14)break;if(local++>6000)throw Error('Traversal blocked: '+JSON.stringify({target:[x,z],state:state()}));intent({x:dx/distance,z:dz/distance});update(1/60);steps++;if(steps%100===0)await new Promise(requestAnimationFrame);}visited.push(state().position);}intent(null);update(1/60);return{steps,visited,accelerated:true};}finally{intent(null);running=false;}}
 };
}
