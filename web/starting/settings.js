export const defaults = Object.freeze({
  renderScale: 1,
  shadows: true,
  bloom: true,
  fps: 60,
  master: 0.65,
  music: 0.35,
  ambient: 0.4,
  effects: 0.6,
  sensitivity: 1,
  invertY: false,
  reducedMotion: false,
  largeText: false,
  subtitles: true,
  assistance: false,
  lockFollow: true,
  bindings: {
    forward: "w",
    back: "s",
    left: "a",
    right: "d",
    sprint: "shift",
    jump: " ",
    parry: "q",
    riposte: "e",
    judgment: "f",
    interact: "r",
    lantern: "l",
    lock: "tab",
    heavy: "h",
  },
});
export function sanitizeSettings(raw) {
  const next = structuredClone(defaults);
  if (!raw || typeof raw !== "object" || raw.version !== 1) return next;
  for (const key of [
    "shadows",
    "bloom",
    "invertY",
    "reducedMotion",
    "largeText",
    "subtitles",
    "assistance",
    "lockFollow",
  ])
    if (typeof raw[key] === "boolean") next[key] = raw[key];
  for (const [key, min, max] of [
    ["renderScale", 0.5, 1.5],
    ["master", 0, 1],
    ["music", 0, 1],
    ["ambient", 0, 1],
    ["effects", 0, 1],
    ["sensitivity", 0.25, 3],
  ])
    if (Number.isFinite(raw[key]) && raw[key] >= min && raw[key] <= max)
      next[key] = raw[key];
  if ([30, 60, 120, 0].includes(raw.fps)) next.fps = raw.fps;
  const allowed = /^(?:[a-z0-9]|shift|alt|tab| )$/;
  const bindings = { ...raw.bindings };
  // Legacy controls included dodge. Reserve Space for jump on their first read;
  // swap a custom Space binding onto the former jump key rather than discarding it.
  if (Object.hasOwn(bindings, "dodge")) {
    const previousJump = bindings.jump;
    delete bindings.dodge;
    bindings.jump = " ";
    for (const action of Object.keys(defaults.bindings))
      if (action !== "jump" && bindings[action] === " ")
        bindings[action] = previousJump;
  }
  const entries = Object.keys(defaults.bindings).map((key) => [
    key,
    bindings[key],
  ]);
  if (
    entries.every(([, v]) => typeof v === "string" && allowed.test(v)) &&
    new Set(entries.map(([, v]) => v)).size === entries.length
  )
    next.bindings = Object.fromEntries(entries);
  return next;
}
export class SettingsStore {
  constructor(storage) {
    this.storage = storage;
  }
  read() {
    try {
      return sanitizeSettings(
        JSON.parse(this.storage.getItem("lantern-vale.settings")),
      );
    } catch {
      return structuredClone(defaults);
    }
  }
  write(settings) {
    const valid = sanitizeSettings({ ...settings, version: 1 });
    this.storage.setItem(
      "lantern-vale.settings",
      JSON.stringify({ ...valid, version: 1 }),
    );
    return valid;
  }
}
