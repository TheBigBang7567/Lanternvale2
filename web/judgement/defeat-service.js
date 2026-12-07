/** Reusable single-session transaction guard. Persist completion keys in the game's save adapter. */
export class DefeatService {
  committed = new Set();
  commit(instanceId, applyDefeat) {
    if (this.committed.has(instanceId)) return false;
    // applyDefeat must only mutate local encounter state, with no external observers.
    applyDefeat();
    this.committed.add(instanceId);
    return true;
  }
}
