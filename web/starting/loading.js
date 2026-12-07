/** Real completed-task progress, never a fabricated download percentage. */
export class LoadingSession {
  constructor(tasks, notify = () => {}) {
    this.tasks = tasks;
    this.notify = notify;
    this.running = false;
    this.complete = new Set();
    this.error = null;
  }
  snapshot(label = "") {
    return {
      total: this.tasks.length,
      completed: this.complete.size,
      label,
      running: this.running,
      error: this.error,
    };
  }
  async run() {
    if (this.running) return false;
    this.running = true;
    this.error = null;
    this.complete.clear();
    this.notify(this.snapshot());
    try {
      // Sequential tasks keep progress honest and retry cleanup deterministic.
      for (const task of this.tasks) {
        this.notify(this.snapshot(task.label));
        await task.load();
        this.complete.add(task.id);
        this.notify(this.snapshot(task.label));
      }
      return true;
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
      return false;
    } finally {
      this.running = false;
      this.notify(this.snapshot());
    }
  }
}

export const loadingTips = [
  "Explore dark corners to discover hidden pathways.",
  "Observe enemy movements to identify attack openings.",
  "Perfect parries create opportunities for counterattacks.",
  "Some enemies can temporarily restrict your abilities.",
  "Your lantern is more than a source of light.",
  "Different monsters have unique combat mechanics.",
];
export function loadingTip(elapsed) {
  return loadingTips[Math.floor(Math.max(0, elapsed) / 6) % loadingTips.length];
}
