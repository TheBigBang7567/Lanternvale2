export const stages = [
  {
    title: "I · A wanderer awakens",
    text: "Find your footing on the Forgotten Path.",
    goals: ["move", "camera", "sprint", "jump", "dodge", "interact"],
  },
  {
    title: "II · What the light remembers",
    text: "Find the broken shrine beside the path. Light the lantern [L] and examine the golden trace [R].",
    goals: ["lantern", "essence"],
  },
  {
    title: "III · Beyond the light",
    text: "A hollow sentinel stirs. Learn its wind-up; use lock-on, light and heavy strikes, a second chained strike, and dodge. This training sentinel retains 8 vitality until the defense lesson is finished.",
    goals: ["lock", "light", "heavy", "combo", "combatDodge"],
  },
  {
    title: "IV · A steady hand",
    text: "Parry just before impact, then Riposte. A last-instant parry is a Perfect Deflection.",
    goals: ["parry", "riposte", "perfect"],
  },
  {
    title: "V · The guardian’s echo",
    text: "Training boss proxy: heavy strikes break poise; parry disrupts its attack. A stagger is a weak point. Below 25% health, parry or break poise to expose Judgment [F]. The training proxy retains its last vitality for the execution lesson.",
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
  }
  record(event) {
    if (!stages[this.stage].goals.includes(event)) return false;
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
