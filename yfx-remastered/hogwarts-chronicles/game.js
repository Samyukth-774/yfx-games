(() => {
  const STORAGE_KEY = "hogwarts_chronicles_remastered_save_v1"; // own key: never shares a save with the original game

  const createInitialState = () => ({
    stage: "name", // "name" | "wand" | "sorting" | "hogwarts"
    name: "",
    wandDraft: { woodId: null, coreId: null, lengthId: null },
    wand: null,
    houseId: null,
    level: 0,
    year: 1,
    xp: 0,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    galleons: 15,
    housePoints: 0,
    graduated: false,
    log: [],
    missions: {
      main: {},
      side: {}
    },
    activeSideQuestId: null,
    materials: {},
    potions: {},
    activePotions: []
  });

  let state = createInitialState();
  let duelState = null;
  let reportQueue = [];
  let isReportOpen = false;
  let tickerTicks = 0;
  let lastForageFeedback = null;

  const $ = (id) => document.getElementById(id);

  // ---------- Presentation helpers (remaster only: these build HTML, they never change game state) ----------
  const NEXT_TAB = { class: "classes", explore: "explore", duel: "duel", trial: "trial" };

  function statChips(stats) {
    return [["PWR", stats.power, "Spell Power"], ["DEF", stats.defense, "Defense"], ["PRC", stats.precision, "Precision"]]
      .map(([key, value, full]) => `<span class="stat-chip stat-${key.toLowerCase()}${value ? "" : " zero"}" title="${full}">+${value} ${key}</span>`)
      .join("");
  }

  function rewardChips({ xp = 0, galleons = 0, points = 0, hp = 0 }) {
    return [[xp, "XP", "xp"], [points, "House pts", "pts"], [galleons, "Galleons", "coin"], [hp, "HP", "hp"]]
      .filter(([value]) => value)
      .map(([value, unit, cls]) => `<span class="chip chip-${cls}${value < 0 ? " chip-neg" : ""}">${value > 0 ? "+" : "−"}${Math.abs(value)} ${unit}</span>`)
      .join("");
  }

  function spellTraits(spell) {
    const traits = [];
    if (spell.power > 0) traits.push(`Power ${spell.power}`);
    if (spell.heal) traits.push(`+${spell.heal} Focus`);
    if (spell.healHp) traits.push(`Heals ${spell.healHp}+ HP`);
    if (spell.shieldTurns) traits.push("Shield: −75% next hit");
    if (spell.stunChance) traits.push(`${Math.round(spell.stunChance * 100)}% stun`);
    return traits.join(" · ");
  }

  function duelStatusTags() {
    const tags = [];
    if (duelState.shieldTurns > 0) tags.push(`<span class="status-tag tag-shield">${ART.icon("shield")} Shield up</span>`);
    (state.activePotions || []).forEach((ap) => {
      if (ap.remainingSec <= 0) return;
      const p = getPotionById(ap.id);
      if (p) tags.push(`<span class="status-tag" style="--potion-color:${p.color}">${p.name} · ${formatPotionTime(ap.remainingSec)}</span>`);
    });
    return tags.join("");
  }

  // Most clicks rebuild the list the clicked button lives in, which drops keyboard focus.
  // Call before the click is handled; run the returned function afterwards to put focus back.
  function keepFocus() {
    const active = document.activeElement;
    const host = active && active.tagName === "BUTTON" ? active.closest("[id]:not(button)") : null;
    if (!host) return () => {};
    const index = [...host.querySelectorAll("button")].indexOf(active);
    return () => {
      if (document.activeElement !== document.body) return;
      const again = host.querySelectorAll("button")[index];
      if (again && !again.disabled) again.focus({ preventScroll: true });
    };
  }

  function revealPanel(box) {
    box.scrollIntoView({ block: "nearest", behavior: FX.calm() ? "auto" : "smooth" });
  }

  // ---------- Helpers ----------
  function getYearConfig(yearNum = state.year) {
    return GAME_DATA.years.find((y) => y.year === yearNum) || GAME_DATA.years[GAME_DATA.years.length - 1];
  }

  function getLevelCap() {
    return getYearConfig().levelCap;
  }

  function getXpRequired(level = state.level) {
    return 100 + level * 45;
  }

  function formatLevelCode(level = state.level, year = state.year) {
    return `Level ${level} · Year ${year}`;
  }

  function isAtLevelCap() {
    return state.level >= getLevelCap();
  }

  function getStats() {
    const base = { power: 8 + state.level * 2, defense: 8 + state.level * 2, precision: 8 + state.level * 2 };
    if (state.wand) {
      base.power += state.wand.stats.power;
      base.defense += state.wand.stats.defense;
      base.precision += state.wand.stats.precision;
    }
    if (state.houseId && GAME_DATA.houses[state.houseId]) {
      const hb = GAME_DATA.houses[state.houseId].bonus;
      base.power += hb.power;
      base.defense += hb.defense;
      base.precision += hb.precision;
    }
    const eff = getActivePotionEffects();
    base.power += eff.power;
    base.defense += eff.defense;
    base.precision += eff.precision;
    return base;
  }

  function getPotionById(id) {
    return GAME_DATA.potions.find((p) => p.id === id) || null;
  }

  function getIngredientById(id) {
    return GAME_DATA.potionIngredients.find((i) => i.id === id) || null;
  }

  function getActivePotionEffects() {
    const total = {
      power: 0,
      defense: 0,
      precision: 0,
      costReduction: 0,
      spellDamagePct: 0,
      critBonus: 0,
      dodgeChance: 0,
      damageReductionPct: 0,
      reflectDmg: 0,
      xpMult: 0,
      pointsMult: 0,
      galleonsMult: 0,
      rareForageBonus: 0
    };
    (state.activePotions || []).forEach((ap) => {
      if (ap.remainingSec <= 0) return;
      const potion = getPotionById(ap.id);
      if (!potion || !potion.effects) return;
      const e = potion.effects;
      if (e.power) total.power += e.power;
      if (e.defense) total.defense += e.defense;
      if (e.precision) total.precision += e.precision;
      if (e.costReduction) total.costReduction += e.costReduction;
      if (e.spellDamagePct) total.spellDamagePct += e.spellDamagePct;
      if (e.critBonus) total.critBonus += e.critBonus;
      if (e.dodgeChance) total.dodgeChance += e.dodgeChance;
      if (e.damageReductionPct) total.damageReductionPct += e.damageReductionPct;
      if (e.reflectDmg) total.reflectDmg += e.reflectDmg;
      if (e.xpMult) total.xpMult += e.xpMult;
      if (e.pointsMult) total.pointsMult += e.pointsMult;
      if (e.galleonsMult) total.galleonsMult += e.galleonsMult;
      if (e.rareForageBonus) total.rareForageBonus += e.rareForageBonus;
    });
    total.costReduction = Math.min(0.65, total.costReduction);
    total.dodgeChance = Math.min(0.6, total.dodgeChance);
    total.damageReductionPct = Math.min(0.65, total.damageReductionPct);
    return total;
  }

  function getSpellFocusCost(spell) {
    if (!spell.cost) return 0;
    const eff = getActivePotionEffects();
    return Math.max(1, Math.round(spell.cost * (1 - eff.costReduction)));
  }

  function addLog(message) {
    state.log.unshift(message);
    if (state.log.length > 30) state.log.pop();
    renderLog();
    FX.toast(message);
  }

  function saveGame() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.stage === "string") {
        const initial = createInitialState();
        state = {
          ...initial,
          ...parsed,
          missions: {
            main: (parsed.missions && parsed.missions.main) || {},
            side: (parsed.missions && parsed.missions.side) || {}
          },
          materials: parsed.materials && typeof parsed.materials === "object" ? parsed.materials : {},
          potions: parsed.potions && typeof parsed.potions === "object" ? parsed.potions : {},
          activePotions: Array.isArray(parsed.activePotions) ? parsed.activePotions : []
        };
      }
    } catch {
      state = createInitialState();
    }
  }

  function showTransition(title, subtitle, nextAction) {
    const overlay = $("transition-overlay");
    $("transition-title").textContent = title;
    $("transition-subtitle").textContent = subtitle;
    overlay.classList.remove("hidden");
    setTimeout(() => {
      nextAction();
      overlay.classList.add("hidden");
    }, 1100);
  }

  function showScreen(stage) {
    state.stage = stage;
    document.body.dataset.stage = stage;
    window.scrollTo(0, 0);
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    $(`screen-${stage}`).classList.add("active");

    const hud = $("hud");
    if (stage === "name") {
      hud.classList.add("hidden");
    } else {
      hud.classList.remove("hidden");
    }
    renderHud();
    saveGame();
  }

  // ---------- Leveling & Rewards ----------
  function grantRewards({ xp = 0, galleons = 0, points = 0, hp = 0, mp = 0 }) {
    let leveledUp = false;
    let cappedMessage = false;
    const cap = getLevelCap();
    const eff = getActivePotionEffects();
    const before = { hp: state.hp, mp: state.mp, galleons: state.galleons, points: state.housePoints }; // only for the "+N" pop-ups

    const boostedXp = xp > 0 ? Math.round(xp * (1 + eff.xpMult)) : xp;
    const boostedGalleons = galleons > 0 ? Math.round(galleons * (1 + eff.galleonsMult)) : galleons;
    const boostedPoints = points > 0 ? Math.round(points * (1 + eff.pointsMult)) : points;

    if (boostedXp > 0) {
      if (state.level >= cap) {
        state.xp = getXpRequired(state.level);
        cappedMessage = true;
      } else {
        state.xp += boostedXp;
        while (state.level < cap && state.xp >= getXpRequired(state.level)) {
          state.xp -= getXpRequired(state.level);
          state.level += 1;
          state.maxHp += 12;
          state.maxMp += 5;
          state.hp = state.maxHp;
          state.mp = state.maxMp;
          leveledUp = true;
          FX.levelUp(state.level);
          addLog(`Level Up! You reached ${formatLevelCode()}!`);
          if (state.level >= cap) {
            state.xp = getXpRequired(state.level);
            addLog(`Year ${state.year} level cap (${cap}) reached! Pass the Year Trial to advance.`);
            break;
          }
        }
      }
    }

    state.galleons = Math.max(0, state.galleons + boostedGalleons);
    state.housePoints = Math.max(0, state.housePoints + boostedPoints);
    state.hp = Math.max(1, Math.min(state.maxHp, state.hp + hp));
    state.mp = Math.max(0, Math.min(state.maxMp, state.mp + mp));

    if (cappedMessage) {
      addLog(`XP capped at ${formatLevelCode()}! Complete the Year ${state.year} Trial to raise your level cap.`);
    }

    FX.reward({
      xp: cappedMessage ? 0 : boostedXp,
      galleons: state.galleons - before.galleons,
      points: state.housePoints - before.points,
      hp: state.hp - before.hp,
      mp: state.mp - before.mp
    });
    renderHud();
    if (state.stage === "hogwarts") {
      renderHogwartsHub();
    }
    saveGame();
    return { leveledUp, cappedMessage };
  }

  // ---------- HUD ----------
  function renderHud() {
    $("hud-name").textContent = state.name || "Young Wizard";
    $("hud-wand-summary").textContent = state.wand
      ? `${state.wand.wood.name}, ${state.wand.core.name}, ${state.wand.length.name}`
      : "No wand yet";

    const house = state.houseId ? GAME_DATA.houses[state.houseId] : null;
    $("hud-house-crest").innerHTML = ART.crest(state.houseId);
    $("hud-house-crest").title = house ? house.name : "Not sorted yet";
    document.body.style.setProperty("--house", house ? house.color : "#5b4bc4");
    document.body.style.setProperty("--house-accent", house ? house.accentColor : "#e3b95b");

    const cap = getLevelCap();
    const atCap = isAtLevelCap();
    $("hud-level-code").textContent = formatLevelCode();

    const capBadge = $("hud-cap-badge");
    capBadge.textContent = atCap ? `Level cap ${cap} reached` : `Cap: level ${cap}`;
    capBadge.classList.toggle("at-cap", atCap);

    const req = getXpRequired(state.level);
    const pct = atCap ? 100 : Math.min(100, Math.round((state.xp / req) * 100));
    $("hud-xp-fill").style.width = `${pct}%`;
    $("hud-xp-text").textContent = atCap ? "Pass the Year Trial to level further" : `${state.xp} / ${req} XP`;

    $("hud-hp").textContent = `${state.hp}/${state.maxHp}`;
    $("hud-mp").textContent = `${state.mp}/${state.maxMp}`;
    $("hud-hp-fill").style.width = `${Math.round((state.hp / state.maxHp) * 100)}%`;
    $("hud-mp-fill").style.width = `${Math.round((state.mp / state.maxMp) * 100)}%`;
    $("hud-galleons").textContent = state.galleons;
    $("hud-points").textContent = state.housePoints;
  }

  // ---------- Stage 1: Name Entry ----------
  function initNameScreen() {
    $("name-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = $("wizard-name-input").value.trim();
      if (raw.length < 2) {
        $("name-error").textContent = "Please enter at least 2 characters for your wizarding name.";
        return;
      }
      $("name-error").textContent = "";
      state.name = raw;
      addLog(`${raw} signed the Hogwarts registry at ${formatLevelCode()}.`);
      showTransition(
        "Apparating to Diagon Alley...",
        `Welcome, ${raw}. Mr. Ollivander awaits inside his wand shop.`,
        () => {
          initWandShop();
          showScreen("wand");
        }
      );
    });
  }

  // ---------- Stage 2: Ollivanders Wand Crafting ----------
  function renderMaterialGroup(containerId, items, selectedId, onPick) {
    const container = $(containerId);
    container.innerHTML = "";
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `material-card${selectedId === item.id ? " selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedId === item.id ? "true" : "false");
      btn.disabled = Boolean(state.wand); // a crafted wand cannot be changed: show that instead of ignoring clicks
      const swatch = item.colors
        ? `<span class="swatch" style="background:linear-gradient(90deg, ${item.colors.join(", ")})"></span>`
        : item.glowColor
        ? `<span class="swatch swatch-glow" style="--glow:${item.glowColor}"></span>`
        : "";
      btn.innerHTML = `
        <div class="material-name">${swatch}<span>${item.name}</span></div>
        <div class="material-trait">${item.trait}</div>
        <div class="material-bonus">${statChips(item.stats)}</div>
      `;
      btn.addEventListener("click", () => onPick(item.id));
      container.appendChild(btn);
    });
  }

  function updateWandPreview() {
    const wood = GAME_DATA.wandWoods.find((w) => w.id === state.wandDraft.woodId);
    const core = GAME_DATA.wandCores.find((c) => c.id === state.wandDraft.coreId);
    const length = GAME_DATA.wandLengths.find((l) => l.id === state.wandDraft.lengthId);

    $("wand-stage").innerHTML = ART.wand({ wood, core, length });
    $("wand-checklist").innerHTML = [["Wood", wood], ["Core", core], ["Length", length]]
      .map(([label, pick]) => `<li class="${pick ? "done" : ""}"><span class="tick">${pick ? ART.icon("check") : ""}</span><span>${label}</span><strong>${pick ? pick.name : "not chosen yet"}</strong></li>`)
      .join("");

    const ready = Boolean(wood && core && length);
    $("btn-craft-wand").disabled = !ready || Boolean(state.wand);
    const missing = [!wood && "a wood", !core && "a core", !length && "a length"].filter(Boolean);
    $("craft-hint").textContent = state.wand
      ? ""
      : ready
      ? "All three chosen. You can still swap materials — crafting is final."
      : `Still to choose: ${missing.join(", ")}.`;

    if (ready) {
      $("wand-title-preview").textContent = `${wood.name} • ${core.name} • ${length.name}`;
      const total = {
        power: wood.stats.power + core.stats.power + length.stats.power,
        defense: wood.stats.defense + core.stats.defense + length.stats.defense,
        precision: wood.stats.precision + core.stats.precision + length.stats.precision
      };
      $("wand-stats-preview").innerHTML = [["Spell Power", total.power, "pwr"], ["Defense", total.defense, "def"], ["Precision", total.precision, "prc"]]
        .map(([label, value, cls]) => `<div class="wand-stat-row stat-${cls}"><span>${label}</span><div class="bar"><div class="bar-fill" style="width:${Math.round((value / 16) * 100)}%"></div></div><strong>+${value}</strong></div>`)
        .join("");
      $("ollivander-dialogue").textContent =
        `"Curious indeed, ${state.name}... ${wood.name} paired with ${core.name} at ${length.name}. Ready to forge?"`;
    } else {
      $("wand-title-preview").textContent = "Select wood, core, and length";
      $("wand-stats-preview").innerHTML =
        `<p class="muted">Pick all three materials to see your wand's bonuses.</p>`;
    }
  }

  function initWandShop() {
    renderMaterialGroup("wood-options", GAME_DATA.wandWoods, state.wandDraft.woodId, (id) => {
      if (state.wand) return;
      state.wandDraft.woodId = id;
      initWandShop();
    });
    renderMaterialGroup("core-options", GAME_DATA.wandCores, state.wandDraft.coreId, (id) => {
      if (state.wand) return;
      state.wandDraft.coreId = id;
      initWandShop();
    });
    renderMaterialGroup("length-options", GAME_DATA.wandLengths, state.wandDraft.lengthId, (id) => {
      if (state.wand) return;
      state.wandDraft.lengthId = id;
      initWandShop();
    });

    updateWandPreview();

    if (state.wand) {
      $("wand-crafted-panel").classList.remove("hidden");
      $("crafted-lore").textContent =
        `Your ${state.wand.wood.name} wand with a ${state.wand.core.name} core chose you cleanly.`;
      $("btn-craft-wand").classList.add("hidden");
    } else {
      $("wand-crafted-panel").classList.add("hidden");
      $("btn-craft-wand").classList.remove("hidden");
    }
  }

  function bindWandActions() {
    $("btn-craft-wand").addEventListener("click", () => {
      const wood = GAME_DATA.wandWoods.find((w) => w.id === state.wandDraft.woodId);
      const core = GAME_DATA.wandCores.find((c) => c.id === state.wandDraft.coreId);
      const length = GAME_DATA.wandLengths.find((l) => l.id === state.wandDraft.lengthId);
      if (!wood || !core || !length) return;

      state.wand = {
        wood,
        core,
        length,
        stats: {
          power: wood.stats.power + core.stats.power + length.stats.power,
          defense: wood.stats.defense + core.stats.defense + length.stats.defense,
          precision: wood.stats.precision + core.stats.precision + length.stats.precision
        }
      };

      addLog(`Crafted first wand: ${wood.name}, ${core.name}, ${length.name}.`);
      $("ollivander-dialogue").textContent =
        `"Magnificent! Sparks of pure magic! I expect great things from you, ${state.name}."`;
      $("crafted-lore").textContent =
        `Ollivander hands over your ${length.name} ${wood.name} wand with a ${core.name} core. Your journey at ${formatLevelCode()} is ready to begin.`;
      $("wand-crafted-panel").classList.remove("hidden");
      $("btn-craft-wand").classList.add("hidden");
      $("craft-hint").textContent = "";
      document.querySelectorAll(".material-card").forEach((b) => (b.disabled = true));
      FX.replay("wand-stage", "sparks", 1600);
      renderHud();
      saveGame();
    });

    $("btn-go-hogwarts").addEventListener("click", () => {
      showTransition(
        "Boarding the Hogwarts Express...",
        "Platform 9¾ departs for Hogwarts Castle. Prepare for the Sorting Ceremony!",
        () => {
          renderSortingScreen();
          showScreen("sorting");
        }
      );
    });
  }

  // ---------- Stage 3: Sorting Ceremony (4 House Banners) ----------
  function formatHouseBonus(bonus) {
    const parts = [];
    if (bonus.power) parts.push(`+${bonus.power} PWR`);
    if (bonus.defense) parts.push(`+${bonus.defense} DEF`);
    if (bonus.precision) parts.push(`+${bonus.precision} PRC`);
    return parts.join(" • ");
  }

  function renderSortingScreen() {
    const bannersEl = $("sorting-banners");
    const rBox = $("sorting-result-box");
    bannersEl.innerHTML = "";

    GAME_DATA.houseOrder.forEach((houseKey) => {
      const house = GAME_DATA.houses[houseKey];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `house-banner-card${state.houseId === houseKey ? " selected" : ""}`;
      btn.style.setProperty("--banner-bg", house.color);
      btn.style.setProperty("--banner-accent", house.accentColor);
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", state.houseId === houseKey ? "true" : "false");
      btn.innerHTML = `
        <span class="banner-crest">${ART.crest(houseKey)}</span>
        <span class="banner-name">${house.name}</span>
        <span class="banner-traits">${house.traits}</span>
        <span class="banner-bonus">${formatHouseBonus(house.bonus)}</span>
      `;
      btn.addEventListener("click", () => {
        state.houseId = houseKey;
        saveGame();
        renderHud();
        renderSortingScreen();
      });
      bannersEl.appendChild(btn);
    });

    if (state.houseId && GAME_DATA.houses[state.houseId]) {
      const house = GAME_DATA.houses[state.houseId];
      rBox.classList.remove("hidden");
      $("sorting-hint").classList.add("hidden");
      const banner = $("sorting-house-banner");
      banner.innerHTML = `${ART.crest(state.houseId)}<span>${house.name}!</span>`;
      banner.style.setProperty("--banner-bg", house.color);
      $("sorting-house-desc").textContent = house.desc;
    } else {
      rBox.classList.add("hidden");
      $("sorting-hint").classList.remove("hidden");
    }
  }

  function bindSortingActions() {
    $("btn-enter-hogwarts").addEventListener("click", () => {
      if (!state.houseId || !GAME_DATA.houses[state.houseId]) return;
      addLog(`Sorted under the ${GAME_DATA.houses[state.houseId].name} banner!`);
      showTransition(
        "Entering Hogwarts Castle...",
        `Your adventure begins at ${formatLevelCode()} (Year 1 Cap: Level ${getLevelCap()}).`,
        () => {
          ensureCurrentMainMission();
          renderHogwartsHub();
          showScreen("hogwarts");
        }
      );
    });
  }

  // ---------- Stage 4: Hogwarts Hub ----------
  function renderLog() {
    const list = $("adventure-log");
    list.innerHTML = "";
    state.log.forEach((entry) => {
      const li = document.createElement("li");
      li.textContent = entry;
      list.appendChild(li);
    });
  }

  function renderSidebarStatus() {
    const yr = getYearConfig();
    const atCap = isAtLevelCap();
    const stats = getStats();

    $("side-level-badge").textContent = formatLevelCode();
    const statusPill = $("side-cap-status");
    statusPill.textContent = state.graduated ? "Master" : atCap ? "Cap Reached" : "Leveling";
    statusPill.classList.toggle("capped", atCap && !state.graduated);

    const prepDone = areMainPrepObjectivesDone();
    $("side-year-title").textContent = yr.title;
    $("side-cap-hint").textContent = state.graduated
      ? "You have conquered all 7 Years of Hogwarts!"
      : atCap && prepDone
      ? `Level Cap (${yr.levelCap}) reached! Challenge the Year ${yr.year} Trial.`
      : atCap
      ? `Level Cap (${yr.levelCap}) reached! Finish Main Mission steps to unlock the Trial.`
      : `Earn XP up to lvl ${yr.levelCap} to unlock the Year ${yr.year} Trial.`;

    $("stat-power").textContent = stats.power;
    $("stat-defense").textContent = stats.defense;
    $("stat-precision").textContent = stats.precision;

    const trialBadge = $("trial-lock-badge");
    if (state.graduated) {
      trialBadge.textContent = "Complete";
      trialBadge.classList.add("ready");
    } else if (atCap && prepDone) {
      trialBadge.textContent = "Ready!";
      trialBadge.classList.add("ready");
    } else if (atCap) {
      trialBadge.textContent = "Mission";
      trialBadge.classList.remove("ready");
    } else {
      trialBadge.textContent = `Lvl ${yr.levelCap}`;
      trialBadge.classList.remove("ready");
    }
  }

  function renderExploreLocations() {
    const grid = $("location-grid");
    grid.innerHTML = "";
    GAME_DATA.locations.forEach((loc) => {
      const locked = state.year < loc.minYear;
      const card = document.createElement("div");
      card.className = `activity-card scene-card${locked ? " locked" : ""}`;
      const isForest = loc.id === "forbidden_forest";
      card.innerHTML = `
        <div class="card-art">${ART.scene(loc.id)}${locked ? `<span class="lock-badge">${ART.icon("lock")} Year ${loc.minYear}</span>` : ""}</div>
        <div class="card-body">
          <h4>${loc.name}</h4>
          <p class="muted">${loc.desc}</p>
          ${locked ? `<p class="hint">Pass the Year ${loc.minYear - 1} Trial to travel here.</p>` : ""}
          <div class="card-actions">
            <button type="button" class="btn-primary js-explore-btn" ${locked ? "disabled" : ""}>
              ${locked ? `Unlocks in Year ${loc.minYear}` : "Explore"}
            </button>
            ${
              isForest
                ? `<button type="button" class="btn-secondary js-forage-btn" ${locked ? "disabled" : ""}>Forage ingredients</button>`
                : ""
            }
          </div>
        </div>
      `;
      if (!locked) {
        card.querySelector(".js-explore-btn").addEventListener("click", () => triggerLocationEvent(loc));
        const forageBtn = card.querySelector(".js-forage-btn");
        if (forageBtn) {
          forageBtn.addEventListener("click", openForestForageInExplore);
        }
      }
      grid.appendChild(card);
    });
  }

  function openForestForageInExplore() {
    const box = $("explore-event-box");
    box.classList.remove("hidden");
    $("event-title").textContent = "Forbidden Forest: Search for Potion Materials";
    $("event-art").innerHTML = ART.scene("forbidden_forest");
    $("event-text").textContent =
      "Part the silver mist and gather wild magical ingredients for your cauldron. Rare herbs and creature drops await deeper in the woods.";

    const choicesEl = $("event-choices");
    choicesEl.innerHTML = "";
    GAME_DATA.forestForageZones.forEach((zone) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary";
      btn.textContent = `${zone.name} (${zone.minDrops === zone.maxDrops ? zone.minDrops : `${zone.minDrops}-${zone.maxDrops}`} materials, +${zone.xp} XP)`;
      btn.addEventListener("click", () => {
        const summary = searchForbiddenForest(zone.id);
        if (summary) {
          $("event-text").textContent = summary.text;
        }
      });
      choicesEl.appendChild(btn);
    });

    const openPotionsBtn = document.createElement("button");
    openPotionsBtn.type = "button";
    openPotionsBtn.className = "btn-gold";
    openPotionsBtn.textContent = "Open Potions & Cauldron";
    openPotionsBtn.addEventListener("click", () => {
      box.classList.add("hidden");
      activateTab("potions");
    });
    choicesEl.appendChild(openPotionsBtn);
    revealPanel(box);
  }

  function triggerLocationEvent(loc) {
    const ev = loc.events[Math.floor(Math.random() * loc.events.length)];
    const box = $("explore-event-box");
    box.classList.remove("hidden");
    $("event-art").innerHTML = ART.scene(loc.id);
    $("event-title").textContent = `${loc.name}: ${ev.title}`;
    $("event-text").textContent = ev.text;

    const choicesEl = $("event-choices");
    choicesEl.innerHTML = "";
    ev.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary choice-btn";
      // The label's hand-typed "(+35 XP, ...)" list is replaced by chips built from the real numbers.
      const tooPoor = choice.galleons < 0 && state.galleons < Math.abs(choice.galleons);
      btn.innerHTML = `
        <span class="choice-text">${choice.label.replace(/\s*\([^)]*\)\s*$/, "")}</span>
        <span class="chip-row">${rewardChips(choice)}${tooPoor ? `<span class="chip chip-warn">You cannot afford this</span>` : ""}</span>
      `;
      btn.addEventListener("click", () => {
        if (choice.galleons < 0 && state.galleons < Math.abs(choice.galleons)) {
          addLog("Not enough Galleons for that option.");
          return;
        }
        grantRewards(choice);
        if (loc.id === "forbidden_forest") {
          const bonusIng = rollForestIngredient("edge");
          if (bonusIng) {
            state.materials[bonusIng.id] = (state.materials[bonusIng.id] || 0) + 1;
            addLog(`Found ${bonusIng.icon} ${bonusIng.name} while exploring the Forbidden Forest!`);
          }
        }
        addLog(`Explored ${loc.name}: ${ev.title}.`);
        recordQuestAction({ type: "explore", locationId: loc.id });
        renderPotionsTab();
        saveGame();
        box.classList.add("hidden");
      });
      choicesEl.appendChild(btn);
    });
    revealPanel(box);
  }

  function renderClasses() {
    const grid = $("classes-grid");
    grid.innerHTML = "";
    GAME_DATA.classes.forEach((cls) => {
      const card = document.createElement("div");
      card.className = "activity-card class-card";
      card.innerHTML = `
        <div class="class-medal">${ART.classArt(cls.id)}</div>
        <div class="card-body">
          <div class="activity-meta">${cls.professor}</div>
          <h4>${cls.name}</h4>
          <div class="chip-row">${rewardChips({ xp: cls.xp, points: cls.points })}<span class="chip chip-mp">+10 Focus</span></div>
          <div class="card-actions"><button type="button" class="btn-primary">Attend lesson</button></div>
        </div>
      `;
      card.querySelector("button").addEventListener("click", () => startClassChallenge(cls));
      grid.appendChild(card);
    });
  }

  function startClassChallenge(cls) {
    const ch = cls.challenges[Math.floor(Math.random() * cls.challenges.length)];
    const box = $("class-challenge-box");
    box.classList.remove("hidden", "is-correct", "is-wrong");
    $("challenge-title").textContent = `${cls.name} — Practical Exam`;
    $("challenge-prompt").textContent = ch.prompt;

    const opts = $("challenge-options");
    opts.innerHTML = "";
    ch.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary";
      btn.textContent = opt.text;
      btn.addEventListener("click", () => {
        if (opt.correct) {
          grantRewards({ xp: cls.xp, points: cls.points, mp: 10 });
          addLog(`Aced ${cls.name}! (+${cls.xp} XP, +${cls.points} House Points)`);
          recordQuestAction({ type: "class", classId: cls.id, correct: true });
        } else {
          const partial = Math.round(cls.xp * 0.35);
          grantRewards({ xp: partial });
          addLog(`Practiced in ${cls.name} despite a miscast (+${partial} XP).`);
          recordQuestAction({ type: "class", classId: cls.id, correct: false });
        }
        // The original hid the box here. The remake keeps it open to show the result instead;
        // the answer buttons are removed, so the question still cannot be answered twice.
        opts.innerHTML = "";
        box.classList.add(opt.correct ? "is-correct" : "is-wrong");
        $("challenge-title").textContent = opt.correct ? `${cls.name} — correct!` : `${cls.name} — miscast`;
        $("challenge-prompt").textContent = opt.correct
          ? `"${opt.text}" is right. Full marks from ${cls.professor}.`
          : `The right answer was: ${ch.options.find((o) => o.correct).text}`;
      });
      opts.appendChild(btn);
    });
    revealPanel(box);
  }

  // ---------- Dueling & Year Trials ----------
  function renderEnemyLobby() {
    const grid = $("enemy-select-grid");
    grid.innerHTML = "";
    GAME_DATA.enemies.forEach((enemy) => {
      const locked = state.year < enemy.minYear;
      const card = document.createElement("div");
      card.className = `activity-card enemy-card${locked ? " locked" : ""}`;
      card.innerHTML = `
        <div class="enemy-portrait">${ART.enemy(enemy.id)}${locked ? `<span class="lock-badge">${ART.icon("lock")} Year ${enemy.minYear}</span>` : ""}</div>
        <div class="card-body">
          <div class="activity-meta">Year ${enemy.minYear}+ opponent</div>
          <h4>${enemy.name}</h4>
          <div class="chip-row"><span class="chip chip-hp">${enemy.hp} HP</span><span class="chip chip-neg">Attack ${enemy.attack}</span></div>
          <div class="chip-row">${rewardChips({ xp: enemy.xp, galleons: enemy.galleons, points: enemy.points })}</div>
          ${locked ? `<p class="hint">Pass the Year ${enemy.minYear - 1} Trial to face this opponent.</p>` : ""}
          <div class="card-actions">
            <button type="button" class="btn-primary" ${locked ? "disabled" : ""}>
              ${locked ? `Unlocks in Year ${enemy.minYear}` : "Begin duel"}
            </button>
          </div>
        </div>
      `;
      if (!locked) {
        card.querySelector("button").addEventListener("click", () => startDuel(enemy, false));
      }
      grid.appendChild(card);
    });
  }

  function startDuel(enemyTemplate, isTrial) {
    // Switch to duel tab if started from Trial tab
    activateTab("duel");
    $("duel-lobby").classList.add("hidden");
    $("duel-arena").classList.remove("hidden");
    $("duel-end-actions").classList.add("hidden");
    $("duel-spell-buttons").classList.remove("hidden");

    duelState = {
      isTrial,
      enemy: {
        id: enemyTemplate.id || (isTrial ? `trial_y${state.year}` : "unknown"),
        name: enemyTemplate.name,
        hp: enemyTemplate.hp,
        maxHp: enemyTemplate.hp,
        attack: enemyTemplate.attack,
        xpReward: enemyTemplate.xp ?? enemyTemplate.xpReward ?? 0,
        galleonReward: enemyTemplate.galleons ?? enemyTemplate.galleonReward ?? 10,
        pointsReward: enemyTemplate.points ?? enemyTemplate.pointsReward ?? 15,
        stunned: false
      },
      shieldTurns: 0,
      usedPotionThisTurn: false,
      turns: 0,
      damageTaken: 0,
      finished: false,
      logs: [`A duel begins against ${enemyTemplate.name}!`]
    };

    const duelHouse = GAME_DATA.houses[state.houseId];
    $("duel-player-art").innerHTML = ART.wizard({
      house: duelHouse ? duelHouse.color : undefined,
      accent: duelHouse ? duelHouse.accentColor : undefined,
      glow: state.wand ? state.wand.core.glowColor : undefined,
      wood: state.wand ? state.wand.wood.colors[1] : undefined
    });
    $("duel-enemy-art").innerHTML = ART.enemy(duelState.enemy.id);
    $("fx-layer").innerHTML = "";
    $("duel-caption").innerHTML = "";
    renderDuelArena();
  }

  function renderDuelArena() {
    if (!duelState) return;
    const { enemy } = duelState;
    $("duel-player-name").textContent = state.name; // the level is already in the HUD; the plate is narrow
    $("duel-player-hp-text").textContent = `${state.hp}/${state.maxHp}`;
    $("duel-player-hp-bar").style.width = `${Math.round((state.hp / state.maxHp) * 100)}%`;
    $("duel-player-mp-text").textContent = `${state.mp}/${state.maxMp}`;
    $("duel-player-mp-bar").style.width = `${Math.round((state.mp / state.maxMp) * 100)}%`;

    $("duel-player-status").innerHTML = duelStatusTags();
    $("fx-player").classList.toggle("has-shield", duelState.shieldTurns > 0);
    $("fx-player").classList.toggle("is-defeated", duelState.finished && enemy.hp > 0);
    $("fx-enemy").classList.toggle("is-stunned", enemy.stunned);
    $("fx-enemy").classList.toggle("is-defeated", enemy.hp <= 0);

    $("duel-enemy-name").textContent = enemy.name;
    $("duel-enemy-hp-text").textContent = `${enemy.hp}/${enemy.maxHp}`;
    $("duel-enemy-hp-bar").style.width = `${Math.round((enemy.hp / enemy.maxHp) * 100)}%`;
    $("duel-enemy-intent").textContent = enemy.hp <= 0
      ? "Defeated"
      : enemy.stunned
      ? "Stunned — unable to act next turn!"
      : `Readying strike (~${enemy.attack} dmg)`;

    const logEl = $("duel-combat-log");
    logEl.innerHTML = duelState.logs.map((line) => `<p>${line}</p>`).join("");
    logEl.scrollTop = logEl.scrollHeight;
    // Caption under the stage: just the lines added since the last time it was shown.
    if (duelState.logs.length > (duelState.captionFrom || 0)) {
      $("duel-caption").innerHTML = duelState.logs
        .slice(duelState.captionFrom || 0)
        .map((line) => `<p>${line}</p>`)
        .join("");
      duelState.captionFrom = duelState.logs.length;
    }

    const beltEl = $("duel-potion-belt");
    const ownedPotions = GAME_DATA.potions.filter((p) => (state.potions[p.id] || 0) > 0);
    if (!duelState.finished && ownedPotions.length > 0) {
      beltEl.classList.remove("hidden");
      beltEl.innerHTML = `
        <div class="duel-potion-belt-title">
          <span>Potion belt — one sip per turn, and it does not end your turn</span>
          <span class="muted">${duelState.usedPotionThisTurn ? "Used this turn" : "Ready"}</span>
        </div>
        <div class="duel-potion-buttons"></div>
      `;
      const pBtns = beltEl.querySelector(".duel-potion-buttons");
      ownedPotions.forEach((p) => {
        const count = state.potions[p.id] || 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "duel-potion-btn";
        btn.style.setProperty("--potion-color", p.color);
        btn.disabled = duelState.usedPotionThisTurn;
        btn.title = p.summary;
        btn.innerHTML = `${ART.flask(p.color)}<span>${p.name}</span><strong>x${count}</strong>`;
        btn.addEventListener("click", () => drinkPotion(p.id, true));
        pBtns.appendChild(btn);
      });
    } else {
      beltEl.classList.add("hidden");
      beltEl.innerHTML = "";
    }

    const btnContainer = $("duel-spell-buttons");
    btnContainer.innerHTML = "";
    if (!duelState.finished) {
      const learned = GAME_DATA.spells.filter((s) => state.level >= s.unlockLevel);
      learned.forEach((spell) => {
        const cost = getSpellFocusCost(spell);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `spell-btn spell-${spell.type}`;
        btn.style.setProperty("--spell", ART.spellColor(spell.id));
        btn.disabled = state.mp < cost;
        btn.innerHTML = `
          <span class="spell-icon">${ART.icon(spell.type)}</span>
          <span class="spell-name">${spell.name}</span>
          <span class="spell-info">${spellTraits(spell)}</span>
          <span class="spell-cost">${
            state.mp < cost
              ? `Need ${cost - state.mp} more Focus`
              : cost === 0
              ? "Free"
              : `${cost} Focus${cost < spell.cost ? ` (was ${spell.cost})` : ""}`
          }</span>
        `;
        btn.title = spell.desc;
        btn.addEventListener("click", () => executeDuelTurn(spell));
        btnContainer.appendChild(btn);
      });
    }
  }

  function executeDuelTurn(spell) {
    const focusCost = getSpellFocusCost(spell);
    if (!duelState || duelState.finished || state.mp < focusCost) return;

    const stats = getStats();
    const eff = getActivePotionEffects();
    const { enemy } = duelState;
    state.mp -= focusCost;
    duelState.turns += 1;
    duelState.usedPotionThisTurn = false;
    let turnDamageTaken = 0;
    FX.turn();

    if (spell.heal) {
      state.mp = Math.min(state.maxMp, state.mp + spell.heal);
      duelState.logs.push(`You cast ${spell.name}, recovering ${spell.heal} Focus.`);
      FX.playerAura("focus", `+${spell.heal} Focus`);
    }
    if (spell.healHp) {
      const gained = Math.min(state.maxHp - state.hp, spell.healHp + Math.floor(stats.defense * 0.4));
      state.hp += gained;
      duelState.logs.push(`You cast ${spell.name} and restore ${gained} HP!`);
      FX.playerAura("heal", `+${gained} HP`);
    }
    if (spell.shieldTurns) {
      duelState.shieldTurns = Math.max(duelState.shieldTurns, spell.shieldTurns);
      duelState.logs.push(`A shimmering ${spell.name} ward surrounds you!`);
      FX.playerAura("shield", "Shield up");
    }
    if (spell.power > 0) {
      const critChance = Math.min(0.65, stats.precision * 0.012 + eff.critBonus);
      const crit = Math.random() < critChance;
      const baseDmg = spell.power + Math.floor(stats.power * 0.85);
      const boostedDmg = Math.round(baseDmg * (1 + eff.spellDamagePct));
      const finalDmg = crit ? Math.round(boostedDmg * 1.4) : boostedDmg;
      enemy.hp = Math.max(0, enemy.hp - finalDmg);
      FX.playerCast(spell.id, { dmg: finalDmg, crit });
      duelState.logs.push(
        `You cast ${spell.name} for ${finalDmg} damage!${crit ? " (Critical Spark!)" : ""}`
      );
      if (spell.stunChance && enemy.hp > 0 && Math.random() < spell.stunChance) {
        enemy.stunned = true;
        duelState.logs.push(`${enemy.name} is stunned!`);
        FX.enemyStatus("Stunned!");
      }
    }

    if (enemy.hp <= 0) {
      recordQuestAction({ type: "duel_turn", turnsDelta: 1, damageTakenDelta: 0 });
      finishDuel(true);
      return;
    }

    // Enemy turn
    if (enemy.stunned) {
      duelState.logs.push(`${enemy.name} recovers from the stun and misses its attack.`);
      FX.enemyStatus("Recovering");
      enemy.stunned = false;
    } else if (eff.dodgeChance > 0 && Math.random() < eff.dodgeChance) {
      duelState.logs.push(`✨ Felix Felicis guides your step — ${enemy.name}'s attack misses!`);
      FX.enemyAttack({ dodged: true });
    } else {
      const defenseMitigation = Math.floor(stats.defense * 0.25);
      let incoming = Math.max(2, enemy.attack - defenseMitigation);
      const shieldedHit = duelState.shieldTurns > 0; // only picks the block animation
      if (duelState.shieldTurns > 0) {
        incoming = Math.max(1, Math.floor(incoming * 0.25));
        duelState.shieldTurns -= 1;
        duelState.logs.push(`Your Protego shield deflects most of ${enemy.name}'s curse!`);
      }
      if (eff.damageReductionPct > 0) {
        incoming = Math.max(1, Math.floor(incoming * (1 - eff.damageReductionPct)));
      }
      state.hp = Math.max(0, state.hp - incoming);
      turnDamageTaken = incoming;
      duelState.damageTaken += incoming;
      duelState.logs.push(`${enemy.name} strikes you for ${incoming} damage.`);
      FX.enemyAttack({ dmg: incoming, shielded: shieldedHit });

      if (eff.reflectDmg > 0 && state.hp > 0) {
        enemy.hp = Math.max(0, enemy.hp - eff.reflectDmg);
        duelState.logs.push(`🛡️ Ironbark Ward reflects ${eff.reflectDmg} damage back at ${enemy.name}!`);
        FX.reflect(eff.reflectDmg);
        if (enemy.hp <= 0) {
          recordQuestAction({ type: "duel_turn", turnsDelta: 1, damageTakenDelta: turnDamageTaken });
          finishDuel(true);
          return;
        }
      }
    }

    recordQuestAction({ type: "duel_turn", turnsDelta: 1, damageTakenDelta: turnDamageTaken });

    if (state.hp <= 0) {
      finishDuel(false);
      return;
    }

    renderHud();
    renderDuelArena();
    saveGame();
  }

  function finishDuel(victory) {
    duelState.finished = true;
    $("duel-spell-buttons").classList.add("hidden");
    $("duel-potion-belt").classList.add("hidden");
    $("duel-end-actions").classList.remove("hidden");

    if (victory) {
      const { enemy, isTrial } = duelState;
      duelState.logs.push(`Victory! You defeated ${enemy.name}!`);
      grantRewards({
        xp: enemy.xpReward,
        galleons: enemy.galleonReward,
        points: enemy.pointsReward,
        mp: 12
      });
      addLog(`Defeated ${enemy.name} in a wizard duel.`);
      const reports = recordQuestAction(
        {
          type: "duel_win",
          enemyId: enemy.id,
          isTrial,
          year: state.year
        },
        { deferGrantForMain: isTrial, deferModal: true }
      );

      if (isTrial) {
        advanceHogwartsYear();
        reports
          .filter((r) => r.kind === "main")
          .forEach((r) => grantRewards(r.rewards));
      }

      if (reports.length > 0) {
        duelState.logs.push(
          `Performance Review Ready (${reports.map((r) => `${r.title}: Rank ${r.perf.rank}`).join(", ")})! Return to Hogwarts to inspect.`
        );
      }
    } else {
      state.hp = Math.max(20, Math.floor(state.maxHp * 0.4));
      state.mp = Math.max(15, Math.floor(state.maxMp * 0.5));
      duelState.logs.push("You were overwhelmed! Madam Pomfrey mends your wounds in the Hospital Wing.");
      addLog(`Retreated from ${duelState.enemy.name} to recover in the Hospital Wing.`);
      recordQuestAction({ type: "duel_loss" });
      renderHud();
      saveGame();
    }

    renderDuelArena();
  }

  function advanceHogwartsYear() {
    const currentYear = state.year;
    if (currentYear >= 7) {
      state.graduated = true;
      duelState.logs.push("CONGRATULATIONS! You have mastered all 7 Years of Hogwarts!");
      addLog(`Graduated Hogwarts as a Master Wizard at ${formatLevelCode()}!`);
    } else {
      state.year += 1;
      state.xp = 0;
      const newCap = getLevelCap();
      duelState.logs.push(
        `YEAR ADVANCED! Welcome to Year ${state.year} (${formatLevelCode()}). New Level Cap: ${newCap}!`
      );
      addLog(`Passed Year ${currentYear} Trial! Advanced to ${formatLevelCode()} (Cap: ${newCap}).`);
      ensureCurrentMainMission();
    }
    renderHud();
    renderHogwartsHub();
    saveGame();
  }

  // ---------- Main Missions & Side Quests Engine ----------
  function formatDuration(totalSeconds) {
    const secs = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${String(rem).padStart(2, "0")}`;
  }

  function createQuestTracker(template) {
    const progress = {};
    template.objectives.forEach((o) => {
      progress[o.id] = 0;
    });
    return {
      status: "active",
      elapsedMs: 0,
      actionsUsed: 0,
      classMistakes: 0,
      duelTurns: 0,
      damageTaken: 0,
      hospitalVisits: 0,
      duelDefeats: 0,
      progress,
      result: null,
      bestResult: null
    };
  }

  function getMainMissionTemplate(year = state.year) {
    return GAME_DATA.mainMissions.find((m) => m.year === year) || null;
  }

  function ensureCurrentMainMission() {
    if (state.graduated) return;
    const template = getMainMissionTemplate(state.year);
    if (!template) return;
    if (!state.missions.main[template.id]) {
      state.missions.main[template.id] = createQuestTracker(template);
    }
  }

  function areMainPrepObjectivesDone(year = state.year) {
    const template = getMainMissionTemplate(year);
    if (!template) return true;
    const tracker = state.missions.main[template.id];
    if (!tracker) return false;
    return template.objectives
      .filter((o) => o.type !== "trial")
      .every((o) => (tracker.progress[o.id] || 0) >= o.target);
  }

  function getActiveTrackers() {
    const active = [];
    const mainTpl = getMainMissionTemplate(state.year);
    if (mainTpl && !state.graduated) {
      const mt = state.missions.main[mainTpl.id];
      if (mt && mt.status === "active") {
        active.push({ kind: "main", template: mainTpl, tracker: mt });
      }
    }
    GAME_DATA.sideQuests.forEach((sq) => {
      const st = state.missions.side[sq.id];
      if (st && st.status === "active") {
        active.push({ kind: "side", template: sq, tracker: st });
      }
    });
    return active;
  }

  function evaluateQuestPerformance(tracker, template) {
    const elapsedSec = Math.max(1, Math.round((tracker.elapsedMs || 0) / 1000));
    const parTime = template.parTimeSec || 60;

    let speedScore = 100;
    if (elapsedSec > parTime) {
      const ratio = elapsedSec / parTime;
      if (ratio <= 1.5) {
        speedScore = Math.round(100 - ((ratio - 1) / 0.5) * 25);
      } else if (ratio <= 3.0) {
        speedScore = Math.round(75 - ((ratio - 1.5) / 1.5) * 45);
      } else {
        speedScore = Math.max(15, Math.round(30 - (ratio - 3.0) * 5));
      }
    }

    let efficiencyScore = 100;
    const parActions = template.parActions || 2;
    const extraActions = Math.max(0, (tracker.actionsUsed || 0) - parActions);
    efficiencyScore -= extraActions * 6;
    efficiencyScore -= (tracker.classMistakes || 0) * 14;
    efficiencyScore -= (tracker.duelDefeats || 0) * 20;
    efficiencyScore -= (tracker.hospitalVisits || 0) * 5;

    if (template.parDuelTurns && template.parDuelTurns > 0) {
      const extraTurns = Math.max(0, (tracker.duelTurns || 0) - template.parDuelTurns);
      efficiencyScore -= extraTurns * 4;
    }

    const dmgThreshold = template.parDuelTurns > 0 ? template.parDuelTurns * 10 : 25;
    if ((tracker.damageTaken || 0) > dmgThreshold) {
      const excessDmg = tracker.damageTaken - dmgThreshold;
      efficiencyScore -= Math.min(18, Math.floor(excessDmg / 10) * 3);
    }

    efficiencyScore = Math.max(10, Math.min(100, Math.round(efficiencyScore)));
    speedScore = Math.max(15, Math.min(100, Math.round(speedScore)));
    const overallScore = Math.round(speedScore * 0.45 + efficiencyScore * 0.55);

    let rank = "C";
    let rankTitle = "Needs Practice";
    let bonusPct = 0;
    if (overallScore >= 90) {
      rank = "S";
      rankTitle = "Outstanding (O)";
      bonusPct = 0.5;
    } else if (overallScore >= 78) {
      rank = "A";
      rankTitle = "Exceeds Expectations (E)";
      bonusPct = 0.25;
    } else if (overallScore >= 60) {
      rank = "B";
      rankTitle = "Acceptable (A)";
      bonusPct = 0.1;
    }

    return {
      elapsedSec,
      parTimeSec: parTime,
      speedScore,
      efficiencyScore,
      overallScore,
      rank,
      rankTitle,
      bonusPct,
      metrics: {
        actionsUsed: tracker.actionsUsed || 0,
        parActions,
        classMistakes: tracker.classMistakes || 0,
        duelTurns: tracker.duelTurns || 0,
        parDuelTurns: template.parDuelTurns || 0,
        damageTaken: tracker.damageTaken || 0,
        hospitalVisits: tracker.hospitalVisits || 0,
        duelDefeats: tracker.duelDefeats || 0
      }
    };
  }

  function isQuestComplete(tracker, template) {
    return template.objectives.every((obj) => (tracker.progress[obj.id] || 0) >= obj.target);
  }

  function isBetterResult(next, prev) {
    if (!prev) return true;
    if (next.overallScore !== prev.overallScore) return next.overallScore > prev.overallScore;
    return next.elapsedSec < prev.elapsedSec;
  }

  function completeQuest(kind, template, tracker, options = {}) {
    const perf = evaluateQuestPerformance(tracker, template);
    const isReplay = kind === "side" && Boolean(tracker.bestResult);
    const improved = isBetterResult(perf, tracker.bestResult);

    let rewardGrant = { xp: 0, galleons: 0, points: 0 };
    if (!isReplay) {
      const mult = 1 + perf.bonusPct;
      rewardGrant = {
        xp: Math.round((template.rewards.xp || 0) * mult),
        galleons: Math.round((template.rewards.galleons || 0) * mult),
        points: Math.round((template.rewards.points || 0) * mult)
      };
    } else if (improved) {
      rewardGrant = {
        xp: 0,
        galleons: Math.max(4, Math.round((template.rewards.galleons || 0) * 0.25)),
        points: Math.max(5, Math.round((template.rewards.points || 0) * 0.25))
      };
    } else {
      rewardGrant = { xp: 0, galleons: 0, points: 5 };
    }

    tracker.status = "completed";
    tracker.result = perf;
    if (improved) {
      tracker.bestResult = perf;
    }

    if (kind === "side" && state.activeSideQuestId === template.id) {
      const nextActive = GAME_DATA.sideQuests.find(
        (sq) => sq.id !== template.id && state.missions.side[sq.id]?.status === "active"
      );
      state.activeSideQuestId = nextActive ? nextActive.id : null;
    }

    const label = kind === "main" ? `Main Mission "${template.title}"` : `Side Quest "${template.title}"`;
    addLog(
      `Completed ${label}! Rank ${perf.rank} (${perf.overallScore}%) — ${formatDuration(perf.elapsedSec)}, ${perf.efficiencyScore}% efficiency.`
    );

    const reportEntry = {
      kind,
      title: template.title,
      perf,
      rewards: rewardGrant,
      isReplay,
      improved
    };

    if (!(options.deferGrantForMain && kind === "main")) {
      grantRewards(rewardGrant);
    }

    reportQueue.push(reportEntry);
    return reportEntry;
  }

  function recordQuestAction(event, options = {}) {
    ensureCurrentMainMission();
    const active = getActiveTrackers();
    const completedReports = [];

    active.forEach(({ kind, template, tracker }) => {
      if (event.type === "explore") {
        tracker.actionsUsed += 1;
        template.objectives.forEach((obj) => {
          if (obj.type === "explore" && (!obj.locationId || obj.locationId === event.locationId)) {
            tracker.progress[obj.id] = Math.min(obj.target, (tracker.progress[obj.id] || 0) + 1);
          }
        });
      } else if (event.type === "class") {
        tracker.actionsUsed += 1;
        if (!event.correct) {
          tracker.classMistakes += 1;
        } else {
          template.objectives.forEach((obj) => {
            if (obj.type === "class" && (!obj.classId || obj.classId === event.classId)) {
              tracker.progress[obj.id] = Math.min(obj.target, (tracker.progress[obj.id] || 0) + 1);
            }
          });
        }
      } else if (event.type === "duel_turn") {
        tracker.duelTurns += event.turnsDelta || 1;
        tracker.damageTaken += event.damageTakenDelta || 0;
      } else if (event.type === "duel_win") {
        tracker.actionsUsed += 1;
        template.objectives.forEach((obj) => {
          if (obj.type === "trial" && event.isTrial && obj.year === event.year) {
            tracker.progress[obj.id] = Math.min(obj.target, (tracker.progress[obj.id] || 0) + 1);
          } else if (obj.type === "duel" && !event.isTrial && (!obj.enemyId || obj.enemyId === event.enemyId)) {
            tracker.progress[obj.id] = Math.min(obj.target, (tracker.progress[obj.id] || 0) + 1);
          }
        });
      } else if (event.type === "duel_loss") {
        tracker.actionsUsed += 1;
        tracker.duelDefeats += 1;
      } else if (event.type === "hospital") {
        tracker.hospitalVisits += 1;
      }

      if (isQuestComplete(tracker, template)) {
        completedReports.push(completeQuest(kind, template, tracker, options));
      }
    });

    renderSidebarTracker();
    renderQuestsTab();
    renderTrialTab();
    saveGame();

    if (!options.deferModal && !duelState) {
      showNextReportModal();
    }
    return completedReports;
  }

  function acceptSideQuest(questId) {
    const template = GAME_DATA.sideQuests.find((q) => q.id === questId);
    if (!template || state.year < template.minYear) return;
    const prev = state.missions.side[questId];
    const tracker = createQuestTracker(template);
    if (prev && prev.bestResult) {
      tracker.bestResult = prev.bestResult;
    }
    state.missions.side[questId] = tracker;
    state.activeSideQuestId = questId;
    addLog(`Accepted Side Quest: "${template.title}" (Par: ${formatDuration(template.parTimeSec)}).`);
    renderHogwartsHub();
    saveGame();
  }

  function abandonSideQuest(questId) {
    const existing = state.missions.side[questId];
    if (!existing) return;
    if (existing.bestResult) {
      existing.status = "completed";
      existing.result = existing.bestResult;
    } else {
      delete state.missions.side[questId];
    }
    if (state.activeSideQuestId === questId) {
      const nextActive = GAME_DATA.sideQuests.find(
        (sq) => sq.id !== questId && state.missions.side[sq.id]?.status === "active"
      );
      state.activeSideQuestId = nextActive ? nextActive.id : null;
    }
    renderHogwartsHub();
    saveGame();
  }

  function showNextReportModal() {
    if (isReportOpen || reportQueue.length === 0) return;
    const entry = reportQueue.shift();
    isReportOpen = true;

    const { kind, title, perf, rewards, isReplay, improved } = entry;
    $("report-kind").textContent =
      kind === "main"
        ? "MAIN MISSION PERFORMANCE REPORT"
        : isReplay
        ? "SIDE QUEST REPLAY REPORT"
        : "SIDE QUEST PERFORMANCE REPORT";
    $("report-title").textContent = title;

    const stamp = $("report-rank-stamp");
    stamp.textContent = perf.rank;
    stamp.className = `rank-stamp rank-${perf.rank}`;
    FX.replay(stamp, "stamped", 0);

    let rankSubtitle = `${perf.rankTitle} • Overall Score: ${perf.overallScore}/100`;
    if (isReplay) {
      rankSubtitle += improved ? " (New Personal Best!)" : " (Practice Run)";
    }
    $("report-rank-label").textContent = rankSubtitle;

    $("report-speed-score").textContent = `${perf.speedScore}%`;
    $("report-speed-bar").style.width = `${perf.speedScore}%`;
    $("report-speed-detail").textContent = `${formatDuration(perf.elapsedSec)} / ${formatDuration(perf.parTimeSec)} par`;

    $("report-eff-score").textContent = `${perf.efficiencyScore}%`;
    $("report-eff-bar").style.width = `${perf.efficiencyScore}%`;
    $("report-eff-detail").textContent = `${perf.metrics.actionsUsed}/${perf.metrics.parActions} actions • ${perf.metrics.classMistakes} miscasts`;

    const breakdownParts = [
      `<span><strong>Actions:</strong> ${perf.metrics.actionsUsed} (Par ${perf.metrics.parActions})</span>`,
      `<span><strong>Miscasts:</strong> ${perf.metrics.classMistakes}</span>`,
      `<span><strong>Hospital Visits:</strong> ${perf.metrics.hospitalVisits}</span>`,
      `<span><strong>Defeats:</strong> ${perf.metrics.duelDefeats}</span>`
    ];
    if (perf.metrics.parDuelTurns > 0 || perf.metrics.duelTurns > 0) {
      breakdownParts.push(
        `<span><strong>Duel Turns:</strong> ${perf.metrics.duelTurns}${
          perf.metrics.parDuelTurns ? ` (Par ${perf.metrics.parDuelTurns})` : ""
        }</span>`
      );
      breakdownParts.push(`<span><strong>Damage Taken:</strong> ${perf.metrics.damageTaken} HP</span>`);
    }
    $("report-breakdown").innerHTML = breakdownParts.join("");

    const bonusBadge =
      !isReplay && perf.bonusPct > 0
        ? `<span class="bonus-pill">+${Math.round(perf.bonusPct * 100)}% Rank Bonus</span>`
        : isReplay && improved
        ? `<span class="bonus-pill">Personal Best Bonus</span>`
        : "";
    const rewardItems = [];
    if (rewards.xp > 0) rewardItems.push(`+${rewards.xp} XP`);
    if (rewards.galleons > 0) rewardItems.push(`+${rewards.galleons} Galleons`);
    if (rewards.points > 0) rewardItems.push(`+${rewards.points} House Pts`);
    $("report-rewards").innerHTML = `
      <div><strong>Rewards Earned:</strong> ${rewardItems.length ? rewardItems.join(" &bull; ") : "Mastery Recorded"}</div>
      ${bonusBadge}
    `;

    $("quest-report-modal").classList.remove("hidden");
    $("btn-close-report").focus();
  }

  function renderObjectiveChecklist(template, tracker) {
    return template.objectives
      .map((obj) => {
        const current = Math.min(obj.target, tracker ? tracker.progress[obj.id] || 0 : 0);
        const done = current >= obj.target;
        return `
          <li class="obj-item${done ? " done" : ""}">
            <span>${done ? "✓" : "○"} ${obj.label}</span>
            <span class="obj-count">${current}/${obj.target}</span>
          </li>
        `;
      })
      .join("");
  }

  function renderSidebarTracker() {
    ensureCurrentMainMission();
    const mainBox = $("tracker-main-box");
    const sideBox = $("tracker-side-box");

    const mainTpl = getMainMissionTemplate(state.year);
    const mainTracker = mainTpl ? state.missions.main[mainTpl.id] : null;
    if (state.graduated) {
      mainBox.innerHTML = `
        <div class="next-main">
          <div class="tracker-tag">MAIN MISSION</div>
          <div class="tracker-title">All 7 Years Mastered!</div>
        </div>
      `;
    } else if (mainTpl && mainTracker) {
      const perf = evaluateQuestPerformance(mainTracker, mainTpl);
      const nextObj = mainTpl.objectives.find((o) => (mainTracker.progress[o.id] || 0) < o.target);
      // The trial objective cannot be started below the level cap, so say what to do meanwhile.
      const needLevel = Boolean(nextObj) && nextObj.type === "trial" && !isAtLevelCap();
      const nextText = !nextObj
        ? "All objectives complete!"
        : needLevel
        ? `Reach level ${getLevelCap()} to unlock the Year ${mainTpl.year} Trial — classes, exploring and duels all give XP.`
        : `${nextObj.label} (${mainTracker.progress[nextObj.id] || 0}/${nextObj.target})`;
      const pips = mainTpl.objectives
        .map((o) => `<span class="pip${(mainTracker.progress[o.id] || 0) >= o.target ? " done" : o === nextObj ? " current" : ""}" title="${o.label}"></span>`)
        .join("");
      mainBox.innerHTML = `
        <div class="next-main">
          <div class="tracker-top">
            <span class="tracker-tag">Year ${mainTpl.year} mission · ${mainTpl.title}</span>
            <span class="tracker-metrics" title="Mission time and efficiency so far" id="live-main-timer">${formatDuration(perf.elapsedSec)} • ${perf.efficiencyScore}% Eff</span>
          </div>
          <div class="tracker-next"><span class="next-label">Next</span> ${nextText}</div>
          <div class="pips" aria-hidden="true">${pips}</div>
        </div>
        ${nextObj ? `<button type="button" class="btn-gold next-go" data-goto="${needLevel ? "classes" : NEXT_TAB[nextObj.type]}">Go ${ART.icon("arrow")}</button>` : ""}
      `;
    }

    const activeSides = GAME_DATA.sideQuests.filter((sq) => state.missions.side[sq.id]?.status === "active");
    const pinnedSide =
      activeSides.find((sq) => sq.id === state.activeSideQuestId) || activeSides[0] || null;

    if (pinnedSide) {
      const st = state.missions.side[pinnedSide.id];
      const perf = evaluateQuestPerformance(st, pinnedSide);
      const nextObj = pinnedSide.objectives.find((o) => (st.progress[o.id] || 0) < o.target);
      sideBox.innerHTML = `
        <div class="tracker-top">
          <span class="tracker-tag side">In progress</span>
          <span class="tracker-metrics" id="live-side-timer">${formatDuration(perf.elapsedSec)} • ${perf.efficiencyScore}% Eff</span>
        </div>
        <div class="tracker-title">${pinnedSide.title}</div>
        <div class="tracker-next">${nextObj ? `Next: ${nextObj.label} (${st.progress[nextObj.id] || 0}/${nextObj.target})` : "Complete!"}</div>
      `;
    } else {
      sideBox.innerHTML = `
        <div class="tracker-next">No active side quest. They are timed, so accept one when you are ready to go.</div>
        <button type="button" class="btn-secondary btn-sm" data-goto="quests">Browse side quests</button>
      `;
    }

    const badge = $("quests-nav-badge");
    const activeCount = (mainTracker && mainTracker.status === "active" ? 1 : 0) + activeSides.length;
    badge.textContent = `${activeCount}`;
    badge.title = `${activeCount} active`;
  }

  function updateLiveTrackerDisplays() {
    if (state.stage !== "hogwarts" || isReportOpen) return;
    tickActivePotions();
    const active = getActiveTrackers();
    if (!active.length) return;

    active.forEach(({ template, tracker }) => {
      tracker.elapsedMs = (tracker.elapsedMs || 0) + 1000;
    });

    tickerTicks += 1;
    if (tickerTicks % 5 === 0) {
      saveGame();
    }

    // Update lightweight timer text in sidebar and quests tab without clobbering clicks
    const mainTpl = getMainMissionTemplate(state.year);
    const mainTracker = mainTpl ? state.missions.main[mainTpl.id] : null;
    if (mainTpl && mainTracker && mainTracker.status === "active") {
      const perf = evaluateQuestPerformance(mainTracker, mainTpl);
      const sideEl = $("live-main-timer");
      if (sideEl) sideEl.textContent = `${formatDuration(perf.elapsedSec)} • ${perf.efficiencyScore}% Eff`;
      const cardTimer = $("main-card-timer");
      const cardSpeed = $("main-card-speed");
      if (cardTimer) cardTimer.textContent = `${formatDuration(perf.elapsedSec)} / ${formatDuration(mainTpl.parTimeSec)}`;
      if (cardSpeed) cardSpeed.textContent = `${perf.speedScore}%`;
    }

    const activeSides = GAME_DATA.sideQuests.filter((sq) => state.missions.side[sq.id]?.status === "active");
    const pinnedSide = activeSides.find((sq) => sq.id === state.activeSideQuestId) || activeSides[0];
    if (pinnedSide) {
      const st = state.missions.side[pinnedSide.id];
      const perf = evaluateQuestPerformance(st, pinnedSide);
      const sideEl = $("live-side-timer");
      if (sideEl) sideEl.textContent = `${formatDuration(perf.elapsedSec)} • ${perf.efficiencyScore}% Eff`;
    }

    activeSides.forEach((sq) => {
      const st = state.missions.side[sq.id];
      const perf = evaluateQuestPerformance(st, sq);
      const timerEl = document.getElementById(`sq-timer-${sq.id}`);
      const speedEl = document.getElementById(`sq-speed-${sq.id}`);
      if (timerEl) timerEl.textContent = `${formatDuration(perf.elapsedSec)} / ${formatDuration(sq.parTimeSec)}`;
      if (speedEl) speedEl.textContent = `${perf.speedScore}%`;
    });
  }

  function renderQuestsTab() {
    ensureCurrentMainMission();
    const mainWrap = $("main-mission-active");
    const sideGrid = $("side-quests-grid");
    const completedWrap = $("completed-quests-list");

    const mainTpl = getMainMissionTemplate(state.year);
    const mainTracker = mainTpl ? state.missions.main[mainTpl.id] : null;

    if (state.graduated) {
      mainWrap.innerHTML = `
        <div class="card mission-card completed">
          <div class="mission-head">
            <div>
              <div class="activity-meta">HOGWARTS CHRONICLE COMPLETE</div>
              <h4>All 7 Main Missions Conquered</h4>
            </div>
            <span class="rank-pill rank-S">MASTER</span>
          </div>
          <p class="muted">You have completed every Year's Main Mission. You may continue replaying Side Quests to set new Speed &amp; Efficiency records.</p>
        </div>
      `;
    } else if (mainTpl && mainTracker) {
      const perf = evaluateQuestPerformance(mainTracker, mainTpl);
      mainWrap.innerHTML = `
        <div class="card mission-card main-active">
          <div class="mission-head">
            <div>
              <div class="activity-meta">YEAR ${mainTpl.year} MAIN MISSION &bull; PAR ${formatDuration(mainTpl.parTimeSec)} &bull; PAR ${mainTpl.parActions} ACTIONS</div>
              <h4>${mainTpl.title}</h4>
            </div>
            <span class="rank-pill rank-${perf.rank}">Est. Rank ${perf.rank}</span>
          </div>
          <p class="muted">${mainTpl.storyline}</p>

          <div class="live-metrics-bar">
            <div class="live-metric">
              <span>Elapsed / Par</span>
              <strong id="main-card-timer">${formatDuration(perf.elapsedSec)} / ${formatDuration(mainTpl.parTimeSec)}</strong>
            </div>
            <div class="live-metric">
              <span>Speed Score</span>
              <strong id="main-card-speed">${perf.speedScore}%</strong>
            </div>
            <div class="live-metric">
              <span>Efficiency</span>
              <strong>${perf.efficiencyScore}%</strong>
            </div>
            <div class="live-metric">
              <span>Actions / Miscasts</span>
              <strong>${perf.metrics.actionsUsed}/${mainTpl.parActions} &bull; ${perf.metrics.classMistakes} err</strong>
            </div>
          </div>

          <ul class="obj-list">${renderObjectiveChecklist(mainTpl, mainTracker)}</ul>

          <div class="mission-rewards-line">
            <span><strong>Base Reward:</strong> ${mainTpl.rewards.xp ? `+${mainTpl.rewards.xp} XP, ` : ""}+${mainTpl.rewards.galleons} Galleons, +${mainTpl.rewards.points} House Pts</span>
            <span class="rank-bonus-hint">S-Rank grants +50% bonus!</span>
          </div>
        </div>
      `;
    }

    // Side Quests Grid
    sideGrid.innerHTML = "";
    GAME_DATA.sideQuests.forEach((sq) => {
      const locked = state.year < sq.minYear;
      const tracker = state.missions.side[sq.id];
      const isActive = tracker?.status === "active";
      const isDone = tracker?.status === "completed";
      const perf = isActive ? evaluateQuestPerformance(tracker, sq) : tracker?.bestResult || null;

      const card = document.createElement("div");
      card.className = `card quest-card${locked ? " locked" : ""}${isActive ? " active-quest" : ""}`;

      let statusBadge = `<span class="quest-status available">Available</span>`;
      if (locked) statusBadge = `<span class="quest-status locked">Year ${sq.minYear}</span>`;
      else if (isActive) statusBadge = `<span class="quest-status active">In Progress</span>`;
      else if (isDone && perf) statusBadge = `<span class="rank-pill rank-${perf.rank}">Best: ${perf.rank} (${perf.overallScore}%)</span>`;

      let liveBlock = "";
      if (isActive && perf) {
        liveBlock = `
          <div class="live-metrics-bar compact">
            <div class="live-metric">
              <span>Time / Par</span>
              <strong id="sq-timer-${sq.id}">${formatDuration(perf.elapsedSec)} / ${formatDuration(sq.parTimeSec)}</strong>
            </div>
            <div class="live-metric">
              <span>Speed</span>
              <strong id="sq-speed-${sq.id}">${perf.speedScore}%</strong>
            </div>
            <div class="live-metric">
              <span>Efficiency</span>
              <strong>${perf.efficiencyScore}%</strong>
            </div>
          </div>
          <ul class="obj-list">${renderObjectiveChecklist(sq, tracker)}</ul>
        `;
      } else {
        liveBlock = `
          <ul class="obj-list">${renderObjectiveChecklist(sq, isDone ? tracker : null)}</ul>
          ${
            isDone && perf
              ? `<div class="best-record-line">Personal Best: <strong>${formatDuration(perf.elapsedSec)}</strong> (${perf.speedScore}% Speed &bull; ${perf.efficiencyScore}% Eff)</div>`
              : ""
          }
        `;
      }

      card.innerHTML = `
        <div>
          <div class="mission-head">
            <div>
              <div class="activity-meta">${sq.giver} &bull; Par ${formatDuration(sq.parTimeSec)}</div>
              <h4>${sq.title}</h4>
            </div>
            ${statusBadge}
          </div>
          <p class="muted">${sq.desc}</p>
          ${liveBlock}
          <div class="mission-rewards-line">
            <span>Reward: +${sq.rewards.xp} XP, +${sq.rewards.galleons}G, +${sq.rewards.points} Pts</span>
          </div>
        </div>
        <div class="quest-card-actions"></div>
      `;

      const actionsEl = card.querySelector(".quest-card-actions");
      if (locked) {
        actionsEl.innerHTML = `<button type="button" class="btn-secondary" disabled>Unlocks Year ${sq.minYear}</button>`;
      } else if (isActive) {
        const pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.className = "btn-secondary btn-sm";
        pinBtn.textContent = state.activeSideQuestId === sq.id ? "Tracked in Sidebar" : "Pin to Sidebar";
        pinBtn.disabled = state.activeSideQuestId === sq.id;
        pinBtn.addEventListener("click", () => {
          state.activeSideQuestId = sq.id;
          renderSidebarTracker();
          renderQuestsTab();
          saveGame();
        });

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "btn-ghost btn-sm";
        resetBtn.textContent = "Abandon / Reset";
        resetBtn.addEventListener("click", () => abandonSideQuest(sq.id));

        actionsEl.appendChild(pinBtn);
        actionsEl.appendChild(resetBtn);
      } else if (isDone) {
        const replayBtn = document.createElement("button");
        replayBtn.type = "button";
        replayBtn.className = "btn-secondary";
        replayBtn.textContent = "Replay for Better Rank";
        replayBtn.addEventListener("click", () => acceptSideQuest(sq.id));
        actionsEl.appendChild(replayBtn);
      } else {
        const acceptBtn = document.createElement("button");
        acceptBtn.type = "button";
        acceptBtn.className = "btn-primary";
        acceptBtn.textContent = "Accept Quest (Start Timer)";
        acceptBtn.addEventListener("click", () => acceptSideQuest(sq.id));
        actionsEl.appendChild(acceptBtn);
      }

      sideGrid.appendChild(card);
    });

    // Completed Ledger
    const completedEntries = [];
    GAME_DATA.mainMissions.forEach((m) => {
      const t = state.missions.main[m.id];
      if (t && t.status === "completed" && t.result) {
        completedEntries.push({ kind: `Main (Yr ${m.year})`, title: m.title, perf: t.result });
      }
    });
    GAME_DATA.sideQuests.forEach((sq) => {
      const t = state.missions.side[sq.id];
      if (t && t.bestResult) {
        completedEntries.push({ kind: "Side Quest", title: sq.title, perf: t.bestResult });
      }
    });

    if (!completedEntries.length) {
      completedWrap.innerHTML = `<p class="muted">No missions or side quests completed yet. Complete one to record your Speed &amp; Efficiency rank!</p>`;
    } else {
      completedWrap.innerHTML = completedEntries
        .map(
          (item) => `
            <div class="card ledger-card">
              <div class="mission-head">
                <div>
                  <div class="activity-meta">${item.kind}</div>
                  <h4>${item.title}</h4>
                </div>
                <span class="rank-pill rank-${item.perf.rank}">${item.perf.rank} (${item.perf.overallScore}%)</span>
              </div>
              <div class="ledger-stats">
                <span>Time: <strong>${formatDuration(item.perf.elapsedSec)}</strong> / ${formatDuration(item.perf.parTimeSec)} (${item.perf.speedScore}% Speed)</span>
                <span>Efficiency: <strong>${item.perf.efficiencyScore}%</strong> (${item.perf.metrics.actionsUsed}/${item.perf.metrics.parActions} acts, ${item.perf.metrics.classMistakes} err)</span>
              </div>
            </div>
          `
        )
        .join("");
    }
  }

  // ---------- Year Trial Tab ----------
  function renderTrialTab() {
    const yr = getYearConfig();
    const atCap = isAtLevelCap();
    const prepDone = areMainPrepObjectivesDone();
    $("trial-heading").textContent = state.graduated ? "Hogwarts Mastery Achieved" : yr.trialName;
    $("trial-desc").textContent = state.graduated
      ? "You have completed every Hogwarts Year Trial and attained full mastery of your wand."
      : yr.trialDesc;
    $("trial-art").innerHTML = ART.enemy(`trial_y${yr.year}`);

    const btn = $("btn-start-trial");
    const statusBox = $("trial-status-box");

    if (state.graduated) {
      statusBox.innerHTML = `<p><strong>Status:</strong> Hogwarts Graduate (${formatLevelCode()})</p>`;
      btn.disabled = true;
      btn.textContent = "All Years Completed";
    } else {
      const mainTpl = getMainMissionTemplate(yr.year);
      const mainTracker = mainTpl ? state.missions.main[mainTpl.id] : null;
      const prep = mainTpl ? mainTpl.objectives.filter((o) => o.type !== "trial") : [];
      const row = (ok, label, count) =>
        `<li class="obj-item${ok ? " done" : ""}"><span>${ok ? "✓" : "○"} ${label}</span><span class="obj-count">${count}</span></li>`;
      const rows = [row(atCap, `Reach level ${yr.levelCap}`, `${Math.min(state.level, yr.levelCap)}/${yr.levelCap}`)].concat(
        prep.map((o) => {
          const have = Math.min(o.target, mainTracker?.progress[o.id] || 0);
          return row(have >= o.target, o.label, `${have}/${o.target}`);
        })
      );
      const ready = atCap && prepDone;
      // Year 7 has no "Year 8": the original text promised one.
      const reward =
        yr.year >= 7
          ? "Completes the Year 7 Main Mission and graduates you from Hogwarts."
          : `Completes the Year ${yr.year} Main Mission, advances you to Year ${yr.year + 1} and raises the level cap to ${getYearConfig(yr.year + 1).levelCap}.`;
      statusBox.innerHTML = `
        <p class="req-title">${ready ? "You are ready." : "Before you can attempt the trial:"}</p>
        <ul class="obj-list">${rows.join("")}</ul>
        <div class="chip-row"><span class="chip chip-hp">Guardian: ${yr.trialEnemy.name} · ${yr.trialEnemy.hp} HP</span><span class="chip chip-neg">Attack ${yr.trialEnemy.attack}</span></div>
        <p class="muted">${reward}</p>
      `;
      btn.disabled = !ready;
      btn.textContent = ready
        ? `Challenge ${yr.trialName}`
        : atCap
        ? "Complete Main Mission Prep First"
        : `Locked Until Level ${yr.levelCap}`;
    }
  }

  // ---------- Spellbook Tab ----------
  function renderSpellbookTab() {
    if (state.wand) {
      $("spellbook-wand-details").innerHTML = `
        <div class="wand-stage">${ART.wand(state.wand)}</div>
        <dl class="wand-parts">
          <div><dt>Wood</dt><dd><strong>${state.wand.wood.name}</strong> — <em>${state.wand.wood.trait}</em></dd></div>
          <div><dt>Core</dt><dd><strong>${state.wand.core.name}</strong> — <em>${state.wand.core.trait}</em></dd></div>
          <div><dt>Length &amp; flexibility</dt><dd><strong>${state.wand.length.name}</strong> — <em>${state.wand.length.trait}</em></dd></div>
        </dl>
        <div class="chip-row">${statChips(state.wand.stats)}</div>
      `;
    }

    const list = $("spellbook-list");
    list.innerHTML = "";
    GAME_DATA.spells.forEach((spell) => {
      const unlocked = state.level >= spell.unlockLevel;
      const card = document.createElement("div");
      card.className = `activity-card spell-card spell-${spell.type}${unlocked ? "" : " locked"}`;
      card.style.setProperty("--spell", ART.spellColor(spell.id));
      card.innerHTML = `
        <div class="spell-icon">${ART.icon(unlocked ? spell.type : "lock")}</div>
        <div class="card-body">
          <div class="activity-meta">${unlocked ? "Learned" : `Unlocks at level ${spell.unlockLevel}`} &bull; ${spell.cost ? `${spell.cost} Focus` : "Free"}</div>
          <h4>${spell.name}</h4>
          <p class="muted">${spell.desc}</p>
          <div class="spell-info">${spellTraits(spell)}</div>
        </div>
      `;
      list.appendChild(card);
    });
  }

  // ---------- Potions, Crafting & Forbidden Forest Foraging ----------
  function formatPotionTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return s >= 60 ? formatDuration(s) : `${s}s`;
  }

  function rollForestIngredient(zoneId) {
    const eff = getActivePotionEffects();
    const weighted = GAME_DATA.potionIngredients.map((ing) => {
      let w = zoneId === "deep" ? ing.deepWeight : ing.edgeWeight;
      if (ing.rarity === "Rare" && eff.rareForageBonus > 0) {
        w = w * (1 + eff.rareForageBonus * 4);
      }
      return { ing, w };
    });
    const totalWeight = weighted.reduce((sum, item) => sum + item.w, 0);
    let roll = Math.random() * totalWeight;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.ing;
    }
    return weighted[0].ing;
  }

  function searchForbiddenForest(zoneId) {
    const zone = GAME_DATA.forestForageZones.find((z) => z.id === zoneId);
    if (!zone) return null;

    const dropCount =
      zone.minDrops + Math.floor(Math.random() * (zone.maxDrops - zone.minDrops + 1));
    const foundCounts = {};
    for (let i = 0; i < dropCount; i += 1) {
      const ing = rollForestIngredient(zoneId);
      state.materials[ing.id] = (state.materials[ing.id] || 0) + 1;
      foundCounts[ing.id] = (foundCounts[ing.id] || 0) + 1;
    }

    const foundParts = Object.entries(foundCounts).map(([id, qty]) => {
      const ing = getIngredientById(id);
      return `${ing.icon} ${qty}x ${ing.name}`;
    });

    let hazard = false;
    let hazardText = "";
    if (zone.hazardChance > 0 && Math.random() < zone.hazardChance) {
      hazard = true;
      state.hp = Math.max(1, state.hp - zone.hazardDamage);
      hazardText = ` Thorny Devil's Snare grazed you for -${zone.hazardDamage} HP!`;
    }

    grantRewards({ xp: zone.xp });
    const msg = `${zone.name}: found ${foundParts.join(", ")} (+${zone.xp} XP).${hazardText}`;
    lastForageFeedback = { text: msg, warn: hazard };
    addLog(msg);
    renderPotionsTab();
    renderHud();
    saveGame();
    return lastForageFeedback;
  }

  function canCraftPotion(potion) {
    return Object.entries(potion.ingredients).every(
      ([ingId, reqQty]) => (state.materials[ingId] || 0) >= reqQty
    );
  }

  function craftPotion(potionId) {
    const potion = getPotionById(potionId);
    if (!potion || !canCraftPotion(potion)) return;

    Object.entries(potion.ingredients).forEach(([ingId, reqQty]) => {
      state.materials[ingId] = Math.max(0, (state.materials[ingId] || 0) - reqQty);
    });
    state.potions[potion.id] = (state.potions[potion.id] || 0) + 1;
    addLog(`Brewed ${potion.icon} ${potion.name} in the Cauldron!`);
    $("cauldron").style.setProperty("--brew", potion.color);
    FX.replay("cauldron", "is-brewing", 1700);
    renderPotionsTab();
    saveGame();
  }

  function drinkPotion(potionId, fromDuel = false) {
    const potion = getPotionById(potionId);
    if (!potion || (state.potions[potionId] || 0) <= 0) return;

    if (fromDuel) {
      if (!duelState || duelState.finished) return;
      if (duelState.usedPotionThisTurn) {
        duelState.logs.push("You may only drink 1 potion per duel turn!");
        renderDuelArena();
        return;
      }
      duelState.usedPotionThisTurn = true;
    }

    state.potions[potionId] -= 1;

    if (potion.instant?.hp) {
      state.hp = Math.min(state.maxHp, state.hp + potion.instant.hp);
    }
    if (potion.instant?.mp) {
      state.mp = Math.min(state.maxMp, state.mp + potion.instant.mp);
    }

    const existing = state.activePotions.find((ap) => ap.id === potion.id);
    if (existing) {
      existing.remainingSec = potion.durationSec;
      existing.totalSec = potion.durationSec;
      existing.regenCounter = 0;
    } else {
      state.activePotions.push({
        id: potion.id,
        remainingSec: potion.durationSec,
        totalSec: potion.durationSec,
        regenCounter: 0
      });
    }

    const logMsg = `Drank ${potion.icon} ${potion.name}! Active for ${potion.durationSec}s (${potion.summary}).`;
    addLog(logMsg);
    if (fromDuel && duelState) {
      duelState.logs.push(logMsg);
    }

    renderHud();
    renderSidebarStatus();
    renderSidebarPotions();
    renderPotionsTab();
    if (duelState) {
      renderDuelArena();
    }
    saveGame();
  }

  function tickActivePotions() {
    if (!state.activePotions || state.activePotions.length === 0) return;

    let expiredAny = false;
    let healedAny = false;
    const stillActive = [];

    state.activePotions.forEach((ap) => {
      ap.remainingSec -= 1;
      const potion = getPotionById(ap.id);
      if (ap.remainingSec > 0 && potion) {
        if (potion.effects?.regenHp && (!duelState || !duelState.finished)) {
          ap.regenCounter = (ap.regenCounter || 0) + 1;
          const interval = potion.effects.regenIntervalSec || 3;
          if (ap.regenCounter >= interval) {
            ap.regenCounter = 0;
            if (state.hp > 0 && state.hp < state.maxHp) {
              state.hp = Math.min(state.maxHp, state.hp + potion.effects.regenHp);
              healedAny = true;
            }
          }
        }
        stillActive.push(ap);
      } else {
        expiredAny = true;
        if (potion) {
          addLog(`${potion.icon} ${potion.name} effects have worn off.`);
          if (duelState && !duelState.finished) {
            duelState.logs.push(`${potion.icon} ${potion.name} wore off.`);
          }
        }
      }
    });

    state.activePotions = stillActive;

    if (expiredAny) {
      renderHud();
      renderSidebarStatus();
      renderSidebarPotions();
      renderPotionsTab();
      if (duelState) renderDuelArena();
      saveGame();
      return;
    }

    if (healedAny) {
      $("hud-hp").textContent = `${state.hp}/${state.maxHp}`;
      $("hud-hp-fill").style.width = `${Math.round((state.hp / state.maxHp) * 100)}%`;
      if (duelState) {
        $("duel-player-hp-text").textContent = `${state.hp}/${state.maxHp}`;
        $("duel-player-hp-bar").style.width = `${Math.round((state.hp / state.maxHp) * 100)}%`;
      }
    }

    // Update live timer text and bars smoothly without rebuilding buttons
    state.activePotions.forEach((ap) => {
      const timeLabel = formatPotionTime(ap.remainingSec);
      const pct = Math.max(0, Math.min(100, Math.round((ap.remainingSec / ap.totalSec) * 100)));
      const sideTime = document.getElementById(`side-potion-time-${ap.id}`);
      if (sideTime) sideTime.textContent = timeLabel;
      const cardTime = document.getElementById(`active-potion-time-${ap.id}`);
      if (cardTime) cardTime.textContent = timeLabel;
      const cardFill = document.getElementById(`active-potion-fill-${ap.id}`);
      if (cardFill) cardFill.style.width = `${pct}%`;
    });

    if (duelState) {
      $("duel-player-status").innerHTML = duelStatusTags();
    }
  }

  function renderSidebarPotions() {
    const container = $("sidebar-active-potions");
    if (!container) return;
    if (!state.activePotions || state.activePotions.length === 0) {
      container.classList.add("hidden");
      container.innerHTML = "";
      return;
    }
    container.classList.remove("hidden");
    container.innerHTML = state.activePotions
      .map((ap) => {
        const p = getPotionById(ap.id);
        if (!p) return "";
        return `
          <div class="sidebar-potion-pill" style="--potion-color: ${p.color}" title="${p.summary}">
            <span class="potion-pill-name">${ART.flask(p.color)} ${p.name}</span>
            <span class="potion-pill-time" id="side-potion-time-${p.id}">${formatPotionTime(ap.remainingSec)}</span>
          </div>
        `;
      })
      .join("");
  }

  function renderPotionsTab() {
    const activeWrap = $("active-potions-list");
    const zoneWrap = $("forage-zone-buttons");
    const resultBox = $("forage-result-box");
    const satchelWrap = $("forage-materials-grid");
    const craftWrap = $("potions-craft-grid");
    const navBadge = $("potions-nav-badge");

    const totalBrewed = Object.values(state.potions || {}).reduce((sum, n) => sum + (n || 0), 0);
    if (navBadge) {
      const activeCount = (state.activePotions || []).length;
      navBadge.textContent = activeCount > 0 ? `${activeCount} on` : `${totalBrewed}`;
      navBadge.title = activeCount > 0 ? `${activeCount} potion effects active` : `${totalBrewed} potions ready to drink`;
      navBadge.classList.toggle("ready", activeCount > 0 || totalBrewed > 0);
    }

    if (!state.activePotions || state.activePotions.length === 0) {
      activeWrap.innerHTML = `<p class="muted empty-note">No active potions right now. Brew a potion below and drink it for timed boosts and powers!</p>`;
    } else {
      activeWrap.innerHTML = state.activePotions
        .map((ap) => {
          const p = getPotionById(ap.id);
          if (!p) return "";
          const pct = Math.max(0, Math.min(100, Math.round((ap.remainingSec / ap.totalSec) * 100)));
          return `
            <div class="active-potion-card" style="--potion-color: ${p.color}">
              <div class="active-potion-head">
                <span class="active-potion-title">${ART.flask(p.color)} ${p.name}</span>
                <span class="active-potion-timer" id="active-potion-time-${p.id}">${formatPotionTime(ap.remainingSec)}</span>
              </div>
              <div class="potion-summary">${p.summary}</div>
              <div class="potion-timer-track">
                <div class="potion-timer-fill" id="active-potion-fill-${p.id}" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    zoneWrap.innerHTML = "";
    GAME_DATA.forestForageZones.forEach((zone) => {
      const card = document.createElement("div");
      card.className = "forage-zone-card";
      const drops = zone.minDrops === zone.maxDrops ? zone.minDrops : `${zone.minDrops}–${zone.maxDrops}`;
      const risk = zone.hazardChance > 0
        ? `<span class="chip chip-neg">${Math.round(zone.hazardChance * 100)}% risk of −${zone.hazardDamage} HP</span>`
        : `<span class="chip chip-ok">Safe</span>`;
      card.innerHTML = `
        <div>
          <h4>${zone.name}</h4>
          <p class="muted">${zone.desc}</p>
          <div class="chip-row"><span class="chip">${drops} ingredients</span>${rewardChips({ xp: zone.xp })}${risk}</div>
        </div>
        <button type="button" class="btn-primary">${zone.name}</button>
      `;
      card.querySelector("button").addEventListener("click", () => searchForbiddenForest(zone.id));
      zoneWrap.appendChild(card);
    });

    if (lastForageFeedback) {
      resultBox.classList.remove("hidden");
      resultBox.classList.toggle("warn", Boolean(lastForageFeedback.warn));
      resultBox.textContent = lastForageFeedback.text;
    } else {
      resultBox.classList.add("hidden");
    }

    satchelWrap.innerHTML = GAME_DATA.potionIngredients
      .map((ing) => {
        const qty = state.materials[ing.id] || 0;
        const rarityCls = ing.rarity.toLowerCase();
        return `
          <div class="ingredient-chip${qty ? "" : " empty"}" title="${ing.desc}">
            ${ART.ingredient(ing.id)}
            <div class="ingredient-text">
              <span class="ingredient-name">${ing.name}</span>
              <span class="ingredient-rarity ${rarityCls}">${ing.rarity}</span>
            </div>
            <span class="ingredient-qty">${qty}</span>
          </div>
        `;
      })
      .join("");

    craftWrap.innerHTML = "";
    GAME_DATA.potions.forEach((potion) => {
      const owned = state.potions[potion.id] || 0;
      const craftable = canCraftPotion(potion);
      const missing = [];
      const recipeHtml = Object.entries(potion.ingredients)
        .map(([ingId, reqQty]) => {
          const ing = getIngredientById(ingId);
          const have = state.materials[ingId] || 0;
          const met = have >= reqQty;
          if (!met) missing.push(`${reqQty - have} ${ing.name}`);
          return `<span class="recipe-item ${met ? "met" : "missing"}">${ART.ingredient(ingId)} ${ing.name}: ${have}/${reqQty}</span>`;
        })
        .join("");

      const card = document.createElement("div");
      card.className = `activity-card potion-card${owned > 0 ? " owned" : ""}`;
      card.style.setProperty("--potion-color", potion.color);
      card.innerHTML = `
        <div class="card-body">
          <div class="potion-card-head">
            ${ART.flask(potion.color)}
            <div>
              <div class="activity-meta">Lasts ${potion.durationSec}s</div>
              <h4>${potion.name}</h4>
            </div>
            <span class="potion-count-pill">Held: ${owned}</span>
          </div>
          <div class="potion-summary">${potion.summary}</div>
          <p class="muted">${potion.desc}</p>
          <div class="recipe-list">${recipeHtml}</div>
          <p class="hint">${craftable ? "You have everything to brew this." : `To brew: find ${missing.join(" and ")}.`}</p>
          <div class="potion-card-actions">
            <button type="button" class="btn-primary js-craft-btn" ${craftable ? "" : "disabled"}>Brew</button>
            <button type="button" class="btn-gold js-drink-btn" ${owned > 0 ? "" : `disabled title="You are not holding one. Brew it first."`}>Drink (${potion.durationSec}s)</button>
          </div>
        </div>
      `;
      card.querySelector(".js-craft-btn").addEventListener("click", () => craftPotion(potion.id));
      card.querySelector(".js-drink-btn").addEventListener("click", () => drinkPotion(potion.id, false));
      craftWrap.appendChild(card);
    });
  }

  function renderHogwartsHub() {
    ensureCurrentMainMission();
    renderSidebarStatus();
    renderSidebarPotions();
    renderSidebarTracker();
    renderExploreLocations();
    renderClasses();
    renderPotionsTab();
    renderEnemyLobby();
    renderQuestsTab();
    renderTrialTab();
    renderSpellbookTab();
    renderLog();
  }

  function activateTab(tabName) {
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
      b.setAttribute("aria-current", b.dataset.tab === tabName ? "page" : "false");
    });
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
    document.body.dataset.tab = tabName;
    if (duelState) renderDuelArena(); // redraw so the arena never shows stale HP after visiting another tab
    window.scrollTo(0, 0);
  }

  function bindHogwartsActions() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab));
    });

    // Remaster UI wiring: "Go" shortcuts, keyboard focus after re-renders, Escape on dialogs.
    document.addEventListener("click", (e) => {
      const go = e.target.closest("[data-goto]");
      if (go) activateTab(go.dataset.goto);
    });
    document.addEventListener("click", () => setTimeout(keepFocus(), 0), true);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("confirm-modal").classList.contains("hidden")) $("btn-confirm-cancel").click();
      else if (!$("quest-report-modal").classList.contains("hidden")) $("btn-close-report").click();
    });
    $("btn-rest").addEventListener("click", () => {
      const neededHeal = state.hp < state.maxHp || state.mp < state.maxMp;
      state.hp = state.maxHp;
      state.mp = state.maxMp;
      addLog("Rested in the Hospital Wing. HP and Magical Focus fully restored.");
      if (neededHeal) {
        recordQuestAction({ type: "hospital" });
      }
      renderHud();
      saveGame();
    });

    $("btn-duel-return").addEventListener("click", () => {
      duelState = null;
      $("duel-arena").classList.add("hidden");
      $("duel-lobby").classList.remove("hidden");
      renderHogwartsHub();
      showNextReportModal();
    });

    $("btn-close-report").addEventListener("click", () => {
      $("quest-report-modal").classList.add("hidden");
      isReportOpen = false;
      renderHogwartsHub();
      showNextReportModal();
    });

    $("btn-start-trial").addEventListener("click", () => {
      if (!isAtLevelCap() || !areMainPrepObjectivesDone() || state.graduated) return;
      const yr = getYearConfig();
      startDuel(yr.trialEnemy, true);
    });

    $("btn-reset-save").addEventListener("click", () => {
      // In-page dialog instead of the browser's confirm() box.
      $("confirm-modal").classList.remove("hidden");
      $("btn-confirm-cancel").focus();
    });
    $("btn-confirm-cancel").addEventListener("click", () => {
      $("confirm-modal").classList.add("hidden");
      $("btn-reset-save").focus();
    });
    $("btn-confirm-ok").addEventListener("click", () => {
      $("confirm-modal").classList.add("hidden");
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      duelState = null;
      lastForageFeedback = null;
      $("wizard-name-input").value = "";
      // BUG FIX (deviation from the original): the old wizard's half-finished duel, open scenes and
      // unread quest reports used to stay on screen for the new wizard, leaving the Duel tab stuck.
      reportQueue = [];
      $("duel-arena").classList.add("hidden");
      $("duel-lobby").classList.remove("hidden");
      $("explore-event-box").classList.add("hidden");
      $("class-challenge-box").classList.add("hidden");
      activateTab("explore");
      showScreen("name");
    });
  }

  // ---------- Ambient Magical Particles ----------
  function initParticles() {
    const canvas = $("magic-canvas");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const motes = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.6,
      vy: -0.12 - Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.15 + Math.random() * 0.45
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 207, 103, ${m.alpha})`;
        ctx.fill();
      }
    }

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      draw();
    });

    function tick() {
      // Respect "reduce motion": draw the motes once and leave them still.
      if (!FX.calm()) {
        for (const m of motes) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
        }
        draw();
      }
      requestAnimationFrame(tick);
    }
    draw();
    tick();
  }

  // ---------- Bootstrap ----------
  function init() {
    initParticles();
    loadGame();
    initNameScreen();
    bindWandActions();
    bindSortingActions();
    bindHogwartsActions();

    if (state.stage === "wand") {
      initWandShop();
    } else if (state.stage === "sorting") {
      renderSortingScreen();
    } else if (state.stage === "hogwarts") {
      renderHogwartsHub();
    }

    setInterval(updateLiveTrackerDisplays, 1000);
    showScreen(state.stage);
  }

  init();
})();
