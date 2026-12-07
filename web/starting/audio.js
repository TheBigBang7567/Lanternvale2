/** Locally synthesized placeholders; no copyrighted audio or external requests. */
export class UIAudio {
  constructor() {
    this.context = null;
    this.nodes = [];
    this.settings = { master: 0.65, music: 0.35, ambient: 0.4, effects: 0.6 };
  }
  unlock() {
    try {
      if (!this.context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        this.context = new Context();
        for (const [frequency, channel] of [
          [55, "music"],
          [82.41, "music"],
          [147.12, "ambient"],
        ]) {
          const oscillator = this.context.createOscillator(),
            gain = this.context.createGain();
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          oscillator.connect(gain);
          gain.connect(this.context.destination);
          oscillator.start();
          this.nodes.push({ oscillator, gain, channel });
        }
        this.apply(this.settings);
      }
      this.context.resume().catch(() => {});
    } catch {
      /* Optional audio; never block navigation. */
    }
  }
  apply(settings) {
    this.settings = settings;
    for (const node of this.nodes)
      node.gain.gain.setTargetAtTime(
        settings.master * settings[node.channel] * 0.018,
        this.context.currentTime,
        0.2,
      );
  }
  tone(select = false) {
    if (!this.context) return;
    const now = this.context.currentTime,
      oscillator = this.context.createOscillator(),
      gain = this.context.createGain();
    oscillator.frequency.setValueAtTime(select ? 440 : 660, now);
    oscillator.type = "sine";
    gain.gain.setValueAtTime(
      this.settings.master * this.settings.effects * 0.045,
      now,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start();
    oscillator.stop(now + 0.16);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }
  suspend() {
    this.context?.suspend().catch(() => {});
  }
  dispose() {
    for (const { oscillator } of this.nodes) oscillator.stop();
    this.context?.close();
  }
}
