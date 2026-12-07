import { defaults } from "./settings.js";

/** Settings presentation only; storage, application and navigation are injected. */
export function showSettingsView({
  panel,
  text,
  button,
  confirm,
  settings,
  settingsStore,
  audio,
  apply,
  reopen,
}) {
  const root = panel("Settings"),
    draft = structuredClone(settings),
    tabs = text(root, "div", "");
  tabs.className = "settings-tabs";
  const body = text(root, "div", "");
  const feedback = text(root, "p", "", "settings-feedback");
  function row(label, input) {
    const line = text(body, "label", label);
    line.className = "setting-row";
    line.append(input);
    return input;
  }
  function toggle(key, label) {
    const el = document.createElement("input");
    el.type = "checkbox";
    el.checked = draft[key];
    el.onchange = () => (draft[key] = el.checked);
    row(label, el);
  }
  function range(key, label, min, max, step) {
    const el = document.createElement("input");
    el.type = "range";
    el.min = min;
    el.max = max;
    el.step = step;
    el.value = draft[key];
    el.setAttribute("aria-label", label);
    el.oninput = () => (draft[key] = Number(el.value));
    row(label, el);
  }
  function tab(name) {
    body.replaceChildren();
    tabs
      .querySelectorAll("button")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.textContent === name)),
      );
    if (name === "Graphics") {
      range("renderScale", "Render resolution scale", 0.5, 1.5, 0.1);
      toggle("shadows", "Real-time shadows");
      toggle("bloom", "Lantern bloom");
      const select = document.createElement("select");
      for (const n of [30, 60, 120, 0]) {
        const option = document.createElement("option");
        option.value = n;
        option.textContent = n ? `${n} FPS cap` : "Uncapped";
        select.append(option);
      }
      select.value = draft.fps;
      select.onchange = () => (draft.fps = Number(select.value));
      row("Frame-rate limit", select);
      button(
        body,
        document.fullscreenElement ? "Leave fullscreen" : "Enter fullscreen",
        async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            feedback.textContent = "Display mode changed.";
          } catch {
            feedback.textContent =
              "Fullscreen unavailable or denied by browser.";
          }
        },
      );
      text(
        body,
        "p",
        "Window size is controlled by your browser. VSync, monitor resolution, texture tiers and runtime anti-aliasing are not exposed by this prototype. Render scale controls internal pixel resolution.",
      );
    } else if (name === "Audio") {
      for (const [key, label] of [
        ["master", "Master"],
        ["music", "Music drone"],
        ["ambient", "Ambient drone"],
        ["effects", "Effects & UI"],
      ])
        range(key, label, 0, 1, 0.05);
      text(
        body,
        "p",
        "Quiet synthesized tones are provisional ambience/music, not finished environmental recordings. No dialogue audio exists; no fake dialogue slider is shown. Audio starts after a user gesture.",
      );
      button(body, "Preview sound", () => {
        audio.unlock();
        audio.tone(true);
      });
    } else if (name === "Controls") {
      range("sensitivity", "Mouse orbit sensitivity", 0.25, 3, 0.05);
      toggle("invertY", "Invert vertical camera");
      text(
        body,
        "p",
        "Select a binding, then press a letter, digit, Shift, Alt, Tab or Space. Escape cancels capture. P/Escape are reserved for pause. Left-click remains light attack.",
      );
      for (const key of Object.keys(draft.bindings)) {
        let capturing = false;
        const bind = document.createElement("button");
        bind.type = "button";
        bind.textContent =
          draft.bindings[key] === " "
            ? "SPACE"
            : draft.bindings[key].toUpperCase();
        bind.onclick = () => {
          capturing = true;
          bind.textContent = "PRESS A KEY";
          bind.focus();
        };
        bind.onkeydown = (event) => {
          if (!capturing) return;
          event.preventDefault();
          const value = event.key.toLowerCase();
          if (value === "escape") {
            capturing = false;
            bind.textContent = draft.bindings[key].toUpperCase();
            return;
          }
          if (!/^(?:[a-z0-9]|shift|alt|tab| )$/.test(value) || value === "p") {
            feedback.textContent = "That key is reserved or unsupported.";
            return;
          }
          if (
            Object.entries(draft.bindings).some(
              ([k, v]) => k !== key && v === value,
            )
          ) {
            feedback.textContent = "Key already assigned. Choose another key.";
            return;
          }
          capturing = false;
          draft.bindings[key] = value;
          bind.textContent = value === " " ? "SPACE" : value.toUpperCase();
          feedback.textContent = "Binding staged. Apply to save.";
        };
        row(
          key.replace(/^./, (s) => s.toUpperCase()),
          bind,
        );
      }
      button(body, "Restore default controls", () => {
        draft.bindings = structuredClone(defaults.bindings);
        tab("Controls");
      });
    } else {
      toggle("lockFollow", "Camera follows locked target");
      toggle("subtitles", "Opening captions");
      toggle("largeText", "Larger UI text");
      toggle("reducedMotion", "Reduced motion & instant opening");
      toggle("assistance", "Combat assistance · wider parry window");
      text(
        body,
        "p",
        "Lock-on: toggle with the configured key. Assistance extends the parry window; enemy damage is unchanged. No multiplayer networking or character customization.",
      );
    }
  }
  for (const name of ["Graphics", "Audio", "Controls", "Gameplay"])
    button(tabs, name, () => tab(name));
  tab("Graphics");
  const actions = text(root, "div", "");
  actions.className = "dialog-actions";
  button(actions, "Restore all defaults", async () => {
    if (
      await confirm(
        "Restore defaults?",
        "This replaces your saved settings, not your journeys.",
        "Restore defaults",
      )
    ) {
      try {
        apply(settingsStore.write(structuredClone(defaults)));
        reopen();
      } catch {
        feedback.textContent =
          "Cannot save settings: browser storage unavailable.";
      }
    }
  });
  button(actions, "Apply & save", () => {
    try {
      apply(settingsStore.write(draft));
      feedback.textContent = "Settings applied and saved.";
    } catch (error) {
      feedback.textContent = "Settings not saved: " + error.message;
    }
  });
}
