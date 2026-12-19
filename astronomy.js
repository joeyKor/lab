(() => {
  "use strict";

  const id = LabSession.getActiveLabId();
  const profile = LabSession.getActiveProfile();

  const hudAvatar = document.getElementById("hud-avatar");
  const hudName = document.getElementById("hud-name");
  const hudAge = document.getElementById("hud-age");
  const currentLabIdEl = document.getElementById("current-lab-id");
  const btnLogout = document.getElementById("btn-logout");

  const doneCountEl = document.getElementById("astro-done-count");
  const totalCountEl = document.getElementById("astro-total-count");
  const starCountEl = document.getElementById("star-count");
  const formulaCountEl = document.getElementById("formula-count");
  const searchInput = document.getElementById("astro-search");
  const subfiltersEl = document.getElementById("astro-subfilters");
  const starsGridEl = document.getElementById("stars-grid");
  const formulaGridEl = document.getElementById("space-formula-grid");
  const emptyEl = document.getElementById("astro-empty");

  const tabStars = document.getElementById("astro-tab-stars");
  const tabFormulas = document.getElementById("astro-tab-formulas");

  const state = {
    tab: "stars",
    starType: "all",
    formulaTopic: "all",
    query: "",
    done: new Set(LabSession.loadAstroDone(id)),
  };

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
    starCountEl.textContent = FAMOUS_STARS.length;
    formulaCountEl.textContent = SPACE_FORMULAS.length;
    totalCountEl.textContent = FAMOUS_STARS.length + SPACE_FORMULAS.length;
    doneCountEl.textContent = state.done.size;
  }

  function toggleDone(itemId) {
    if (state.done.has(itemId)) state.done.delete(itemId);
    else state.done.add(itemId);
    if (id) {
      LabSession.saveAstroDone(id, Array.from(state.done));
    }
    updateCounts();
    renderActive();
  }

  function renderSubfilters() {
    subfiltersEl.innerHTML = "";
    const list = state.tab === "stars" ? STAR_TYPES : SPACE_FORMULA_TOPICS;
    const current = state.tab === "stars" ? state.starType : state.formulaTopic;
    list.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `grade-pill astro-pill ${current === item.id ? "active" : ""}`;
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        if (state.tab === "stars") state.starType = item.id;
        else state.formulaTopic = item.id;
        renderSubfilters();
        renderActive();
      });
      subfiltersEl.appendChild(btn);
    });
  }

  function renderStars() {
    const q = state.query.trim().toLowerCase();
    const filtered = FAMOUS_STARS.filter((s) => {
      const matchType = state.starType === "all" || s.type === state.starType;
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.constellation.toLowerCase().includes(q) ||
        s.typeLabel.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q) ||
        s.fact.toLowerCase().includes(q);
      return matchType && matchQuery;
    });

    starsGridEl.innerHTML = "";
    emptyEl.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((s) => {
      const isDone = state.done.has(s.id);
      const card = document.createElement("article");
      card.className = `panel star-card ${isDone ? "done" : ""}`;
      card.style.setProperty("--star-color", s.color);
      card.style.setProperty("--star-glow", s.glow);
      card.innerHTML = `
        <div class="star-card-top">
          <div class="star-orb-wrap">
            <div class="star-orb" aria-hidden="true"></div>
            <div>
              <h3 class="star-name">${LabSession.escapeHtml(s.name)}</h3>
              <div class="star-sub">${LabSession.escapeHtml(s.constellation)} · ${LabSession.escapeHtml(s.typeLabel)}</div>
            </div>
          </div>
          <button type="button" class="btn-done ${isDone ? "checked" : ""}" data-id="${s.id}">
            ${isDone ? "🔭 관측 완료" : "☆ 체크"}
          </button>
        </div>

        <div class="star-specs">
          <div class="spec-chip"><strong>표면 온도</strong><span>${LabSession.escapeHtml(s.temp)}</span></div>
          <div class="spec-chip"><strong>거리</strong><span>${LabSession.escapeHtml(s.distance)}</span></div>
          <div class="spec-chip"><strong>밝기</strong><span>${LabSession.escapeHtml(s.mag)}</span></div>
          <div class="spec-chip"><strong>반지름</strong><span>${LabSession.escapeHtml(s.radius)}</span></div>
        </div>

        <p class="star-desc">${LabSession.escapeHtml(s.desc)}</p>
        <div class="star-fact">✨ ${LabSession.escapeHtml(s.fact)}</div>
      `;
      card.querySelector(".btn-done").addEventListener("click", () => toggleDone(s.id));
      starsGridEl.appendChild(card);
    });
  }

  function renderSpaceFormulas() {
    const q = state.query.trim().toLowerCase();
    const filtered = SPACE_FORMULAS.filter((f) => {
      const matchTopic = state.formulaTopic === "all" || f.topic === state.formulaTopic;
      const matchQuery =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.topicLabel.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.desc.toLowerCase().includes(q) ||
        f.example.toLowerCase().includes(q);
      return matchTopic && matchQuery;
    });

    formulaGridEl.innerHTML = "";
    emptyEl.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((f) => {
      const isDone = state.done.has(f.id);
      const card = document.createElement("article");
      card.className = `panel formula-card astro-formula-card ${isDone ? "done" : ""}`;
      card.innerHTML = `
        <div class="formula-card-head">
          <div class="formula-badges">
            <span class="astro-topic-badge">${LabSession.escapeHtml(f.topicLabel)}</span>
          </div>
          <button type="button" class="btn-done ${isDone ? "checked" : ""}" data-id="${f.id}">
            ${isDone ? "⭐ 외웠어요!" : "☆ 체크"}
          </button>
        </div>
        <h3 class="formula-title">${LabSession.escapeHtml(f.title)}</h3>
        <pre class="formula-box astro-formula-box">${LabSession.escapeHtml(f.formula)}</pre>
        <p class="formula-desc">${LabSession.escapeHtml(f.desc)}</p>
        <div class="formula-meta">
          <div class="formula-vars"><strong>변수</strong> ${LabSession.escapeHtml(f.vars)}</div>
          <div class="formula-example"><strong>예시</strong> ${LabSession.escapeHtml(f.example)}</div>
        </div>
      `;
      card.querySelector(".btn-done").addEventListener("click", () => toggleDone(f.id));
      formulaGridEl.appendChild(card);
    });
  }

  function renderActive() {
    const isStars = state.tab === "stars";
    tabStars.classList.toggle("active", isStars);
    tabFormulas.classList.toggle("active", !isStars);
    starsGridEl.classList.toggle("hidden", !isStars);
    formulaGridEl.classList.toggle("hidden", isStars);
    if (isStars) renderStars();
    else renderSpaceFormulas();
  }

  tabStars.addEventListener("click", () => {
    state.tab = "stars";
    renderSubfilters();
    renderActive();
  });

  tabFormulas.addEventListener("click", () => {
    state.tab = "formulas";
    renderSubfilters();
    renderActive();
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderActive();
  });

  updateCounts();
  renderSubfilters();
  renderActive();
})();
