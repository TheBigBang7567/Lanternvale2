/** Authored runtime graybox in metres. Distinct from the larger production survey. */
export const bounds={minX:-72,maxX:72,minZ:-64,maxZ:88};
export const locations=[
 {id:'forgotten-path',name:'Forgotten Path',x:0,z:0,checkpoint:'path-stone'},
 {id:'forest-outskirts',name:'Forest Outskirts',x:-30,z:-30,checkpoint:'verge-lamp'},
 {id:'forgotten-hamlet',name:'Forgotten Hamlet',x:-40,z:24,checkpoint:'hearth-stone'},
 {id:'whispering-river',name:'Whispering River',x:30,z:22,checkpoint:'river-lamp'},
 {id:'hollow-marsh',name:'Hollow Marsh',x:40,z:-30,checkpoint:'reed-lamp'},
 {id:'overgrown-ruins',name:'Overgrown Ruins',x:-4,z:54,checkpoint:'terrace-lamp'},
 {id:'ancient-grove',name:'Ancient Grove',x:44,z:66,checkpoint:'grove-lamp'},
];
export const routes=[
 {id:'south-road',points:[[0,0],[0,-14],[-12,-22],[-30,-30]]},
 {id:'west-track',points:[[-30,-30],[-49,-12],[-50,10],[-40,24]]},
 {id:'hearth-road',points:[[0,0],[0,12],[-20,20],[-40,24]]},
 {id:'river-road',points:[[0,0],[0,12],[18,16],[30,22]]},
 {id:'reed-road',points:[[-30,-30],[0,-40],[40,-30]]},
 {id:'river-reeds',points:[[40,-30],[48,-5],[30,22]]},
 {id:'terrace-road',points:[[-40,24],[-28,42],[-4,54]]},
 {id:'falls-road',points:[[30,22],[16,42],[-4,54]]},
 {id:'canopy-road',points:[[-4,54],[20,60],[44,66]]},
 {id:'east-climb',points:[[30,22],[56,38],[58,60],[44,66]]},
];
export const discoveries=[
 {id:'reed-essence',name:'Drowned memory',x:40,z:-27,kind:'essence',benefit:'Restore 30 lantern power; one-time memory retained.'},
 {id:'root-gate',name:'Rootbound seal',x:14,z:59,kind:'gate',benefit:'Open the short root passage to Ancient Grove.'},
 {id:'river-inscription',name:'The missing bridge line',x:30,z:18,kind:'bridge',benefit:'Unfold a direct crossing over the river hollow.'},
];
// Root passage is optional: east-climb always remains open.
export const structures=[
 {id:'cave-west',x:14,z:54.5,w:12,d:2,h:4},
 {id:'cave-east',x:14,z:63.5,w:12,d:2,h:4},
 {id:'cave-roof',x:14,z:59,w:12,d:11,h:2,bottom:3.2},
 {id:'root-seal',x:14,z:59,w:.7,d:7,h:3.2,unlock:'root-gate'},
 {id:'hearth-wall',x:-44,z:26,w:1,d:10,h:3},
 {id:'hearth-back',x:-40,z:31,w:9,d:1,h:3},
 {id:'ruin-pillar-west',x:-9,z:54,w:1.5,d:1.5,h:6},
 {id:'ruin-pillar-east',x:1,z:54,w:1.5,d:1.5,h:5},
 {id:'river-cliff',x:35,z:31,w:7,d:2,h:4},
 {id:'ledge-a',x:-15,z:57,w:3,d:4,h:.3},
 {id:'ledge-b',x:-18,z:57,w:3,d:4,h:.6},
 {id:'ledge-c',x:-21,z:57,w:3,d:4,h:.9},
];
export function terrainHeight(x,z){
 // Flat original training clearing; continuous northern rise and river hollow.
 const north=Math.max(0,z-14)*.095;
 const hollow=-1.5*Math.exp(-((x-30)**2/55+(z-22)**2/180));
 const hills=1.6*Math.exp(-((x+36)**2/160+(z-42)**2/220));
 const blend=Math.min(1,Math.max(0,(Math.hypot(x,z)-12)/10));
 return (north+hollow+hills)*blend;
}
export const terrainStep=2;
/** Exactly the same triangle interpolation as the rendered heightfield. */
export function groundHeight(x,z){
 const ix=Math.max(bounds.minX,Math.min(bounds.maxX-terrainStep,Math.floor((x-bounds.minX)/terrainStep)*terrainStep+bounds.minX));
 const iz=Math.max(bounds.minZ,Math.min(bounds.maxZ-terrainStep,Math.floor((z-bounds.minZ)/terrainStep)*terrainStep+bounds.minZ));
 const u=(x-ix)/terrainStep,v=(z-iz)/terrainStep;
 const a=terrainHeight(ix,iz),b=terrainHeight(ix+2,iz),c=terrainHeight(ix,iz+2),d=terrainHeight(ix+2,iz+2);
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
}
export function locationAt(x,z){return locations.reduce((best,l)=>Math.hypot(l.x-x,l.z-z)<Math.hypot(best.x-x,best.z-z)?l:best,locations[0]);}
