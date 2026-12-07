import {locations,discoveries,locationAt} from './layout.js';
export const checkpointIds=locations.map(l=>l.checkpoint);
export function validRegionState(s){return !!s&&s.regionId==='region-01'&&checkpointIds.includes(s.checkpoint)&&Array.isArray(s.discovered)&&s.discovered.every(id=>locations.some(l=>l.id===id))&&Array.isArray(s.completed)&&s.completed.every(id=>discoveries.some(d=>d.id===id));}
export class RegionProgression {
 constructor(data){this.load(data);}
 load(data){this.state=validRegionState(data)?structuredClone(data):{regionId:'region-01',checkpoint:'path-stone',discovered:['forgotten-path'],completed:[]};}
 visit(x,z){const l=locationAt(x,z);if(Math.hypot(l.x-x,l.z-z)<9&&!this.state.discovered.includes(l.id)){this.state.discovered.push(l.id);return l;}return null;}
 activate(id){const l=locations.find(l=>l.checkpoint===id);if(!l)return false;this.state.checkpoint=id;return true;}
 complete(id){if(!discoveries.some(d=>d.id===id)||this.state.completed.includes(id))return false;this.state.completed.push(id);return true;}
 snapshot(){return structuredClone(this.state);}
 checkpoint(){return locations.find(l=>l.checkpoint===this.state.checkpoint);}
}
