import test from "node:test";
import assert from "node:assert/strict";
import { SaveManager, newProfile, validSave } from "./starting/save-manager.js";
import {
  SettingsStore,
  defaults,
  sanitizeSettings,
} from "./starting/settings.js";
import { Tutorial, stages } from "./starting/tutorial.js";
class MemoryStorage {
  values = new Map();
  getItem(key) {
    return this.values.get(key) ?? null;
  }
  setItem(key, value) {
    this.values.set(key, value);
  }
}
test("new profiles have independent versioned progression and no kill counts", () => {
  const a = newProfile(),
    b = newProfile();
  assert.ok(validSave(a));
  assert.notEqual(a.profileId, b.profileId);
  a.inventory.push({ id: "essence" });
  assert.equal(b.inventory.length, 0);
  assert.equal("kills" in a, false);
});
test("continue picks newest valid slot; no saves disables continue", () => {
  const storage = new MemoryStorage(),
    saves = new SaveManager(storage);
  assert.equal(saves.latest(), null);
  saves.write(0, newProfile(), { now: "2026-12-07T01:00:00Z" });
  saves.write(1, newProfile(), { now: "2026-12-07T02:00:00Z" });
  assert.equal(saves.latest().slot, 1);
  storage.setItem("lantern-vale.save.2", "{broken");
  assert.equal(saves.list()[2].state, "invalid");
  assert.equal(saves.latest().slot, 1);
});
test("existing saves require overwrite confirmation and all other slots survive", () => {
  const storage = new MemoryStorage(),
    saves = new SaveManager(storage);
  const a = saves.write(0, newProfile());
  saves.write(1, newProfile());
  const before = saves.raw(1);
  assert.throws(() => saves.write(0, newProfile()), /confirmation/);
  assert.equal(saves.read(0).data.profileId, a.profileId);
  saves.write(0, newProfile(), { overwrite: true });
  assert.equal(saves.raw(1), before);
});
test("corrupt primary recovers backup without changing either stored file", () => {
  const storage = new MemoryStorage(),
    saves = new SaveManager(storage);
  const a = saves.write(0, newProfile());
  saves.write(0, { ...a, level: 2 }, { overwrite: true });
  storage.setItem("lantern-vale.save.0", "corrupt");
  const record = saves.read(0);
  assert.equal(record.state, "valid");
  assert.equal(record.recovered, true);
  assert.equal(record.data.level, 1);
  assert.equal(saves.raw(0), "corrupt");
});
test("bad version, NaN state and invalid positions are rejected", () => {
  const s = new SaveManager(new MemoryStorage());
  for (const change of [
    { version: 99 },
    { playtime: NaN },
    { savedAt: "yesterday-ish" },
    { player: { ...newProfile().player, position: [NaN, 0, 0] } },
    { tutorial: { stage: 20, completed: [] } },
  ])
    assert.equal(validSave({ ...newProfile(), ...change }), false);
  assert.throws(() => s.write(9, newProfile()), /slot/);
});
test("blocked storage and quota failure are safe and preserve prior save", () => {
  const blocked = new SaveManager({
    getItem() {
      throw Error("denied");
    },
  });
  assert.equal(blocked.list()[0].state, "unavailable");
  const storage = new MemoryStorage(),
    saves = new SaveManager(storage);
  saves.write(0, newProfile());
  const previous = saves.raw(0);
  storage.setItem = () => {
    throw Error("quota");
  };
  assert.throws(
    () => saves.write(0, newProfile(), { overwrite: true }),
    /quota/,
  );
  assert.equal(saves.raw(0), previous);
});
test("inventory, equipment, upgrades, skills, quests and world fields roundtrip", () => {
  const saves = new SaveManager(new MemoryStorage()),
    data = newProfile();
  data.inventory = [{ id: "essence", quantity: 1 }];
  data.equipment = { weapon: "spear" };
  data.weaponUpgrades = { spear: 1 };
  data.skills = { ward: true };
  data.quests = { path: "active" };
  data.world = { essenceCollected: true };
  data.bossCompletion = ["training"];
  const written = saves.write(0, data);
  assert.deepEqual(saves.read(0).data, written);
});
test("settings sanitize corruption, persist and validate unique full bindings", () => {
  const storage = new MemoryStorage(),
    store = new SettingsStore(storage);
  assert.deepEqual(store.read(), structuredClone(defaults));
  const custom = store.write({
    ...structuredClone(defaults),
    master: 0.2,
    invertY: true,
  });
  assert.deepEqual(store.read(), custom);
  assert.equal(
    sanitizeSettings({ version: 1, master: 4 }).master,
    defaults.master,
  );
  const duplicate = {
    version: 1,
    bindings: { ...defaults.bindings, parry: "w" },
  };
  assert.deepEqual(sanitizeSettings(duplicate).bindings, defaults.bindings);
  storage.setItem("lantern-vale.settings", "{broken");
  assert.deepEqual(store.read(), structuredClone(defaults));
});
test("tutorial advances only after performed goals; can resume completed goals", () => {
  const tutorial = new Tutorial();
  assert.equal(tutorial.record("judgment"), false);
  for (const goal of stages[0].goals.slice(0, -1)) tutorial.record(goal);
  assert.equal(tutorial.stage, 0);
  assert.equal(tutorial.record("interact"), true);
  assert.equal(tutorial.stage, 1);
  const loaded = new Tutorial(tutorial.snapshot());
  assert.equal(loaded.stage, 1);
  for (let stage = 1; stage < 5; stage++)
    for (const goal of stages[stage].goals) loaded.record(goal);
  assert.equal(loaded.stage, 5);
  assert.equal(loaded.record("judgment"), false);
});

test("newer-version primary is never silently downgraded to an old backup", () => {
  const storage = new MemoryStorage(),
    saves = new SaveManager(storage);
  const data = saves.write(0, newProfile());
  saves.write(0, data, { overwrite: true });
  storage.setItem(
    "lantern-vale.save.0",
    JSON.stringify({ ...data, version: 20 }),
  );
  assert.equal(saves.read(0).state, "invalid");
  assert.equal(JSON.parse(saves.raw(0)).version, 20);
});
