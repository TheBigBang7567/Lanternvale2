import "./judgement.css";
export class JudgementPresentation {
  constructor(pause, onRecoverySkip) {
    const container = document.createElement("div");
    container.id = "judgement-presentation";
    container.innerHTML = `<div id="judgement-ready" hidden role="status"><span>✧</span><div><small>ANCIENT LANTERN · ULTIMATE</small><strong>Lantern’s Judgement</strong><p>Boss grounded. Resistance broken.</p></div><kbd id="judgement-key">F</kbd></div><section id="judgement-cinematic" hidden aria-label="Lantern’s Judgement cinematic"><small id="judgement-disclosure"></small><h2>LANTERN’S JUDGEMENT</h2><p id="judgement-beat" role="status"></p><div class="judgement-track"><i id="judgement-progress"></i></div><button id="judgement-pause">PAUSE</button><button id="judgement-recovery" hidden>RETURN TO GAMEPLAY →</button></section><div id="judgement-result" hidden role="status"></div>`;
    document.body.append(container);
    this.container = container;
    this.$ = (id) => container.querySelector("#" + id);
    this.$("judgement-pause").onclick = pause;
    this.$("judgement-recovery").onclick = onRecoverySkip;
  }
  available(allowed, key) {
    this.$("judgement-ready").hidden = !allowed;
    this.$("judgement-key").textContent = key.toUpperCase();
  }
  begin(profile) {
    this.clearResult();
    document.body.classList.add("judgement-active");
    this.$("judgement-ready").hidden = true;
    this.$("judgement-cinematic").hidden = false;
    this.$("judgement-disclosure").textContent = profile.disclosure;
    this.cue("activation");
  }
  cue(stage) {
    this.$("judgement-beat").textContent =
      {
        activation: "The ancient lantern answers.",
        manifestation: "Gather the light.",
        resistance: "A final resistance.",
        strike: "Break the darkness.",
        resolution: "Let the borrowed light return.",
        complete: "The light endures.",
      }[stage] || "";
    this.$("judgement-recovery").hidden = stage !== "resolution";
  }
  progress(value) {
    this.$("judgement-progress").style.width = Math.round(value * 100) + "%";
  }
  finish(committed) {
    document.body.classList.remove("judgement-active");
    this.$("judgement-cinematic").hidden = true;
    if (committed) {
      this.$("judgement-result").hidden = false;
      this.$("judgement-result").textContent =
        "GUARDIAN ECHO RESOLVED · Tutorial progression recorded. Training proxy: no item reward.";
      this.resultRemaining = 5;
    }
  }
  tick(dt) {
    if (this.resultRemaining > 0) {
      this.resultRemaining -= dt;
      if (this.resultRemaining <= 0) this.clearResult();
    }
  }
  clearResult() {
    this.$("judgement-result").hidden = true;
    this.resultRemaining = 0;
  }
  dispose() {
    document.body.classList.remove("judgement-active");
    this.container.remove();
  }
}
