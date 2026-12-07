/** Renderer-independent timeline. No gameplay timers, wall clock or identity exposition. */
export const awakeningDuration = 10;
const smooth = (value) => {
  const n = Math.max(0, Math.min(1, value));
  return n * n * (3 - 2 * n);
};
export function awakeningFrame(elapsed, reducedMotion = false) {
  const t = Math.max(0, Math.min(awakeningDuration, elapsed));
  return {
    elapsed: t,
    darkness: 1 - smooth(t / 2.2),
    phase:
      t < 2.2
        ? "darkness"
        : t < 4
          ? "stirring"
          : t < 7.5
            ? "rising"
            : "handoff",
    caption:
      t < 3
        ? "Wind in the leaves. A bell, somewhere beyond the trees."
        : t < 7
          ? "An unfamiliar path. A light still burning."
          : "No memory. Only the way ahead.",
    cameraBlend: reducedMotion ? 1 : smooth((t - 2) / 8),
    light: 0.5 + smooth(t / 4) * 1.3,
    reducedMotion,
    complete: t >= awakeningDuration,
  };
}
export class AwakeningSequence {
  elapsed = 0;
  paused = false;
  finished = false;
  constructor({ frame, cue = () => {}, finish }) {
    this.adapter = { frame, cue, finish };
    this.cues = new Set();
  }
  start() {
    this.elapsed = 0;
    this.paused = false;
    this.finished = false;
    this.cues.clear();
    this.adapter.frame(awakeningFrame(0));
  }
  tick(dt, reducedMotion = false) {
    if (this.finished || this.paused || !Number.isFinite(dt) || dt < 0) return;
    this.elapsed = Math.min(awakeningDuration, this.elapsed + dt);
    const frame = awakeningFrame(this.elapsed, reducedMotion);
    for (const [name, at] of [
      ["bell", 0.5],
      ["stir", 2.2],
      ["rise", 4],
    ])
      if (this.elapsed >= at && !this.cues.has(name)) {
        this.cues.add(name);
        this.adapter.cue(name);
      }
    this.adapter.frame(frame);
    if (frame.complete) this.finish();
  }
  finish() {
    if (this.finished) return;
    this.finished = true;
    this.paused = false;
    this.adapter.finish();
  }
}
