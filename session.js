// Shared researcher session & storage helpers across lab HTML pages
(function (global) {
  "use strict";

  const STORAGE_MEMBERS = "synthlab_members_v1";
  const STORAGE_ACTIVE = "synthlab_active_id_v1";
  const STORAGE_CHEM_PREFIX = "synthlab_log_v1_";
  const STORAGE_MATH_PREFIX = "synthlab_math_done_v1_";
  const STORAGE_ASTRO_PREFIX = "synthlab_astro_done_v1_";
  const STORAGE_PHYSICS_PREFIX = "synthlab_physics_done_v1_";
  const STORAGE_BIO_PREFIX = "synthlab_bio_done_v1_";
  const STORAGE_EARTH_PREFIX = "synthlab_earth_done_v1_";

  function loadMembers() {
    try {
      const raw = localStorage.getItem(STORAGE_MEMBERS);
      const map = raw ? JSON.parse(raw) : {};
      return map && typeof map === "object" ? map : {};
    } catch {
      return {};
    }
  }

  function saveMember(profile) {
    const members = loadMembers();
    members[profile.qrId] = profile;
    localStorage.setItem(STORAGE_MEMBERS, JSON.stringify(members));
  }

  function findMemberById(id) {
    const target = String(id || "").trim().toLowerCase();
    if (!target) return null;
    const members = loadMembers();
    if (members[target]) return members[target];
    return (
      Object.values(members).find(
        (m) => String(m.qrId || "").toLowerCase() === target
      ) || null
    );
  }

  function setActiveLabId(id) {
    const clean = String(id || "").trim().toLowerCase();
    if (clean) {
      sessionStorage.setItem(STORAGE_ACTIVE, clean);
      localStorage.setItem(STORAGE_ACTIVE, clean);
    } else {
      sessionStorage.removeItem(STORAGE_ACTIVE);
      localStorage.removeItem(STORAGE_ACTIVE);
    }
  }

  function getActiveLabId() {
    return (
      sessionStorage.getItem(STORAGE_ACTIVE) ||
      localStorage.getItem(STORAGE_ACTIVE) ||
      ""
    );
  }

  function getActiveProfile() {
    const id = getActiveLabId();
    if (!id) return null;
    return findMemberById(id);
  }

  function clearSession() {
    setActiveLabId("");
  }

  function loadChemLog(id) {
    if (!id) return [];
    try {
      const raw = localStorage.getItem(STORAGE_CHEM_PREFIX + id);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveChemLog(id, log) {
    if (!id) return;
    localStorage.setItem(STORAGE_CHEM_PREFIX + id, JSON.stringify(log));
  }

  function loadMathDone(id) {
    if (!id) return [];
    try {
      const raw = localStorage.getItem(STORAGE_MATH_PREFIX + id);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveMathDone(id, list) {
    if (!id) return;
    localStorage.setItem(STORAGE_MATH_PREFIX + id, JSON.stringify(list));
  }

  function loadAstroDone(id) {
    if (!id) return [];
    try {
      const raw = localStorage.getItem(STORAGE_ASTRO_PREFIX + id);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveAstroDone(id, list) {
    if (!id) return;
    localStorage.setItem(STORAGE_ASTRO_PREFIX + id, JSON.stringify(list));
  }

  function makeListStore(prefix) {
    return {
      load(id) {
        if (!id) return [];
        try {
          const raw = localStorage.getItem(prefix + id);
          const arr = raw ? JSON.parse(raw) : [];
          return Array.isArray(arr) ? arr : [];
        } catch {
          return [];
        }
      },
      save(id, list) {
        if (!id) return;
        localStorage.setItem(prefix + id, JSON.stringify(list));
      },
    };
  }

  const physicsStore = makeListStore(STORAGE_PHYSICS_PREFIX);
  const bioStore = makeListStore(STORAGE_BIO_PREFIX);
  const earthStore = makeListStore(STORAGE_EARTH_PREFIX);

  function calcAgeFromBirth(birthStr) {
    if (!birthStr) return null;
    const birth = new Date(birthStr + "T00:00:00");
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age -= 1;
    }
    return age >= 0 ? age : null;
  }

  function formatMemberAge(m) {
    if (!m) return "";
    const computed = m.birthDate ? calcAgeFromBirth(m.birthDate) : null;
    const age = computed !== null ? computed : m.age;
    return age !== null && age !== undefined && age !== "" ? `${age}세` : "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHudProfile(els, id, profile) {
    if (els.idEl) els.idEl.textContent = id || "-";
    if (profile && profile.name) {
      const ageLabel = formatMemberAge(profile);
      if (els.nameEl) els.nameEl.textContent = profile.name;
      if (els.ageEl) {
        els.ageEl.textContent = ageLabel ? `(${ageLabel})` : "";
        if (profile.birthDate) els.ageEl.title = `생년월일: ${profile.birthDate}`;
      }
      if (els.avatarEl) {
        if (profile.photo) {
          els.avatarEl.innerHTML = `<img src="${profile.photo}" alt="${escapeHtml(profile.name)}" />`;
        } else {
          els.avatarEl.textContent = "🧪";
        }
      }
    } else {
      if (els.nameEl) els.nameEl.textContent = "게스트";
      if (els.ageEl) els.ageEl.textContent = "";
      if (els.avatarEl) els.avatarEl.textContent = "👤";
    }
  }

  global.LabSession = {
    loadMembers,
    saveMember,
    findMemberById,
    setActiveLabId,
    getActiveLabId,
    getActiveProfile,
    clearSession,
    loadChemLog,
    saveChemLog,
    loadMathDone,
    saveMathDone,
    loadAstroDone,
    saveAstroDone,
    loadPhysicsDone: physicsStore.load,
    savePhysicsDone: physicsStore.save,
    loadBioDone: bioStore.load,
    saveBioDone: bioStore.save,
    loadEarthDone: earthStore.load,
    saveEarthDone: earthStore.save,
    calcAgeFromBirth,
    formatMemberAge,
    escapeHtml,
    renderHudProfile,
  };
})(window);
