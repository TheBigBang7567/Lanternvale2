/** Locally synthesized placeholders; no copyrighted audio or external requests. */
export class UIAudio {
  constructor() {
    this.context = null;
    this.nodes = [];
    this.scene = "menu";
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
        // Procedural filtered noise is a placeholder wind bed, not a field recording.
        const buffer = this.context.createBuffer(
          1,
          this.context.sampleRate * 2,
          this.context.sampleRate,
        );
        const samples = buffer.getChannelData(0);
        let seed = 1729;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          samples[i] = (seed / 4294967296) * 2 - 1;
        }
        const wind = this.context.createBufferSource(),
          filter = this.context.createBiquadFilter(),
          gain = this.context.createGain();
        wind.buffer = buffer;
        wind.loop = true;
        filter.type = "lowpass";
        filter.frequency.value = 420;
        wind.connect(filter);
        filter.connect(gain);
        gain.connect(this.context.destination);
        wind.start();
        this.nodes.push({
          oscillator: wind,
          gain,
          channel: "ambient",
          strength: 0.08,
        });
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
        settings.master *
          settings[node.channel] *
          (node.strength || 0.018) *
          (node.channel === "music" &&
          ["opening", "opening-paused"].includes(this.scene)
            ? 0
            : 1),
        this.context.currentTime,
        0.2,
      );
  }
  setScene(scene) {
    this.scene = scene;
    this.apply(this.settings);
  }
  bell() {
    if (
      !this.context ||
      this.settings.master === 0 ||
      this.settings.ambient === 0
    )
      return;
    const now = this.context.currentTime;
    for (const [frequency, strength] of [
      [220, 0.025],
      [554.4, 0.009],
      [880, 0.004],
    ]) {
      const oscillator = this.context.createOscillator(),
        gain = this.context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(
        Math.max(
          0.0001,
          this.settings.master * this.settings.ambient * strength,
        ),
        now,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(now + 3);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    }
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
