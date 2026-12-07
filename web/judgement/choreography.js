const base = {
  characterId: "wanderer",
  direction: "front",
  anatomy: "humanoid-proxy",
  bossId: "guardian-training",
  ready: true,
  threshold: 0.25,
  minimumDistance: 0.8,
  range: 3.2,
  energyCost: 50,
  duration: 5.5,
  bossResistanceClip: "Hit_B",
  bossDeathClip: "Death_A",
  markers: [
    ["manifestation", 0.19],
    ["resistance", 0.36],
    ["strike", 0.64],
    ["resolution", 0.79],
    ["complete", 0.98],
  ],
  disclosure:
    "Training-only source-motion blockout; not a final authored execution.",
};
export const trainingChoreographies = {
  daggers: {
    ...base,
    id: "training-daggers",
    weapon: "daggers",
    playerClip: "Dualwield_Melee_Attack_Stab",
    duration: 4.6,
    cameraSide: -1,
    trail: "paired-arcs",
  },
  greatsword: {
    ...base,
    id: "training-greatsword",
    weapon: "greatsword",
    playerClip: "2H_Melee_Attack_Chop",
    duration: 6,
    cameraSide: 1,
    trail: "overhead",
  },
  spear: {
    ...base,
    id: "training-spear",
    weapon: "spear",
    playerClip: "1H_Melee_Attack_Stab",
    duration: 5,
    cameraSide: -1,
    trail: "piercing-line",
  },
  staff: {
    ...base,
    id: "training-staff",
    weapon: "staff",
    playerClip: "Spellcast_Shoot",
    cameraSide: 1,
    trail: "lantern-spiral",
  },
  bow: {
    ...base,
    id: "training-bow",
    weapon: "bow",
    playerClip: "Unarmed_Melee_Attack_Kick",
    duration: 4.8,
    cameraSide: -1,
    trail: "defensive-arc",
  },
};

/** Dedicated avian direction: never falls back to a humanoid training profile. */
export const minokawaChoreographies = [
  "daggers",
  "greatsword",
  "spear",
  "staff",
  "bow",
].map((weapon) => ({
  id: `minokawa-wanderer-${weapon}-underwing`,
  bossId: "minokawa",
  characterId: "wanderer",
  weapon,
  anatomy: "giant-avian",
  direction: "underwing-left",
  ready: false,
  threshold: 0.12,
  minimumDistance: 1.5,
  range: 3.5,
  energyCost: 50,
  duration: 8,
  playerClip: `Judgement_Minokawa_${weapon}_Player`,
  bossResistanceClip: "Judgement_Minokawa_Resistance",
  bossDeathClip: "Judgement_Minokawa_Collapse",
  anchors: [
    "underwing-left-contact",
    "outside-beak-talon-clearance",
    "player-exit-ground",
  ],
  beats: [
    "avian-supported-collapse",
    "lantern-charge",
    "wing-resistance",
    "anatomical-contact",
    "celestial-release",
    "feather-settle",
  ],
  contact:
    weapon === "spear"
      ? "aligned-underwing-pierce"
      : weapon === "greatsword"
        ? "grounded-overhead-release"
        : weapon === "daggers"
          ? "paired-marking-strikes"
          : weapon === "staff"
            ? "directed-lantern-release"
            : "close-draw-marked-shot",
  disclosure:
    "Specification only: actual avian animations, safe anchors and contact validation are missing.",
}));
