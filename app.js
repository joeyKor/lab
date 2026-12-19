(() => {
  "use strict";

  const state = {
    labId: null,
    profile: null,
    pendingPhoto: "",
    editPendingPhoto: "",
    soundOn: true,
  };

  // DOM refs
  const gateScreen = document.getElementById("gate-screen");
  const signupScreen = document.getElementById("signup-screen");
  const hubScreen = document.getElementById("hub-screen");

  const btnGoSignup = document.getElementById("btn-go-signup");
  const btnGoLogin = document.getElementById("btn-go-login");
  const signupForm = document.getElementById("signup-form");
  const regQr = document.getElementById("reg-qr");
  const regName = document.getElementById("reg-name");
  const regBirth = document.getElementById("reg-birth");
  const regSchool = document.getElementById("reg-school");
  const regRole = document.getElementById("reg-role");
  const regPhoto = document.getElementById("reg-photo");
  const regPhotoImg = document.getElementById("reg-photo-img");
  const btnRemovePhoto = document.getElementById("btn-remove-photo");
  const btnGenQr = document.getElementById("btn-gen-qr");
  const signupMsg = document.getElementById("signup-msg");

  const qrForm = document.getElementById("qr-form");
  const qrInput = document.getElementById("qr-input");
  const loginMsg = document.getElementById("login-msg");
  const focusStatus = document.getElementById("focus-status");

  const hubHudAvatar = document.getElementById("hub-hud-avatar");
  const hubHudName = document.getElementById("hub-hud-name");
  const hubHudAge = document.getElementById("hub-hud-age");
  const hubHudId = document.getElementById("hub-hud-id");
  const btnHubLogout = document.getElementById("btn-hub-logout");
  const btnBannerLogout = document.getElementById("btn-banner-logout");

  const bannerAvatar = document.getElementById("banner-avatar");
  const bannerName = document.getElementById("banner-name");
  const bannerRole = document.getElementById("banner-role");
  const bannerSchool = document.getElementById("banner-school");
  const bannerQr = document.getElementById("banner-qr");
  const bannerBirth = document.getElementById("banner-birth");
  const bannerAge = document.getElementById("banner-age");
  const bannerJoined = document.getElementById("banner-joined");
  const bannerChemCount = document.getElementById("banner-chem-count");
  const hubChemCount = document.getElementById("hub-chem-count");
  const hubMathCount = document.getElementById("hub-math-count");
  const hubPhysicsCount = document.getElementById("hub-physics-count");
  const hubAstroCount = document.getElementById("hub-astro-count");
  const hubBioCount = document.getElementById("hub-bio-count");
  const hubEarthCount = document.getElementById("hub-earth-count");
  const toastEl = document.getElementById("toast");

  const btnEditProfile = document.getElementById("btn-edit-profile");
  const editProfileModal = document.getElementById("edit-profile-modal");
  const editProfileForm = document.getElementById("edit-profile-form");
  const editQrDisplay = document.getElementById("edit-qr-display");
  const editName = document.getElementById("edit-name");
  const editBirth = document.getElementById("edit-birth");
  const editSchool = document.getElementById("edit-school");
  const editRole = document.getElementById("edit-role");
  const editPhoto = document.getElementById("edit-photo");
  const editPhotoImg = document.getElementById("edit-photo-img");
  const btnEditRemovePhoto = document.getElementById("btn-edit-remove-photo");
  const editMsg = document.getElementById("edit-msg");

  // ========== Web Audio Synth ==========
  let audioCtx = null;
  function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.07) {
    if (!state.soundOn) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function playScanBeep() {
    playTone(880, 0.07, "triangle", 0.08);
    setTimeout(() => playTone(1320, 0.12, "triangle", 0.08), 75);
  }

  // ========== Hangul (2-Bulsik) -> Lowercase English QR Auto-Converter ==========
  const CHO_MAP = ["r", "R", "s", "e", "E", "f", "a", "q", "Q", "t", "T", "d", "w", "W", "c", "z", "x", "v", "g"];
  const JUNG_MAP = ["k", "o", "i", "O", "j", "p", "u", "P", "h", "hk", "ho", "hl", "y", "n", "nj", "np", "nl", "b", "m", "ml", "l"];
  const JONG_MAP = ["", "r", "R", "rt", "s", "sw", "sg", "e", "f", "fr", "fa", "fq", "ft", "fx", "fv", "fg", "a", "q", "qt", "t", "T", "d", "w", "c", "z", "x", "v", "g"];
  const JAMO_MAP = {
    "ㄱ": "r", "ㄲ": "R", "ㄳ": "rt", "ㄴ": "s", "ㄵ": "sw", "ㄶ": "sg", "ㄷ": "e", "ㄸ": "E",
    "ㄹ": "f", "ㄺ": "fr", "ㄻ": "fa", "ㄼ": "fq", "ㄽ": "ft", "ㄾ": "fx", "ㄿ": "fv", "ㅀ": "fg",
    "ㅁ": "a", "ㅂ": "q", "ㅃ": "Q", "ㅄ": "qt", "ㅅ": "t", "ㅆ": "T", "ㅇ": "d", "ㅈ": "w",
    "ㅉ": "W", "ㅊ": "c", "ㅋ": "z", "ㅌ": "x", "ㅍ": "v", "ㅎ": "g",
    "ㅏ": "k", "ㅐ": "o", "ㅑ": "i", "ㅒ": "O", "ㅓ": "j", "ㅔ": "p", "ㅕ": "u", "ㅖ": "P",
    "ㅗ": "h", "ㅘ": "hk", "ㅙ": "ho", "ㅚ": "hl", "ㅛ": "y", "ㅜ": "n", "ㅝ": "nj", "ㅞ": "np",
    "ㅟ": "nl", "ㅠ": "b", "ㅡ": "m", "ㅢ": "ml", "ㅣ": "l",
  };

  function hangulToEnglish(str) {
    let out = "";
    for (const ch of String(str || "")) {
      const code = ch.charCodeAt(0);
      if (code >= 0xac00 && code <= 0xd7a3) {
        const s = code - 0xac00;
        const cho = Math.floor(s / 588);
        const jung = Math.floor((s % 588) / 28);
        const jong = s % 28;
        out += CHO_MAP[cho] + JUNG_MAP[jung] + JONG_MAP[jong];
      } else if (JAMO_MAP[ch]) {
        out += JAMO_MAP[ch];
      } else {
        out += ch;
      }
    }
    return out.replace(/[^A-Za-z0-9\-_]/g, "").toLowerCase();
  }

  function bindEnglishQrInput(inputEl) {
    const enforce = () => {
      const cleaned = hangulToEnglish(inputEl.value);
      if (inputEl.value !== cleaned) inputEl.value = cleaned;
    };
    inputEl.addEventListener("input", (e) => {
      if (!e.isComposing) enforce();
    });
    inputEl.addEventListener("compositionend", enforce);
  }

  bindEnglishQrInput(qrInput);
  bindEnglishQrInput(regQr);

  // ========== Toast Helper ==========
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  // ========== Page Navigation ==========
  function showPage(page) {
    gateScreen.classList.toggle("active", page === "login");
    signupScreen.classList.toggle("active", page === "signup");
    hubScreen.classList.toggle("active", page === "hub");
    signupMsg.classList.add("hidden");
    loginMsg.classList.add("hidden");

    setTimeout(() => {
      if (page === "login") qrInput.focus();
      else if (page === "signup") regQr.focus();
    }, 30);
  }

  function showSignupError(msg) {
    signupMsg.textContent = msg;
    signupMsg.classList.remove("hidden");
  }

  function showLoginError(msg) {
    loginMsg.textContent = msg;
    loginMsg.classList.remove("hidden");
  }

  // ========== Photo Upload ==========
  function setPendingPhoto(dataUrl) {
    state.pendingPhoto = dataUrl || "";
    if (state.pendingPhoto) {
      regPhotoImg.src = state.pendingPhoto;
      regPhotoImg.classList.remove("hidden");
      btnRemovePhoto.classList.remove("hidden");
    } else {
      regPhotoImg.removeAttribute("src");
      regPhotoImg.classList.add("hidden");
      btnRemovePhoto.classList.add("hidden");
      regPhoto.value = "";
    }
  }

  function resizeImageToDataUrl(file, maxSize = 240) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read failed"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("image failed"));
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ========== Hub Profile & Stats ==========
  function updateHubUI(id, profile) {
    LabSession.renderHudProfile(
      { idEl: hubHudId, nameEl: hubHudName, ageEl: hubHudAge, avatarEl: hubHudAvatar },
      id,
      profile
    );
    bannerQr.textContent = id;

    if (profile && profile.name) {
      const ageLabel = LabSession.formatMemberAge(profile);
      bannerName.textContent = profile.name;
      bannerAvatar.innerHTML = profile.photo
        ? `<img src="${profile.photo}" alt="${LabSession.escapeHtml(profile.name)}" />`
        : "🧪";
      if (profile.role) {
        bannerRole.textContent = profile.role;
        bannerRole.classList.remove("hidden");
      } else {
        bannerRole.textContent = "";
        bannerRole.classList.add("hidden");
      }
      bannerSchool.textContent = profile.school || "미등록";
      bannerBirth.textContent = profile.birthDate || "미등록";
      bannerAge.textContent = ageLabel || "미등록";
      if (profile.createdAt) {
        const d = new Date(profile.createdAt);
        bannerJoined.textContent = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      } else {
        bannerJoined.textContent = "등록 완료";
      }
    } else {
      bannerName.textContent = "게스트 연구원";
      bannerAvatar.textContent = "👤";
      bannerRole.textContent = "";
      bannerRole.classList.add("hidden");
      bannerSchool.textContent = "미등록";
      bannerBirth.textContent = "미등록";
      bannerAge.textContent = "미등록";
      bannerJoined.textContent = "게스트 모드";
    }

    const chemCount = LabSession.loadChemLog(id).length;
    const mathCount = LabSession.loadMathDone(id).length;
    const physicsCount = LabSession.loadPhysicsDone(id).length;
    const astroCount = LabSession.loadAstroDone(id).length;
    const bioCount = LabSession.loadBioDone(id).length;
    const earthCount = LabSession.loadEarthDone(id).length;
    bannerChemCount.textContent = `${chemCount}건`;
    hubChemCount.textContent = chemCount;
    if (hubMathCount) hubMathCount.textContent = mathCount;
    if (hubPhysicsCount) hubPhysicsCount.textContent = physicsCount;
    if (hubAstroCount) hubAstroCount.textContent = astroCount;
    if (hubBioCount) hubBioCount.textContent = bioCount;
    if (hubEarthCount) hubEarthCount.textContent = earthCount;
  }

  function enterHub(rawId, profileOverride = null) {
    const id = hangulToEnglish(rawId);
    if (!id) {
      qrInput.focus();
      return;
    }
    const profile = profileOverride || LabSession.findMemberById(id) || null;
    if (profile) {
      profile.lastLogin = Date.now();
      LabSession.saveMember(profile);
    }

    LabSession.setActiveLabId(id);
    state.labId = id;
    state.profile = profile;

    updateHubUI(id, profile);
    showPage("hub");
    window.history.replaceState(null, "", "#hub");
  }

  function logout() {
    LabSession.clearSession();
    state.labId = null;
    state.profile = null;
    qrInput.value = "";
    window.history.replaceState(null, "", window.location.pathname);
    showPage("login");
  }

  // ========== Events ==========
  btnGoSignup.addEventListener("click", () => showPage("signup"));
  btnGoLogin.addEventListener("click", () => showPage("login"));
  btnHubLogout.addEventListener("click", logout);
  btnBannerLogout.addEventListener("click", logout);

  btnGenQr.addEventListener("click", () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    regQr.value = `lab-${num}`;
    regName.focus();
  });

  regPhoto.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 240);
      setPendingPhoto(dataUrl);
      signupMsg.classList.add("hidden");
    } catch {
      showSignupError("이미지 파일을 불러오지 못했습니다. 다른 사진으로 시도해 주세요.");
    }
  });

  btnRemovePhoto.addEventListener("click", () => setPendingPhoto(""));

  const todayIso = new Date().toISOString().slice(0, 10);
  regBirth.max = todayIso;
  regBirth.addEventListener("click", () => {
    if (typeof regBirth.showPicker === "function") {
      try {
        regBirth.showPicker();
      } catch {
        // ignore
      }
    }
  });

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const qrId = hangulToEnglish(regQr.value);
    regQr.value = qrId;
    const name = regName.value.trim();
    const birthDate = regBirth.value;
    const school = regSchool.value.trim();
    const role = regRole.value.trim();

    if (!qrId) {
      showSignupError("QR 코드 아이디를 입력하거나 자동 생성해 주세요.");
      regQr.focus();
      return;
    }
    if (!name) {
      showSignupError("이름을 입력해 주세요.");
      regName.focus();
      return;
    }
    const age = LabSession.calcAgeFromBirth(birthDate);
    if (!birthDate || age === null || age > 120) {
      showSignupError("올바른 생년월일을 캘린더에서 선택해 주세요.");
      regBirth.focus();
      return;
    }

    const profile = {
      qrId,
      name,
      birthDate,
      age,
      school,
      role,
      photo: state.pendingPhoto || "",
      createdAt: Date.now(),
      lastLogin: Date.now(),
    };
    LabSession.saveMember(profile);

    regQr.value = "";
    regName.value = "";
    regBirth.value = "";
    regSchool.value = "";
    regRole.value = "";
    setPendingPhoto("");

    playScanBeep();
    enterHub(qrId, profile);
  });

  qrForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = hangulToEnglish(qrInput.value);
    qrInput.value = id;
    if (!id) {
      showLoginError("QR 코드 아이디를 입력해 주세요.");
      qrInput.focus();
      return;
    }
    const member = LabSession.findMemberById(id);
    if (member) {
      loginMsg.classList.add("hidden");
      playScanBeep();
      enterHub(id, member);
    } else {
      playTone(220, 0.14, "sawtooth", 0.05);
      showLoginError(`"${id}"는 등록되지 않은 QR 코드 아이디입니다. 다시 확인하거나 아래 회원가입을 눌러 주세요.`);
      qrInput.select();
      qrInput.focus();
    }
  });

  qrInput.addEventListener("input", () => loginMsg.classList.add("hidden"));

  qrInput.addEventListener("focus", () => {
    focusStatus.textContent = "● 입력 대기 중";
    focusStatus.classList.remove("blurred");
  });

  qrInput.addEventListener("blur", () => {
    focusStatus.textContent = "○ 포커스 해제됨 (클릭하여 재활성)";
    focusStatus.classList.add("blurred");
  });

  // Sector routing to separate HTML files per lab
  const SECTOR_PAGES = {
    chemistry: "chemistry.html",
    math: "math.html",
    physics: "physics.html",
    astronomy: "astronomy.html",
    biology: "biology.html",
    earth: "earth.html",
  };
  const SECTOR_NAMES = {};

  document.querySelectorAll(".sector-card").forEach((card) => {
    card.addEventListener("click", () => {
      const sector = card.dataset.sector;
      if (SECTOR_PAGES[sector]) {
        window.location.href = SECTOR_PAGES[sector];
      } else {
        playTone(420, 0.08, "sine", 0.05);
        showToast(`${SECTOR_NAMES[sector] || "해당 연구실"}은 현재 준비 중입니다. 곧 오픈됩니다!`);
      }
    });
  });

  // ========== Edit Profile Modal ==========
  function setEditPhoto(dataUrl) {
    state.editPendingPhoto = dataUrl || "";
    if (state.editPendingPhoto) {
      editPhotoImg.src = state.editPendingPhoto;
      editPhotoImg.classList.remove("hidden");
      btnEditRemovePhoto.classList.remove("hidden");
    } else {
      editPhotoImg.removeAttribute("src");
      editPhotoImg.classList.add("hidden");
      btnEditRemovePhoto.classList.add("hidden");
      editPhoto.value = "";
    }
  }

  function openEditProfile() {
    if (!state.labId) return;
    const p = state.profile || {};
    editQrDisplay.textContent = state.labId;
    editName.value = p.name || "";
    editBirth.value = p.birthDate || "";
    editBirth.max = todayIso;
    editSchool.value = p.school || "";
    editRole.value = p.role || "";
    setEditPhoto(p.photo || "");
    editMsg.classList.add("hidden");
    editProfileModal.classList.remove("hidden");
    setTimeout(() => editName.focus(), 40);
  }

  function closeEditProfile() {
    editProfileModal.classList.add("hidden");
  }

  btnEditProfile.addEventListener("click", openEditProfile);

  document.querySelectorAll("[data-close='edit-profile-modal']").forEach((el) => {
    el.addEventListener("click", closeEditProfile);
  });

  editBirth.addEventListener("click", () => {
    if (typeof editBirth.showPicker === "function") {
      try {
        editBirth.showPicker();
      } catch {
        // ignore
      }
    }
  });

  editPhoto.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 240);
      setEditPhoto(dataUrl);
      editMsg.classList.add("hidden");
    } catch {
      editMsg.textContent = "이미지 파일을 불러오지 못했습니다.";
      editMsg.classList.remove("hidden");
    }
  });

  btnEditRemovePhoto.addEventListener("click", () => setEditPhoto(""));

  editProfileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = editName.value.trim();
    const birthDate = editBirth.value;
    const school = editSchool.value.trim();
    const role = editRole.value.trim();

    if (!name) {
      editMsg.textContent = "이름을 입력해 주세요.";
      editMsg.classList.remove("hidden");
      editName.focus();
      return;
    }
    const age = LabSession.calcAgeFromBirth(birthDate);
    if (!birthDate || age === null || age > 120) {
      editMsg.textContent = "올바른 생년월일을 선택해 주세요.";
      editMsg.classList.remove("hidden");
      editBirth.focus();
      return;
    }

    const updated = {
      ...(state.profile || {}),
      qrId: state.labId,
      name,
      birthDate,
      age,
      school,
      role,
      photo: state.editPendingPhoto || "",
      createdAt: (state.profile && state.profile.createdAt) || Date.now(),
      lastLogin: Date.now(),
    };
    LabSession.saveMember(updated);
    state.profile = updated;
    updateHubUI(state.labId, updated);
    closeEditProfile();
    showToast("회원정보가 저장되었습니다!");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !editProfileModal.classList.contains("hidden")) {
      closeEditProfile();
    }
  });

  // ========== Boot ==========
  const activeId = LabSession.getActiveLabId();
  if (window.location.hash === "#hub" && activeId) {
    enterHub(activeId);
  } else {
    showPage("login");
  }
})();
