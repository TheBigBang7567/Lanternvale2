import { Ray } from '@babylonjs/core/Culling/ray.js';
/** Checks the centre and four offset rays, contracts immediately for safety and eases out. */
export class RegionCameraController {
 constructor(scene,camera){this.scene=scene;this.camera=camera;this.offset=0;this.observer=camera.onAfterCheckInputsObservable.add(()=>this.update());this.enabled=true;this.camera.lowerRadiusLimit=.65;}
 update(){if(!this.enabled)return;const c=this.camera,target=c.target;
  const desired=c.radius+this.offset;c.radius=desired;this.offset=0;
  const end=c.position.clone(); // Compute desired orbit explicitly; camera position can be a frame old.
  end.set(target.x+desired*Math.cos(c.alpha)*Math.sin(c.beta),target.y+desired*Math.cos(c.beta),target.z+desired*Math.sin(c.alpha)*Math.sin(c.beta));
  const direction=end.subtract(target),length=direction.length();if(length<.01)return;direction.normalize();
  let safe=desired;
  for(const [x,y,z]of [[0,0,0],[.18,0,0],[-.18,0,0],[0,.18,0],[0,-.18,0]]){
   const from=target.clone();from.x+=x;from.y+=y;from.z+=z;
   const hit=this.scene.pickWithRay(new Ray(from,direction,length),m=>m.isEnabled()&&m.isVisible&&m.metadata?.cameraSolid===true);
   if(hit?.hit)safe=Math.min(safe,Math.max(.4,hit.distance-.25));
  }
  const targetRadius=Math.min(safe,desired);
  const actual=this.lastRadius&&targetRadius>this.lastRadius?Math.min(targetRadius,this.lastRadius+Math.min(.1,this.scene.getEngine().getDeltaTime()/1000)*8):targetRadius;this.lastRadius=actual;
  c.radius=actual;this.offset=desired-actual;
 }
 suspend(value){this.enabled=!value;if(value){this.camera.radius+=this.offset;this.offset=0;}}
 dispose(){this.camera.onAfterCheckInputsObservable.remove(this.observer);}
}
