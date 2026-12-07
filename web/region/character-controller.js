import { bounds,groundHeight } from './layout.js';
/** Swept/substepped vertical cylinder against heightfield and authored axis-aligned solids.
 * No physics dependency. All walkable support tops and ceilings share render geometry.
 */
export class RegionCharacterController {
 constructor(solids,{radius=.35,height=1.8,step=.38,maxSlope=.8}={}){Object.assign(this,{solids,radius,height,step,maxSlope});this.grounded=true;this.velocity=0;}
 overlap(x,z,b){return x+this.radius>b.minX&&x-this.radius<b.maxX&&z+this.radius>b.minZ&&z-this.radius<b.maxZ;}
 floor(x,z,y=Infinity){let floor=groundHeight(x,z);for(const b of this.solids)if(b.enabled!==false&&this.overlap(x,z,b)&&b.maxY<=y+this.step)floor=Math.max(floor,b.maxY);return floor;}
 jump(){if(!this.grounded)return false;this.velocity=5.3;this.grounded=false;return true;}
 blocked(x,y,z){return this.solids.some(b=>b.enabled!==false&&this.overlap(x,z,b)&&y+this.height>b.minY+.01&&y<b.maxY-.015);}
 move(p,dx,dz,dt){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12),Math.ceil(dt/.02));
  for(let i=0;i<count;i++){
   const t=dt/count;
   for(const[axis,delta]of [['x',dx/count],['z',dz/count]]){
    if(!delta)continue;
    const x=Math.max(bounds.minX+this.radius,Math.min(bounds.maxX-this.radius,p.x+(axis==='x'?delta:0)));
    const z=Math.max(bounds.minZ+this.radius,Math.min(bounds.maxZ-this.radius,p.z+(axis==='z'?delta:0)));
    const oldFloor=this.floor(p.x,p.z,p.y),floor=this.floor(x,z,p.y);
    const rise=floor-oldFloor;
    // Reject non-step steep terrain; supports may be stepped onto within the authored height.
    const steep=groundHeight(x,z)-groundHeight(p.x,p.z)>Math.abs(delta)*this.maxSlope+.015;
    const candidateY=this.grounded?Math.max(p.y,floor):p.y;
    if(rise<=this.step+.001&&!steep&&!this.blocked(x,candidateY,z)){p.x=x;p.z=z;if(this.grounded&&floor>=p.y-this.step)p.y=floor;}
   }
   this.velocity-=15*t;
   let nextY=p.y+this.velocity*t;
   if(this.velocity>0){for(const b of this.solids)if(b.enabled!==false&&this.overlap(p.x,p.z,b)&&p.y+this.height<=b.minY+.02&&nextY+this.height>=b.minY){nextY=b.minY-this.height;this.velocity=0;}}
   const floor=this.floor(p.x,p.z,Math.max(p.y,nextY));
   if(nextY<=floor){p.y=floor;this.velocity=0;this.grounded=true;}else{p.y=nextY;this.grounded=false;}
  }
  return p;
 }
 restore(p){p.x=Math.max(bounds.minX+1,Math.min(bounds.maxX-1,p.x));p.z=Math.max(bounds.minZ+1,Math.min(bounds.maxZ-1,p.z));p.y=this.floor(p.x,p.z,p.y);this.velocity=0;this.grounded=true;}
}
