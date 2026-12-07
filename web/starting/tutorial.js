export const stages = [
  {
    title: "I · A wanderer awakens",
    text: "No familiar landmarks. Only the path beneath your feet.",
    goals: ["move", "camera", "sprint", "jump", "interact"],
  },
  {
    title: "II · What the light remembers",
    text: "The roadside stone answers the lantern. Its meaning remains unknown.",
    goals: ["lantern", "essence"],
  },
  {
    title: "III · Beyond the light",
    text: "A hollow sentinel stirs. Read its movements, then find your opening. Training proxy: protected vitality during lessons.",
    goals: ["lock", "light", "heavy", "combo"],
  },
  {
    title: "IV · A steady hand",
    text: "The sentinel’s weapon tells you when to defend. Practice one response at a time.",
    goals: ["parry", "riposte"],
    optionalGoals: ["perfect"],
  },
  {
    title: "V · The guardian’s echo",
    text: "A training echo guards the crossing. Break its resistance and bring the lantern’s power to bear. Not the final Forgotten Guardian encounter.",
    goals: ["bossPoise", "bossDisrupt", "judgment"],
  },
  {
    title: "The path lies ahead",
    text: "The starting study is complete. Your journey is saved locally. No final boss model or full campaign is included.",
    goals: [],
  },
];
export class Tutorial {
  constructor(data = { stage: 0, completed: [] }) {
    this.stage = data.stage;
    this.completed = new Set(data.completed);
    // Resume saves waiting only for a removed dodge or optional perfect lesson.
    while (
      this.stage < stages.length - 1 &&
      stages[this.stage].goals.every((goal) => this.completed.has(goal))
    )
      this.stage++;
  }
  record(event) {
    if (!(
      stages[this.stage].goals.includes(event) ||
      stages[this.stage].optionalGoals?.includes(event)
    ))
      return false;
    this.completed.add(event);
    if (stages[this.stage].goals.every((goal) => this.completed.has(goal))) {
      this.stage = Math.min(5, this.stage + 1);
      return true;
    }
    return false;
  }
  snapshot() {
    return { stage: this.stage, completed: [...this.completed] };
  }
}
