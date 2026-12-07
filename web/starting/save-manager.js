import { bounds,locations } from '../region/layout.js';
import { validRegionState,RegionProgression } from '../region/progression.js';
export const SAVE_VERSION = 2;
export function migrateSave(data){
 if(data.version!==1)return data;
 return {...structuredClone(data),version:2,world:{...structuredClone(data.world),region:new RegionProgression().snapshot()}};
}
export const SLOT_COUNT = 3;
const prefix = "lantern-vale.save.";
const object = (value) =>
  value && typeof value === "object" && !Array.isArray(value);
const finite = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
export function newProfile(now = new Date().toISOString()) {
  return {
    version: SAVE_VERSION,
    profileId: globalThis.crypto.randomUUID(),
    createdAt: now,
    savedAt: now,
    location: "The Forgotten Path",
    playtime: 0,
    level: 1,
    player: {
      health: 100,
      power: 100,
      stamina: 100,
      position: [0, 0, -4],
      weapon: "daggers",
    },
    tutorial: { stage: 0, completed: [] },
    inventory: [],
    equipment: { weapon: "daggers" },
    weaponUpgrades: {},
    skills: {},
    world: { essenceCollected: false },
    bossCompletion: [],
    quests: {},
  };
}
export function validSave(value) {
  return (
    object(value) &&
    [1,SAVE_VERSION].includes(value.version) &&
    typeof value.profileId === "string" &&
    value.profileId.length <= 100 &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.savedAt === "string" &&
    Number.isFinite(Date.parse(value.savedAt)) &&
    (value.location === "The Forgotten Path" || (value.version===2&&locations.some(l=>l.name===value.location))) &&
    finite(value.playtime, 0, 1e10) &&
    finite(value.level, 1, 999) &&
    object(value.player) &&
    finite(value.player.health, 0, 100) &&
    finite(value.player.power, 0, 100) &&
    finite(value.player.stamina, 0, 100) &&
    Array.isArray(value.player.position) &&
    value.player.position.length === 3 &&
    (value.version===1?value.player.position.every((n)=>finite(n,-30,30)):
      finite(value.player.position[0],bounds.minX,bounds.maxX)&&finite(value.player.position[1],-10,40)&&finite(value.player.position[2],bounds.minZ,bounds.maxZ)) &&
    ["daggers", "greatsword", "spear", "staff", "bow"].includes(
      value.player.weapon,
    ) &&
    object(value.tutorial) &&
    Number.isInteger(value.tutorial.stage) &&
    finite(value.tutorial.stage, 0, 5) &&
    Array.isArray(value.tutorial.completed) &&
    value.tutorial.completed.every(
      (x) => typeof x === "string" && x.length <= 100,
    ) &&
    Array.isArray(value.inventory) &&
    object(value.equipment) &&
    object(value.weaponUpgrades) &&
    object(value.skills) &&
    object(value.world) &&
    typeof value.world.essenceCollected === "boolean" &&
    (value.world.region===undefined||validRegionState(value.world.region)) &&
    (value.world.regionCreatureDefeated===undefined||typeof value.world.regionCreatureDefeated==='boolean') &&
    Array.isArray(value.bossCompletion) &&
    object(value.quests)
  );
}
export class SaveManager {
  constructor(storage) {
    this.storage = storage;
  }
  key(slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT)
      throw new Error("Invalid save slot.");
    return prefix + slot;
  }
  raw(slot) {
    return this.storage.getItem(this.key(slot));
  }
  read(slot) {
    try {
      const raw = this.raw(slot);
      if (raw === null) return { slot, state: "empty" };
      try {
        const primary = JSON.parse(raw);
        if (
          Number.isInteger(primary?.version) &&
          primary.version > SAVE_VERSION
        )
          return {
            slot,
            state: "invalid",
            message:
              "This save belongs to a newer version. Original data retained.",
          };
      } catch {
        /* Corrupt JSON may still have a valid backup. */
      }

      for (const [text, recovered] of [
        [raw, false],
        [this.storage.getItem(this.key(slot) + ".backup"), true],
      ]) {
        try {
          if (!text || text.length > 500000) continue;
          const data = JSON.parse(text);
          if (validSave(data)) return { slot, state: "valid", data:migrateSave(data), recovered };
        } catch {
          /* Try backup without modifying either stored value. */
        }
      }
      return {
        slot,
        state: "invalid",
        message: "Unreadable or unsupported save. Original data retained.",
      };
    } catch {
      return {
        slot,
        state: "unavailable",
        message: "Browser storage is unavailable.",
      };
    }
  }
  list() {
    return Array.from({ length: SLOT_COUNT }, (_, slot) => this.read(slot));
  }
  latest() {
    return (
      this.list()
        .filter((x) => x.state === "valid")
        .sort(
          (a, b) => Date.parse(b.data.savedAt) - Date.parse(a.data.savedAt),
        )[0] || null
    );
  }
  write(
    slot,
    data,
    { overwrite = false, now = new Date().toISOString() } = {},
  ) {
    const key = this.key(slot),
      previous = this.raw(slot);
    if (previous !== null && !overwrite)
      throw new Error("Overwrite confirmation is required.");
    const next = { ...data, savedAt: now };
    if (!validSave(next))
      throw new Error("Refusing to write invalid save data.");
    const text = JSON.stringify(next);
    if (text.length > 500000) throw new Error("Save exceeds storage budget.");
    // Backup only a valid primary. Never replace a usable backup with corrupt text.
    if (previous) {
      try {
        if (validSave(JSON.parse(previous)))
          this.storage.setItem(key + ".backup", previous);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
    }
    this.storage.setItem(key, text);
    return next;
  }
}
