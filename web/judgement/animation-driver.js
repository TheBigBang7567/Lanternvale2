import { AnimationEvent } from "@babylonjs/core/Animations/animationEvent.js";

/** Clone source animation data; never inject events into shared imported clips. */
export class ExecutionAnimationDriver {
  groups = [];
  progress = 0;
  ready(player, boss, profile) {
    return [
      [player, profile.playerClip],
      [boss, profile.bossResistanceClip],
      [boss, profile.bossDeathClip],
    ].every(([actor, name]) =>
      actor?.groups.some(
        (group) => group.name === name && group.to > group.from,
      ),
    );
  }
  play(player, boss, run, emit) {
    this.dispose();
    const source = player.groups.find((g) => g.name === run.profile.playerClip);
    const group = source.clone(`judgement-${run.id}`, undefined, true);
    this.groups.push(group);
    this.playerGroup = group;
    player.groups.forEach((g) => g.stop());
    boss.groups.forEach((g) => g.stop());
    const frames = group.to - group.from;
    const track = group.targetedAnimations.find(
      (t) => t.animation.getKeys().length > 1,
    );
    if (!track) throw Error("No playable event track.");
    // Five source-motion demo cues. Production avian clips need authored contact markers.
    for (const [name, point] of run.profile.markers)
      track.animation.addEvent(
        new AnimationEvent(
          group.from + frames * point,
          () => emit(run.id, name),
          true,
        ),
      );
    const fps = track.animation.framePerSecond;
    this.baseSpeed = frames / (fps * run.profile.duration);
    group.start(false, this.baseSpeed, group.from, group.to);
  }
  react(actor, clip, run) {
    this.bossGroup?.stop();
    const source = actor.groups.find((g) => g.name === clip);
    if (!source) return;
    const group = source.clone(
      `judgement-boss-${run.id}-${clip}`,
      undefined,
      true,
    );
    this.groups.push(group);
    this.bossGroup = group;
    group.start(false, clip === run.profile.bossDeathClip ? 0.7 : 0.45);
  }
  update(reducedMotion) {
    const group = this.playerGroup;
    if (!group) return;
    const current = group.animatables[0]?.masterFrame ?? group.from;
    this.progress = Math.max(
      0,
      Math.min(1, (current - group.from) / (group.to - group.from)),
    );
    group.speedRatio =
      this.baseSpeed *
      (!reducedMotion && this.progress > 0.58 && this.progress < 0.64
        ? 0.55
        : 1);
  }
  dispose() {
    for (const group of this.groups) {
      group.stop();
      group.dispose();
    }
    this.groups = [];
    this.playerGroup = null;
    this.bossGroup = null;
    this.progress = 0;
  }
}
