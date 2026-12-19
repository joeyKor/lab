(() => {
  "use strict";

  const labId = LabSession.getActiveLabId() || "guest";
  const profile = LabSession.getActiveProfile();

  const state = {
    labId,
    slotA: null,
    slotB: null,
    activeSlot: "a",
    selectedCategory: "all",
    searchQuery: "",
    soundOn: true,
    log: LabSession.loadChemLog(labId),
  };

  // DOM refs
  const hudAvatar = document.getElementById("hud-avatar");
  const hudName = document.getElementById("hud-name");
  const hudAge = document.getElementById("hud-age");
  const currentLabIdEl = document.getElementById("current-lab-id");
  const discoveredCountEl = document.getElementById("discovered-count");
  const btnSound = document.getElementById("btn-sound");
  const btnLog = document.getElementById("btn-log");
  const btnLogout = document.getElementById("btn-logout");

  const slotAEl = document.getElementById("slot-a");
  const slotBEl = document.getElementById("slot-b");
  const btnSynthesize = document.getElementById("btn-synthesize");
  const btnRandom = document.getElementById("btn-random");
  const btnSwap = document.getElementById("btn-swap");
  const btnClear = document.getElementById("btn-clear");

  const resultPanel = document.getElementById("result-panel");
  const resultBadge = document.getElementById("result-badge");
  const resultPlaceholder = document.getElementById("result-placeholder");
  const resultContent = document.getElementById("result-content");
  const resFormula = document.getElementById("res-formula");
  const resName = document.getElementById("res-name");
  const resDanger = document.getElementById("res-danger");
  const resState = document.getElementById("res-state");
  const resEquation = document.getElementById("res-equation");
  const resDesc = document.getElementById("res-desc");
  const resExtra = document.getElementById("res-extra");

  const periodicTableEl = document.getElementById("periodic-table");
  const categoryFiltersEl = document.getElementById("category-filters");
  const searchInput = document.getElementById("element-search");
  const hoverPreviewEl = document.getElementById("hover-preview");

  const logModal = document.getElementById("log-modal");
  const logLabIdEl = document.getElementById("log-lab-id");
  const logListEl = document.getElementById("log-list");
  const btnClearLog = document.getElementById("btn-clear-log");

  // ========== Web Audio Synth ==========
  let audioCtx = null;
  function getAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.07) {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playSelectBeep() {
    playTone(540, 0.05, "sine", 0.05);
  }

  function playReactionSound(effect) {
    if (!state.soundOn) return;
    if (effect === "explode") {
      playTone(130, 0.28, "sawtooth", 0.1);
      setTimeout(() => playTone(75, 0.35, "square", 0.06), 40);
    } else if (effect === "radioactive") {
      [0, 70, 130, 210].forEach((d) =>
        setTimeout(() => playTone(1400, 0.025, "square", 0.05), d)
      );
    } else if (effect === "inert") {
      playTone(260, 0.14, "sine", 0.04);
    } else {
      playTone(523, 0.1, "triangle", 0.06);
      setTimeout(() => playTone(659, 0.1, "triangle", 0.06), 80);
      setTimeout(() => playTone(784, 0.16, "triangle", 0.07), 160);
    }
  }

  // ========== HUD ==========
  LabSession.renderHudProfile(
    { idEl: currentLabIdEl, nameEl: hudName, ageEl: hudAge, avatarEl: hudAvatar },
    labId,
    profile
  );
  logLabIdEl.textContent = profile ? `${profile.name} · ${labId}` : labId;
  discoveredCountEl.textContent = state.log.length;

  btnLogout.addEventListener("click", () => {
    LabSession.clearSession();
    window.location.href = "index.html";
  });

  btnSound.addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    btnSound.textContent = state.soundOn ? "🔊 소리 ON" : "🔇 소리 OFF";
    if (state.soundOn) playSelectBeep();
  });

  // ========== Workbench Slots ==========
  function renderSlot(el, sym, isActive) {
    el.classList.toggle("active-slot", isActive);
    const emptyEl = el.querySelector(".slot-empty");
    const filledEl = el.querySelector(".slot-filled");

    if (!sym) {
      emptyEl.classList.remove("hidden");
      filledEl.classList.add("hidden");
      filledEl.innerHTML = "";
      return;
    }

    const data = ELEMENT_BY_SYM[sym];
    const color = ELEMENT_CATEGORIES[data.cat]?.color || "#38bdf8";
    emptyEl.classList.add("hidden");
    filledEl.classList.remove("hidden");
    filledEl.style.background = `radial-gradient(circle at 50% 35%, ${color}28, rgba(7,11,17,0.85))`;
    filledEl.innerHTML = `
      <span class="slot-z">${data.z}</span>
      <span class="slot-sym" style="color:${color}">${data.sym}</span>
      <span class="slot-ko">${data.ko}</span>
      <span class="slot-en">${data.en}</span>
    `;
  }

  function updateSlotsUI() {
    renderSlot(slotAEl, state.slotA, state.activeSlot === "a");
    renderSlot(slotBEl, state.slotB, state.activeSlot === "b");
    btnSynthesize.disabled = !(state.slotA && state.slotB);

    document.querySelectorAll(".el-cell").forEach((cell) => {
      const sym = cell.dataset.sym;
      cell.classList.toggle("selected", sym === state.slotA || sym === state.slotB);
    });
  }

  function setSlot(which, sym) {
    if (which === "a") {
      state.slotA = sym;
      state.activeSlot = state.slotB ? "a" : "b";
    } else {
      state.slotB = sym;
      state.activeSlot = state.slotA ? "b" : "a";
    }
    playSelectBeep();
    updateSlotsUI();
  }

  function pickElement(sym) {
    if (!state.slotA && state.activeSlot === "a") {
      setSlot("a", sym);
    } else if (!state.slotB) {
      setSlot("b", sym);
    } else {
      setSlot(state.activeSlot, sym);
    }
  }

  function clearSlots() {
    state.slotA = null;
    state.slotB = null;
    state.activeSlot = "a";
    updateSlotsUI();
  }

  slotAEl.addEventListener("click", () => {
    state.activeSlot = "a";
    updateSlotsUI();
  });

  slotBEl.addEventListener("click", () => {
    state.activeSlot = "b";
    updateSlotsUI();
  });

  [slotAEl, slotBEl].forEach((slotEl) => {
    const which = slotEl.dataset.slot;
    slotEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      slotEl.classList.add("drag-over");
    });
    slotEl.addEventListener("dragleave", () => slotEl.classList.remove("drag-over"));
    slotEl.addEventListener("drop", (e) => {
      e.preventDefault();
      slotEl.classList.remove("drag-over");
      const sym = e.dataTransfer.getData("text/plain");
      if (sym && ELEMENT_BY_SYM[sym]) setSlot(which, sym);
    });
  });

  btnClear.addEventListener("click", () => {
    clearSlots();
    resetResultMonitor();
  });

  btnSwap.addEventListener("click", () => {
    const tmp = state.slotA;
    state.slotA = state.slotB;
    state.slotB = tmp;
    playSelectBeep();
    updateSlotsUI();
  });

  btnRandom.addEventListener("click", () => {
    const pick = () => ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)].sym;
    state.slotA = pick();
    state.slotB = pick();
    updateSlotsUI();
    runSynthesis();
  });

  // ========== Reaction Monitor ==========
  function resetResultMonitor() {
    resultPanel.className = "panel result-panel effect-idle";
    resultBadge.className = "type-badge idle";
    resultBadge.textContent = "대기 중";
    resultPlaceholder.classList.remove("hidden");
    resultContent.classList.add("hidden");
  }

  function showReaction(symA, symB, result) {
    resultPlaceholder.classList.add("hidden");
    resultContent.classList.remove("hidden");

    resultPanel.className = "panel result-panel";
    void resultPanel.offsetWidth;
    resultPanel.classList.add(`effect-${result.effect || "crystal"}`);

    resultBadge.className = "type-badge";
    resultBadge.textContent = result.type;

    resFormula.textContent = result.formula;
    resName.textContent = result.name;

    const dangerInfo = DANGER_META[result.danger] || DANGER_META.safe;
    resDanger.className = `danger-pill ${dangerInfo.cls}`;
    resDanger.textContent = dangerInfo.label;

    resState.textContent = result.state;
    resEquation.textContent = result.equation;
    resDesc.textContent = result.desc;

    resExtra.innerHTML = "";
    const pairTag = document.createElement("span");
    pairTag.className = "extra-tag";
    pairTag.textContent = `투입: ${ELEMENT_BY_SYM[symA].ko}(${symA}) + ${ELEMENT_BY_SYM[symB].ko}(${symB})`;
    resExtra.appendChild(pairTag);

    (result.tags || []).forEach((t) => {
      const tag = document.createElement("span");
      tag.className = "extra-tag";
      tag.textContent = `#${t}`;
      resExtra.appendChild(tag);
    });
  }

  function recordDiscovery(symA, symB, result) {
    const key = pairKey(symA, symB);
    if (!state.log.find((entry) => entry.key === key)) {
      state.log.unshift({
        key,
        a: symA,
        b: symB,
        formula: result.formula,
        name: result.name,
        type: result.type,
        at: Date.now(),
      });
      LabSession.saveChemLog(state.labId, state.log);
      discoveredCountEl.textContent = state.log.length;
    }
  }

  function runSynthesis() {
    if (!state.slotA || !state.slotB) return;
    const result = synthesizeElements(state.slotA, state.slotB);
    if (!result) return;
    playReactionSound(result.effect);
    showReaction(state.slotA, state.slotB, result);
    recordDiscovery(state.slotA, state.slotB, result);
  }

  btnSynthesize.addEventListener("click", runSynthesis);

  // ========== Periodic Table ==========
  function renderCategoryFilters() {
    categoryFiltersEl.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "cat-pill active";
    allBtn.dataset.cat = "all";
    allBtn.textContent = "전체 (118)";
    allBtn.addEventListener("click", () => selectCategory("all"));
    categoryFiltersEl.appendChild(allBtn);

    Object.entries(ELEMENT_CATEGORIES).forEach(([key, meta]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-pill";
      btn.dataset.cat = key;
      btn.innerHTML = `<span class="dot" style="background:${meta.color}"></span>${meta.label}`;
      btn.addEventListener("click", () => selectCategory(key));
      categoryFiltersEl.appendChild(btn);
    });
  }

  function selectCategory(cat) {
    state.selectedCategory = cat;
    document.querySelectorAll(".cat-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.cat === cat);
    });
    applyTableFilter();
  }

  function applyTableFilter() {
    const q = state.searchQuery.trim().toLowerCase();
    document.querySelectorAll(".el-cell").forEach((cell) => {
      const el = ELEMENT_BY_SYM[cell.dataset.sym];
      const matchCat = state.selectedCategory === "all" || el.cat === state.selectedCategory;
      const matchQuery =
        !q ||
        el.sym.toLowerCase().includes(q) ||
        el.ko.toLowerCase().includes(q) ||
        el.en.toLowerCase().includes(q) ||
        String(el.z) === q;
      cell.classList.toggle("dimmed", !(matchCat && matchQuery));
    });
  }

  function renderPeriodicTable() {
    periodicTableEl.innerHTML = "";

    const lanLabel = document.createElement("div");
    lanLabel.className = "series-gap-label";
    lanLabel.style.gridRow = "9";
    lanLabel.style.gridColumn = "1 / 4";
    lanLabel.textContent = "란타넘족 (57–71)";
    periodicTableEl.appendChild(lanLabel);

    const actLabel = document.createElement("div");
    actLabel.className = "series-gap-label";
    actLabel.style.gridRow = "10";
    actLabel.style.gridColumn = "1 / 4";
    actLabel.textContent = "악티늄족 (89–103)";
    periodicTableEl.appendChild(actLabel);

    const spacer = document.createElement("div");
    spacer.style.gridRow = "8";
    spacer.style.gridColumn = "1 / 19";
    spacer.style.height = "12px";
    periodicTableEl.appendChild(spacer);

    const addPlaceholder = (row, col, text, color) => {
      const ph = document.createElement("div");
      ph.style.gridRow = row;
      ph.style.gridColumn = col;
      ph.style.display = "grid";
      ph.style.placeItems = "center";
      ph.style.fontSize = "10px";
      ph.style.fontFamily = "var(--font-mono)";
      ph.style.color = color;
      ph.style.border = `1px dashed ${color}66`;
      ph.style.borderRadius = "7px";
      ph.textContent = text;
      periodicTableEl.appendChild(ph);
    };
    addPlaceholder(6, 3, "57–71", "#ec4899");
    addPlaceholder(7, 3, "89–103", "#f43f5e");

    ELEMENTS.forEach((el) => {
      const cell = document.createElement("div");
      const meta = ELEMENT_CATEGORIES[el.cat];
      cell.className = "el-cell";
      cell.dataset.sym = el.sym;
      cell.draggable = true;
      cell.style.gridRow = el.row;
      cell.style.gridColumn = el.col;
      cell.style.setProperty("--el-color", meta.color);
      cell.innerHTML = `
        <span class="el-z">${el.z}</span>
        <span class="el-sym">${el.sym}</span>
        <span class="el-ko">${el.ko}</span>
      `;
      cell.addEventListener("mouseenter", () => {
        hoverPreviewEl.textContent = `[${el.z}] ${el.sym} · ${el.ko} (${el.en}) | 원자량 ${el.mass} | ${meta.label} · ${el.state}`;
      });
      cell.addEventListener("click", () => pickElement(el.sym));
      cell.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", el.sym);
        e.dataTransfer.effectAllowed = "copy";
      });
      periodicTableEl.appendChild(cell);
    });
  }

  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    applyTableFilter();
  });

  // ========== Research Log Modal ==========
  function renderLogList() {
    if (!state.log.length) {
      logListEl.innerHTML = `<div class="log-empty">아직 기록된 합성 반응이 없습니다. 두 원소를 조합해 보세요!</div>`;
      return;
    }
    logListEl.innerHTML = "";
    state.log.forEach((entry) => {
      const item = document.createElement("div");
      item.className = "log-item";
      item.innerHTML = `
        <div>
          <div class="log-pair">${entry.a} + ${entry.b} → ${entry.formula}</div>
          <div class="log-title">${entry.name}</div>
        </div>
        <span class="type-badge">${entry.type}</span>
      `;
      item.addEventListener("click", () => {
        state.slotA = entry.a;
        state.slotB = entry.b;
        updateSlotsUI();
        runSynthesis();
        logModal.classList.add("hidden");
      });
      logListEl.appendChild(item);
    });
  }

  btnLog.addEventListener("click", () => {
    renderLogList();
    logModal.classList.remove("hidden");
  });

  document.querySelectorAll("[data-close='log-modal']").forEach((el) => {
    el.addEventListener("click", () => logModal.classList.add("hidden"));
  });

  btnClearLog.addEventListener("click", () => {
    if (!confirm(`작업실 [${state.labId}]의 연구 일지를 초기화할까요?`)) return;
    state.log = [];
    LabSession.saveChemLog(state.labId, []);
    discoveredCountEl.textContent = "0";
    renderLogList();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !logModal.classList.contains("hidden")) {
      logModal.classList.add("hidden");
      return;
    }
    if (
      e.key === "Enter" &&
      document.activeElement !== searchInput &&
      logModal.classList.contains("hidden") &&
      state.slotA &&
      state.slotB
    ) {
      runSynthesis();
    }
  });

  renderCategoryFilters();
  renderPeriodicTable();
  updateSlotsUI();
})();
