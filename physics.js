(() => {
  "use strict";

  const id = LabSession.getActiveLabId();
  const profile = LabSession.getActiveProfile();

  LabSession.renderHudProfile(
    {
      idEl: document.getElementById("current-lab-id"),
      nameEl: document.getElementById("hud-name"),
      ageEl: document.getElementById("hud-age"),
      avatarEl: document.getElementById("hud-avatar"),
    },
    id || "guest",
    profile
  );

  document.getElementById("btn-logout").addEventListener("click", () => {
    LabSession.clearSession();
    window.location.href = "index.html";
  });

  const doneCountEl = document.getElementById("done-count");
  const totalCountEl = document.getElementById("total-count");
  const searchInput = document.getElementById("subject-search");
  const topicPillsEl = document.getElementById("topic-pills");
  const gridEl = document.getElementById("items-grid");
  const emptyEl = document.getElementById("empty-state");

  const state = {
    topic: "all",
    query: "",
    done: new Set(LabSession.loadPhysicsDone(id)),
  };

  function updateCounts() {
    totalCountEl.textContent = PHYSICS_ITEMS.length;
    doneCountEl.textContent = state.done.size;
  }

  function renderTopics() {
    topicPillsEl.innerHTML = "";
    PHYSICS_TOPICS.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `grade-pill physics-pill ${state.topic === t.id ? "active" : ""}`;
      btn.textContent = t.label;
      btn.addEventListener("click", () => {
        state.topic = t.id;
        renderTopics();
        renderItems();
      });
      topicPillsEl.appendChild(btn);
    });
  }

  function toggleDone(itemId) {
    if (state.done.has(itemId)) state.done.delete(itemId);
    else state.done.add(itemId);
    if (id) LabSession.savePhysicsDone(id, Array.from(state.done));
    updateCounts();
    renderItems();
  }

  function renderItems() {
    const q = state.query.trim().toLowerCase();
    const filtered = PHYSICS_ITEMS.filter((item) => {
      const matchTopic = state.topic === "all" || item.topic === state.topic;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.topicLabel.toLowerCase().includes(q) ||
        item.formula.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q);
      return matchTopic && matchQuery;
    });

    gridEl.innerHTML = "";
    emptyEl.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((item) => {
      const isDone = state.done.has(item.id);
      const card = document.createElement("article");
      card.className = `panel formula-card ${isDone ? "done" : ""}`;
      card.innerHTML = `
        <div class="formula-card-head">
          <div class="formula-badges">
            <span class="subject-tag tag-physics">${LabSession.escapeHtml(item.topicLabel)}</span>
          </div>
          <button type="button" class="btn-done ${isDone ? "checked" : ""}">
            ${isDone ? "⭐ 외웠어요!" : "☆ 체크"}
          </button>
        </div>
        <h3 class="formula-title">${LabSession.escapeHtml(item.title)}</h3>
        <pre class="formula-box box-physics">${LabSession.escapeHtml(item.formula)}</pre>
        <p class="formula-desc">${LabSession.escapeHtml(item.desc)}</p>
        <div class="formula-meta">
          <div><strong>변수</strong> ${LabSession.escapeHtml(item.vars)}</div>
          <div><strong>예시</strong> ${LabSession.escapeHtml(item.example)}</div>
        </div>
      `;
      card.querySelector(".btn-done").addEventListener("click", () => toggleDone(item.id));
      gridEl.appendChild(card);
    });
  }

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderItems();
  });

  updateCounts();
  renderTopics();
  renderItems();
})();
