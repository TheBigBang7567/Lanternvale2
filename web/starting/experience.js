import "./starting.css";
import { loadingTip } from "./loading.js";
import { AwakeningSequence } from "./awakening.js";
import { version } from "../../package.json";
import { SaveManager, newProfile } from "./save-manager.js";
import { SettingsStore } from "./settings.js";
import { createMenuScene } from "./menu-scene.js";
import { showSettingsView } from "./settings-ui.js";
import { UIAudio } from "./audio.js";

export async function createStartingExperience({ engine, canvas, api }) {
  const storage = {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  };
  const saves = new SaveManager(storage),
    settingsStore = new SettingsStore(storage),
    audio = new UIAudio();
  const menu = await createMenuScene(engine);
  let transitioning = false;
  let settings = settingsStore.read(),
    mode = "menu",
    sceneTime = 0,
    profile = null,
    slot = null,
    playtime = 0,
    autoTime = 0,
    openingFramePending = false,
    loadingTime = 0,
    pendingLoad = null,
    loadingBusy = false,
    confirmResolve;
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <div id="front-status" role="status" aria-live="polite"></div><div id="screen-fade" aria-hidden="true"></div>
    <main id="front-end" class="entrance" aria-label="Lantern Vale main menu">
      <div class="menu-top"><span>✧ &nbsp; A LIGHT AGAINST THE FORGOTTEN</span><span>STARTING EXPERIENCE · PROTOTYPE</span></div>
      <section class="menu-home" id="menu-home">
        <p class="overline">A DARK FANTASY JOURNEY</p><h1>LANTERN<br><span>VALE</span></h1><div class="title-rule">✧</div>
        <nav aria-label="Main menu"><button id="continue-game">Continue <small id="continue-detail"></small></button><button id="new-game">New Game</button><button id="load-game">Load Game</button><button id="settings-menu">Settings</button><button id="credits-menu">Credits</button><button id="exit-menu">Exit Game</button></nav>
        <p class="menu-quote">Some paths are forgotten.<br>Some lights remember.</p>
      </section>
      <section id="menu-panel" hidden aria-label="Menu panel"><button id="panel-back">← BACK</button><h2 id="panel-title"></h2><div id="panel-content"></div></section>
      <div class="menu-bottom"><span>THE FORGOTTEN PATH</span><span>LOCAL SAVES · NO ACCOUNT REQUIRED</span><span>BABYLON.JS / JS</span></div>
      <div class="scene-caption"><span>THE WANDERER</span><p>An ancient light.<br>An unanswered calling.</p></div>
    </main>
    <section id="journey-loading" hidden aria-label="Loading the Forgotten Path">
      <div class="loading-brand">LANTERN<br><span>VALE</span></div>
      <div class="loading-location"><small>THE FORGOTTEN PATH</small><h2>A light still burning.</h2><p>A forest without a familiar name.<br>A path worn by those who did not return.</p></div>
      <div class="loading-progress"><span aria-hidden="true">✧</span><label id="loading-task" for="journey-progress">Preparing your journey</label><progress id="journey-progress" max="1" value="0"></progress><p id="loading-count" role="status"></p><div id="loading-failure" hidden><p id="loading-error" role="alert"></p><button id="retry-journey">Retry loading</button><button id="cancel-journey">Return to title</button></div></div>
      <p id="loading-tip"></p><small class="loading-version">VERSION ${version} · PROTOTYPE</small>
    </section>
    <div id="awakening-darkness" hidden aria-hidden="true"></div>
    <div id="opening-ui" hidden><span>THE FORGOTTEN PATH · AWAKENING</span><button id="pause-opening">PAUSE</button><button id="resume-opening" hidden>RESUME →</button><p id="opening-caption"></p><button id="skip-opening">SKIP OPENING →</button></div>
    <div id="journey-bar" hidden><button id="save-menu">SAVE & MAIN MENU</button><button id="pause-menu">PAUSE / SETTINGS</button><span id="save-status" role="status"></span></div>
    <dialog id="confirm-dialog"><span class="overline">LANTERN VALE</span><h2 id="confirm-title"></h2><p id="confirm-message"></p><div class="dialog-actions"><button id="confirm-no">Cancel</button><button id="confirm-yes">Confirm</button></div></dialog>
  `,
  );
  const $ = (id) => document.getElementById(id);
  function status(text) {
    $("save-status").textContent = text;
    $("front-status").textContent = text;
  }
  function apply(next) {
    settings = next;
    audio.apply(settings);
    engine.setHardwareScalingLevel(1 / settings.renderScale);
    api.applySettings(settings);
    document.body.classList.toggle("large-text", settings.largeText);
    document.body.classList.toggle("reduced-motion", settings.reducedMotion);
  }
  apply(settings);
  function setScreen(value) {
    mode = value;
    audio.setScene(value);
    document.body.dataset.screen = value;
    $("front-end").hidden = !["menu", "paused-menu", "exited"].includes(value);
    $("opening-ui").hidden = !["opening", "opening-paused"].includes(value);
    $("awakening-darkness").hidden = !["opening", "opening-paused"].includes(
      value,
    );
    $("journey-loading").hidden = value !== "loading";
    $("journey-bar").hidden = value !== "game";
    api.clearInput();
    api.onScreen(value);
  }
  function home() {
    const resume = document.getElementById("resume-current");
    if (resume) resume.remove();
    if (mode === "paused-menu") {
      const b = document.createElement("button");
      b.id = "resume-current";
      b.textContent = "Resume journey";
      b.onclick = () => {
        setScreen("game");
        api.setPaused(false);
        canvas.focus();
      };
      $("menu-home").querySelector("nav").prepend(b);
    }
    $("menu-home").hidden = false;
    $("menu-panel").hidden = true;
    const recent = saves.latest();
    $("continue-game").disabled = !recent;
    $("continue-detail").textContent = recent
      ? `${recent.data.location} · ${Math.floor(recent.data.playtime / 60)} min`
      : "No valid local save";
  }
  function panel(title) {
    $("menu-home").hidden = true;
    $("menu-panel").hidden = false;
    $("panel-title").textContent = title;
    $("panel-content").replaceChildren();
    $("panel-back").focus();
    return $("panel-content");
  }
  function text(parent, tag, content, className) {
    const el = document.createElement(tag);
    el.textContent = content;
    if (className) el.className = className;
    parent.append(el);
    return el;
  }
  function button(parent, label, fn) {
    const el = text(parent, "button", label);
    el.type = "button";
    el.onclick = fn;
    return el;
  }
  function confirm(title, message, label = "Confirm") {
    if (confirmResolve) return Promise.resolve(false);
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    $("confirm-yes").textContent = label;
    $("confirm-dialog").showModal();
    $("confirm-no").focus();
    return new Promise((resolve) => {
      confirmResolve = resolve;
    });
  }
  function answer(value) {
    if (!confirmResolve) return;
    const resolve = confirmResolve;
    confirmResolve = null;
    $("confirm-dialog").close();
    resolve(value);
  }
  $("confirm-no").onclick = () => answer(false);
  $("confirm-yes").onclick = () => answer(true);
  $("confirm-dialog").addEventListener("cancel", (event) => {
    event.preventDefault();
    answer(false);
  });
  async function fade(fn) {
    if (transitioning) return;
    transitioning = true;
    $("screen-fade").classList.add("dark");
    await new Promise((resolve) =>
      setTimeout(resolve, settings.reducedMotion ? 0 : 300),
    );
    fn();
    transitioning = false;
    requestAnimationFrame(() => $("screen-fade").classList.remove("dark"));
  }
  const awakening = new AwakeningSequence({
    frame(frame) {
      $("awakening-darkness").style.opacity = frame.darkness;
      $("opening-caption").textContent = frame.caption;
      $("opening-caption").hidden = !settings.subtitles;
      api.openingTick(frame);
    },
    cue(name) {
      api.openingCue?.(name);
      if (name === "bell") audio.bell();
    },
    finish() {
      api.endOpening();
      if (profile) profile.world = { ...profile.world, awakeningSeen: true };
      setScreen("game");
      api.setPaused(false);
      canvas.focus();
      save();
    },
  });
  function loadingProgress(state) {
    $("journey-progress").max = Math.max(1, state.total);
    $("journey-progress").value = state.completed;
    $("loading-task").textContent = state.label || "Preparing your journey";
    $("loading-count").textContent =
      `${state.completed} / ${state.total} preparation tasks complete`;
  }
  async function loadRecord(record, opening = false) {
    if (record.state !== "valid" || transitioning || loadingBusy) return;
    pendingLoad = { record, opening };
    loadingBusy = true;
    loadingTime = 0;
    $("loading-failure").hidden = true;
    api.setPaused(true);
    setScreen("loading");
    audio.unlock();
    try {
      await api.prepareWorld(loadingProgress);
      // Publish profile ownership only after assets are ready. Failed loads do not mutate saves.
      profile = structuredClone(record.data);
      slot = record.slot;
      playtime = profile.playtime;
      autoTime = 0;
      api.load(profile);
      if (opening) {
        setScreen("opening");
        openingFramePending = true;
        api.beginOpening();
        $("resume-opening").hidden = true;
        $("pause-opening").hidden = false;
        awakening.start();
      } else {
        api.endOpening();
        setScreen("game");
        api.setPaused(false);
      }
      canvas.focus();
      status(
        record.recovered
          ? "Recovered valid backup; original corrupt data was retained."
          : "Local save loaded.",
      );
      pendingLoad = null;
    } catch (error) {
      $("loading-failure").hidden = false;
      $("loading-error").textContent =
        "Unable to enter the forest: " + error.message;
      $("loading-task").textContent = "The path could not be prepared.";
      $("retry-journey").focus();
    } finally {
      loadingBusy = false;
    }
  }
  $("retry-journey").onclick = () => {
    if (pendingLoad && !loadingBusy)
      loadRecord(pendingLoad.record, pendingLoad.opening);
  };
  $("cancel-journey").onclick = () => {
    if (!loadingBusy) {
      pendingLoad = null;
      setScreen("menu");
      home();
    }
  };
  function capture() {
    return {
      ...profile,
      ...api.snapshot(profile),
      playtime,
      location: "The Forgotten Path",
    };
  }
  function save() {
    if (slot === null || !profile) return true;
    if (!api.canSave()) {
      status("Finish the active action before saving.");
      return false;
    }
    try {
      profile = saves.write(slot, capture(), { overwrite: true });
      status(
        "Saved locally · " + new Date(profile.savedAt).toLocaleTimeString(),
      );
      return true;
    } catch (error) {
      status("Save failed: " + error.message);
      return false;
    }
  }
  function slots(isNew) {
    const root = panel(isNew ? "Begin a new journey" : "Your journeys");
    text(
      root,
      "p",
      "Three local browser slots. Clearing site data removes these saves. No cloud sync.",
    );
    for (const record of saves.list()) {
      const row = document.createElement("div");
      row.className = "save-slot";
      root.append(row);
      text(row, "span", `SLOT ${record.slot + 1}`, "overline");
      text(
        row,
        "h3",
        record.state === "valid"
          ? record.data.location
          : record.state === "empty"
            ? "An unwritten path"
            : record.state === "invalid"
              ? "Save unavailable"
              : "Storage unavailable",
      );
      text(
        row,
        "p",
        record.state === "valid"
          ? `Wanderer · Level ${record.data.level} · ${Math.floor(record.data.playtime / 60)} min · ${new Date(record.data.savedAt).toLocaleString()}${record.recovered ? " · backup recovered" : ""}`
          : record.message || "No journey saved here.",
      );
      const select = button(
        row,
        isNew
          ? "Begin here"
          : record.state === "valid"
            ? "Load journey"
            : "Empty / unavailable",
        async () => {
          if (!isNew) {
            loadRecord(record);
            return;
          }
          if (record.state === "unavailable") return;
          if (
            record.state !== "empty" &&
            !(await confirm(
              "Overwrite this journey?",
              `Slot ${record.slot + 1} already contains data. A new journey will replace it. Other slots are preserved.`,
              "Start new journey",
            ))
          )
            return;
          try {
            const data = saves.write(record.slot, newProfile(), {
              overwrite: record.state !== "empty",
            });
            loadRecord({ slot: record.slot, state: "valid", data }, true);
          } catch (error) {
            text(
              root,
              "p",
              "Unable to initialize save: " + error.message,
              "error",
            );
          }
        },
      );
      select.disabled =
        (!isNew && record.state !== "valid") || record.state === "unavailable";
    }
  }
  function showSettings() {
    return showSettingsView({
      panel,
      text,
      button,
      confirm,
      settings,
      settingsStore,
      audio,
      apply,
      reopen: showSettings,
    });
  }
  $("continue-game").onclick = () => {
    const recent = saves.latest();
    if (recent) loadRecord(recent);
  };
  $("new-game").onclick = () => slots(true);
  $("load-game").onclick = () => slots(false);
  $("settings-menu").onclick = showSettings;
  $("credits-menu").onclick = () => {
    const root = panel("Those who lit the way");
    for (const [title, detail] of [
      [
        "LANTERN VALE",
        "Independent dark fantasy gameplay study. Project creator: TheBigBang7567.",
      ],
      [
        "Kay Lousberg · KayKit",
        "Wanderer and skeleton models, embedded character animations. CC0 1.0. kaylousberg.com",
      ],
      [
        "Kenney",
        "Nature models and provisional movement sound effects. CC0 1.0. kenney.nl · Audio originals: official KenneyNL/Starter-Kit-FPS repository.",
      ],
      [
        "Babylon.js & Vite",
        "Babylon.js: Apache-2.0. Vite: MIT. Open-source runtime and build tooling.",
      ],
      [
        "Prototype disclosures",
        "Lantern assembly, ruins and particles are provisional. Boss encounter is a labeled skeleton training proxy. Audio is synthesized. No folklore claims or invented traditional symbols are presented as authentic.",
      ],
    ]) {
      text(root, "h3", title);
      text(root, "p", detail);
    }
  };
  $("exit-menu").onclick = async () => {
    if (
      await confirm(
        "Leave the vale?",
        "Browsers cannot reliably close a tab opened by you. Confirm to stop the scene and audio; you may then close this tab.",
        "End session",
      )
    ) {
      if (
        profile &&
        !save() &&
        !(await confirm(
          "Leave without a new save?",
          "Your last valid checkpoint is preserved. Current action progress will not be saved.",
          "End session",
        ))
      )
        return;
      setScreen("exited");
      audio.suspend();
      const root = panel("Until the lantern calls again");
      text(root, "p", "Session stopped. You may close this tab.");
      button(root, "Return to main menu", () => {
        audio.unlock();
        setScreen("menu");
        home();
      });
    }
  };
  $("panel-back").onclick = () => home();
  $("save-menu").onclick = async () => {
    if (
      save() ||
      (await confirm(
        "Return to last checkpoint?",
        "Your current state cannot be saved. Return to the menu and keep the last valid save?",
        "Return without saving",
      ))
    )
      fade(() => {
        setScreen("menu");
        home();
      });
  };
  $("pause-menu").onclick = () => {
    setScreen("paused-menu");
    const root = panel("Rest beside the lantern");
    button(root, "Resume journey", () => {
      setScreen("game");
      api.setPaused(false);
      canvas.focus();
    });
    button(root, "Settings", showSettings);
    button(root, "Save & main menu", () => {
      $("save-menu").click();
    });
  };
  function finishOpening() {
    if (!["opening", "opening-paused"].includes(mode)) return;
    awakening.finish();
  }
  function pauseOpening(paused = true) {
    if (!["opening", "opening-paused"].includes(mode)) return;
    awakening.paused = paused;
    openingFramePending = true;
    setScreen(paused ? "opening-paused" : "opening");
    $("resume-opening").hidden = !paused;
    $("pause-opening").hidden = paused;
    api.setPaused(paused);
    if (paused) audio.suspend();
    else audio.unlock();
    if (paused) $("resume-opening").focus();
    else canvas.focus();
  }
  $("skip-opening").onclick = finishOpening;
  $("pause-opening").onclick = () => pauseOpening(true);
  $("resume-opening").onclick = () => pauseOpening(false);
  document.addEventListener("pointerdown", () => {
    if (mode !== "exited") audio.unlock();
  });
  document.addEventListener("pointerover", (event) => {
    if (event.target.closest("#front-end button")) audio.tone();
  });
  $("front-end").addEventListener("click", (event) => {
    if (event.target.closest("button")) audio.tone(true);
  });
  $("front-end").addEventListener("keydown", (event) => {
    if (
      !["ArrowDown", "ArrowUp"].includes(event.key) ||
      event.target.tagName === "INPUT" ||
      event.target.tagName === "SELECT"
    )
      return;
    const buttons = [
      ...$("front-end").querySelectorAll("button:not(:disabled)"),
    ].filter((b) => b.offsetParent !== null);
    if (!buttons.length) return;
    event.preventDefault();
    const index = buttons.indexOf(document.activeElement);
    buttons[
      (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
        buttons.length
    ].focus();
  });
  document.addEventListener("keydown", (event) => {
    if (
      ["opening", "opening-paused"].includes(mode) &&
      event.key === "Escape"
    ) {
      event.preventDefault();
      pauseOpening(mode === "opening");
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.location.reload();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (mode === "game") {
        save();
        $("pause-menu").click();
      } else if (mode === "opening") pauseOpening(true);
      audio.suspend();
    }
  });
  window.addEventListener("pagehide", () => {
    if (mode === "game") save();
  });
  setScreen("menu");
  home();
  setTimeout(() => $("new-game").focus(), 100);
  return {
    get settings() {
      return settings;
    },
    get mode() {
      return mode;
    },
    save,
    pause() {
      if (mode === "game") $("pause-menu").click();
    },
    gameplayTick(dt) {
      const ready = api.canSave();
      $("save-menu").dataset.saveReady = String(ready);
      $("save-menu").title = ready
        ? "Save current progress and return to title"
        : "Land and finish the current action before saving";
      playtime += dt;
      autoTime += dt;
      if (autoTime >= 30) {
        autoTime = 0;
        save();
      }
    },
    render(dt) {
      sceneTime += dt;

      if (mode === "game") return false;
      if (mode === "loading") {
        loadingTime += dt;
        $("loading-tip").textContent = loadingTip(loadingTime);
        menu.render(sceneTime, settings);
        return true;
      }
      if (["opening", "opening-paused"].includes(mode)) {
        awakening.tick(openingFramePending ? 0 : dt, settings.reducedMotion);
        openingFramePending = false;
        api.renderOpening(mode === "opening-paused");
        return true;
      }
      if (mode !== "exited") menu.render(sceneTime, settings);
      return true;
    },
    dispose() {
      menu.dispose();
      audio.dispose();
    },
  };
}
