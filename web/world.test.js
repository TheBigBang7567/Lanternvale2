import test from "node:test";
import assert from "node:assert/strict";
import {
  region,
  resources,
  recipes,
  shelters,
  roster,
  quests,
  minokawa,
  reachableAreas,
} from "./world/region-data.js";
const areaIds = new Set(region.areas.map((a) => a.id));
const resourceIds = new Set(resources.map((a) => a.id));
const enemyIds = new Set(roster.map((a) => a.id));

test("seven unique areas are connected from every entry, with no quest-gated base routes", () => {
  assert.equal(region.areas.length, 7);
  assert.equal(areaIds.size, 7);
  assert.ok(areaIds.has(region.entryArea));
  for (const route of region.routes) {
    assert.ok(areaIds.has(route.from) && areaIds.has(route.to));
    assert.notEqual(route.from, route.to);
    assert.equal(route.requiredQuest, undefined);
  }
  for (const area of region.areas)
    assert.equal(reachableAreas(area.id).size, 7);
});
test("no single base-route closure disconnects the basin; shortcuts are not access gates", () => {
  for (const edge of region.routes)
    assert.equal(
      reachableAreas(
        region.entryArea,
        region.routes.filter((r) => r.id !== edge.id),
      ).size,
      7,
      edge.id,
    );
  for (const shortcut of region.shortcuts) {
    assert.equal(shortcut.requiredForAccess, false);
    assert.ok(shortcut.areas.every((id) => areaIds.has(id)));
  }
});
test("all area encounter/resource references and roster schedules resolve", () => {
  for (const area of region.areas) {
    assert.ok(area.resources.every((id) => resourceIds.has(id)));
    assert.ok(area.encounters.every((id) => enemyIds.has(id)));
    assert.ok(area.risk.day <= area.risk.night);
  }
  const bands = new Set(region.timeBands.map((b) => b.id));
  for (const enemy of roster) {
    assert.ok(enemy.areas.every((id) => areaIds.has(id)));
    assert.ok(enemy.active.every((id) => bands.has(id)));
  }
  assert.equal(
    region.timeBands.reduce((sum, b) => sum + b.seconds, 0),
    1920,
  );
});
test("every crafting input is positive, sourced and non-boss-exclusive", () => {
  for (const recipe of recipes)
    for (const [id, amount] of Object.entries(recipe.inputs)) {
      assert.ok(resourceIds.has(id));
      assert.ok(Number.isInteger(amount) && amount > 0);
      assert.notEqual(id, "celestial-plume");
    }
  for (const material of resources) {
    assert.ok(material.sources.length > 0);
    assert.ok(material.sources.every((s) => areaIds.has(s.area)));
  }
  const residue = resources.find((r) => r.id === "night-residue");
  assert.ok(residue.sources.some((s) => s.method === "limited-barter"));
});
test("main quest supports alternative evidence without locking early boss access", () => {
  const main = quests.find((q) => q.kind === "main");
  assert.ok(main.evidenceAlternatives.length > main.evidenceNeeded);
  assert.equal(main.evidenceRequiredForArenaAccess, false);
  assert.equal(main.boss, "minokawa");
  const discoveries = new Set(region.areas.flatMap((a) => a.discoveries));
  for (const id of main.evidenceAlternatives) assert.ok(discoveries.has(id));
  for (const q of quests) {
    assert.ok(q.areas.every((id) => areaIds.has(id)));
    if (q.discovery) assert.ok(discoveries.has(q.discovery));
    if (q.recipe) assert.ok(recipes.some((r) => r.id === q.recipe));
    if (q.shelters)
      assert.ok(q.shelters.every((id) => shelters.some((s) => s.id === id)));
  }
});
test("Minokawa is the only first major boss and has distinct ground/air/eclipse phase rules", () => {
  assert.equal(region.firstMajorBossId, "minokawa");
  assert.deepEqual(
    roster.filter((e) => e.role === "first-major-boss").map((e) => e.id),
    ["minokawa"],
  );
  assert.equal(minokawa.name, "MINOKAWA");
  assert.deepEqual(
    minokawa.phases.map((p) => p.healthAbove),
    [0.7, 0.35, 0],
  );
  assert.equal(new Set(minokawa.phases.map((p) => p.rule)).size, 3);
  for (const p of minokawa.phases)
    assert.ok(p.attackIds.every((id) => minokawa.attackIds.includes(id)));
  assert.equal(minokawa.supportsCoop, false);
  assert.equal(minokawa.assetStatus, "no-approved-model-or-animation");
});
test("production Judgment is explicit, posture/disruption-gated and never forces a health floor", () => {
  const j = minokawa.judgment;
  assert.equal(j.bossId, "minokawa");
  assert.equal(j.requiresExplicitInput, true);
  assert.equal(j.requiresPostureBreak, true);
  assert.equal(j.requiresCurrentLanternDisruption, true);
  assert.equal(j.requiresGrounded, true);
  assert.equal(j.automaticAtHealthThreshold, false);
  assert.equal(j.trainingHealthFloor, false);
  assert.equal(j.ordinaryCombatDefeatAllowed, true);
  assert.ok(j.maximumHealthFraction > 0 && j.maximumHealthFraction < 0.25);
  const plume = resources.find((r) => r.id === "celestial-plume");
  assert.equal(plume.respawn, "never");
  assert.equal(plume.stackLimit, 1);
});

test("content IDs are unique and the specification is renderer-independent serializable data", () => {
  for (const collection of [
    region.areas,
    region.routes,
    region.shortcuts,
    resources,
    recipes,
    shelters,
    roster,
    quests,
  ])
    assert.equal(new Set(collection.map((x) => x.id)).size, collection.length);
  const all = {
    region,
    resources,
    recipes,
    shelters,
    roster,
    quests,
    minokawa,
  };
  assert.deepEqual(JSON.parse(JSON.stringify(all)), all);
  assert.equal(region.implementationStatus, "design-only");
});

test("current seven public Region 01 locations map into the connected legacy survey without extra progression gates", () => {
  assert.deepEqual(
    region.locations.map((location) => location.name),
    [
      "Forest Outskirts",
      "Forgotten Path",
      "Forgotten Hamlet",
      "Whispering River",
      "Hollow Marsh",
      "Overgrown Ruins",
      "Ancient Grove",
    ],
  );
  assert.equal(new Set(region.locations.map((l) => l.id)).size, 7);
  for (const location of region.locations) {
    assert.ok(location.areaIds.every((id) => areaIds.has(id)));
    for (const id of location.routeIds || [])
      assert.ok(region.routes.some((route) => route.id === id));
  }
  const grove = region.locations.find((l) => l.id === "ancient-grove");
  assert.ok(grove.areaIds.includes(minokawa.area));
  assert.equal(region.implementationStatus, "design-only");
});
