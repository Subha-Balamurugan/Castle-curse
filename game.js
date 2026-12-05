/**
 * game.js — Core engine, level definitions, collision detection, state machine,
 * HUD synchronization, and persistence for G0441: Castle Curse.
 */
(function (global) {
  "use strict";

  const TILE = 32;
  const COLS = 30;
  const ROWS = 18;
  const CANVAS_W = COLS * TILE; // 960
  const CANVAS_H = ROWS * TILE; // 576

  const SAVE_KEY = "castle_curse_g0441_save_v1";
  const SETTINGS_KEY = "castle_curse_g0441_settings_v1";

  const STATE = {
    MENU: "MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    HELP: "HELP",
    SETTINGS: "SETTINGS",
    CREDITS: "CREDITS",
    PLAYING: "PLAYING",
    CURSE_BREAKING: "CURSE_BREAKING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
    FINAL_VICTORY: "FINAL_VICTORY"
  };

  const OBJECT_META = {
    crystal: { name: "Ancient Crystal", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.55)" },
    rune:    { name: "Cursed Rune",     color: "#fbbf24", glow: "rgba(251, 191, 36, 0.55)" },
    orb:     { name: "Mystic Orb",      color: "#a78bfa", glow: "rgba(167, 139, 250, 0.55)" },
    relic:   { name: "Sacred Relic",    color: "#f59e0b", glow: "rgba(245, 158, 11, 0.6)" }
  };

  // 30 cols x 18 rows per level
  // Legend: # = Wall, P = Pillar, B = Bookshelf, C = Carpet, R = Center Curse Circle, . = Floor
  const LEVEL_DEFS = {
    1: {
      id: 1,
      name: "Level 1: The Forgotten Hall",
      shortTitle: "THE FORGOTTEN HALL",
      hasTimer: false,
      timeLimit: 0,
      completionBonus: 500,
      theme: "hall",
      spawn: { x: 14.5 * TILE + 16, y: 15 * TILE + 16 },
      map: [
        "##############################",
        "#BB..........CCCC..........BB#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#.........P..CCCC..P.........#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#..CCCCCCCCCCRRRRCCCCCCCCCC..#",
        "#..CCCCCCCCCCRRRRCCCCCCCCCC..#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#.........P..CCCC..P.........#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#............CCCC............#",
        "#BB..........CCCC..........BB#",
        "##############################"
      ],
      torches: [
        { x: 4.5, y: 0.7 }, { x: 11.5, y: 0.7 }, { x: 18.5, y: 0.7 }, { x: 25.5, y: 0.7 },
        { x: 1.5, y: 8.5 }, { x: 28.5, y: 8.5 },
        { x: 10.5, y: 5.5 }, { x: 19.5, y: 5.5 }, { x: 10.5, y: 12.5 }, { x: 19.5, y: 12.5 }
      ],
      banners: [
        { x: 7.5, y: 0.45 }, { x: 22.5, y: 0.45 }, { x: 14.5, y: 0.45 }
      ],
      objects: [
        { id: "l1_crystal", type: "crystal", tx: 4.5,  ty: 4.0 },
        { id: "l1_rune",    type: "rune",    tx: 25.0, ty: 4.0 },
        { id: "l1_orb",     type: "orb",     tx: 4.5,  ty: 13.5 },
        { id: "l1_relic",   type: "relic",   tx: 25.0, ty: 13.5 }
      ],
      blockers: []
    },
    2: {
      id: 2,
      name: "Level 2: The Cursed Chambers",
      shortTitle: "THE CURSED CHAMBERS",
      hasTimer: true,
      timeLimit: 120,
      completionBonus: 750,
      theme: "chambers",
      spawn: { x: 14.5 * TILE + 16, y: 15.2 * TILE + 16 },
      map: [
        "##############################",
        "#......#..............#......#",
        "#......#..............#......#",
        "#............................#",
        "#......#..............#......#",
        "#......#....P....P....#......#",
        "#..###.#..............#.###..#",
        "#............RRRR............#",
        "#............RRRR............#",
        "#............RRRR............#",
        "#............RRRR............#",
        "#..###.#..............#.###..#",
        "#......#....P....P....#......#",
        "#......#..............#......#",
        "#............................#",
        "#......#.....CCCC.....#......#",
        "#......#.....CCCC.....#......#",
        "##############################"
      ],
      torches: [
        { x: 3.5, y: 0.7 }, { x: 10.5, y: 0.7 }, { x: 19.5, y: 0.7 }, { x: 26.5, y: 0.7 },
        { x: 12.5, y: 5.5 }, { x: 17.5, y: 5.5 }, { x: 12.5, y: 12.5 }, { x: 17.5, y: 12.5 }
      ],
      banners: [
        { x: 15.0, y: 0.45 }
      ],
      objects: [
        { id: "l2_crystal", type: "crystal", tx: 3.5,  ty: 3.5 },
        { id: "l2_rune",    type: "rune",    tx: 26.0, ty: 3.5 },
        { id: "l2_orb",     type: "orb",     tx: 3.5,  ty: 14.0 },
        { id: "l2_relic",   type: "relic",   tx: 26.0, ty: 14.0 }
      ],
      blockers: [
        {
          name: "West Corridor Wraith",
          speed: 108,
          radius: 14,
          waypoints: [
            { x: 9.0, y: 4.5 },
            { x: 9.0, y: 13.5 }
          ]
        },
        {
          name: "East Corridor Wraith",
          speed: 108,
          radius: 14,
          waypoints: [
            { x: 21.0, y: 13.5 },
            { x: 21.0, y: 4.5 }
          ]
        },
        {
          name: "Nexus Sentinel",
          speed: 118,
          radius: 14,
          loop: true,
          waypoints: [
            { x: 11.5, y: 6.5 },
            { x: 18.5, y: 6.5 },
            { x: 18.5, y: 11.5 },
            { x: 11.5, y: 11.5 }
          ]
        },
        {
          name: "North Sanctum Wraith",
          speed: 102,
          radius: 14,
          waypoints: [
            { x: 10.5, y: 3.5 },
            { x: 19.5, y: 3.5 }
          ]
        }
      ]
    }
  };

  const Game = {
    canvas: null,
    ctx: null,
    state: STATE.MENU,
    returnState: STATE.MENU,
    currentLevelId: 1,
    levelData: null,

    // Persistent data
    save: {
      level2Unlocked: false,
      level1Completed: false,
      level2Completed: false,
      bestScores: { 1: 0, 2: 0 }
    },
    settings: {
      sfxEnabled: true,
      musicEnabled: true,
      volume: 0.7
    },

    // Gameplay entities
    player: {
      x: 480,
      y: 480,
      radius: 11,
      speed: 185,
      dir: "up",
      walkTime: 0,
      moving: false,
      invulnTimer: 0
    },
    objects: [],
    blockers: [],
    particles: [],
    menuParticles: [],
    floatingTexts: [],
    shockwaves: [],

    // Gameplay counters
    score: 0,
    campaignRunScore: 0,
    level1RunScore: 0,
    activatedCount: 0,
    timeRemaining: 0,
    curseBreakTimer: 0,
    screenShake: 0,
    elapsed: 0,
    lastFrameTime: 0,
    rafId: null,
    toastTimeout: null,

    // Input state
    keys: Object.create(null),
    virtualDir: { up: false, down: false, left: false, right: false },
    nearestObject: null,

    // Cached DOM references
    dom: {},

    init() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      global.CastleSprites.init();
      this.loadStorage();
      global.CastleAudio.configure(this.settings);

      this.cacheDom();
      this.bindEvents();
      this.initMenuParticles();
      this.syncSettingsUI();
      this.syncLevelSelectUI();
      this.setState(STATE.MENU);

      this.lastFrameTime = performance.now();
      this.rafId = global.requestAnimationFrame((ts) => this.loop(ts));
    },

    cacheDom() {
      const id = (s) => document.getElementById(s);
      this.dom = {
        app: id("game-app"),
        hudToolbar: id("hud-toolbar"),
        hudLevelName: id("hud-level-name"),
        hudPips: id("hud-object-pips"),
        hudProgressText: id("hud-progress-text"),
        hudScore: id("hud-score"),
        hudTimerPill: id("hud-timer-pill"),
        hudTimer: id("hud-timer"),
        hudPauseLabel: id("hud-pause-label"),
        hudSoundLabel: id("hud-sound-label"),
        touchControls: id("touch-controls"),
        promptReadout: id("prompt-readout"),
        ctrlInteract: id("ctrl-interact"),
        toastBanner: id("toast-banner"),
        toastText: id("toast-text"),

        screens: {
          [STATE.MENU]: id("screen-menu"),
          [STATE.LEVEL_SELECT]: id("screen-levels"),
          [STATE.HELP]: id("screen-help"),
          [STATE.SETTINGS]: id("screen-settings"),
          [STATE.CREDITS]: id("screen-credits"),
          [STATE.PAUSED]: id("screen-pause"),
          [STATE.LEVEL_COMPLETE]: id("screen-level-complete"),
          [STATE.GAME_OVER]: id("screen-gameover"),
          [STATE.FINAL_VICTORY]: id("screen-final-victory")
        },
        resetModal: id("modal-reset-confirm"),

        // Level select
        cardL1: id("card-level-1"),
        cardL2: id("card-level-2"),
        badgeL1: id("badge-l1-status"),
        badgeL2: id("badge-l2-status"),
        l1Best: id("l1-best-score"),
        l2Best: id("l2-best-score"),
        btnPlayL1: id("btn-play-l1"),
        btnPlayL2: id("btn-play-l2"),

        // Settings
        btnSfx: id("btn-setting-sfx"),
        btnMusic: id("btn-setting-music"),
        sliderVol: id("input-setting-volume"),
        volValue: id("setting-volume-value"),
        btnFullscreen: id("btn-setting-fullscreen"),
        fullscreenDesc: id("fullscreen-desc"),

        // End screens
        lcObjScore: id("lc-obj-score"),
        lcBonusScore: id("lc-bonus-score"),
        lcTotalScore: id("lc-total-score"),
        lcUnlockNote: id("lc-unlock-note"),
        goObjects: id("go-objects"),
        goScore: id("go-score"),
        fvTimeLeft: id("fv-time-left"),
        fvTimeBonus: id("fv-time-bonus"),
        fvLevelScore: id("fv-level-score"),
        fvTotalScore: id("fv-total-score")
      };
    },

    bindEvents() {
      const unlockAudio = () => global.CastleAudio.unlock();
      const clickSfx = () => {
        unlockAudio();
        global.CastleAudio.playUiClick();
      };

      // Helper for button clicks with audio + focus cleanup
      const onBtn = (elemId, handler) => {
        const el = document.getElementById(elemId);
        if (!el) return;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          clickSfx();
          el.blur();
          handler();
        });
      };

      // Prevent toolbar & footer clicks from reaching canvas
      this.dom.hudToolbar.addEventListener("click", (e) => e.stopPropagation());
      this.dom.touchControls.addEventListener("click", (e) => e.stopPropagation());

      // Main Menu
      onBtn("btn-menu-play", () => {
        const startLvl = this.save.level2Unlocked && this.save.level1Completed && !this.save.level2Completed ? 2 : 1;
        this.startLevel(startLvl);
      });
      onBtn("btn-menu-levels", () => this.openSubScreen(STATE.LEVEL_SELECT, STATE.MENU));
      onBtn("btn-menu-help", () => this.openSubScreen(STATE.HELP, STATE.MENU));
      onBtn("btn-menu-settings", () => this.openSubScreen(STATE.SETTINGS, STATE.MENU));
      onBtn("btn-menu-credits", () => this.openSubScreen(STATE.CREDITS, STATE.MENU));

      // Level Selection
      onBtn("btn-play-l1", () => this.startLevel(1));
      onBtn("btn-play-l2", () => {
        if (this.save.level2Unlocked) {
          this.startLevel(2);
        }
      });
      onBtn("btn-levels-back", () => this.setState(STATE.MENU));

      // Help & Credits
      onBtn("btn-help-back", () => this.closeSubScreen());
      onBtn("btn-credits-back", () => this.setState(STATE.MENU));

      // Settings
      onBtn("btn-setting-sfx", () => {
        this.settings.sfxEnabled = !this.settings.sfxEnabled;
        this.applyAndSaveSettings();
      });
      onBtn("btn-setting-music", () => {
        this.settings.musicEnabled = !this.settings.musicEnabled;
        this.applyAndSaveSettings();
      });
      this.dom.sliderVol.addEventListener("input", (e) => {
        unlockAudio();
        this.settings.volume = Number(e.target.value) / 100;
        this.applyAndSaveSettings();
      });
      onBtn("btn-setting-fullscreen", () => this.toggleFullscreen());
      onBtn("btn-setting-reset", () => {
        this.dom.resetModal.classList.add("active");
      });
      onBtn("btn-reset-confirm", () => this.resetAllProgress());
      onBtn("btn-reset-cancel", () => {
        this.dom.resetModal.classList.remove("active");
      });
      onBtn("btn-settings-back", () => this.closeSubScreen());

      // HUD Toolbar
      onBtn("btn-hud-pause", () => this.togglePause());
      onBtn("btn-hud-restart", () => {
        if (this.levelData) this.startLevel(this.currentLevelId);
      });
      onBtn("btn-hud-sound", () => this.toggleQuickSound());
      onBtn("btn-hud-help", () => {
        if (this.state === STATE.PLAYING || this.state === STATE.PAUSED) {
          this.openSubScreen(STATE.HELP, STATE.PAUSED);
        }
      });
      onBtn("btn-hud-home", () => this.returnToMainMenu());

      // Pause Menu
      onBtn("btn-pause-resume", () => {
        if (this.state === STATE.PAUSED) this.setState(STATE.PLAYING);
      });
      onBtn("btn-pause-restart", () => this.startLevel(this.currentLevelId));
      onBtn("btn-pause-help", () => this.openSubScreen(STATE.HELP, STATE.PAUSED));
      onBtn("btn-pause-settings", () => this.openSubScreen(STATE.SETTINGS, STATE.PAUSED));
      onBtn("btn-pause-menu", () => this.returnToMainMenu());

      // Level 1 Complete
      onBtn("btn-lc-next", () => this.startLevel(2));
      onBtn("btn-lc-replay", () => this.startLevel(1));
      onBtn("btn-lc-menu", () => this.returnToMainMenu());

      // Game Over
      onBtn("btn-go-retry", () => this.startLevel(this.currentLevelId));
      onBtn("btn-go-menu", () => this.returnToMainMenu());

      // Final Victory
      onBtn("btn-fv-replay-level", () => this.startLevel(2));
      onBtn("btn-fv-replay-game", () => {
        this.level1RunScore = 0;
        this.startLevel(1);
      });
      onBtn("btn-fv-menu", () => this.returnToMainMenu());

      // On-Screen Directional Buttons (hold support for mouse & touch)
      document.querySelectorAll(".ctrl-btn[data-dir]").forEach((btn) => {
        const dir = btn.getAttribute("data-dir");
        const startPress = (e) => {
          e.preventDefault();
          unlockAudio();
          this.virtualDir[dir] = true;
          btn.classList.add("pressed");
        };
        const endPress = (e) => {
          e.preventDefault();
          this.virtualDir[dir] = false;
          btn.classList.remove("pressed");
        };
        btn.addEventListener("pointerdown", startPress);
        btn.addEventListener("pointerup", endPress);
        btn.addEventListener("pointerleave", endPress);
        btn.addEventListener("pointercancel", endPress);
      });

      // On-Screen Activate Button
      onBtn("ctrl-interact", () => {
        if (this.state === STATE.PLAYING) {
          this.tryInteractNearest();
        }
      });

      // Canvas click: interact if clicking near the highlighted object
      this.canvas.addEventListener("click", (e) => {
        unlockAudio();
        if (this.state !== STATE.PLAYING || !this.nearestObject) return;
        const rect = this.canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
        const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
        const dx = cx - this.nearestObject.x;
        const dy = cy - this.nearestObject.y;
        if (Math.hypot(dx, dy) <= 68) {
          this.tryInteractNearest();
        }
      });

      // Keyboard Controls
      global.addEventListener("keydown", (e) => {
        unlockAudio();
        const code = e.code;
        const key = e.key ? e.key.toLowerCase() : "";

        // Prevent arrow keys / space from scrolling
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
          e.preventDefault();
        }

        if (code === "Escape") {
          if (this.dom.resetModal.classList.contains("active")) {
            this.dom.resetModal.classList.remove("active");
            return;
          }
          if (this.state === STATE.PLAYING || this.state === STATE.PAUSED) {
            clickSfx();
            this.togglePause();
          } else if (this.state === STATE.HELP || this.state === STATE.SETTINGS) {
            clickSfx();
            this.closeSubScreen();
          } else if (this.state === STATE.LEVEL_SELECT || this.state === STATE.CREDITS) {
            clickSfx();
            this.setState(STATE.MENU);
          }
          return;
        }

        if (key === "r" && !e.repeat) {
          if (
            this.state === STATE.PLAYING ||
            this.state === STATE.PAUSED ||
            this.state === STATE.GAME_OVER ||
            this.state === STATE.LEVEL_COMPLETE
          ) {
            clickSfx();
            this.startLevel(this.currentLevelId);
            return;
          }
        }

        if (key === "e" && !e.repeat && this.state === STATE.PLAYING) {
          this.tryInteractNearest();
          return;
        }

        this.keys[code] = true;
        this.keys[key] = true;
      });

      global.addEventListener("keyup", (e) => {
        const code = e.code;
        const key = e.key ? e.key.toLowerCase() : "";
        this.keys[code] = false;
        this.keys[key] = false;
      });

      global.addEventListener("blur", () => {
        this.clearInputs();
      });

      // Update fullscreen description if unsupported
      if (!document.fullscreenEnabled && !document.documentElement.requestFullscreen) {
        this.dom.btnFullscreen.disabled = true;
        this.dom.fullscreenDesc.textContent = "Fullscreen is not supported by this browser.";
      }
    },

    clearInputs() {
      this.keys = Object.create(null);
      this.virtualDir = { up: false, down: false, left: false, right: false };
      document.querySelectorAll(".ctrl-btn.pressed").forEach((b) => b.classList.remove("pressed"));
    },

    // ============================================================
    // PERSISTENCE
    // ============================================================
    loadStorage() {
      try {
        const rawSave = global.localStorage.getItem(SAVE_KEY);
        if (rawSave) {
          const parsed = JSON.parse(rawSave);
          this.save.level2Unlocked = Boolean(parsed.level2Unlocked);
          this.save.level1Completed = Boolean(parsed.level1Completed);
          this.save.level2Completed = Boolean(parsed.level2Completed);
          if (parsed.bestScores) {
            this.save.bestScores[1] = Number(parsed.bestScores[1]) || 0;
            this.save.bestScores[2] = Number(parsed.bestScores[2]) || 0;
          }
        }
      } catch (err) {
        // Fallback silently if storage is restricted
      }

      try {
        const rawSettings = global.localStorage.getItem(SETTINGS_KEY);
        if (rawSettings) {
          const parsed = JSON.parse(rawSettings);
          if (typeof parsed.sfxEnabled === "boolean") this.settings.sfxEnabled = parsed.sfxEnabled;
          if (typeof parsed.musicEnabled === "boolean") this.settings.musicEnabled = parsed.musicEnabled;
          if (typeof parsed.volume === "number") this.settings.volume = Math.max(0, Math.min(1, parsed.volume));
        }
      } catch (err) {
        // Ignore
      }
    },

    persistSave() {
      try {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (err) {
        // Ignore
      }
    },

    persistSettings() {
      try {
        global.localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      } catch (err) {
        // Ignore
      }
    },

    applyAndSaveSettings() {
      global.CastleAudio.configure(this.settings);
      this.persistSettings();
      this.syncSettingsUI();
    },

    resetAllProgress() {
      this.save = {
        level2Unlocked: false,
        level1Completed: false,
        level2Completed: false,
        bestScores: { 1: 0, 2: 0 }
      };
      this.level1RunScore = 0;
      this.persistSave();
      this.syncLevelSelectUI();
      this.dom.resetModal.classList.remove("active");
      this.showToast("Progress has been reset.");
      if (this.currentLevelId === 2 && this.returnState === STATE.PAUSED) {
        this.returnToMainMenu();
      }
    },

    // ============================================================
    // UI & STATE MANAGEMENT
    // ============================================================
    setState(newState) {
      this.state = newState;
      this.clearInputs();

      // Toggle active overlay screens
      Object.entries(this.dom.screens).forEach(([key, el]) => {
        if (!el) return;
        if (key === newState) {
          el.classList.add("active");
        } else {
          el.classList.remove("active");
        }
      });

      const inSession =
        newState === STATE.PLAYING ||
        newState === STATE.PAUSED ||
        newState === STATE.CURSE_BREAKING ||
        newState === STATE.LEVEL_COMPLETE ||
        newState === STATE.GAME_OVER ||
        newState === STATE.FINAL_VICTORY ||
        ((newState === STATE.HELP || newState === STATE.SETTINGS) && this.returnState === STATE.PAUSED);

      this.dom.hudToolbar.classList.toggle("hidden", !inSession);
      this.dom.touchControls.classList.toggle("hidden", !inSession);
      this.dom.app.classList.toggle("menu-mode", !inSession);

      if (this.dom.hudPauseLabel) {
        this.dom.hudPauseLabel.textContent = newState === STATE.PAUSED ? "Resume" : "Pause";
      }

      if (newState === STATE.LEVEL_SELECT) {
        this.syncLevelSelectUI();
      }
      if (newState === STATE.SETTINGS) {
        this.syncSettingsUI();
      }
      this.updateHUD();
    },

    openSubScreen(targetState, backTo) {
      this.returnState = backTo;
      this.setState(targetState);
    },

    closeSubScreen() {
      this.setState(this.returnState || STATE.MENU);
    },

    togglePause() {
      if (this.state === STATE.PLAYING) {
        this.setState(STATE.PAUSED);
      } else if (this.state === STATE.PAUSED) {
        this.setState(STATE.PLAYING);
      }
    },

    toggleQuickSound() {
      const currentlyOn = this.settings.sfxEnabled || this.settings.musicEnabled;
      if (currentlyOn) {
        this._prevAudio = { sfx: this.settings.sfxEnabled, music: this.settings.musicEnabled };
        this.settings.sfxEnabled = false;
        this.settings.musicEnabled = false;
      } else {
        const prev = this._prevAudio || { sfx: true, music: true };
        this.settings.sfxEnabled = prev.sfx || true;
        this.settings.musicEnabled = prev.music || true;
      }
      this.applyAndSaveSettings();
    },

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {
          this.showToast("Fullscreen blocked by browser.");
        });
      } else {
        document.exitFullscreen().catch(() => {});
      }
    },

    returnToMainMenu() {
      this.levelData = null;
      this.setState(STATE.MENU);
    },

    syncSettingsUI() {
      const { sfxEnabled, musicEnabled, volume } = this.settings;
      this.dom.btnSfx.textContent = sfxEnabled ? "ON" : "OFF";
      this.dom.btnSfx.classList.toggle("on", sfxEnabled);
      this.dom.btnSfx.setAttribute("aria-pressed", String(sfxEnabled));

      this.dom.btnMusic.textContent = musicEnabled ? "ON" : "OFF";
      this.dom.btnMusic.classList.toggle("on", musicEnabled);
      this.dom.btnMusic.setAttribute("aria-pressed", String(musicEnabled));

      const pct = Math.round(volume * 100);
      this.dom.sliderVol.value = String(pct);
      this.dom.volValue.textContent = `${pct}%`;

      const anySound = (sfxEnabled || musicEnabled) && volume > 0;
      this.dom.hudSoundLabel.textContent = anySound ? "Sound: ON" : "Sound: OFF";
    },

    syncLevelSelectUI() {
      // Level 1
      this.dom.l1Best.textContent = String(this.save.bestScores[1] || 0);
      if (this.save.level1Completed) {
        this.dom.cardL1.classList.add("completed");
        this.dom.badgeL1.textContent = "Completed ✓";
        this.dom.badgeL1.className = "status-badge completed";
        this.dom.btnPlayL1.textContent = "Replay Level 1";
      } else {
        this.dom.cardL1.classList.remove("completed");
        this.dom.badgeL1.textContent = "Unlocked";
        this.dom.badgeL1.className = "status-badge";
        this.dom.btnPlayL1.textContent = "Play Level 1";
      }

      // Level 2
      this.dom.l2Best.textContent = String(this.save.bestScores[2] || 0);
      if (this.save.level2Unlocked) {
        this.dom.cardL2.classList.remove("locked");
        this.dom.cardL2.classList.add("unlocked");
        this.dom.btnPlayL2.disabled = false;
        if (this.save.level2Completed) {
          this.dom.cardL2.classList.add("completed");
          this.dom.badgeL2.textContent = "Completed ✓";
          this.dom.badgeL2.className = "status-badge completed";
          this.dom.btnPlayL2.textContent = "Replay Level 2";
        } else {
          this.dom.cardL2.classList.remove("completed");
          this.dom.badgeL2.textContent = "Unlocked";
          this.dom.badgeL2.className = "status-badge";
          this.dom.btnPlayL2.textContent = "Play Level 2";
        }
      } else {
        this.dom.cardL2.classList.add("locked");
        this.dom.cardL2.classList.remove("unlocked", "completed");
        this.dom.badgeL2.textContent = "Locked";
        this.dom.badgeL2.className = "status-badge locked";
        this.dom.btnPlayL2.disabled = true;
        this.dom.btnPlayL2.textContent = "Locked (Complete Level 1)";
      }
    },

    showToast(message) {
      this.dom.toastText.textContent = message;
      this.dom.toastBanner.classList.remove("hidden");
      if (this.toastTimeout) {
        global.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = global.setTimeout(() => {
        this.dom.toastBanner.classList.add("hidden");
      }, 3200);
    },

    // ============================================================
    // LEVEL INITIALIZATION & GAMEPLAY
    // ============================================================
    startLevel(levelId) {
      const def = LEVEL_DEFS[levelId];
      if (!def) return;
      if (levelId === 2 && !this.save.level2Unlocked) {
        this.showToast("Complete Level 1 first to unlock Level 2!");
        return;
      }

      this.currentLevelId = levelId;
      this.levelData = def;
      this.score = 0;
      this.activatedCount = 0;
      this.timeRemaining = def.hasTimer ? def.timeLimit : 0;
      this.curseBreakTimer = 0;
      this.screenShake = 0;
      this.nearestObject = null;
      this.particles = [];
      this.floatingTexts = [];
      this.shockwaves = [];

      // Reset player
      this.player.x = def.spawn.x;
      this.player.y = def.spawn.y;
      this.player.dir = "up";
      this.player.walkTime = 0;
      this.player.moving = false;
      this.player.invulnTimer = 0;

      // Instantiate 4 magical objects
      this.objects = def.objects.map((o) => {
        const meta = OBJECT_META[o.type];
        return {
          id: o.id,
          type: o.type,
          name: meta.name,
          color: meta.color,
          glow: meta.glow,
          x: o.tx * TILE + TILE * 0.5,
          y: o.ty * TILE + TILE * 0.5,
          radius: 13,
          interactRadius: 56,
          activated: false,
          pulseOffset: Math.random() * Math.PI * 2
        };
      });

      // Instantiate moving magical blockers (Level 2)
      this.blockers = def.blockers.map((b) => {
        const pts = b.waypoints.map((p) => ({ x: p.x * TILE + TILE * 0.5, y: p.y * TILE + TILE * 0.5 }));
        return {
          name: b.name,
          speed: b.speed,
          radius: b.radius,
          loop: Boolean(b.loop),
          waypoints: pts,
          segmentIndex: 0,
          direction: 1,
          x: pts[0].x,
          y: pts[0].y,
          angle: 0
        };
      });

      this.returnState = STATE.MENU;
      this.setState(STATE.PLAYING);
      this.showToast(def.name);
    },

    tryInteractNearest() {
      if (this.state !== STATE.PLAYING) return;
      const obj = this.nearestObject;
      // Strict guard: never re-activate an already activated object
      if (!obj || obj.activated) return;

      obj.activated = true;
      this.activatedCount += 1;

      const pointsAwarded = 250;
      this.score += pointsAwarded;

      global.CastleAudio.playActivate(this.activatedCount - 1);

      // Visual activation burst
      this.shockwaves.push({
        x: obj.x,
        y: obj.y,
        radius: 10,
        maxRadius: 96,
        alpha: 1,
        color: obj.color
      });
      for (let i = 0; i < 28; i++) {
        const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
        const spd = 45 + Math.random() * 110;
        this.particles.push({
          x: obj.x,
          y: obj.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.7 + Math.random() * 0.45,
          maxLife: 1.15,
          size: 3 + Math.random() * 3,
          color: i % 2 === 0 ? obj.color : "#fef08a"
        });
      }

      this.floatingTexts.push({
        x: obj.x,
        y: obj.y - 24,
        text: `${obj.name} Purified! +${pointsAwarded}`,
        color: "#fde68a",
        life: 1.5,
        maxLife: 1.5
      });

      this.updateHUD();

      if (this.activatedCount >= 4) {
        this.beginCurseBreaking();
      }
    },

    beginCurseBreaking() {
      // Stop gameplay timer immediately upon activating 4/4 objects
      this.curseBreakTimer = 2.2;
      this.clearInputs();
      this.setState(STATE.CURSE_BREAKING);
      global.CastleAudio.playCurseBreak();

      // Spawn celebratory golden sparks from all 4 objects
      this.objects.forEach((obj) => {
        this.shockwaves.push({
          x: obj.x,
          y: obj.y,
          radius: 12,
          maxRadius: 140,
          alpha: 1,
          color: "#fde68a"
        });
      });
    },

    completeLevel() {
      const lvlId = this.currentLevelId;
      const bonus = this.levelData.completionBonus;

      if (lvlId === 1) {
        const objScore = this.score; // 1000
        const levelTotal = objScore + bonus; // 1500
        this.score = levelTotal;
        this.level1RunScore = levelTotal;

        const newlyUnlocked = !this.save.level2Unlocked;
        this.save.level1Completed = true;
        this.save.level2Unlocked = true;
        if (levelTotal > (this.save.bestScores[1] || 0)) {
          this.save.bestScores[1] = levelTotal;
        }
        this.persistSave();
        this.syncLevelSelectUI();

        this.dom.lcObjScore.textContent = `+${objScore}`;
        this.dom.lcBonusScore.textContent = `+${bonus}`;
        this.dom.lcTotalScore.textContent = String(levelTotal);
        this.dom.lcUnlockNote.textContent = newlyUnlocked
          ? "NEW LEVEL UNLOCKED: Level 2 – The Cursed Chambers!"
          : "Level 2: The Cursed Chambers is ready to play!";

        global.CastleAudio.playUnlock();
        this.setState(STATE.LEVEL_COMPLETE);
        if (newlyUnlocked) {
          this.showToast("Level 2 Unlocked!");
        }
      } else if (lvlId === 2) {
        const secsLeft = Math.max(0, Math.ceil(this.timeRemaining));
        const timeBonus = secsLeft * 10;
        const levelTotal = this.score + bonus + timeBonus;
        this.score = levelTotal;

        const baseL1 = this.level1RunScore || this.save.bestScores[1] || 0;
        const campaignTotal = baseL1 + levelTotal;

        this.save.level2Completed = true;
        if (levelTotal > (this.save.bestScores[2] || 0)) {
          this.save.bestScores[2] = levelTotal;
        }
        this.persistSave();
        this.syncLevelSelectUI();

        this.dom.fvTimeLeft.textContent = this.formatTime(secsLeft);
        this.dom.fvTimeBonus.textContent = `+${timeBonus}`;
        this.dom.fvLevelScore.textContent = String(levelTotal);
        this.dom.fvTotalScore.textContent = String(campaignTotal);

        global.CastleAudio.playUnlock();
        this.setState(STATE.FINAL_VICTORY);
      }
    },

    triggerGameOver() {
      this.timeRemaining = 0;
      this.clearInputs();
      this.dom.goObjects.textContent = `${this.activatedCount}/4`;
      this.dom.goScore.textContent = String(this.score);
      global.CastleAudio.playGameOver();
      this.setState(STATE.GAME_OVER);
    },

    // ============================================================
    // UPDATE LOOP (DELTA TIME)
    // ============================================================
    loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(rawDt, 0.05); // clamp dt for tab switches

      this.elapsed += dt;

      if (
        this.state === STATE.MENU ||
        this.state === STATE.LEVEL_SELECT ||
        this.state === STATE.HELP ||
        this.state === STATE.SETTINGS ||
        this.state === STATE.CREDITS
      ) {
        this.updateMenuParticles(dt);
      }

      if (this.state === STATE.PLAYING) {
        this.updatePlaying(dt);
      } else if (this.state === STATE.CURSE_BREAKING) {
        this.updateCurseBreaking(dt);
      }

      this.render();
      this.rafId = global.requestAnimationFrame((ts) => this.loop(ts));
    },

    updatePlaying(dt) {
      // Countdown timer (Level 2)
      if (this.levelData.hasTimer) {
        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.updateHUD();
          this.triggerGameOver();
          return;
        }
      }

      // Player invulnerability & screen shake decay
      if (this.player.invulnTimer > 0) {
        this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
      }
      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - dt * 18);
      }

      // Read movement input
      let ix = 0;
      let iy = 0;
      if (this.keys.KeyW || this.keys.ArrowUp || this.keys.w || this.virtualDir.up) iy -= 1;
      if (this.keys.KeyS || this.keys.ArrowDown || this.keys.s || this.virtualDir.down) iy += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft || this.keys.a || this.virtualDir.left) ix -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight || this.keys.d || this.virtualDir.right) ix += 1;

      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
        this.player.moving = true;
        this.player.walkTime += dt * 8;

        if (Math.abs(ix) > Math.abs(iy)) {
          this.player.dir = ix > 0 ? "right" : "left";
        } else {
          this.player.dir = iy > 0 ? "down" : "up";
        }

        const step = this.player.speed * dt;
        this.movePlayerWithCollision(ix * step, iy * step);
        global.CastleAudio.playStep();
      } else {
        this.player.moving = false;
      }

      // Update moving blockers & check collisions
      this.updateBlockers(dt);

      // Update ambient/effect particles
      this.updateEffects(dt);

      // Detect nearest unactivated magical object
      let bestObj = null;
      let bestDist = Infinity;
      for (let i = 0; i < this.objects.length; i++) {
        const obj = this.objects[i];
        if (obj.activated) continue;
        const dist = Math.hypot(this.player.x - obj.x, this.player.y - obj.y);
        if (dist <= obj.interactRadius && dist < bestDist) {
          bestDist = dist;
          bestObj = obj;
        }
      }
      this.nearestObject = bestObj;

      this.updateHUD();
    },

    updateCurseBreaking(dt) {
      this.curseBreakTimer -= dt;
      this.updateEffects(dt);

      if (Math.random() < 0.65) {
        this.particles.push({
          x: CANVAS_W * 0.5 + (Math.random() - 0.5) * 260,
          y: CANVAS_H * 0.5 + (Math.random() - 0.5) * 180,
          vx: (Math.random() - 0.5) * 40,
          vy: -40 - Math.random() * 60,
          life: 0.9,
          maxLife: 0.9,
          size: 3 + Math.random() * 3,
          color: Math.random() < 0.5 ? "#fde68a" : "#38bdf8"
        });
      }

      if (this.curseBreakTimer <= 0) {
        this.completeLevel();
      }
    },

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.radius += (s.maxRadius - s.radius) * Math.min(1, dt * 7) + 40 * dt;
        s.alpha -= dt * 1.4;
        if (s.alpha <= 0) {
          this.shockwaves.splice(i, 1);
        }
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const f = this.floatingTexts[i];
        f.y -= 26 * dt;
        f.life -= dt;
        if (f.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
    },

    // ============================================================
    // COLLISION DETECTION
    // ============================================================
    isSolidTile(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
      const ch = this.levelData.map[ty][tx];
      return ch === "#" || ch === "P" || ch === "B";
    },

    circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
      const closestX = Math.max(rx, Math.min(cx, rx + rw));
      const closestY = Math.max(ry, Math.min(cy, ry + rh));
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy < r * r;
    },

    collidesWithEnvironment(nx, ny) {
      const r = this.player.radius;
      // Boundary clamp check
      if (nx - r < TILE || nx + r > CANVAS_W - TILE || ny - r < TILE || ny + r > CANVAS_H - TILE) {
        return true;
      }

      const minTx = Math.floor((nx - r) / TILE);
      const maxTx = Math.floor((nx + r) / TILE);
      const minTy = Math.floor((ny - r) / TILE);
      const maxTy = Math.floor((ny + r) / TILE);

      for (let ty = minTy; ty <= maxTy; ty++) {
        for (let tx = minTx; tx <= maxTx; tx++) {
          if (this.isSolidTile(tx, ty)) {
            if (this.circleIntersectsRect(nx, ny, r, tx * TILE, ty * TILE, TILE, TILE)) {
              return true;
            }
          }
        }
      }

      // Small solid pedestal collision for magical objects
      for (let i = 0; i < this.objects.length; i++) {
        const obj = this.objects[i];
        const dx = nx - obj.x;
        const dy = ny - obj.y;
        if (dx * dx + dy * dy < (r + obj.radius) * (r + obj.radius)) {
          return true;
        }
      }

      return false;
    },

    movePlayerWithCollision(dx, dy) {
      // Slide cleanly along X then Y
      if (dx !== 0) {
        const tryX = this.player.x + dx;
        if (!this.collidesWithEnvironment(tryX, this.player.y)) {
          this.player.x = tryX;
        }
      }
      if (dy !== 0) {
        const tryY = this.player.y + dy;
        if (!this.collidesWithEnvironment(this.player.x, tryY)) {
          this.player.y = tryY;
        }
      }
    },

    updateBlockers(dt) {
      for (let i = 0; i < this.blockers.length; i++) {
        const b = this.blockers[i];
        b.angle += dt * 3.5;

        const pts = b.waypoints;
        let nextIdx = b.segmentIndex + b.direction;
        if (b.loop) {
          nextIdx = (b.segmentIndex + 1) % pts.length;
        } else {
          if (nextIdx >= pts.length || nextIdx < 0) {
            b.direction *= -1;
            nextIdx = b.segmentIndex + b.direction;
          }
        }

        const target = pts[nextIdx];
        const dx = target.x - b.x;
        const dy = target.y - b.y;
        const dist = Math.hypot(dx, dy);
        const step = b.speed * dt;

        if (dist <= step) {
          b.x = target.x;
          b.y = target.y;
          b.segmentIndex = nextIdx;
        } else if (dist > 0) {
          b.x += (dx / dist) * step;
          b.y += (dy / dist) * step;
        }

        // Ambient dark particles around blocker
        if (Math.random() < 0.25) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 18,
            y: b.y + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 18,
            life: 0.35,
            maxLife: 0.35,
            size: 2.5,
            color: Math.random() < 0.5 ? "#ef4444" : "#a855f7"
          });
        }

        // Collision check with player
        if (this.player.invulnTimer <= 0) {
          const hitDist = Math.hypot(this.player.x - b.x, this.player.y - b.y);
          if (hitDist < this.player.radius + b.radius - 2) {
            this.handleBlockerHit(b);
          }
        }
      }
    },

    handleBlockerHit(blocker) {
      global.CastleAudio.playHit();
      this.player.invulnTimer = 1.25;
      this.screenShake = 6;

      // Knock player safely back away from the blocker
      let kx = this.player.x - blocker.x;
      let ky = this.player.y - blocker.y;
      const kLen = Math.hypot(kx, ky) || 1;
      kx /= kLen;
      ky /= kLen;

      for (let step = 0; step < 6; step++) {
        this.movePlayerWithCollision(kx * 7, ky * 7);
      }

      // Deduct 10 seconds from countdown timer
      if (this.levelData.hasTimer) {
        this.timeRemaining = Math.max(0, this.timeRemaining - 10);
      }

      this.floatingTexts.push({
        x: this.player.x,
        y: this.player.y - 24,
        text: "Curse Hit! -10s",
        color: "#f87171",
        life: 1.3,
        maxLife: 1.3
      });

      this.shockwaves.push({
        x: this.player.x,
        y: this.player.y,
        radius: 8,
        maxRadius: 56,
        alpha: 1,
        color: "#ef4444"
      });

      if (this.levelData.hasTimer && this.timeRemaining <= 0) {
        this.updateHUD();
        this.triggerGameOver();
      }
    },

    // ============================================================
    // HUD UPDATES
    // ============================================================
    formatTime(totalSeconds) {
      const s = Math.max(0, Math.ceil(totalSeconds));
      const mins = Math.floor(s / 60);
      const secs = s % 60;
      return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    },

    updateHUD() {
      if (!this.levelData) return;

      this.dom.hudLevelName.textContent = this.levelData.name;
      this.dom.hudProgressText.textContent = `${this.activatedCount}/4 Objects Activated`;
      this.dom.hudScore.textContent = String(this.score);

      const pips = this.dom.hudPips.children;
      for (let i = 0; i < pips.length; i++) {
        pips[i].classList.toggle("active", i < this.activatedCount);
      }

      if (this.levelData.hasTimer) {
        this.dom.hudTimer.textContent = this.formatTime(this.timeRemaining);
        this.dom.hudTimerPill.classList.toggle("timer-warning", this.timeRemaining <= 20 && this.timeRemaining > 0);
      } else {
        this.dom.hudTimer.textContent = "No Limit";
        this.dom.hudTimerPill.classList.remove("timer-warning");
      }

      // On-screen interact button & prompt readout
      if (this.state === STATE.PLAYING && this.nearestObject) {
        this.dom.ctrlInteract.disabled = false;
        this.dom.ctrlInteract.textContent = `Activate ${this.nearestObject.name} (E)`;
        this.dom.promptReadout.textContent = `Press E or click Activate to purify ${this.nearestObject.name}!`;
        this.dom.promptReadout.classList.add("ready");
      } else {
        this.dom.ctrlInteract.disabled = true;
        this.dom.ctrlInteract.textContent = "Activate (E)";
        this.dom.promptReadout.classList.remove("ready");
        if (this.activatedCount >= 4) {
          this.dom.promptReadout.textContent = "All four magical objects activated!";
        } else if (this.levelData.id === 2) {
          this.dom.promptReadout.textContent = "Avoid the moving magical blockers and activate all 4 objects!";
        } else {
          this.dom.promptReadout.textContent = "Explore the castle hall and approach a glowing magical object.";
        }
      }
    },

    // ============================================================
    // RENDERING
    // ============================================================
    initMenuParticles() {
      this.menuParticles = [];
      for (let i = 0; i < 48; i++) {
        this.menuParticles.push({
          x: Math.random() * CANVAS_W,
          y: Math.random() * CANVAS_H,
          vy: -12 - Math.random() * 24,
          vx: (Math.random() - 0.5) * 14,
          size: 2 + Math.random() * 3,
          alpha: 0.25 + Math.random() * 0.65,
          color: i % 3 === 0 ? "#f5c451" : i % 3 === 1 ? "#a78bfa" : "#38bdf8"
        });
      }
    },

    updateMenuParticles(dt) {
      for (let i = 0; i < this.menuParticles.length; i++) {
        const p = this.menuParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -10) {
          p.y = CANVAS_H + 10;
          p.x = Math.random() * CANVAS_W;
        }
        if (p.x < 0) p.x = CANVAS_W;
        if (p.x > CANVAS_W) p.x = 0;
      }
    },

    render() {
      const ctx = this.ctx;
      ctx.save();

      if (!this.levelData) {
        this.renderAtmosphericBackdrop(ctx);
        ctx.restore();
        return;
      }

      if (this.screenShake > 0) {
        const sx = (Math.random() - 0.5) * this.screenShake * 2;
        const sy = (Math.random() - 0.5) * this.screenShake * 2;
        ctx.translate(sx, sy);
      }

      this.renderTileMap(ctx);
      this.renderCentralSeal(ctx);
      this.renderBlockerTracks(ctx);
      this.renderDecorations(ctx);
      this.renderObjects(ctx);
      this.renderPlayer(ctx);
      this.renderBlockers(ctx);
      this.renderEffects(ctx);
      this.renderCurseAtmosphere(ctx);

      if (this.state === STATE.PLAYING && this.nearestObject) {
        this.renderInteractPrompt(ctx, this.nearestObject);
      }

      if (this.state === STATE.CURSE_BREAKING) {
        this.renderCurseBreakingOverlay(ctx);
      }

      ctx.restore();
    },

    renderAtmosphericBackdrop(ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, "#170e2e");
      grad.addColorStop(0.55, "#110a22");
      grad.addColorStop(1, "#090612");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle castle stone silhouettes & glowing rune ring
      const cx = CANVAS_W * 0.5;
      const cy = CANVAS_H * 0.5;
      ctx.save();
      ctx.strokeStyle = "rgba(167, 139, 250, 0.16)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 175 + Math.sin(this.elapsed * 1.2) * 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(245, 196, 81, 0.14)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, this.elapsed * 0.25, this.elapsed * 0.25 + Math.PI * 1.6);
      ctx.stroke();
      ctx.restore();

      // Floating magical particles
      for (let i = 0; i < this.menuParticles.length; i++) {
        const p = this.menuParticles[i];
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    },

    renderTileMap(ctx) {
      const cache = global.CastleSprites.cache;
      const isL2 = this.levelData.theme === "chambers";
      const floorA = isL2 ? cache.l2FloorA : cache.l1FloorA;
      const floorB = isL2 ? cache.l2FloorB : cache.l1FloorB;
      const carpet = isL2 ? cache.l2Carpet : cache.l1Carpet;
      const wall = isL2 ? cache.l2Wall : cache.l1Wall;
      const pillar = isL2 ? cache.l2Pillar : cache.l1Pillar;

      const map = this.levelData.map;
      for (let ty = 0; ty < ROWS; ty++) {
        const row = map[ty];
        for (let tx = 0; tx < COLS; tx++) {
          const ch = row[tx];
          const px = tx * TILE;
          const py = ty * TILE;

          // Draw floor underneath everything
          const checker = (tx + ty) % 2 === 0;
          if (ch === "C" || ch === "R") {
            ctx.drawImage(carpet, px, py);
          } else {
            ctx.drawImage(checker ? floorA : floorB, px, py);
          }

          if (ch === "#") {
            ctx.drawImage(wall, px, py);
          } else if (ch === "P") {
            ctx.drawImage(pillar, px, py);
          } else if (ch === "B") {
            ctx.drawImage(cache.bookshelf, px, py);
          }
        }
      }
    },

    renderCentralSeal(ctx) {
      const cx = 15 * TILE;
      const cy = 9 * TILE;
      const progress = this.activatedCount / 4;
      const isL2 = this.levelData.theme === "chambers";

      ctx.save();
      // Outer rune ring
      ctx.strokeStyle = progress === 1 ? "#fde68a" : isL2 ? "rgba(56, 189, 248, 0.32)" : "rgba(167, 139, 250, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();

      // Progress arc showing 0/4 .. 4/4
      if (progress > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        ctx.stroke();
      }

      // Inner star / curse emblem
      ctx.translate(cx, cy);
      ctx.rotate(this.elapsed * (0.25 + progress * 0.6));
      ctx.strokeStyle = progress === 1 ? "#f5c451" : "rgba(216, 180, 254, 0.32)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.restore();
    },

    renderBlockerTracks(ctx) {
      if (!this.blockers.length) return;
      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.24)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      for (let i = 0; i < this.blockers.length; i++) {
        const pts = this.blockers[i].waypoints;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let j = 1; j < pts.length; j++) {
          ctx.lineTo(pts[j].x, pts[j].y);
        }
        if (this.blockers[i].loop) ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    },

    renderDecorations(ctx) {
      const cache = global.CastleSprites.cache;
      const isL2 = this.levelData.theme === "chambers";

      // Banners on upper wall
      const banners = this.levelData.banners || [];
      for (let i = 0; i < banners.length; i++) {
        const b = banners[i];
        ctx.drawImage(cache.banner, b.x * TILE - 16, b.y * TILE - 12);
      }

      // Flickering torches
      const torches = this.levelData.torches || [];
      for (let i = 0; i < torches.length; i++) {
        const t = torches[i];
        const tx = t.x * TILE;
        const ty = t.y * TILE;
        const flicker = Math.sin(this.elapsed * 11 + i * 1.9) * 2.5;

        // Warm or arcane torch glow halo
        const grad = ctx.createRadialGradient(tx, ty, 4, tx, ty, 52 + flicker * 2);
        if (isL2) {
          grad.addColorStop(0, "rgba(56, 189, 248, 0.34)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        } else {
          grad.addColorStop(0, "rgba(251, 146, 60, 0.36)");
          grad.addColorStop(1, "rgba(251, 146, 60, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, ty, 54, 0, Math.PI * 2);
        ctx.fill();

        // Torch sconce & pixel flame
        ctx.fillStyle = "#52525b";
        ctx.fillRect(tx - 3, ty + 2, 6, 9);
        ctx.fillStyle = isL2 ? "#38bdf8" : "#f97316";
        ctx.fillRect(tx - 4, ty - 6 + flicker * 0.2, 8, 8);
        ctx.fillStyle = isL2 ? "#e0f2fe" : "#fef08a";
        ctx.fillRect(tx - 2, ty - 4 + flicker * 0.2, 4, 4);
      }
    },

    renderObjects(ctx) {
      const spriteMap = global.CastleSprites.cache.objects;
      for (let i = 0; i < this.objects.length; i++) {
        const obj = this.objects[i];
        const bob = obj.activated ? Math.sin(this.elapsed * 3.4 + obj.pulseOffset) * 2.5 : Math.sin(this.elapsed * 2.2 + obj.pulseOffset) * 1.5;

        // Floor arcane aura ring
        ctx.save();
        const radius = obj.activated ? 34 : 26 + Math.sin(this.elapsed * 3 + i) * 3;
        const grad = ctx.createRadialGradient(obj.x, obj.y, 4, obj.x, obj.y, radius);
        grad.addColorStop(0, obj.activated ? "rgba(56, 189, 248, 0.55)" : obj.glow);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Activated light pillar
        if (obj.activated) {
          ctx.fillStyle = "rgba(254, 240, 138, 0.16)";
          ctx.fillRect(obj.x - 10, obj.y - 44, 20, 44);
        }

        const sprite = obj.activated ? spriteMap[obj.type].on : spriteMap[obj.type].off;
        ctx.drawImage(sprite, Math.round(obj.x - 16), Math.round(obj.y - 18 + bob));

        // Subtle label badge
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = obj.activated ? "#6ee7b7" : "#e2d9f3";
        ctx.fillText(obj.activated ? "✓ Purified" : obj.name, obj.x, obj.y + 26);
        ctx.restore();
      }
    },

    renderPlayer(ctx) {
      const p = this.player;
      // Invulnerability blink after touching Level 2 blocker
      if (p.invulnTimer > 0 && Math.floor(this.elapsed * 18) % 2 === 0) {
        return;
      }

      const frames = global.CastleSprites.cache.player[p.dir] || global.CastleSprites.cache.player.down;
      const frameIdx = p.moving ? Math.floor(p.walkTime) % 2 : 0;
      const sprite = frames[frameIdx];

      // Drop shadow & subtle hero lantern glow so player always stands out
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 12, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      const aura = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 34);
      aura.addColorStop(0, "rgba(56, 189, 248, 0.25)");
      aura.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(sprite, Math.round(p.x - 16), Math.round(p.y - 18));
      ctx.restore();
    },

    renderBlockers(ctx) {
      const sprite = global.CastleSprites.cache.blocker;
      for (let i = 0; i < this.blockers.length; i++) {
        const b = this.blockers[i];
        ctx.save();
        // Danger aura
        const grad = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, 26);
        grad.addColorStop(0, "rgba(239, 68, 68, 0.48)");
        grad.addColorStop(1, "rgba(126, 34, 206, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(b.x, b.y);
        ctx.rotate(Math.sin(b.angle) * 0.25);
        ctx.drawImage(sprite, -16, -16);
        ctx.restore();
      }
    },

    renderEffects(ctx) {
      // Shockwave rings
      for (let i = 0; i < this.shockwaves.length; i++) {
        const s = this.shockwaves[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size * 0.5), Math.round(p.y - p.size * 0.5), p.size, p.size);
        ctx.restore();
      }

      // Floating combat/reward texts
      for (let i = 0; i < this.floatingTexts.length; i++) {
        const f = this.floatingTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.maxLife));
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#090612";
        ctx.fillText(f.text, f.x + 1, f.y + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    },

    renderCurseAtmosphere(ctx) {
      // Dark purple curse vignette that lightens as objects are purified
      const curseStrength = (4 - this.activatedCount) / 4;
      if (curseStrength <= 0) return;

      const grad = ctx.createRadialGradient(
        CANVAS_W * 0.5,
        CANVAS_H * 0.5,
        CANVAS_H * 0.35,
        CANVAS_W * 0.5,
        CANVAS_H * 0.5,
        CANVAS_W * 0.65
      );
      grad.addColorStop(0, "rgba(20, 10, 40, 0)");
      grad.addColorStop(1, `rgba(18, 6, 36, ${0.42 * curseStrength})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    },

    renderInteractPrompt(ctx, obj) {
      const label = `[E] Activate ${obj.name}`;
      ctx.save();
      ctx.font = "bold 12px Segoe UI, sans-serif";
      const metrics = ctx.measureText(label);
      const padX = 10;
      const bw = metrics.width + padX * 2;
      const bh = 24;
      const bx = Math.max(8, Math.min(CANVAS_W - bw - 8, obj.x - bw * 0.5));
      const by = Math.max(8, obj.y - 48 + Math.sin(this.elapsed * 6) * 2);

      ctx.fillStyle = "rgba(16, 11, 29, 0.92)";
      ctx.strokeStyle = "#f5c451";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(bx, by, bw, bh, 6);
      } else {
        ctx.rect(bx, by, bw, bh);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx + bw * 0.5, by + bh * 0.5);
      ctx.restore();
    },

    renderCurseBreakingOverlay(ctx) {
      const progress = Math.min(1, (2.2 - this.curseBreakTimer) / 2.2);
      const cx = CANVAS_W * 0.5;
      const cy = CANVAS_H * 0.5;

      ctx.save();
      // Converging arcane beams from each of the 4 objects to the center seal
      ctx.lineWidth = 4 + Math.sin(this.elapsed * 20) * 1.5;
      for (let i = 0; i < this.objects.length; i++) {
        const obj = this.objects[i];
        ctx.strokeStyle = obj.color;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(obj.x, obj.y);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }

      // Expanding radiant burst
      ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.55;
      const burst = ctx.createRadialGradient(cx, cy, 10, cx, cy, 480 * progress);
      burst.addColorStop(0, "#fef08a");
      burst.addColorStop(0.5, "rgba(56, 189, 248, 0.5)");
      burst.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = burst;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Center banner
      ctx.globalAlpha = 1;
      ctx.font = "bold 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#090612";
      ctx.fillText("CASTLE CURSE BROKEN!", cx + 2, cy - 10 + 2);
      ctx.fillStyle = "#fde68a";
      ctx.fillText("CASTLE CURSE BROKEN!", cx, cy - 10);
      ctx.restore();
    }
  };

  global.CastleGame = Game;

  document.addEventListener("DOMContentLoaded", () => {
    Game.init();
  });
})(window);
