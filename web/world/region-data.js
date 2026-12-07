/**
 * R0 design specification ONLY. Not loaded into the playable scene yet.
 * Coordinates: metres, X east / Z north. All names except Minokawa are working fiction.
 * No renderer imports: usable by Babylon.js, a separately approved Three.js adapter,
 * or a future data consumer without serializing engine objects.
 * Active runtime stays Babylon.js 8; no engine migration is part of Region 01.
 */
export const region = {
  id: "veiled-watershed",
  name: "The Veiled Watershed",
  specificationVersion: 1,
  implementationStatus: "design-only",
  firstMajorBossId: "minokawa",
  // Current creative brief: seven public locations in ONE open-world region.
  // areaIds reference the older survey graph below, not implemented scene chunks.
  locations: [
    {
      id: "forest-outskirts",
      name: "Forest Outskirts",
      areaIds: ["outskirts"],
    },
    {
      id: "forgotten-path",
      name: "Forgotten Path",
      areaIds: ["outskirts", "hamlet"],
      routeIds: ["verge-hearth"],
    },
    { id: "forgotten-hamlet", name: "Forgotten Hamlet", areaIds: ["hamlet"] },
    { id: "whispering-river", name: "Whispering River", areaIds: ["river"] },
    { id: "hollow-marsh", name: "Hollow Marsh", areaIds: ["marsh"] },
    { id: "overgrown-ruins", name: "Overgrown Ruins", areaIds: ["ruins"] },
    {
      id: "ancient-grove",
      name: "Ancient Grove",
      areaIds: ["grove", "shrine"],
      bossSubsite: "minokawa-sanctuary",
    },
  ],
  entryArea: "outskirts",
  extentMetres: { width: 480, depth: 480, minElevation: 0, maxElevation: 85 },
  timeBands: [
    { id: "day", seconds: 1080, behavior: "forage-and-short-patrols" },
    { id: "dusk", seconds: 240, behavior: "warnings-and-patrol-emergence" },
    {
      id: "night",
      seconds: 600,
      behavior: "supernatural-routes-and-reflection-discoveries",
    },
  ],
  areas: [
    {
      id: "outskirts",
      name: "The Lantern Verge",
      centre: [-150, -140],
      elevation: 12,
      risk: { day: 1, dusk: 1, night: 2 },
      landmark: "split-trail-tree",
      resources: ["fibre", "resin"],
      encounters: ["ground-bird", "hollow-scavenger"],
      discoveries: ["verge-cache", "upper-ledge"],
      story: "maintained-lights-end-at-old-boundary",
    },
    {
      id: "hamlet",
      name: "The Last Hearth",
      centre: [-100, -30],
      elevation: 20,
      risk: { day: 0, dusk: 1, night: 1 },
      landmark: "hearth-watch-platform",
      resources: ["resin", "night-residue"],
      encounters: [],
      discoveries: ["unfinished-repair", "packed-workshop"],
      story: "community-left-in-stages",
      safeShelter: "last-hearth",
    },
    {
      id: "river",
      name: "The Broken Crossing",
      centre: [90, -40],
      elevation: 14,
      risk: { day: 1, dusk: 2, night: 3 },
      landmark: "stepped-falls",
      resources: ["fibre", "waterleaf", "night-residue"],
      encounters: ["ground-bird", "wild-boar"],
      discoveries: ["waterline-alcove", "high-water-feather"],
      story: "bridge-materials-never-arrived",
    },
    {
      id: "ruins",
      name: "The Rootbound Terrace",
      centre: [0, 60],
      elevation: 45,
      risk: { day: 2, dusk: 3, night: 3 },
      landmark: "root-split-terrace",
      resources: ["iron"],
      encounters: ["hollow-scavenger", "terrace-warden"],
      discoveries: ["maintenance-stair", "shelter-record"],
      story: "many-generations-of-repairs",
    },
    {
      id: "marsh",
      name: "The Drowned Lights",
      centre: [130, -150],
      elevation: 2,
      risk: { day: 2, dusk: 3, night: 4 },
      landmark: "leaning-reed-walkway",
      resources: ["waterleaf", "night-residue"],
      encounters: ["reed-stalker"],
      discoveries: ["lunar-relic", "dry-reed-ridge"],
      story: "flooded-planting-beds",
    },
    {
      id: "grove",
      name: "The Split Canopy",
      centre: [-50, 155],
      elevation: 62,
      risk: { day: 2, dusk: 3, night: 4 },
      landmark: "paired-ancient-trees",
      resources: ["resin", "iron"],
      encounters: ["grove-watcher"],
      discoveries: ["fallen-feather-clearing", "watcher-boundary"],
      story: "upper-branches-scored-by-wings",
    },
    {
      id: "shrine",
      name: "The Open Sky Sanctuary",
      centre: [85, 170],
      elevation: 80,
      risk: { day: 2, dusk: 2, night: 3 },
      landmark: "broken-sky-circle",
      resources: ["celestial-plume"],
      encounters: ["minokawa"],
      discoveries: ["celestial-impact-scar", "quiet-sanctuary"],
      story: "lantern-plinths-point-upward",
      challengeOnly: true,
    },
  ],
  // Every base edge is traversable in both directions with no quest dependency.
  routes: [
    { id: "verge-hearth", from: "outskirts", to: "hamlet", kind: "path" },
    {
      id: "forest-ledge",
      from: "outskirts",
      to: "grove",
      kind: "high-risk-ledge",
    },
    {
      id: "lower-crossing",
      from: "outskirts",
      to: "marsh",
      kind: "shallow-ford",
    },
    { id: "hearth-river", from: "hamlet", to: "river", kind: "path" },
    { id: "hearth-terrace", from: "hamlet", to: "ruins", kind: "path" },
    { id: "river-terrace", from: "river", to: "ruins", kind: "slope" },
    { id: "river-marsh", from: "river", to: "marsh", kind: "reed-ridge" },
    {
      id: "marsh-terrace",
      from: "marsh",
      to: "ruins",
      kind: "maintenance-path",
    },
    { id: "terrace-grove", from: "ruins", to: "grove", kind: "root-path" },
    { id: "terrace-sanctuary", from: "ruins", to: "shrine", kind: "stairs" },
    { id: "grove-sanctuary", from: "grove", to: "shrine", kind: "clearing" },
  ],
  shortcuts: [
    {
      id: "hamlet-rear-gate",
      areas: ["hamlet", "outskirts"],
      unlock: "open-from-hamlet",
      requiredForAccess: false,
    },
    {
      id: "restored-river-bridge",
      areas: ["hamlet", "river"],
      unlock: "craft-crossing-repair",
      requiredForAccess: false,
    },
    {
      id: "cleared-maintenance-stair",
      areas: ["ruins", "grove"],
      unlock: "move-fallen-obstruction",
      requiredForAccess: false,
    },
  ],
};

export const resources = [
  {
    id: "fibre",
    name: "Binding fibre",
    sources: [
      { area: "outskirts", method: "gather" },
      { area: "river", method: "gather" },
    ],
    respawn: "rest",
    stackLimit: 30,
  },
  {
    id: "resin",
    name: "Lantern resin",
    sources: [
      { area: "outskirts", method: "fallen-wood" },
      { area: "hamlet", method: "barter" },
      { area: "grove", method: "fallen-wood" },
    ],
    respawn: "rest",
    stackLimit: 30,
  },
  {
    id: "waterleaf",
    name: "Waterleaf",
    sources: [
      { area: "river", method: "gather" },
      { area: "marsh", method: "gather" },
    ],
    respawn: "rest",
    stackLimit: 20,
  },
  {
    id: "iron",
    name: "Iron fragments",
    sources: [
      { area: "ruins", method: "salvage" },
      { area: "grove", method: "maintenance-cache" },
    ],
    respawn: "rest-common-salvage-only",
    stackLimit: 20,
  },
  {
    id: "night-residue",
    name: "Night residue",
    sources: [
      { area: "river", method: "night-discovery" },
      { area: "marsh", method: "night-discovery-or-ambusher" },
      { area: "hamlet", method: "limited-barter" },
    ],
    respawn: "rest-common-nodes-only",
    stackLimit: 10,
  },
  {
    id: "celestial-plume",
    name: "Celestial plume",
    sources: [{ area: "shrine", method: "minokawa-first-defeat" }],
    respawn: "never",
    stackLimit: 1,
  },
];

export const recipes = [
  {
    id: "field-dressing",
    inputs: { fibre: 2, waterleaf: 1 },
    output: { item: "field-dressing", quantity: 1 },
    category: "consumable",
  },
  {
    id: "lantern-oil",
    inputs: { resin: 2 },
    output: { item: "lantern-oil", quantity: 1 },
    category: "consumable",
  },
  {
    id: "eclipse-salve",
    inputs: { waterleaf: 1, "night-residue": 1 },
    output: { item: "eclipse-salve", quantity: 1 },
    category: "consumable",
  },
  {
    id: "weapon-improvement-1",
    inputs: { iron: 4, resin: 2 },
    output: { flag: "chosen-weapon-tier-1" },
    category: "enhancement",
    maxTier: 1,
  },
  {
    id: "crossing-repair",
    inputs: { fibre: 4, resin: 2 },
    output: { flag: "river-bridge-restored" },
    category: "world-repair",
  },
  {
    id: "shelter-relight",
    inputs: { resin: 1 },
    output: { flag: "selected-shelter-restored" },
    category: "world-repair",
  },
];

export const shelters = [
  {
    id: "last-hearth",
    area: "hamlet",
    initiallyRestored: true,
    travelRequiresVisit: true,
  },
  {
    id: "verge-light",
    area: "outskirts",
    initiallyRestored: false,
    travelRequiresVisit: true,
  },
  {
    id: "river-light",
    area: "river",
    initiallyRestored: false,
    travelRequiresVisit: true,
  },
  {
    id: "grove-light",
    area: "grove",
    initiallyRestored: false,
    travelRequiresVisit: true,
  },
];

export const roster = [
  {
    id: "ground-bird",
    role: "passive-wildlife",
    areas: ["outskirts", "river"],
    active: ["day"],
    response: "flee",
    reward: "observation-or-found-feather",
  },
  {
    id: "wild-boar",
    role: "territorial-wildlife",
    areas: ["river"],
    active: ["day", "dusk"],
    response: "warn-charge-leash",
    reward: "optional-hide-or-food",
  },
  {
    id: "hollow-scavenger",
    role: "common-hostile",
    areas: ["outskirts", "ruins"],
    active: ["day", "dusk", "night"],
    response: "patrol-telegraph-swipe",
    reward: "iron-or-resin",
  },
  {
    id: "terrace-warden",
    role: "optional-elite",
    areas: ["ruins"],
    active: ["day", "dusk", "night"],
    response: "slow-posture-heavy",
    reward: "guaranteed-enhancement-cache",
  },
  {
    id: "reed-stalker",
    role: "supernatural-hostile",
    areas: ["marsh"],
    active: ["dusk", "night"],
    response: "audible-feint-lunge",
    reward: "night-residue",
  },
  {
    id: "grove-watcher",
    role: "optional-nonhostile-first",
    areas: ["grove"],
    active: ["night"],
    response: "observe-warn-allow-detour",
    reward: "knowledge",
  },
  {
    id: "trail-deceiver",
    role: "deferred-candidate",
    areas: ["outskirts", "grove"],
    active: ["night"],
    response: "landmark-route-puzzle",
    reward: "shortcut-clue",
  },
  {
    id: "minokawa",
    role: "first-major-boss",
    areas: ["shrine"],
    active: ["day", "dusk", "night"],
    response: "explicit-challenge-only",
    reward: "celestial-plume",
  },
];

export const quests = [
  {
    id: "light-beneath-eclipse",
    kind: "main",
    areas: ["hamlet", "river", "ruins", "grove", "shrine"],
    evidenceAlternatives: [
      "unfinished-repair",
      "shelter-record",
      "high-water-feather",
    ],
    evidenceNeeded: 2,
    evidenceRequiredForArenaAccess: false,
    boss: "minokawa",
    completionFlag: "minokawa-defeated",
  },
  {
    id: "bridge-that-remained",
    kind: "side",
    areas: ["hamlet", "river"],
    recipe: "crossing-repair",
    completionFlag: "river-bridge-restored",
  },
  {
    id: "three-small-lights",
    kind: "side",
    areas: ["outskirts", "river", "grove"],
    shelters: ["verge-light", "river-light", "grove-light"],
    completionFlag: "route-lights-restored",
  },
  {
    id: "under-waterline",
    kind: "side",
    areas: ["river"],
    discovery: "waterline-alcove",
    completionFlag: "waterline-read",
  },
  {
    id: "roots-uncut",
    kind: "side",
    areas: ["grove"],
    discovery: "watcher-boundary",
    completionFlag: "watcher-respected",
  },
];

export const minokawa = {
  id: "minokawa",
  name: "MINOKAWA",
  classification: "Ancient Celestial Beast",
  area: "shrine",
  culturalAttribution:
    "Bagobo tradition per project brief; game-specific reinterpretation requires review",
  assetStatus: "no-approved-model-or-animation",
  supportsCoop: false,
  arenaDiameterMetres: 55,
  attackIds: [
    "talon-pair",
    "beak-strike",
    "wing-shove",
    "aerial-dive",
    "crescent-gust",
    "celestial-inhale",
    "eclipse-pulse",
  ],
  phases: [
    {
      id: "predator",
      healthAbove: 0.7,
      attackIds: ["talon-pair", "beak-strike", "wing-shove"],
      rule: "grounded-spacing-and-recovery",
    },
    {
      id: "aerial-hunter",
      healthAbove: 0.35,
      attackIds: ["talon-pair", "aerial-dive", "crescent-gust"],
      rule: "bounded-flight-then-guaranteed-grounded-punish",
    },
    {
      id: "eclipse",
      healthAbove: 0,
      attackIds: [
        "talon-pair",
        "celestial-inhale",
        "eclipse-pulse",
        "aerial-dive",
      ],
      rule: "arena-local-energy-pressure-and-inhale-disruption",
    },
  ],
  judgment: {
    bossId: "minokawa",
    maximumHealthFraction: 0.12,
    energyCost: 50,
    rangeMetres: 3.5,
    windowSeconds: 5,
    requiresGrounded: true,
    requiresPostureBreak: true,
    requiresCurrentLanternDisruption: true,
    requiresLineOfSight: true,
    requiresExplicitInput: true,
    automaticAtHealthThreshold: false,
    ordinaryCombatDefeatAllowed: true,
    trainingHealthFloor: false,
    rewardCommitKey: "veiled-watershed:minokawa:first-completion",
  },
};

/** Content reachability helper for design validation; not a pathfinder or navmesh. */
export function reachableAreas(start, routes = region.routes) {
  const reached = new Set([start]),
    queue = [start];
  while (queue.length) {
    const current = queue.shift();
    for (const route of routes) {
      const next =
        route.from === current
          ? route.to
          : route.to === current
            ? route.from
            : null;
      if (next !== null && !reached.has(next)) {
        reached.add(next);
        queue.push(next);
      }
    }
  }
  return reached;
}
