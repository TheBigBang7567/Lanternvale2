/** Generic, non-spatial movement Foley. Uses actual movement, not held input.
 * Surface-specific/foot-plant animation synchronization remains an authoring task.
 */
export class MovementFoley {
  constructor(getContext, settings, urls) {
    this.urls = urls;
    this.decoding = new Set();
    this.getContext = getContext;
    this.settings = settings;
    this.data = {};
    this.buffers = {};
    this.sources = new Set();
    this.grounded = true;
    this.disposed = false;
  }
  async prepare() {
    const results = await Promise.allSettled(
      Object.entries(this.urls).map(async ([name, url]) => {
        const response = await fetch(url);
        if (!response.ok) throw Error(`Unable to load ${name} Foley`);
        const data = await response.arrayBuffer();
        if (!this.disposed) this.data[name] = data;
      }),
    );
    this.failed = results.some((result) => result.status === "rejected");
    return !this.failed; // Audio failure is optional and must not prevent scene entry.
  }
  decode() {
    const context = this.getContext();
    if (!context || this.disposed) return;
    for (const [name, data] of Object.entries(this.data)) {
      if (this.decoding.has(name)) continue;
      this.decoding.add(name);
      context
        .decodeAudioData(data.slice(0))
        .then((buffer) => {
          if (!this.disposed) this.buffers[name] = buffer;
        })
        .catch(() => {
          this.failed = true;
        });
    }
  }

  source(name, loop = false) {
    const context = this.getContext();
    if (
      !context ||
      context.state !== "running" ||
      !this.buffers[name] ||
      this.disposed
    )
      return null;
    const source = context.createBufferSource(),
      gain = context.createGain();
    source.buffer = this.buffers[name];
    source.loop = loop;
    const settings = this.settings();
    gain.gain.value = settings.master * settings.effects * (loop ? 0.35 : 0.5);
    source.connect(gain);
    gain.connect(context.destination);
    source.start();
    const voice = { source, gain };
    this.sources.add(voice);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      this.sources.delete(voice);
    };
    return voice;
  }
  update({ distance, dt, grounded, enabled }) {
    if (this.disposed) return;
    this.decode();
    const speed = dt > 0 ? distance / dt : 0;
    const moving = enabled && grounded && speed > 0.1 && speed < 12;
    if (!enabled) {
      this.stop();
      this.grounded = grounded;
      return;
    }
    if (!this.grounded && grounded) this.source("land");
    this.grounded = grounded;
    if (moving && !this.walking) this.walking = this.source("walking", true);
    if (!moving && this.walking) {
      this.walking.source.stop();
      this.walking = null;
    }
    const settings = this.settings();
    for (const voice of this.sources)
      voice.gain.gain.value =
        settings.master *
        settings.effects *
        (voice === this.walking ? 0.35 : 0.5);
    if (this.walking)
      this.walking.source.playbackRate.value = Math.max(
        0.7,
        Math.min(1.5, speed / 3.2),
      );
  }
  stop() {
    for (const voice of this.sources) {
      try {
        voice.source.stop();
      } catch {}
      voice.source.disconnect();
      voice.gain.disconnect();
    }
    this.sources.clear();
    this.walking = null;
  }
  reset() {
    this.stop();
    this.grounded = true;
  }
  dispose() {
    this.disposed = true;
    this.stop();
    this.data = {};
    this.buffers = {};
  }
}
