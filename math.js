(() => {
  "use strict";

  const id = LabSession.getActiveLabId();
  const profile = LabSession.getActiveProfile();

  // DOM refs
  const hudAvatar = document.getElementById("hud-avatar");
  const hudName = document.getElementById("hud-name");
  const hudAge = document.getElementById("hud-age");
  const currentLabIdEl = document.getElementById("current-lab-id");
  const btnLogout = document.getElementById("btn-logout");

  const doneCountEl = document.getElementById("math-done-count");
  const totalCountEl = document.getElementById("math-total-count");
  const searchInput = document.getElementById("math-search");
  const gradePillsEl = document.getElementById("grade-pills");
  const formulaGridEl = document.getElementById("formula-grid");
  const emptyEl = document.getElementById("math-empty");

  const state = {
    level: "all",
    grade: "all",
    query: "",
    done: new Set(LabSession.loadMathDone(id)),
  };

  const GRADE_MAP = Object.fromEntries(MATH_GRADES.map((g) => [g.id, g]));

  // Render HUD researcher info
  LabSession.renderHudProfile(
    { idEl: currentLabIdEl, nameEl: hudName, ageEl: hudAge, avatarEl: hudAvatar },
    id || "guest",
    profile
  );

  btnLogout.addEventListener("click", () => {
    LabSession.clearSession();
    window.location.href = "index.html";
  });

  function updateCounts() {
    totalCountEl.textContent = MATH_FORMULAS.length;
    doneCountEl.textContent = state.done.size;
  }

  function renderGradePills() {
    gradePillsEl.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `grade-pill ${state.grade === "all" ? "active" : ""}`;
    allBtn.textContent = "전체 학년";
    allBtn.addEventListener("click", () => {
      state.grade = "all";
      renderGradePills();
      renderFormulas();
    });
    gradePillsEl.appendChild(allBtn);

    MATH_GRADES.filter((g) => state.level === "all" || g.level === state.level).forEach(
      (g) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `grade-pill level-${g.level} ${state.grade === g.id ? "active" : ""}`;
        btn.textContent = g.label;
        btn.addEventListener("click", () => {
          state.grade = g.id;
          renderGradePills();
          renderFormulas();
        });
        gradePillsEl.appendChild(btn);
      }
    );
  }

  function toggleDone(formulaId) {
    if (state.done.has(formulaId)) state.done.delete(formulaId);
    else state.done.add(formulaId);
    if (id) {
      LabSession.saveMathDone(id, Array.from(state.done));
    }
    updateCounts();
    renderFormulas();
  }

  function renderFormulas() {
    const q = state.query.trim().toLowerCase();
    const filtered = MATH_FORMULAS.filter((f) => {
      const g = GRADE_MAP[f.grade];
      const matchLevel = state.level === "all" || g.level === state.level;
      const matchGrade = state.grade === "all" || f.grade === state.grade;
      const matchQuery =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.topic.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.desc.toLowerCase().includes(q) ||
        g.label.toLowerCase().includes(q);
      return matchLevel && matchGrade && matchQuery;
    });

    formulaGridEl.innerHTML = "";
    emptyEl.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((f) => {
      const g = GRADE_MAP[f.grade];
      const isDone = state.done.has(f.id);
      const card = document.createElement("article");
      card.className = `panel formula-card level-${g.level} ${isDone ? "done" : ""}`;
      card.innerHTML = `
        <div class="formula-card-head">
          <div class="formula-badges">
            <span class="grade-badge level-${g.level}">${g.label}</span>
            <span class="topic-badge">${LabSession.escapeHtml(f.topic)}</span>
          </div>
          <button type="button" class="btn-done ${isDone ? "checked" : ""}" data-id="${f.id}">
            ${isDone ? "⭐ 외웠어요!" : "☆ 체크"}
          </button>
        </div>
        <h3 class="formula-title">${LabSession.escapeHtml(f.title)}</h3>
        <pre class="formula-box">${LabSession.escapeHtml(f.formula)}</pre>
        <p class="formula-desc">${LabSession.escapeHtml(f.desc)}</p>
        <div class="formula-meta">
          <div class="formula-vars"><strong>포인트</strong> ${LabSession.escapeHtml(f.vars)}</div>
          <div class="formula-example"><strong>예제</strong> ${LabSession.escapeHtml(f.example)}</div>
        </div>
      `;
      card.querySelector(".btn-done").addEventListener("click", () => toggleDone(f.id));
      formulaGridEl.appendChild(card);
    });
  }

  document.querySelectorAll(".math-level-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.level = btn.dataset.level;
      state.grade = "all";
      document.querySelectorAll(".math-level-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderGradePills();
      renderFormulas();
    });
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderFormulas();
  });

  updateCounts();
  renderGradePills();
  renderFormulas();
})();
