import {RegionCharacterController} from './character-controller.js';
import {groundHeight} from './layout.js';
import {meleeContact} from '../combat/rules.js';
import {hasMeleeLineOfSight} from '../combat/line-of-sight.js';
/** Playable licensed Skeleton_Minion encounter candidate. Not approved final regional creature art. */
export class RegionalEncounter {
 constructor({scene,world,load,animate,damage,notice}){Object.assign(this,{scene,world,loadActor:load,animate,damage,notice});this.home={x:43,z:-24};this.hp=65;this.state='idle';this.time=0;this.until=0;this.defeated=false;this.generation=0;}
 get alive(){return !!this.actor&&this.hp>0&&!this.defeated;}
 near(p){return this.alive&&Math.hypot(p.x-this.actor.root.position.x,p.z-this.actor.root.position.z)<12;}
 restore(defeated){this.generation++;this.defeated=!!defeated;this.hp=this.defeated?0:65;this.state='idle';if(this.actor){this.actor.root.setEnabled(!this.defeated);this.actor.root.position.set(this.home.x,groundHeight(this.home.x,this.home.z),this.home.z);this.animate(this.actor,'Idle',true);}}
 async prepare(){if(this.loading||this.actor||this.defeated)return;this.loading=true;try{const actor=await this.loadActor();if(this.disposed){actor.root.dispose();actor.groups.forEach(g=>g.dispose());return;}this.actor=actor;this.controller=new RegionCharacterController(this.world.solids,{radius:.3,height:1.2});this.restore(this.defeated);}catch{this.notice('Regional encounter asset unavailable; exploration remains open.',3);}finally{this.loading=false;}}
 tick(dt,player,lit){this.time+=dt;const homeDistance=Math.hypot(player.x-this.home.x,player.z-this.home.z);if(homeDistance<24&&!this.actor&&!this.defeated)void this.prepare();if(!this.alive)return;
  const p=this.actor.root.position,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz),leashed=Math.hypot(p.x-this.home.x,p.z-this.home.z)>10||homeDistance>13;
  this.controller.move(p,0,0,dt);
  if(leashed){this.state='return';const x=this.home.x-p.x,z=this.home.z-p.z,n=Math.hypot(x,z);if(n>.4)this.controller.move(p,x/n*dt*2,z/n*dt*2,0);else this.state='idle';this.animate(this.actor,'Walking_A',true);return;}
  if(this.state==='stagger'){if(this.time<this.until)return;this.state='idle';}
  if(this.state==='charge'){if(lit&&d<3.8){this.state='stagger';this.until=this.time+1.3;this.animate(this.actor,'Hit_B');return;}if(this.time>=this.until){const connects=meleeContact({attacker:p,target:player,heading:this.actor.root.rotation.y,reach:3.2,halfAngle:.45,clearLine:hasMeleeLineOfSight(this.scene,this.actor.root,this.playerRoot)});this.animate(this.actor,'1H_Melee_Attack_Stab');if(connects)this.damage(12);this.state='recover';this.until=this.time+1.4;}return;}
  if(this.state==='recover'){if(this.time<this.until)return;this.state='idle';}
  this.actor.root.rotation.y=Math.atan2(dx,dz);
  if(d<3.2){this.state='charge';this.until=this.time+1.1;this.animate(this.actor,'Block',true);this.notice('REED SCAVENGER · straight lunge — move aside or raise the lantern (provisional art)',2);}
  else if(d<11){this.controller.move(p,dx/d*dt*2.4,dz/d*dt*2.4,0);this.animate(this.actor,'Running_A',true);}else this.animate(this.actor,'Idle',true);
 }
 hit(damage){if(!this.alive)return false;this.hp=Math.max(0,this.hp-damage);this.state=this.hp?'stagger':'dead';this.until=this.time+.7;this.animate(this.actor,this.hp?'Hit_A':'Death_A');if(!this.hp){this.defeated=true;this.notice('Scavenger repelled. The marsh route remains quiet.',3);}return true;}
 dispose(){this.disposed=true;if(this.actor){this.actor.root.dispose();this.actor.groups.forEach(g=>g.dispose());}}
}
