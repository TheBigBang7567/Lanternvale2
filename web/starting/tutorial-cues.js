import { stages } from "./tutorial.js";
/** Presentation only: original tutorial event IDs/save schema remain unchanged. */
export function tutorialCue(
  tutorial,
  { bindings, nearShrine = false, lanternOn = true },
) {
  const key = (action) =>
    bindings[action] === " " ? "SPACE" : (bindings[action] || "").toUpperCase();
  const labels = {
    move: `Find your footing · ${["forward", "left", "back", "right"].map(key).join(" ")}`,
    camera: "Look around · RMB drag",
    sprint: `Run along the path · ${key("sprint")}`,
    jump: `Step over the broken path · ${key("jump")}`,
    dodge: `Practice a dodge · ${key("dodge")}`,
    interact: nearShrine
      ? `Examine the weathered stone · ${key("interact")}`
      : "Follow the amber trace to the broken roadside stone.",
    lantern: nearShrine
      ? `Wake the lantern · ${key("lantern")}`
      : "Return to the broken roadside stone.",
    essence: nearShrine
      ? lanternOn
        ? `Gather the revealed memory · ${key("interact")}`
        : `Light your lantern · ${key("lantern")}`
      : "A trace waits at the roadside stone.",
    lock: `Face the training sentinel · ${key("lock")}`,
    light: "Try a light strike · LMB",
    heavy: `Try a heavy strike · ${key("heavy")}`,
    combo: "Follow a light strike with a second light strike.",
    combatDodge: `Dodge the sentinel’s wind-up · ${key("dodge")}`,
    parry: `Deflect an incoming strike · ${key("parry")}`,
    riposte: `After a parry, riposte · ${key("riposte")}`,
    perfect: `Parry just before impact · ${key("parry")}`,
    bossPoise: `Break the training guardian’s poise with heavy strikes · ${key("heavy")}`,
    bossDisrupt: `Disrupt the guardian with a parry · ${key("parry")}`,
    judgment: `Face the staggered guardian and invoke Judgement · ${key("judgment")}`,
  };
  const goals = stages[tutorial.stage]?.goals || [];
  const goal = goals.find((id) => !tutorial.completed.has(id)) || null;
  const contexts = {
    interact: nearShrine
      ? "A worn symbol catches the amber light."
      : "The broken stone stands to the left of the path.",
    lantern: "Your light reveals what the forest has concealed.",
    essence: "A little warmth remains.",
    perfect:
      "Training objective: successful deflection within 80 milliseconds of input.",
    judgment:
      "Training only: ≤25% vitality, 50 power, safe range, current poise break and disruption. Renew both primers within 10 seconds, then use the short stagger window.",
  };
  return {
    goal,
    label: labels[goal] || "The starting study is complete.",
    context: contexts[goal] || "",
    completed: goals.filter((id) => tutorial.completed.has(id)).length,
    total: goals.length,
  };
}
