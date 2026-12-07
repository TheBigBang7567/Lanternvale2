import { executionAvailability } from "./availability.js";

const ORDER = [
  "manifestation",
  "resistance",
  "strike",
  "resolution",
  "complete",
];
/** Single-player, renderer-independent coordinator. Only strike markers commit defeat. */
export class ExecutionSystem {
  active = null;
  serial = 0;
  completedInstances = new Set();
  lastError = null;
  constructor(adapter) {
    this.adapter = adapter;
  }
  availability(snapshot, profile) {
    if (this.active)
      return { allowed: false, reason: "Judgement is already active." };
    if (this.completedInstances.has(snapshot?.target?.instanceId))
      return { allowed: false, reason: "Encounter already resolved." };
    return executionAvailability(snapshot, profile);
  }
  request(snapshot, profile) {
    if (!this.availability(snapshot, profile).allowed) return false;
    const run = {
      id: ++this.serial,
      instanceId: snapshot.target.instanceId,
      profile,
      stage: "activation",
      next: 0,
      committed: false,
      paid: false,
      reserved: false,
      startedAt: snapshot.now,
    };
    this.active = run;
    this.lastError = null;
    try {
      if (!this.adapter.reserve(run)) {
        this.active = null;
        return false;
      }
      run.reserved = true;
      if (!this.adapter.spend(profile.energyCost)) {
        this.finish(false, "resource-race");
        return false;
      }
      run.paid = true;
      if (this.adapter.begin(run) === false) {
        this.finish(false, "animation-start-failed");
        return false;
      }
      return this.active === run;
    } catch (error) {
      this.lastError = error;
      this.finish(false, "adapter-error");
      return false;
    }
  }
  marker(runId, name) {
    const run = this.active;
    if (!run || run.id !== runId || ORDER[run.next] !== name) return false;
    try {
      if (!this.adapter.valid(run)) {
        this.finish(run.committed, "invalid-participants");
        return false;
      }
      if (name === "strike") {
        // Adapter commit MUST be an idempotent synchronous defeat transaction.
        if (this.adapter.commit(run) !== true) {
          this.finish(false, "commit-rejected");
          return false;
        }
        run.committed = true;
        this.completedInstances.add(run.instanceId);
      }
      run.stage = name;
      run.next++;
      this.adapter.present?.(name, run);
      if (name === "complete") this.finish(true, "complete");
      return true;
    } catch (error) {
      this.lastError = error;
      this.finish(run.committed, "adapter-error");
      return false;
    }
  }
  tick(now, dt) {
    const run = this.active;
    if (!run) return;
    try {
      if (
        !Number.isFinite(now) ||
        !Number.isFinite(dt) ||
        dt < 0 ||
        now - run.startedAt > run.profile.duration + 4 ||
        !this.adapter.valid(run)
      ) {
        this.finish(run.committed, "watchdog-or-invalid");
        return;
      }
      this.adapter.update?.(run, dt);
    } catch (error) {
      this.lastError = error;
      this.finish(run.committed, "adapter-error");
    }
  }
  cancel(reason = "cancelled") {
    if (this.active) this.finish(this.active.committed, reason);
  }
  finish(success, reason) {
    const run = this.active;
    if (!run) return;
    this.active = null; // Invalidate callbacks before cleanup or reward observers can re-enter.
    try {
      this.adapter.cleanup?.(run);
    } catch (error) {
      this.lastError = error;
    }
    try {
      if (run.paid && !run.committed)
        this.adapter.refund(run.profile.energyCost);
    } catch (error) {
      this.lastError = error;
    }
    try {
      if (run.reserved) this.adapter.release(run);
    } catch (error) {
      this.lastError = error;
    }
    try {
      this.adapter.finished?.({
        success: !!success && run.committed,
        committed: run.committed,
        reason,
        run,
      });
    } catch (error) {
      this.lastError = error;
    }
  }
}
