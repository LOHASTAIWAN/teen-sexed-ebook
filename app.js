/* ==========================================================================
   青春期談談性｜互動電子書 × Threads 動態角色討論 主程式 (app.js v11)
   - 嚴格學生本人登入門禁（九年級 301–312）與 100% 班級隔離
   - 各單元 Threads 討論預設全部關閉，教師可逐單元簡易一鍵開關
   - 極致華麗彩虹泡泡（認同）／彩虹火焰（炎上）特效 ＋ 四種排序
   - 教師專屬：所有班級即時紀錄彙整與 Google Sheets / Google Docs 轉換中心
   ========================================================================== */

(function () {
  const ROLES = [
    {
      id: "boy",
      name: "男生",
      sub: "街頭工裝潮男",
      chipClass: "boy",
      placeholder: "以「男生」的視角說說你的真實想法..."
    },
    {
      id: "girl",
      name: "女生",
      sub: "韓系甜酷少女",
      chipClass: "girl",
      placeholder: "以「女生」的視角說說你的真實想法..."
    },
    {
      id: "dad",
      name: "爸爸",
      sub: "都會開明潮爸",
      chipClass: "dad",
      placeholder: "如果站在「爸爸」的角度，你會怎麼看這件事？"
    },
    {
      id: "mom",
      name: "媽媽",
      sub: "質感時尚潮媽",
      chipClass: "mom",
      placeholder: "如果站在「媽媽」的角度，你會怎麼想或怎麼回應？"
    },
    {
      id: "passerby",
      name: "路人",
      sub: "珍奶滑手機路人",
      chipClass: "passerby",
      placeholder: "以「路人」的角度留一句最真實的觀察..."
    }
  ];

  const SORT_OPTIONS = [
    { id: "latest", label: "🕒 最新發布" },
    { id: "likes", label: "🌈 認同最多" },
    { id: "anger", label: "🔥 炎上最熱" },
    { id: "total", label: "⚡ 互動最旺" }
  ];

  const EMBER_COLORS = ["#ff2e63", "#ff8c00", "#ffe600", "#00f59b", "#00c3ff", "#c026d3", "#f472b6"];
  const SPARKLE_ICONS = ["✨", "⭐", "💎", "🌈", "🫧", "💖"];

  function getRoleMeta(id) {
    const norm = id === "parent" ? "dad" : id;
    return ROLES.find((r) => r.id === norm) || ROLES[4];
  }

  function renderCuteAvatar(roleId, sizeClass = "") {
    const norm = roleId === "parent" ? "dad" : roleId;
    const safeRole = ["boy", "girl", "dad", "mom", "passerby"].includes(norm) ? norm : "passerby";
    const meta = getRoleMeta(safeRole);
    return `<span class="cute-avatar role-stage-${safeRole} ${sizeClass}" aria-hidden="true">
      <picture>
        <source srcset="assets/roles/${safeRole}.webp?v=20261219-v10" type="image/webp" />
        <img class="role-standee-img" src="assets/roles/${safeRole}.png?v=20261219-v10" alt="${meta.name}" loading="lazy" decoding="async" />
      </picture>
    </span>`;
  }

  // ==================== 狀態管理 ====================
  const allUnits = window.SEXED_ALL_UNITS || [];
  let currentUnitId = allUnits[0] ? allUnits[0].id : "c3-u01";
  let currentPromptKey = "t1";
  let selectedRoleId = "girl";
  let sortBy = "latest"; // "latest" | "likes" | "anger" | "total"
  let activeViewTab = "ebook"; // "ebook" | "threads"
  let tocFilter = "all"; // "all" | "1" | "2" | "open"
  let tocSearchText = "";
  let currentTopicData = { posts: {}, reactions: {}, rev: { v: 0 } };
  let lastSubmitAt = 0;
  let lastExtAskAt = 0;
  let extQaCache = {};
  let lastExportBundle = { records: [], byClassCount: {}, fetchedAt: 0 };
  let lastExtQaBundle = { records: [], fetchedAt: 0 };
  let lastLoadedUnitIds = [];
  let lastLoadedClassCodes = [];
  let recordsTab = "records"; // "records" | "units" | "aiqa"
  let recordsSelectedClass = "all";
  let recordsRoleFilter = "all";

  function getOwnGenderRoleId(user) {
    if (!user || user.isTeacher) return null;
    if (user.gender === "男") return "boy";
    if (user.gender === "女") return "girl";
    return null;
  }

  function hasStudentPostedOwnGender(user, realPosts) {
    const ownRole = getOwnGenderRoleId(user);
    if (!ownRole) return true;
    const myKey = `${user.classCode}_${user.seat}_${user.studentId}`;
    return (realPosts || []).some((p) => {
      if (!p || p.isSeed || p.isTeacher) return false;
      const sameAuthor = p.authorKey === myKey
        || (String(p.classCode) === String(user.classCode) && String(p.seat) === String(user.seat) && String(p.name) === String(user.name));
      return sameAuthor && p.roleId === ownRole;
    });
  }

  function getRoleLockState(user, realPosts) {
    const ownRoleId = getOwnGenderRoleId(user);
    if (!ownRoleId) return { locked: false, ownRoleId: null, ownRoleMeta: null };
    const posted = hasStudentPostedOwnGender(user, realPosts);
    return {
      locked: !posted,
      ownRoleId,
      ownRoleMeta: getRoleMeta(ownRoleId)
    };
  }

  function getCurrentUnitRealPosts() {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const isTeacher = window.isTeacherUser && window.isTeacherUser();
    const postsMap = (currentTopicData && currentTopicData.posts) || {};
    return Object.values(postsMap).filter((p) => {
      if (!p || typeof p !== "object") return false;
      if (!user || isTeacher) return true;
      return !p.classCode || String(p.classCode) === String(user.classCode) || Boolean(p.isTeacher);
    });
  }

  function getUnitIndex(unitId) {
    return allUnits.findIndex((u) => u.id === unitId);
  }

  function getUnitById(unitId) {
    return allUnits.find((u) => u.id === unitId) || allUnits[0];
  }

  function isUnitAllowedForUser(unitId) {
    if (window.isTeacherUser && window.isTeacherUser()) return true;
    const cfg = window.SexEdCloud.getCourseConfig();
    const startIdx = Math.max(0, getUnitIndex(cfg.startUnitId || "c3-u01"));
    const targetIdx = getUnitIndex(unitId);
    if (targetIdx < 0) return false;
    const targetUnit = allUnits[targetIdx];
    if (cfg.accessMode === "all") return true;
    if (cfg.accessMode === "lesson1") return targetUnit && targetUnit.chapterId === "ch3";
    if (cfg.accessMode === "lesson2") return targetUnit && targetUnit.chapterId === "ch4";
    if (cfg.accessMode === "single") return targetIdx === startIdx;
    return targetIdx >= startIdx;
  }

  function ensureAllowedUnit() {
    const cfg = window.SexEdCloud.getCourseConfig();
    if (!isUnitAllowedForUser(currentUnitId)) {
      if (cfg.accessMode === "lesson2") {
        const startU = getUnitById(cfg.startUnitId);
        currentUnitId = (startU && startU.chapterId === "ch4") ? startU.id : "c4-u01";
      } else if (cfg.accessMode === "lesson1") {
        const startU = getUnitById(cfg.startUnitId);
        currentUnitId = (startU && startU.chapterId === "ch3") ? startU.id : "c3-u01";
      } else {
        currentUnitId = cfg.startUnitId || (allUnits[0] && allUnits[0].id) || "c3-u01";
      }
      currentPromptKey = "t1";
    }
  }

  // ==================== 工具函式 ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
  }
  window.showToast = showToast;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatTime(ts) {
    if (!ts) return "剛剛";
    const d = new Date(Number(ts));
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function formatDateTime(ts) {
    if (!ts) return "";
    const d = new Date(Number(ts));
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  // ==================== 串文排序核心引擎 ====================
  function computePostCounts(postId, rxMap) {
    const postRx = (rxMap && rxMap[postId]) || {};
    const vals = Object.values(postRx);
    const likes = vals.filter((x) => x && x.type === "likes").length;
    const anger = vals.filter((x) => x && x.type === "anger").length;
    return { likes, anger, total: likes + anger, postRx };
  }

  function sortPostsList(posts, rxMap, mode) {
    const list = posts.map((p) => ({
      ...p,
      _counts: computePostCounts(p.id, rxMap)
    }));

    list.sort((a, b) => {
      if (mode === "likes") {
        return (b._counts.likes - a._counts.likes)
          || (b._counts.total - a._counts.total)
          || ((Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      }
      if (mode === "anger") {
        return (b._counts.anger - a._counts.anger)
          || (b._counts.total - a._counts.total)
          || ((Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      }
      if (mode === "total") {
        return (b._counts.total - a._counts.total)
          || (b._counts.likes - a._counts.likes)
          || ((Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      }
      // "latest": 真實同學最新發言置頂，情境熱議串接續於後
      if (Boolean(a.isSeed) !== Boolean(b.isSeed)) return a.isSeed ? 1 : -1;
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

    return list;
  }

  // ==================== 🌈 極致彩虹泡泡 & 🔥 極致彩虹火焰特效引擎 ====================
  function triggerPostEffect(postId, type) {
    const safeSel = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(postId) : String(postId).replace(/"/g, '\\"');
    const card = document.querySelector(`.thread-card[data-post-id="${safeSel}"]`);
    if (!card) return;
    let layer = card.querySelector(".fx-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "fx-layer";
      card.appendChild(layer);
    }

    if (type === "likes") {
      // 🌈 認同：全息 3D 彩虹肥皂泡盛宴 + 七彩星芒 + 浮動炫彩橫幅
      card.classList.remove("fx-rainbow-bubble-glow");
      void card.offsetWidth;
      card.classList.add("fx-rainbow-bubble-glow");

      const banner = document.createElement("div");
      banner.className = "fx-float-banner bubble";
      banner.textContent = "✨ +1 🌈 彩虹泡泡認同爆表！";
      layer.appendChild(banner);
      setTimeout(() => banner.remove(), 1700);

      for (let i = 0; i < 26; i++) {
        const b = document.createElement("span");
        b.className = "rainbow-bubble";
        const sz = 12 + Math.random() * 28;
        b.style.width = `${sz}px`;
        b.style.height = `${sz}px`;
        b.style.left = `${4 + Math.random() * 88}%`;
        b.style.setProperty("--dx", `${(Math.random() - 0.5) * 96}px`);
        b.style.setProperty("--dur", `${1.35 + Math.random() * 0.85}s`);
        b.style.animationDelay = `${Math.random() * 0.38}s`;
        layer.appendChild(b);
        setTimeout(() => b.remove(), 2700);
      }

      for (let i = 0; i < 18; i++) {
        const sp = document.createElement("span");
        sp.className = "rainbow-sparkle";
        sp.textContent = SPARKLE_ICONS[i % SPARKLE_ICONS.length];
        sp.style.left = `${8 + Math.random() * 84}%`;
        sp.style.setProperty("--sz", `${12 + Math.random() * 11}px`);
        sp.style.setProperty("--dx", `${(Math.random() - 0.5) * 140}px`);
        sp.style.setProperty("--dy", `${-75 - Math.random() * 115}px`);
        sp.style.setProperty("--dur", `${1.05 + Math.random() * 0.65}s`);
        sp.style.animationDelay = `${Math.random() * 0.35}s`;
        layer.appendChild(sp);
        setTimeout(() => sp.remove(), 2200);
      }
    } else if (type === "anger") {
      // 🔥 炎上：霓虹七彩烈焰衝擊波 + 24 朵三層火舌 + 24 顆高速飛舞火星 + 炫彩橫幅
      card.classList.remove("fx-rainbow-flame-glow");
      void card.offsetWidth;
      card.classList.add("fx-rainbow-flame-glow");

      const wave = document.createElement("span");
      wave.className = "fx-shockwave";
      layer.appendChild(wave);
      setTimeout(() => wave.remove(), 1050);

      const banner = document.createElement("div");
      banner.className = "fx-float-banner flame";
      banner.textContent = "⚡🔥 彩虹烈焰炎上熱燒中！";
      layer.appendChild(banner);
      setTimeout(() => banner.remove(), 1700);

      for (let i = 0; i < 24; i++) {
        const f = document.createElement("span");
        f.className = "rainbow-flame";
        const sz = 18 + Math.random() * 24;
        f.style.setProperty("--sz", `${sz}px`);
        f.style.left = `${2 + Math.random() * 90}%`;
        f.style.setProperty("--dx", `${(Math.random() - 0.5) * 84}px`);
        f.style.setProperty("--dur", `${1.15 + Math.random() * 0.65}s`);
        f.style.animationDelay = `${Math.random() * 0.32}s`;
        layer.appendChild(f);
        setTimeout(() => f.remove(), 2300);
      }

      for (let i = 0; i < 24; i++) {
        const em = document.createElement("span");
        em.className = "rainbow-ember";
        em.style.left = `${6 + Math.random() * 88}%`;
        em.style.setProperty("--sz", `${5 + Math.random() * 6}px`);
        em.style.setProperty("--col", EMBER_COLORS[i % EMBER_COLORS.length]);
        em.style.setProperty("--dx", `${(Math.random() - 0.5) * 150}px`);
        em.style.setProperty("--dur", `${1.1 + Math.random() * 0.8}s`);
        em.style.animationDelay = `${Math.random() * 0.3}s`;
        layer.appendChild(em);
        setTimeout(() => em.remove(), 2400);
      }
    }
  }

  // ==================== 渲染目錄 ====================
  function renderToc() {
    const container = document.getElementById("tocContent");
    if (!container) return;
    const cfg = window.SexEdCloud.getCourseConfig();
    const kw = tocSearchText.trim().toLowerCase();

    document.querySelectorAll(".toc-filter-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === tocFilter);
    });

    let html = "";
    (window.SEXED_BOOK.chapters || []).forEach((ch) => {
      if ((tocFilter === "1" || tocFilter === "2") && String(ch.lesson) !== tocFilter) return;
      const units = ch.units.filter((u) => {
        if (tocFilter === "open" && !window.SexEdCloud.isUnitThreadsEnabled(u.id)) return false;
        if (!kw) return true;
        return (u.title + u.tag + u.pages + u.lead).toLowerCase().includes(kw);
      });
      if (!units.length) return;

      html += `
        <div class="toc-chapter-block">
          <div class="toc-chapter-head">
            <div>
              <span class="toc-chapter-badge">${escapeHtml(ch.badge)} · ${units.length} 單元</span>
              <div class="toc-chapter-name">${escapeHtml(ch.title)}</div>
            </div>
          </div>
          <div class="toc-unit-list">
            ${units.map((u) => {
              const allowed = isUnitAllowedForUser(u.id);
              const active = u.id === currentUnitId;
              const isStart = u.id === cfg.startUnitId;
              const threadsOn = window.SexEdCloud.isUnitThreadsEnabled(u.id);
              return `
                <button type="button"
                  class="toc-unit-btn ${active ? "active" : ""} ${allowed ? "" : "locked"}"
                  onclick="selectUnit('${u.id}')">
                  <span class="toc-unit-num">${u.number}</span>
                  <span style="flex:1;min-width:0;">
                    ${allowed ? "" : "🔒 "}${escapeHtml(u.title)}${isStart ? `<span class="toc-start-tag">起點</span>` : ""}
                  </span>
                  ${threadsOn ? `<span class="toc-open-dot" title="本單元 Threads 討論開放中">💬</span>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    });

    const emptyMsg = tocFilter === "open"
      ? "目前尚無開放中的討論單元，請等候老師開啟。"
      : "找不到符合的單元";
    container.innerHTML = html || `<p style="color:var(--ink-muted);font-size:0.84rem;text-align:center;padding:12px 6px;">${emptyMsg}</p>`;
  }

  window.setTocFilter = function (filter) {
    tocFilter = ["all", "1", "2", "open"].includes(filter) ? filter : "all";
    renderToc();
  };

  // ==================== 隨行極簡導覽列（單元選擇 ＋ 電子書／Threads 雙分頁） ====================
  function getCurrentRealPostCount() {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const isTeacher = window.isTeacherUser && window.isTeacherUser();
    const postsMap = (currentTopicData && currentTopicData.posts) || {};
    return Object.values(postsMap).filter((p) => {
      if (!p || typeof p !== "object") return false;
      if (!user || isTeacher) return true;
      return !p.classCode || String(p.classCode) === String(user.classCode) || Boolean(p.isTeacher);
    }).length;
  }

  function applyViewVisibility() {
    const paper = document.getElementById("ebookPaper");
    const panel = document.getElementById("threadsPanel");
    if (paper) paper.classList.toggle("view-hidden", activeViewTab !== "ebook");
    if (panel) panel.classList.toggle("view-hidden", activeViewTab !== "threads");
  }

  function renderQuickFocusBar() {
    const nav = document.getElementById("quickFocusBar");
    if (!nav) return;
    const unit = getUnitById(currentUnitId);
    const idx = unit ? getUnitIndex(unit.id) : 0;
    const prevUnit = idx > 0 ? allUnits[idx - 1] : null;
    const nextUnit = idx < allUnits.length - 1 ? allUnits[idx + 1] : null;
    const canPrev = prevUnit && isUnitAllowedForUser(prevUnit.id);
    const canNext = nextUnit && isUnitAllowedForUser(nextUnit.id);
    const unitThreadsOn = unit ? window.SexEdCloud.isUnitThreadsEnabled(unit.id) : false;
    const postCount = getCurrentRealPostCount();

    nav.innerHTML = `
      <div class="unit-quick-nav">
        <button type="button" class="unit-step-btn" title="上一單元" ${canPrev ? `onclick="selectUnit('${prevUnit.id}')"` : "disabled"}>◀</button>
        <button type="button" class="unit-picker-btn" onclick="toggleTocDrawer()" title="點擊展開單元目錄快速切換">
          <span class="unit-picker-label">
            📚 ${unit ? `${escapeHtml(unit.chapterBadge)}·${escapeHtml(unit.number)} ${escapeHtml(unit.title)}` : "選擇單元"}
          </span>
          <span class="unit-picker-caret">${idx + 1}/${allUnits.length} ▾</span>
        </button>
        <button type="button" class="unit-step-btn" title="下一單元" ${canNext ? `onclick="selectUnit('${nextUnit.id}')"` : "disabled"}>▶</button>
      </div>
      <div class="focus-tab-group" role="tablist" aria-label="檢視模式切換">
        <button type="button" role="tab" aria-selected="${activeViewTab === "ebook"}" class="focus-tab-btn ${activeViewTab === "ebook" ? "active" : ""}" onclick="switchViewTab('ebook')">
          📖 電子書
        </button>
        <button type="button" role="tab" aria-selected="${activeViewTab === "threads"}" class="focus-tab-btn ${activeViewTab === "threads" ? "active" : ""}" onclick="switchViewTab('threads')">
          <span class="tab-status-dot ${unitThreadsOn ? "open" : ""}" aria-hidden="true"></span>
          💬 討論區
          <span class="tab-count-chip">${postCount}</span>
        </button>
      </div>
    `;
    applyViewVisibility();
  }

  window.switchViewTab = function (tab, shouldScroll = true) {
    activeViewTab = tab === "threads" ? "threads" : "ebook";
    renderQuickFocusBar();
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  window.switchLesson = function (lessonNum) {
    const target = allUnits.find((u) => u.lesson === lessonNum && isUnitAllowedForUser(u.id));
    if (!target) {
      showToast(`🔒 老師目前尚未開放第${lessonNum === 1 ? "一" : "二"}節課喔！`);
      return;
    }
    window.selectUnit(target.id);
  };

  // ==================== 渲染電子書閱讀頁 ====================
  function renderReader() {
    renderQuickFocusBar();
    updateHeaderAuthUI();
    const unit = getUnitById(currentUnitId);
    if (!unit) return;
    const idx = getUnitIndex(unit.id);
    const pct = Math.round(((idx + 1) / allUnits.length) * 100);
    const bar = document.getElementById("readingProgressBar");
    if (bar) bar.style.width = `${pct}%`;

    const prevUnit = idx > 0 ? allUnits[idx - 1] : null;
    const nextUnit = idx < allUnits.length - 1 ? allUnits[idx + 1] : null;
    const canPrev = prevUnit && isUnitAllowedForUser(prevUnit.id);
    const canNext = nextUnit && isUnitAllowedForUser(nextUnit.id);
    const unitThreadsOn = window.SexEdCloud.isUnitThreadsEnabled(unit.id);

    const paper = document.getElementById("ebookPaper");
    if (!paper) return;

    paper.innerHTML = `
      <div class="ebook-meta-row">
        <div class="ebook-badges">
          <span class="badge-pill badge-chapter">${escapeHtml(unit.chapterBadge)} · 單元 ${escapeHtml(unit.number)}</span>
          <span class="badge-pill badge-page">原書 ${escapeHtml(unit.pages)}</span>
          <span class="badge-pill badge-topic">#${escapeHtml(unit.tag)}</span>
        </div>
        <span style="font-size:0.8rem;font-weight:800;color:var(--ink-muted);">第 ${idx + 1} / ${allUnits.length} 單元</span>
      </div>

      <h2 class="ebook-title">${escapeHtml(unit.title)}</h2>
      <p class="ebook-lead">${escapeHtml(unit.lead)}</p>

      <blockquote class="ebook-quote-card">
        ✨ ${escapeHtml(unit.quote)}
      </blockquote>

      ${(unit.sections || []).map((sec, sIdx) => `
        <section class="ebook-section">
          <h3><span>${["📘", "💡", "🛡️", "🌱"][sIdx % 4]}</span>${escapeHtml(sec.heading)}</h3>
          <p>${escapeHtml(sec.body)}</p>
        </section>
      `).join("")}

      <div class="takeaway-box">
        <div class="takeaway-title">📌 本單元核心筆記</div>
        <ul class="takeaway-list">
          ${(unit.keyTakeaways || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
      </div>

      ${unit.dialogueTip ? `<div class="dialogue-tip-box">${escapeHtml(unit.dialogueTip)}</div>` : ""}

      ${renderExtensionTopicsHtml(unit)}

      <div class="ebook-pager">
        <button type="button" class="btn" ${canPrev ? `onclick="selectUnit('${prevUnit.id}')"` : "disabled style='opacity:0.45;cursor:not-allowed;'"}>
          ◀ 上一單元${prevUnit ? `：${escapeHtml(prevUnit.title.slice(0, 10))}…` : ""}
        </button>
        <button type="button" class="btn btn-primary" onclick="switchViewTab('threads')">
          ${unitThreadsOn ? "💬 前往本單元 Threads 討論 →" : "💬 查看討論區狀態 →"}
        </button>
        <button type="button" class="btn" ${canNext ? `onclick="selectUnit('${nextUnit.id}')"` : "disabled style='opacity:0.45;cursor:not-allowed;'"}>
          下一單元${nextUnit ? `：${escapeHtml(nextUnit.title.slice(0, 10))}…` : ""} ▶
        </button>
      </div>
    `;

    loadUnitExtQaFeeds(unit.id);
  }

  // ==================== 延伸話題劇場 × 羊咩咩統一回答 × Gemini 即時提問 ====================
  function renderExtensionTopicsHtml(unit) {
    const extList = (window.SEXED_EXT_MAP && window.SEXED_EXT_MAP[unit.id]) || [];
    if (!extList.length) return "";
    const aiCfg = window.SexEdGemini ? window.SexEdGemini.getEffectiveAiConfig() : { enabled: false, model: "gemini-3.5-flash-lite" };
    const aiBadgeHtml = aiCfg.enabled
      ? `<span class="ext-ai-badge">✨ 羊咩咩 AI 已開放（${escapeHtml(aiCfg.model)}）</span>`
      : (aiCfg.hasCredential
          ? `<span class="ext-ai-badge warn">⏳ 今日待老師點一下「同意啟用羊咩咩」即刻開放</span>`
          : `<span class="ext-ai-badge warn">⏳ 首次使用待老師一次綁定 Gemini API</span>`);

    const sheepPickerHtml = window.SheepTeacherFX ? window.SheepTeacherFX.renderSheepStylePickerHtml() : "";
    const curSheep = window.SheepTeacherFX ? window.SheepTeacherFX.getSelectedSheepStyle() : { shortName: "珍咩", emote: "🧋✨" };

    return `
      <section class="ext-topics-wrap" id="extTopicsSection" aria-label="延伸痛點話題與羊咩咩解答">
        <div class="ext-section-header">
          <div>
            <h3 class="ext-section-title">🔥 延伸痛點話題劇場 × 羊咩咩神回覆（本單元 2 則）</h3>
            <div class="ext-section-sub">最貼近國中生真實日常的兩則情境故事，點一下「羊咩咩」還會眨眼賣萌＋發出搞笑真羊叫聲喔！</div>
          </div>
          ${aiBadgeHtml}
        </div>
        ${sheepPickerHtml}

        <div class="ext-topics-list">
          ${extList.map((ext, idx) => `
            <article class="ext-topic-card" data-ext-id="${escapeHtml(ext.id)}">
              <div class="ext-topic-head">
                <span class="ext-num-pill">延伸話題 ${idx + 1}</span>
                <span class="ext-tag-pill">${escapeHtml(ext.badge || "#青春痛點")}</span>
              </div>
              <h4 class="ext-topic-title">${escapeHtml(ext.title)}</h4>

              <div class="ext-story-box">
                <div class="ext-story-label">🎭 青春期真實痛點小劇場（虛構情境）</div>
                <p class="ext-story-text">${escapeHtml(ext.story)}</p>
              </div>

              <div class="teacher-reply-card">
                ${window.SheepTeacherFX
                  ? window.SheepTeacherFX.renderSheepTeacherAvatarHtml(curSheep.id)
                  : `<div class="teacher-avatar-frame"><img src="assets/sheep/zhenmei.png" alt="羊咩咩" /></div>`}
                <div>
                  <div class="teacher-reply-badge">🐑 羊咩咩（幽默又最懂青少年的性教育女老師 · ${escapeHtml(curSheep.shortName)} ${escapeHtml(curSheep.emote)}）統一神回覆</div>
                  <p class="teacher-reply-text">${escapeHtml(ext.teacherAnswer)}</p>
                </div>
              </div>

              <div class="ext-qa-box">
                <div class="ext-qa-header">
                  <span class="ext-qa-title">🙋‍♀️ 還有疑問嗎？直接向「羊咩咩」提問（同班同學可一起看解答）</span>
                </div>
                ${(ext.quickQuestions && ext.quickQuestions.length) ? `
                  <div class="ext-quick-chips">
                    ${ext.quickQuestions.map((qq) => `
                      <button type="button" class="ext-quick-chip" onclick="fillQuickExtQuestion('${escapeHtml(ext.id)}', '${encodeURIComponent(qq)}')">
                        💡 ${escapeHtml(qq)}
                      </button>
                    `).join("")}
                  </div>
                ` : ""}
                <div class="ext-qa-input-row">
                  <input type="text"
                    id="extQaInput_${escapeHtml(ext.id)}"
                    class="ext-qa-input"
                    maxlength="180"
                    placeholder="輸入你想問羊咩咩的問題（簡單扼要、安全又保密）..."
                    onkeydown="if(event.key==='Enter'){event.preventDefault();askExtTeacher('${escapeHtml(unit.id)}','${escapeHtml(ext.id)}');}" />
                  <button type="button"
                    id="extQaBtn_${escapeHtml(ext.id)}"
                    class="btn btn-primary btn-sm"
                    style="min-height:40px;white-space:nowrap;"
                    onclick="askExtTeacher('${escapeHtml(unit.id)}','${escapeHtml(ext.id)}')">
                    🐑 問羊咩咩
                  </button>
                </div>
                <div class="ext-qa-feed" id="extQaFeed_${escapeHtml(ext.id)}">
                  ${renderExtQaFeedItems(extQaCache[ext.id] || [])}
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  window.selectSheepTeacherStyle = function (styleId) {
    if (!window.SheepTeacherFX) return;
    const style = window.SheepTeacherFX.setSelectedSheepStyle(styleId);
    window.SheepTeacherFX.playSheepFunnyVoice(style.voice);
    renderReader();
    showToast(`🐑 羊咩咩已換裝為「${style.label}」！（點頭像隨時聽搞笑真羊叫）`);
  };

  function renderExtQaFeedItems(items) {
    if (!items || !items.length) return "";
    return items.slice(-12).reverse().map((item) => {
      let parsed = { q: item.text || "", a: "", m: "" };
      try {
        const obj = JSON.parse(item.text);
        if (obj && typeof obj === "object" && "q" in obj) parsed = obj;
      } catch (_) {}
      const who = item.isTeacher
        ? "👑 指導老師代問"
        : `${item.classCode || ""}班 ${item.seat || ""}號 ${item.name || "同學"}`;
      return `
        <div class="ext-qa-item">
          <div class="ext-qa-q">
            🙋 ${escapeHtml(parsed.q)}
            <span class="ext-qa-q-meta">— ${escapeHtml(who)} · ${formatTime(item.createdAt)}</span>
          </div>
          <div class="ext-qa-a">🐑 <b>羊咩咩：</b>${escapeHtml(parsed.a || "（回覆載入中）")}
            ${parsed.m ? `<div><span class="ext-qa-model-tag">⚡ Powered by ${escapeHtml(parsed.m)}</span></div>` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  async function loadUnitExtQaFeeds(unitId) {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) return;
    const extList = (window.SEXED_EXT_MAP && window.SEXED_EXT_MAP[unitId]) || [];
    const classCode = window.SexEdCloud.getActiveClassCode();
    if (!classCode || !extList.length) return;

    await Promise.all(extList.map(async (ext) => {
      try {
        const items = await window.SexEdCloud.fetchExtQa(classCode, unitId, ext.id);
        extQaCache[ext.id] = items;
        const feedEl = document.getElementById(`extQaFeed_${ext.id}`);
        if (feedEl) feedEl.innerHTML = renderExtQaFeedItems(items);
      } catch (_) {}
    }));
  }

  window.fillQuickExtQuestion = function (extId, encodedQ) {
    const inp = document.getElementById(`extQaInput_${extId}`);
    if (!inp) return;
    inp.value = decodeURIComponent(encodedQ || "");
    inp.focus();
  };

  window.askExtTeacher = async function (unitId, extId) {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      openLoginGate();
      return;
    }
    const inp = document.getElementById(`extQaInput_${extId}`);
    const btn = document.getElementById(`extQaBtn_${extId}`);
    const feedEl = document.getElementById(`extQaFeed_${extId}`);
    const question = String(inp ? inp.value : "").trim();
    if (!question) {
      showToast("請先點選推薦問題或輸入你想問羊咩咩的問題喔！");
      if (inp) inp.focus();
      return;
    }
    if (!user.isTeacher && Date.now() - lastExtAskAt < 5000) {
      showToast("⏳ 羊咩咩剛喝一口珍奶，請間隔 5 秒再提問下一題喔！");
      return;
    }

    const unit = getUnitById(unitId);
    const extList = (window.SEXED_EXT_MAP && window.SEXED_EXT_MAP[unitId]) || [];
    const ext = extList.find((e) => e.id === extId) || { title: "", story: "" };

    lastExtAskAt = Date.now();
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ 羊咩咩回覆中...";
    }

    try {
      const res = await window.SexEdGemini.askTeacher({
        unitId,
        unitTitle: unit ? unit.title : "",
        extId,
        extTitle: ext.title,
        extStory: ext.story,
        question,
        studentGender: user.gender || ""
      });

      const classCode = user.isTeacher ? window.SexEdCloud.getActiveClassCode() : user.classCode;
      const saved = await window.SexEdCloud.publishExtQaEntry(classCode, unitId, extId, {
        user,
        question,
        answer: res.answer,
        modelUsed: res.modelUsed
      });

      if (inp) inp.value = "";
      const curList = extQaCache[extId] ? [...extQaCache[extId]] : [];
      if (saved && saved.post) curList.push(saved.post);
      extQaCache[extId] = curList;
      if (feedEl) feedEl.innerHTML = renderExtQaFeedItems(curList);
      if (window.SheepTeacherFX) {
        window.SheepTeacherFX.playSheepFunnyVoice(window.SheepTeacherFX.getSelectedSheepStyle().voice);
      }
      showToast(`🐑 羊咩咩已用 ${res.modelUsed} 回覆完成並同步存檔！`);
    } catch (err) {
      showToast(`⚠️ ${err.message || "提問失敗，請稍後再試"}`);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "🐑 問羊咩咩";
      }
    }
  };

  // ==================== 渲染 Threads 討論區 ====================
  function getActiveTopicId() {
    const classCode = window.SexEdCloud.getActiveClassCode();
    if (!classCode) return "";
    return window.SexEdCloud.makeTopicId(classCode, currentUnitId, currentPromptKey);
  }

  function renderThreadsPanel() {
    const panel = document.getElementById("threadsPanel");
    if (!panel) return;
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      panel.innerHTML = `<div class="threads-closed-banner" style="margin-bottom:0;">🔐 請先登入學生個人資料以進入本班討論區。</div>`;
      return;
    }

    const cfg = window.SexEdCloud.getCourseConfig();
    const isTeacher = window.isTeacherUser && window.isTeacherUser();
    const unitThreadsOn = window.SexEdCloud.isUnitThreadsEnabled(currentUnitId);

    // 關閉且為隱藏模式時（學生端完全隱藏，老師仍可檢視並開啟）
    if (!unitThreadsOn && cfg.threadsLockMode === "hide" && !isTeacher) {
      panel.innerHTML = `
        <div class="threads-closed-banner" style="margin-bottom:0;">
          🔒 本單元的 Threads 討論目前由指導老師設定為關閉狀態，請先專心閱讀上方電子書，等候老師開啟！
        </div>
      `;
      return;
    }

    const unit = getUnitById(currentUnitId);
    const prompts = unit.prompts || [];
    const activePrompt = prompts.find((p) => p.key === currentPromptKey) || prompts[0];
    if (!activePrompt) return;
    currentPromptKey = activePrompt.key;

    const classCode = window.SexEdCloud.getActiveClassCode();
    const classLabel = (window.CLASS_CODE_TO_LABEL && window.CLASS_CODE_TO_LABEL[classCode]) || `${classCode}班`;
    const canPost = Boolean(unitThreadsOn || isTeacher);

    // 嚴格班級隔離過濾：學生絕不會看到其他班級貼文
    const postsMap = (currentTopicData && currentTopicData.posts) || {};
    const rxMap = (currentTopicData && currentTopicData.reactions) || {};
    const realPosts = Object.values(postsMap).filter((p) => {
      if (!p || typeof p !== "object") return false;
      if (isTeacher) return true;
      return !p.classCode || String(p.classCode) === String(user.classCode) || Boolean(p.isTeacher);
    });

    // 每單元預設必須先扮演自己的性別角色（男生或女生）發言，完成後才解鎖其餘角色換位思考
    const roleLock = getRoleLockState(user, realPosts);
    if (roleLock.locked && roleLock.ownRoleId) {
      selectedRoleId = roleLock.ownRoleId;
    }
    const curRole = getRoleMeta(selectedRoleId);

    const seedPosts = (activePrompt.seeds || []).map((s, i) => ({
      id: `seed_${currentUnitId}_${activePrompt.key}_${i}`,
      isSeed: true,
      roleId: s.roleId,
      author: s.author,
      text: s.text,
      createdAt: 0
    }));

    const sortedPosts = sortPostsList([...realPosts, ...seedPosts], rxMap, sortBy);
    const myUserKey = user.isTeacher ? "TEACHER" : `${user.classCode}_${user.seat}_${user.studentId}`;

    panel.innerHTML = `
      <div class="threads-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <button type="button" class="btn btn-sm btn-ghost" onclick="switchViewTab('ebook')">← 回電子書</button>
            <span class="threads-class-chip">🔒 ${escapeHtml(classCode)}班專屬</span>
            <span class="toc-threads-pill ${unitThreadsOn ? "open" : "closed"}">${unitThreadsOn ? "開放討論" : "暫時關閉"}</span>
          </div>
          <h3 class="threads-title">💬 ${escapeHtml(unit.chapterBadge)}·${escapeHtml(unit.number)} ${escapeHtml(unit.title)}</h3>
        </div>
        ${isTeacher ? `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${unitThreadsOn ? "btn-teal" : "btn-danger"}" onclick="quickToggleCurrentUnitThreads()">
              ${unitThreadsOn ? "💬 開放中（點此關閉）" : "🔒 已關閉（點此開啟）"}
            </button>
            <select class="form-select" style="min-height:36px;width:auto;padding:4px 10px;font-size:0.82rem;" onchange="handleTeacherClassSwitch(this.value)" aria-label="切換檢視班級">
              ${(window.CLASS_OPTIONS || []).map((c) => `<option value="${c.code}" ${c.code === classCode ? "selected" : ""}>${c.code} ${c.label}</option>`).join("")}
            </select>
            <button type="button" class="btn btn-sm btn-primary" onclick="openTeacherRecordsModal()">📊 匯出紀錄</button>
          </div>
        ` : ""}
      </div>

      ${!unitThreadsOn ? `
        <div class="threads-closed-banner">
          🔒 本單元（${escapeHtml(unit.chapterBadge)} 單元 ${escapeHtml(unit.number)}）的 Threads 討論預設關閉中${isTeacher ? "（教師本人仍可測試預覽；點擊上方按鈕即可一鍵開放全班討論）" : "（目前僅供閱讀，等候老師開啟本單元討論後即可發言與按讚／炎上）"}。
        </div>
      ` : ""}

      <div class="prompt-hero-card">
        <div class="prompt-card-badge">🔥 本單元精選焦點討論 · ${escapeHtml(activePrompt.tag)}</div>
        <div class="prompt-card-title">${escapeHtml(activePrompt.title)}</div>
        <div class="prompt-card-desc">${escapeHtml(activePrompt.desc)}</div>
      </div>

      ${canPost ? `
        <div class="composer-box">
          ${!isTeacher && roleLock.ownRoleMeta ? `
            <div class="own-gender-banner ${roleLock.locked ? "" : "unlocked"}">
              ${roleLock.locked
                ? `👑 本單元首則發言規則：系統已依您的性別預設鎖定扮演【${roleLock.ownRoleMeta.name}】，先發表第一則本色觀點後，將立即解鎖其他 4 個角色換位思考！`
                : `🔓 您已完成本單元【${roleLock.ownRoleMeta.name}】本色發言！現在可以自由切換全部 5 個角色進行換位思辨！`}
            </div>
          ` : ""}
          <div class="role-picker-wrap">
            <div class="role-picker-label">🎭 步驟 1：選擇你要扮演的角色（${roleLock.locked && roleLock.ownRoleMeta ? `首則必先扮演自己性別：${roleLock.ownRoleMeta.name}` : "五選一：男生／女生／爸爸／媽媽／路人"}）</div>
            <div class="role-grid">
              ${ROLES.map((r) => {
                const isBtnLocked = Boolean(roleLock.locked && r.id !== roleLock.ownRoleId);
                const isOwnRole = Boolean(!isTeacher && r.id === roleLock.ownRoleId);
                return `
                  <button type="button"
                    class="role-btn ${r.id === selectedRoleId ? "active" : ""} ${isBtnLocked ? "role-locked" : ""}"
                    onclick="selectRole('${r.id}')"
                    aria-disabled="${isBtnLocked ? "true" : "false"}">
                    ${renderCuteAvatar(r.id)}
                    <span class="role-name">${r.name}</span>
                    <span class="role-sub">${r.sub}</span>
                    ${isOwnRole ? `<span class="role-own-tag">${roleLock.locked ? "👑 預設必先發言" : "⭐ 本人性別"}</span>` : ""}
                    ${isBtnLocked ? `<span class="role-lock-tag">🔒 本色發言後解鎖</span>` : ""}
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <div class="role-picker-label">✍️ 步驟 2：於【${escapeHtml(classCode)}班】針對本單元議題發表串文</div>
          <textarea id="threadComposerInput" class="composer-textarea" maxlength="250" placeholder="${escapeHtml(curRole.placeholder)}" oninput="updateCharCount(this.value)"></textarea>
          <div class="composer-footer">
            <span class="char-hint" id="composerCharHint">目前已選角色：【${curRole.name}】 · 0 / 250 字（自動即時存入 Cloudflare 資料庫）</span>
            <button type="button" class="btn btn-primary" onclick="submitThreadPost()">🚀 立即發佈串文</button>
          </div>
        </div>
      ` : ""}

      <!-- 統計與四種排序切換列 -->
      <div class="threads-toolbar-row">
        <span style="font-size:0.84rem;font-weight:900;color:var(--ink);">
          📢 ${escapeHtml(classCode)}班 共 ${realPosts.length} 則學生串文（＋ ${seedPosts.length} 則熱議串）
        </span>
        <div class="sort-bar" role="group" aria-label="串文排序方式">
          ${SORT_OPTIONS.map((opt) => `
            <button type="button" class="sort-chip ${sortBy === opt.id ? "active" : ""}" onclick="changeThreadsSort('${opt.id}')">
              ${opt.label}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="threads-feed" id="threadsFeed">
        ${sortedPosts.map((post) => {
          const rMeta = getRoleMeta(post.roleId);
          const { likes: likeCount, anger: flameCount, postRx } = post._counts;
          const myRx = !user.isTeacher ? postRx[myUserKey] : null;
          const authorDisplay = post.isSeed
            ? post.author
            : (post.isTeacher
                ? `👑 ${post.name || "指導老師"}`
                : `${post.classCode || ""}班 ${post.seat || ""}號 ${post.name || "同學"}`);

          const hotTierClass = flameCount >= 3 && flameCount >= likeCount
            ? "hot-flame-tier"
            : (likeCount >= 3 ? "hot-bubble-tier" : "");

          return `
            <article class="thread-card ${post.isSeed ? "seed-card" : ""} ${hotTierClass}" data-post-id="${escapeHtml(post.id)}">
              <div class="fx-layer"></div>
              <div class="thread-card-top">
                ${renderCuteAvatar(rMeta.id, "sm")}
                <div class="thread-card-body">
                  <div class="thread-meta">
                    <span class="thread-author">${escapeHtml(authorDisplay)}</span>
                    <span class="role-chip ${rMeta.chipClass}">角色：${rMeta.name}</span>
                    ${post.isSeed ? `<span class="role-chip" style="background:var(--bg-subtle);color:var(--ink-muted);">熱議串</span>` : ""}
                    ${likeCount >= 3 ? `<span class="hot-badge bubble">🌈 超高共鳴</span>` : ""}
                    ${flameCount >= 3 ? `<span class="hot-badge flame">🔥 話題炎上</span>` : ""}
                    <span class="thread-time">${post.isSeed ? "3分鐘前" : formatTime(post.createdAt)}</span>
                  </div>
                  <div class="thread-text">${escapeHtml(post.text)}</div>
                  <div class="thread-actions">
                    <button type="button"
                      class="rx-btn like-btn ${myRx && myRx.type === "likes" ? "voted" : ""}"
                      ${!canPost ? "disabled" : ""}
                      onclick="handleReact('${escapeHtml(post.id)}', 'likes')">
                      🌈 認同 <span>(${likeCount})</span>
                    </button>
                    <button type="button"
                      class="rx-btn flame-btn ${myRx && myRx.type === "anger" ? "voted" : ""}"
                      ${!canPost ? "disabled" : ""}
                      onclick="handleReact('${escapeHtml(post.id)}', 'anger')">
                      🔥 炎上 <span>(${flameCount})</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  // ==================== 互動操作 ====================
  async function subscribeActiveTopic() {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      currentTopicData = { posts: {}, reactions: {}, rev: { v: 0 } };
      renderThreadsPanel();
      return;
    }
    const topicId = getActiveTopicId();
    currentTopicData = await window.SexEdCloud.subscribeTopic(topicId);
    renderQuickFocusBar();
    renderThreadsPanel();
  }

  window.selectUnit = function (unitId) {
    if (!isUnitAllowedForUser(unitId)) {
      showToast("🔒 老師目前尚未開放這個單元喔！請先閱讀指定單元。");
      return;
    }
    currentUnitId = unitId;
    currentPromptKey = "t1";
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const ownRole = getOwnGenderRoleId(user);
    if (ownRole) selectedRoleId = ownRole;
    closeMobileDrawer();
    renderToc();
    renderReader();
    subscribeActiveTopic();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.changeThreadsSort = function (mode) {
    if (!SORT_OPTIONS.some((o) => o.id === mode)) return;
    sortBy = mode;
    renderThreadsPanel();
  };

  window.selectRole = function (roleId) {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const lock = getRoleLockState(user, getCurrentUnitRealPosts());
    if (lock.locked && roleId !== lock.ownRoleId) {
      showToast(`🔒 本單元第一則必須先扮演自己的性別角色【${lock.ownRoleMeta.name}】發言，發佈後立刻解鎖其他角色喔！`);
      return;
    }
    selectedRoleId = roleId;
    const prevDraft = document.getElementById("threadComposerInput")?.value || "";
    renderThreadsPanel();
    const ta = document.getElementById("threadComposerInput");
    if (ta) {
      ta.value = prevDraft;
      updateCharCount(prevDraft);
      ta.focus();
    }
  };

  window.updateCharCount = function (val) {
    const hint = document.getElementById("composerCharHint");
    const r = getRoleMeta(selectedRoleId);
    if (hint) {
      hint.textContent = `目前已選角色：【${r.name}】 · ${val.length} / 250 字（自動即時存入 Cloudflare 資料庫）`;
    }
  };

  window.submitThreadPost = async function () {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      openLoginGate();
      return;
    }
    const unitThreadsOn = window.SexEdCloud.isUnitThreadsEnabled(currentUnitId);
    if (!unitThreadsOn && !user.isTeacher) {
      showToast("🔒 本單元的 Threads 討論尚未開放發言！");
      return;
    }
    if (Date.now() - lastSubmitAt < 1000) return;

    const ta = document.getElementById("threadComposerInput");
    const text = String(ta ? ta.value : "").trim();
    if (!text) {
      showToast("請先輸入你想發表的觀點內容！");
      if (ta) ta.focus();
      return;
    }

    lastSubmitAt = Date.now();
    const lockBefore = getRoleLockState(user, getCurrentUnitRealPosts());
    const effectiveRoleId = lockBefore.locked && lockBefore.ownRoleId ? lockBefore.ownRoleId : selectedRoleId;
    selectedRoleId = effectiveRoleId;

    const classCode = user.isTeacher ? window.SexEdCloud.getActiveClassCode() : user.classCode;
    const topicId = window.SexEdCloud.makeTopicId(classCode, currentUnitId, currentPromptKey);
    const res = await window.SexEdCloud.publishPost(topicId, {
      roleId: effectiveRoleId,
      author: user.isTeacher ? "指導老師" : `${user.classCode}班 ${user.seat}號 ${user.name}`,
      authorKey: user.isTeacher ? "TEACHER" : `${user.classCode}_${user.seat}_${user.studentId}`,
      classCode,
      seat: user.seat,
      name: user.name,
      gender: user.gender,
      isTeacher: user.isTeacher,
      text
    });

    if (ta) ta.value = "";
    if (res.queued) {
      showToast("📶 網路不穩，串文已暫存本地並將於恢復連線時自動補傳！");
    } else if (res.ok) {
      if (lockBefore.locked && !user.isTeacher) {
        showToast(`🔓 已完成【${lockBefore.ownRoleMeta.name}】本色發言並存入雲端！現在已解鎖全部 5 個角色自由換位思考！`);
      } else {
        showToast(`✅ 已即時發表至【${classCode}班】並永久存入資料庫！`);
      }
    } else {
      showToast(`⚠️ ${res.error || "發文失敗"}`);
    }
  };

  window.handleReact = async function (postId, type) {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      openLoginGate();
      return;
    }
    const unitThreadsOn = window.SexEdCloud.isUnitThreadsEnabled(currentUnitId);
    if (!unitThreadsOn && !user.isTeacher) {
      showToast("🔒 本單元的 Threads 討論尚未開放互動！");
      return;
    }
    const topicId = getActiveTopicId();
    const res = await window.SexEdCloud.sendReaction(topicId, postId, type, user);
    if (res.duplicate) {
      showToast("你已經對這則串文表態過囉！（每人每則限一次）");
      return;
    }
    requestAnimationFrame(() => triggerPostEffect(postId, type));
  };

  window.scrollToThreads = function () {
    window.switchViewTab("threads", true);
  };

  // ==================== 登入驗證門禁（強制先登入基本資料） ====================
  function openLoginGate() {
    document.body.classList.add("gate-locked");
    const gate = document.getElementById("loginGateModal");
    if (gate) gate.classList.add("open");
  }

  function closeLoginGate() {
    document.body.classList.remove("gate-locked");
    const gate = document.getElementById("loginGateModal");
    if (gate) gate.classList.remove("open");
  }

  function populateLoginClassSelect() {
    const sel = document.getElementById("loginClassSelect");
    if (!sel) return;
    const g9 = (window.CLASS_OPTIONS || []).filter((c) => c.code.startsWith("3"));
    sel.innerHTML = `
      <option value="">請選擇九年級班級...</option>
      <optgroup label="九年級（301–312）">
        ${g9.map((c) => `<option value="${c.code}">${c.code}（${c.label}）</option>`).join("")}
      </optgroup>
    `;
  }

  window.handleStudentLoginSubmit = function (e) {
    if (e) e.preventDefault();
    const cls = document.getElementById("loginClassSelect").value;
    const seat = document.getElementById("loginSeatInput").value;
    const sid = document.getElementById("loginStudentIdInput").value;
    const name = document.getElementById("loginNameInput").value;
    const errEl = document.getElementById("loginErrorBox");

    const res = window.verifyStudentCredentials(cls, seat, sid, name);
    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.style.display = "block";
      return;
    }
    errEl.style.display = "none";
    window.setCurrentStudent(res.student);
    onAuthStateChanged(res.student);
    showToast(`🎉 歡迎 ${res.student.classCode}班 ${res.student.name}！已進入本班專屬閱讀空間。`);
  };

  window.toggleTeacherLoginBox = function () {
    const box = document.getElementById("teacherLoginBox");
    if (!box) return;
    const open = box.style.display !== "block";
    box.style.display = open ? "block" : "none";
    if (open) {
      const inp = document.getElementById("teacherPassInput");
      if (inp) inp.focus();
    }
  };

  window.handleTeacherLoginSubmit = function () {
    const inp = document.getElementById("teacherPassInput");
    const errEl = document.getElementById("loginErrorBox");
    const raw = String(inp ? inp.value : "").trim();
    if (!window.verifyTeacherPasscodeValue(raw)) {
      errEl.textContent = "教師密碼錯誤，請確認密碼（與少年法庭系統共用同一組教師密碼）。";
      errEl.style.display = "block";
      return;
    }
    errEl.style.display = "none";
    const teacherObj = {
      classLabel: "教師管理",
      classCode: "師",
      seat: "0",
      studentId: "TEACHER",
      name: "指導老師",
      gender: "師",
      isTeacher: true
    };
    window.setCurrentStudent(teacherObj);
    onAuthStateChanged(teacherObj);
    showToast("👑 已登入教師管理模式！各單元討論預設關閉，您可隨時個別開啟並匯出各班紀錄。");
  };

  function updateHeaderAuthUI() {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const pill = document.getElementById("userStatusPill");
    const teacherBtns = document.getElementById("teacherQuickControls");
    const logoutBtn = document.getElementById("logoutBtn");

    if (user) {
      pill.style.display = "inline-flex";
      pill.className = `user-pill ${user.isTeacher ? "teacher" : ""}`;
      pill.textContent = user.isTeacher
        ? "👑 指導老師（管理中）"
        : `👤 ${user.classCode}班 ${user.seat}號 ${user.name}`;
      if (logoutBtn) logoutBtn.style.display = "inline-flex";
    } else {
      pill.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
    }

    if (teacherBtns) {
      const isT = Boolean(user && user.isTeacher);
      teacherBtns.style.display = isT ? "inline-flex" : "none";
      const quickToggle = document.getElementById("quickThreadsToggleBtn");
      if (quickToggle) {
        const unit = getUnitById(currentUnitId);
        const isOn = window.SexEdCloud.isUnitThreadsEnabled(currentUnitId);
        const uNum = unit ? unit.number : "";
        quickToggle.className = `btn btn-sm ${isOn ? "btn-teal" : "btn-danger"}`;
        quickToggle.textContent = isOn
          ? `💬 單元${uNum}：開放`
          : `🔒 單元${uNum}：關閉`;
      }
      const quickAiBtn = document.getElementById("quickAiConsentBtn");
      if (quickAiBtn && window.SexEdGemini) {
        const ai = window.SexEdGemini.getEffectiveAiConfig();
        if (!ai.hasCredential) {
          quickAiBtn.className = "btn btn-sm";
          quickAiBtn.textContent = "🔑 首次綁定羊咩咩AI";
        } else if (ai.enabled) {
          quickAiBtn.className = "btn btn-sm btn-teal";
          quickAiBtn.textContent = "🐑 羊咩咩AI：今日已啟用";
        } else {
          quickAiBtn.className = "btn btn-sm btn-primary";
          quickAiBtn.textContent = "✅ 點一下同意今日啟用羊咩咩";
        }
      }
    }
  }

  window.onAuthStateChanged = function (user) {
    updateHeaderAuthUI();
    if (!user) {
      currentTopicData = { posts: {}, reactions: {}, rev: { v: 0 } };
      closeTeacherModal();
      closeTeacherRecordsModal();
      renderThreadsPanel();
      openLoginGate();
      return;
    }
    closeLoginGate();
    const cfg = window.SexEdCloud.getCourseConfig();
    if (!user.isTeacher) {
      currentUnitId = cfg.startUnitId || (allUnits[0] && allUnits[0].id) || "c3-u01";
      selectedRoleId = user.gender === "男" ? "boy" : "girl";
    }
    ensureAllowedUnit();
    renderToc();
    renderReader();
    subscribeActiveTopic();
  };

  // ==================== 教師管理中心（簡易各單元開關＋每日一鍵同意 AI） ====================
  window.quickToggleDailyAiConsent = async function () {
    if (!window.isTeacherUser() || !window.SexEdGemini) return;
    const ai = window.SexEdGemini.getEffectiveAiConfig();
    if (!ai.hasCredential) {
      window.openTeacherModal();
      setTimeout(() => document.getElementById("teacherGeminiKeyInput")?.focus(), 120);
      showToast("🔑 首次使用請先貼入一次 Gemini API Key 並按儲存，之後永久免重打！");
      return;
    }
    const today = window.SexEdGemini.getTodayDateStr();
    const nextEnabled = !ai.enabled;
    await window.SexEdCloud.saveCourseConfig({
      aiConfig: {
        enabled: nextEnabled,
        approvedDate: nextEnabled ? today : ""
      }
    });
    updateHeaderAuthUI();
    renderReader();
    showToast(nextEnabled
      ? `✅ 已同意今日（${today}）開放全班向羊咩咩提問（金鑰自動沿用免重輸）！`
      : "⏸️ 已暫停羊咩咩 AI 提問（金鑰已安全保留，明天按一下即可再啟用）！");
  };

  window.quickToggleCurrentUnitThreads = async function () {
    if (!window.isTeacherUser()) return;
    const unit = getUnitById(currentUnitId);
    const nextVal = !window.SexEdCloud.isUnitThreadsEnabled(currentUnitId);
    await window.SexEdCloud.setUnitThreadsEnabled(currentUnitId, nextVal);
    renderTeacherUnitSwitches();
    showToast(nextVal
      ? `✅ 已開啟【${unit.chapterBadge} 單元${unit.number}】Threads 討論！`
      : `🔒 已關閉【${unit.chapterBadge} 單元${unit.number}】Threads 討論！`);
  };

  window.toggleSingleUnitThreads = async function (unitId) {
    if (!window.isTeacherUser()) return;
    const unit = getUnitById(unitId);
    const nextVal = !window.SexEdCloud.isUnitThreadsEnabled(unitId);
    await window.SexEdCloud.setUnitThreadsEnabled(unitId, nextVal);
    renderTeacherUnitSwitches();
    showToast(nextVal
      ? `✅ 已開放單元 ${unit.number}「${unit.title}」討論`
      : `🔒 已關閉單元 ${unit.number}「${unit.title}」討論`);
  };

  window.batchToggleLessonThreads = async function (lessonNum, enabled) {
    if (!window.isTeacherUser()) return;
    const ids = allUnits.filter((u) => u.lesson === lessonNum).map((u) => u.id);
    await window.SexEdCloud.setUnitsThreadsBatch(ids, enabled);
    renderTeacherUnitSwitches();
    showToast(enabled
      ? `✅ 已全部開啟第${lessonNum === 1 ? "一" : "二"}節課（${ids.length} 單元）Threads 討論！`
      : `🔒 已全部關閉第${lessonNum === 1 ? "一" : "二"}節課（${ids.length} 單元）Threads 討論！`);
  };

  window.batchToggleAllUnitsThreads = async function (enabled) {
    if (!window.isTeacherUser()) return;
    const ids = allUnits.map((u) => u.id);
    await window.SexEdCloud.setUnitsThreadsBatch(ids, enabled);
    renderTeacherUnitSwitches();
    showToast(enabled ? "✅ 已開啟全書 35 單元討論！" : "🔒 已關閉全書 35 單元 Threads 討論！");
  };

  function renderTeacherUnitSwitches() {
    const wrap = document.getElementById("teacherUnitSwitchContainer");
    const badge = document.getElementById("teacherOpenUnitsBadge");
    if (!wrap) return;

    const openCount = allUnits.filter((u) => window.SexEdCloud.isUnitThreadsEnabled(u.id)).length;
    if (badge) badge.textContent = `目前已開放：${openCount} / ${allUnits.length} 單元`;

    wrap.innerHTML = (window.SEXED_BOOK.chapters || []).map((ch) => `
      <div class="unit-switch-section-title">
        <span>${escapeHtml(ch.badge)}：${escapeHtml(ch.title)}</span>
        <span style="font-size:0.74rem;color:var(--ink-muted);">已開 ${ch.units.filter((u) => window.SexEdCloud.isUnitThreadsEnabled(u.id)).length} / ${ch.units.length}</span>
      </div>
      <div class="unit-switch-grid">
        ${ch.units.map((u) => {
          const on = window.SexEdCloud.isUnitThreadsEnabled(u.id);
          return `
            <button type="button" class="unit-switch-card ${on ? "enabled" : ""}" onclick="toggleSingleUnitThreads('${u.id}')">
              <span class="unit-switch-name">[${u.number}] ${escapeHtml(u.title)}</span>
              <span class="mini-switch" aria-hidden="true"></span>
            </button>
          `;
        }).join("")}
      </div>
    `).join("");
  }

  window.openTeacherModal = function () {
    if (!window.isTeacherUser()) return;
    const cfg = window.SexEdCloud.getCourseConfig();
    const unitSel = document.getElementById("teacherStartUnitSelect");
    if (unitSel) {
      unitSel.innerHTML = (window.SEXED_BOOK.chapters || []).map((ch) => `
        <optgroup label="${escapeHtml(ch.badge)}：${escapeHtml(ch.title)}">
          ${ch.units.map((u) => `<option value="${u.id}" ${u.id === cfg.startUnitId ? "selected" : ""}>[${ch.badge} ${u.number}] ${escapeHtml(u.title)} (${u.pages})</option>`).join("")}
        </optgroup>
      `).join("");
    }
    document.getElementById("teacherAccessModeSelect").value = cfg.accessMode || "lesson1";
    document.getElementById("teacherLockModeSelect").value = cfg.threadsLockMode || "readonly";
    document.getElementById("teacherCloudUrlInput").value = window.SexEdCloud.getCloudApiUrl();

    // 載入 AI 羊咩咩 Gemini 設定
    const modelSel = document.getElementById("teacherGeminiModelSelect");
    const aiCfg = window.SexEdGemini ? window.SexEdGemini.getEffectiveAiConfig() : {};
    const localAi = window.SexEdGemini ? window.SexEdGemini.getLocalConfig() : {};
    if (modelSel && window.SexEdGemini) {
      modelSel.innerHTML = window.SexEdGemini.MODEL_OPTIONS
        .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`)
        .join("");
      modelSel.value = aiCfg.model || window.SexEdGemini.DEFAULT_MODEL;
    }
    const keyInp = document.getElementById("teacherGeminiKeyInput");
    if (keyInp) keyInp.value = localAi.apiKey || "";
    const shareCb = document.getElementById("teacherShareKeyCheckbox");
    if (shareCb) shareCb.checked = !(cfg.aiConfig && cfg.aiConfig.shareKeyToClass === false);
    const dailyCb = document.getElementById("teacherDailyConsentCheckbox");
    if (dailyCb) dailyCb.checked = !(cfg.aiConfig && cfg.aiConfig.dailyConsentMode === false);
    const proxyInp = document.getElementById("teacherGeminiProxyInput");
    if (proxyInp) proxyInp.value = localAi.proxyUrl || (cfg.aiConfig && cfg.aiConfig.proxyUrl) || "";
    updateGeminiStatusBadge();

    renderTeacherUnitSwitches();
    document.getElementById("teacherModal").classList.add("open");
  };

  function updateGeminiStatusBadge() {
    const el = document.getElementById("teacherGeminiStatusBadge");
    if (!el || !window.SexEdGemini) return;
    const eff = window.SexEdGemini.getEffectiveAiConfig();
    if (eff.mode === "proxy") {
      el.textContent = `✅ 已啟用 Worker 安全代理（模型：${eff.model}）`;
    } else if (eff.hasRemoteSharedKey) {
      el.textContent = `✅ 已同步金鑰至本教室全班平板（模型：${eff.model}）`;
    } else if (eff.hasLocalKey) {
      el.textContent = `🔐 已存於老師本機（僅限本裝置使用 · 模型：${eff.model}）`;
    } else {
      el.textContent = "⚠️ 尚未設定 Gemini API 金鑰（學生暫無法即時提問）";
    }
  }

  window.testGeminiTeacherBtn = async function () {
    if (!window.isTeacherUser() || !window.SexEdGemini) return;
    const keyVal = document.getElementById("teacherGeminiKeyInput")?.value.trim() || window.SexEdGemini.getEffectiveAiConfig().apiKey;
    const proxyVal = document.getElementById("teacherGeminiProxyInput")?.value.trim() || "";
    const modelVal = document.getElementById("teacherGeminiModelSelect")?.value || window.SexEdGemini.DEFAULT_MODEL;
    const badge = document.getElementById("teacherGeminiStatusBadge");
    if (badge) badge.textContent = "⏳ 正在測試羊咩咩 Gemini 連線...";
    try {
      const r = await window.SexEdGemini.testConnection({ apiKey: keyVal, proxyUrl: proxyVal, model: modelVal });
      if (badge) badge.textContent = `✅ 連線成功！模型 ${r.modelUsed}（${r.ms} ms）`;
      showToast(`🐑 連線成功（${r.modelUsed} · ${r.ms}ms）：${r.answer.slice(0, 48)}…`);
    } catch (err) {
      if (badge) badge.textContent = `❌ 測試失敗：${err.message}`;
      showToast(`❌ Gemini 連線失敗：${err.message}`);
    }
  };

  window.clearSharedGeminiKeyBtn = async function () {
    if (!window.isTeacherUser()) return;
    if (window.SexEdGemini) window.SexEdGemini.saveLocalConfig({ apiKey: "", proxyUrl: "" });
    const keyInp = document.getElementById("teacherGeminiKeyInput");
    const proxyInp = document.getElementById("teacherGeminiProxyInput");
    const shareCb = document.getElementById("teacherShareKeyCheckbox");
    if (keyInp) keyInp.value = "";
    if (proxyInp) proxyInp.value = "";
    if (shareCb) shareCb.checked = false;
    await window.SexEdCloud.saveCourseConfig({
      aiConfig: { sharedApiKey: "", shareKeyToClass: false, proxyUrl: "" }
    });
    updateGeminiStatusBadge();
    showToast("🗑️ 已清除本機與教室雲端上的 Gemini API 金鑰！");
  };

  window.applyTeacherLessonPreset = function (lessonNum) {
    const unitSel = document.getElementById("teacherStartUnitSelect");
    const modeSel = document.getElementById("teacherAccessModeSelect");
    if (lessonNum === 1) {
      if (unitSel) unitSel.value = "c3-u01";
      if (modeSel) modeSel.value = "lesson1";
      showToast("已帶入「第一節課（第三章 14 單元）」，按下儲存即可同步全班！");
    } else {
      if (unitSel) unitSel.value = "c4-u01";
      if (modeSel) modeSel.value = "lesson2";
      showToast("已帶入「第二節課（第四章 21 單元）」，按下儲存即可同步全班！");
    }
  };

  window.closeTeacherModal = function () {
    const m = document.getElementById("teacherModal");
    if (m) m.classList.remove("open");
  };

  window.saveTeacherSettings = async function () {
    if (!window.isTeacherUser()) return;
    const startUnitId = document.getElementById("teacherStartUnitSelect").value;
    const accessMode = document.getElementById("teacherAccessModeSelect").value;
    const threadsLockMode = document.getElementById("teacherLockModeSelect").value;
    const newUrl = document.getElementById("teacherCloudUrlInput").value.trim();

    if (newUrl && newUrl !== window.SexEdCloud.getCloudApiUrl()) {
      window.SexEdCloud.setCloudApiUrl(newUrl);
    }

    const aiModel = document.getElementById("teacherGeminiModelSelect")?.value || "gemini-4-hydrogen";
    const aiKeyInput = document.getElementById("teacherGeminiKeyInput")?.value.trim() || "";
    const shareToClass = Boolean(document.getElementById("teacherShareKeyCheckbox")?.checked);
    const dailyConsentMode = Boolean(document.getElementById("teacherDailyConsentCheckbox")?.checked);
    const aiProxyUrl = document.getElementById("teacherGeminiProxyInput")?.value.trim() || "";

    if (window.SexEdGemini) {
      window.SexEdGemini.saveLocalConfig({
        apiKey: aiKeyInput,
        model: aiModel,
        proxyUrl: aiProxyUrl
      });
    }

    const curAi = (window.SexEdCloud.getCourseConfig().aiConfig) || {};
    const nextSharedKey = shareToClass ? (aiKeyInput || curAi.sharedApiKey || "") : "";
    const today = window.SexEdGemini ? window.SexEdGemini.getTodayDateStr() : "";

    const res = await window.SexEdCloud.saveCourseConfig({
      startUnitId,
      accessMode,
      threadsLockMode,
      aiConfig: {
        enabled: true,
        dailyConsentMode,
        approvedDate: today,
        model: aiModel,
        proxyUrl: aiProxyUrl,
        sharedApiKey: nextSharedKey,
        shareKeyToClass: Boolean(shareToClass && nextSharedKey)
      }
    });

    currentUnitId = startUnitId;
    closeTeacherModal();
    renderToc();
    renderReader();
    subscribeActiveTopic();
    showToast(res.ok ? "💾 課程與羊咩咩 AI 設定已即時同步至全班平板！" : "⚠️ 已先儲存本機，雲端連線恢復後自動同步。");
  };

  window.testCloudWorkerBtn = async function () {
    const inp = document.getElementById("teacherCloudUrlInput");
    try {
      const r = await window.SexEdCloud.testConnection(inp.value.trim());
      showToast(`⚡ Cloudflare 連線成功！延遲 ${r.ms} ms（${r.data.service || "Worker"}）`);
    } catch (err) {
      showToast(`❌ 連線失敗：${err.message}`);
    }
  };

  window.handleTeacherClassSwitch = function (code) {
    if (!window.isTeacherUser()) return;
    window.SexEdCloud.setTeacherViewClass(code);
    subscribeActiveTopic();
  };

  // ==================== 教師專屬：所有班級即時紀錄中心（轉換 Google Sheets / Google Docs） ====================
  function buildSheetsRows(records) {
    const header = ["時間", "班級", "座號", "姓名", "課程單元", "討論主題", "扮演角色", "發言內容", "🌈認同數", "🔥炎上數", "⚡總熱度"];
    const rows = (records || []).map((r) => {
      const unit = getUnitById(r.unitId);
      const unitTitle = unit ? `${unit.chapterBadge} ${unit.number} ${unit.title}` : r.unitId;
      const promptTitle = unit && unit.prompts && unit.prompts[0] ? unit.prompts[0].title : "";
      return [
        formatDateTime(r.createdAt),
        `${r.classCode || ""}班`,
        String(r.seat || ""),
        String(r.name || ""),
        unitTitle,
        promptTitle,
        getRoleMeta(r.roleId).name,
        String(r.text || "").replace(/\r?\n/g, " "),
        String(r.likes || 0),
        String(r.anger || 0),
        String(r.totalReactions || 0)
      ];
    });
    return { header, rows };
  }

  function buildSheetsCsv(records) {
    const { header, rows } = buildSheetsRows(records);
    const escCsv = (cell) => `"${String(cell || "").replace(/"/g, '""')}"`;
    return "\uFEFF" + [header.map(escCsv).join(","), ...rows.map((row) => row.map(escCsv).join(","))].join("\r\n");
  }

  function buildSheetsTsv(records) {
    const { header, rows } = buildSheetsRows(records);
    const escTsv = (cell) => String(cell || "").replace(/\t/g, " ").replace(/\r?\n/g, " ");
    return [header.map(escTsv).join("\t"), ...rows.map((row) => row.map(escTsv).join("\t"))].join("\n");
  }

  function buildGoogleDocsHtml(records, metaTitle) {
    const grouped = new Map();
    (records || []).forEach((r) => {
      const cls = r.classCode || "未分班";
      if (!grouped.has(cls)) grouped.set(cls, []);
      grouped.get(cls).push(r);
    });

    const summaryRows = Array.from(grouped.entries()).map(([cls, list]) => {
      const sumLikes = list.reduce((s, x) => s + (x.likes || 0), 0);
      const sumAnger = list.reduce((s, x) => s + (x.anger || 0), 0);
      return `<tr>
        <td style="padding:6px 10px;border:1px solid #cbd5e1;font-weight:700;">${escapeHtml(cls)}班</td>
        <td style="padding:6px 10px;border:1px solid #cbd5e1;">${list.length} 則</td>
        <td style="padding:6px 10px;border:1px solid #cbd5e1;">🌈 ${sumLikes}</td>
        <td style="padding:6px 10px;border:1px solid #cbd5e1;">🔥 ${sumAnger}</td>
      </tr>`;
    }).join("");

    const classSections = Array.from(grouped.entries()).map(([cls, list]) => {
      const trs = list.map((r) => {
        const unit = getUnitById(r.unitId);
        const unitLabel = unit ? `[${unit.number}] ${unit.title}` : r.unitId;
        return `<tr>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;white-space:nowrap;">${escapeHtml(r.seat || "")}號 ${escapeHtml(r.name || "")}</td>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(unitLabel)}</td>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;white-space:nowrap;">${escapeHtml(getRoleMeta(r.roleId).name)}</td>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(r.text || "")}</td>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;white-space:nowrap;">🌈 ${r.likes || 0} / 🔥 ${r.anger || 0}</td>
          <td style="padding:6px 8px;border:1px solid #cbd5e1;white-space:nowrap;">${escapeHtml(formatDateTime(r.createdAt))}</td>
        </tr>`;
      }).join("");

      return `
        <h2 style="color:#4f46e5;margin-top:22px;border-bottom:2px solid #e2e8f0;padding-bottom:4px;">📌 ${escapeHtml(cls)}班 Threads 討論紀錄（共 ${list.length} 則）</h2>
        <table style="width:100%;border-collapse:collapse;font-size:10.5pt;margin-bottom:14px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">學生</th>
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">單元</th>
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">角色</th>
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">發言內容</th>
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">互動統計</th>
              <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">時間</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      `;
    }).join("");

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(metaTitle)}</title>
  <style>
    body { font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif; color: #1e293b; line-height: 1.6; padding: 20px; }
    h1 { color: #db2777; font-size: 18pt; margin-bottom: 6px; }
    p.meta { color: #64748b; font-size: 10pt; margin-top: 0; }
  </style>
</head>
<body>
  <h1>📖🌈 ${escapeHtml(metaTitle)}</h1>
  <p class="meta">匯出時間：${escapeHtml(formatDateTime(Date.now()))} ｜ 總留言數：${records.length} 則 ｜ 來源：青春期談談性互動電子書（教師專用紀錄）</p>
  <h2 style="color:#0f766e;margin-top:16px;">📊 各班互動總覽表</h2>
  <table style="width:100%;border-collapse:collapse;font-size:10.5pt;margin-bottom:18px;">
    <thead>
      <tr style="background:#f0fdfa;">
        <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">班級</th>
        <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">留言數</th>
        <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">🌈 總認同</th>
        <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">🔥 總炎上</th>
      </tr>
    </thead>
    <tbody>${summaryRows || `<tr><td colspan="4" style="padding:10px;border:1px solid #cbd5e1;">尚無留言紀錄</td></tr>`}</tbody>
  </table>
  ${classSections || "<p>本範圍內尚無學生留言紀錄。</p>"}
</body>
</html>`;
  }

  function populateRecordsUnitFilterSelect(unitIds) {
    const sel = document.getElementById("recordsUnitFilterSelect");
    if (!sel) return;
    const prev = sel.value || "all";
    const list = (unitIds || []).map((id) => getUnitById(id)).filter(Boolean);
    sel.innerHTML = `<option value="all">全部已載入單元（${list.length} 單元）</option>` +
      list.map((u) => {
        const isOpen = window.SexEdCloud.isUnitThreadsEnabled(u.id);
        return `<option value="${u.id}">${isOpen ? "💬" : "🔒"} [${u.lesson === 1 ? "一" : "二"}·${u.number}] ${escapeHtml(u.title)}</option>`;
      }).join("");
    sel.value = list.some((u) => u.id === prev) ? prev : "all";
  }

  function filterRecordsList(records, { classCode = "all", unitId = "all", status = "all", roleId = "all", keyword = "" } = {}) {
    const kw = String(keyword || "").trim().toLowerCase();
    return (records || []).filter((r) => {
      if (classCode !== "all" && String(r.classCode) !== String(classCode)) return false;
      if (unitId !== "all" && String(r.unitId) !== String(unitId)) return false;
      if (status !== "all") {
        const isOpen = window.SexEdCloud.isUnitThreadsEnabled(r.unitId);
        if (status === "open" && !isOpen) return false;
        if (status === "closed" && isOpen) return false;
      }
      if (roleId !== "all" && String(r.roleId) !== String(roleId)) return false;
      if (kw) {
        const hay = `${r.classCode || ""} ${r.seat || ""} ${r.name || ""} ${r.text || ""} ${r.question || ""} ${r.answer || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function getFilteredTeacherRecords() {
    const unitId = document.getElementById("recordsUnitFilterSelect")?.value || "all";
    const status = document.getElementById("recordsStatusFilterSelect")?.value || "all";
    const keyword = document.getElementById("recordsSearchInput")?.value || "";
    return filterRecordsList(lastExportBundle.records || [], {
      classCode: recordsSelectedClass,
      unitId,
      status,
      roleId: recordsRoleFilter,
      keyword
    });
  }

  function buildUnitStatsSummary(unitIds, records) {
    return (unitIds || []).map((uid) => {
      const unit = getUnitById(uid);
      const list = (records || []).filter((r) => r.unitId === uid);
      const roleCounts = { boy: 0, girl: 0, dad: 0, mom: 0, passerby: 0 };
      const classSet = new Set();
      let likes = 0, anger = 0;
      list.forEach((r) => {
        if (roleCounts[r.roleId] !== undefined) roleCounts[r.roleId]++;
        if (r.classCode) classSet.add(r.classCode);
        likes += Number(r.likes) || 0;
        anger += Number(r.anger) || 0;
      });
      return {
        unitId: uid,
        unit,
        isOpen: window.SexEdCloud.isUnitThreadsEnabled(uid),
        postCount: list.length,
        classCount: classSet.size,
        roleCounts,
        likes,
        anger,
        totalReactions: likes + anger
      };
    });
  }

  window.openTeacherRecordsModal = function () {
    if (!window.isTeacherUser()) {
      showToast("🔒 此功能僅限指導老師使用！");
      return;
    }
    recordsSelectedClass = "all";
    recordsRoleFilter = "all";
    recordsTab = "records";
    document.querySelectorAll(".records-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-rtab") === recordsTab);
    });
    document.getElementById("teacherRecordsModal").classList.add("open");
    refreshTeacherRecordsCenter();
  };

  window.closeTeacherRecordsModal = function () {
    const m = document.getElementById("teacherRecordsModal");
    if (m) m.classList.remove("open");
  };

  window.handleExportUnitScopeChange = function () {
    const sel = document.getElementById("recordsUnitFilterSelect");
    if (sel) sel.value = "all";
    refreshTeacherRecordsCenter();
  };

  window.switchTeacherRecordsTab = function (tab) {
    recordsTab = ["records", "units", "aiqa"].includes(tab) ? tab : "records";
    document.querySelectorAll(".records-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-rtab") === recordsTab);
    });
    if (recordsTab === "aiqa" && !lastExtQaBundle.fetchedAt) {
      loadTeacherExtQaRecords();
      return;
    }
    applyTeacherRecordsFilters();
  };

  window.selectTeacherRecordsRole = function (roleId) {
    recordsRoleFilter = roleId || "all";
    applyTeacherRecordsFilters();
  };

  window.toggleTeacherRecordsClassFilter = function (cls) {
    recordsSelectedClass = recordsSelectedClass === cls ? "all" : cls;
    applyTeacherRecordsFilters();
  };

  window.jumpToUnitRecords = function (unitId) {
    const sel = document.getElementById("recordsUnitFilterSelect");
    if (sel) sel.value = unitId;
    window.switchTeacherRecordsTab("records");
  };

  window.toggleUnitThreadsFromRecords = async function (unitId) {
    if (!window.isTeacherUser()) return;
    const unit = getUnitById(unitId);
    const nextVal = !window.SexEdCloud.isUnitThreadsEnabled(unitId);
    await window.SexEdCloud.setUnitThreadsEnabled(unitId, nextVal);
    populateRecordsUnitFilterSelect(lastLoadedUnitIds);
    applyTeacherRecordsFilters();
    showToast(nextVal
      ? `✅ 已開啟【單元 ${unit.number}】討論！`
      : `🔒 已關閉【單元 ${unit.number}】討論！`);
  };

  async function loadTeacherExtQaRecords() {
    if (!window.isTeacherUser()) return;
    const statusEl = document.getElementById("exportStatusLabel");
    const classCodes = lastLoadedClassCodes.length ? lastLoadedClassCodes : (window.CLASS_OPTIONS || []).map((c) => c.code);
    const unitIds = lastLoadedUnitIds.length ? lastLoadedUnitIds : [currentUnitId];
    if (statusEl) statusEl.textContent = `⏳ 正在載入延伸話題 AI 提問紀錄（${classCodes.length} 班 × ${unitIds.length} 單元）...`;
    try {
      const qaBundle = await window.SexEdCloud.fetchMultiClassExtQa({
        classCodes,
        unitIds,
        extMap: window.SEXED_EXT_MAP || {},
        onProgress: (done, total) => {
          if (statusEl) statusEl.textContent = `⏳ 載入延伸話題 AI 提問紀錄（${done} / ${total}）...`;
        }
      });
      lastExtQaBundle = qaBundle;
      applyTeacherRecordsFilters();
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ AI 提問紀錄載入失敗：${err.message}`;
    }
  }

  window.refreshTeacherRecordsCenter = async function () {
    if (!window.isTeacherUser()) return;
    const classScope = document.getElementById("exportClassScopeSelect")?.value || "all";
    const unitScope = document.getElementById("exportUnitScopeSelect")?.value || "all";
    const statusEl = document.getElementById("exportStatusLabel");

    const classCodes = classScope === "current"
      ? [window.SexEdCloud.getActiveClassCode()]
      : (window.CLASS_OPTIONS || []).map((c) => c.code);

    let unitIds = [currentUnitId];
    if (unitScope === "lesson1") unitIds = allUnits.filter((u) => u.lesson === 1).map((u) => u.id);
    else if (unitScope === "lesson2") unitIds = allUnits.filter((u) => u.lesson === 2).map((u) => u.id);
    else if (unitScope === "all") unitIds = allUnits.map((u) => u.id);

    lastLoadedClassCodes = classCodes;
    lastLoadedUnitIds = unitIds;
    lastExtQaBundle = { records: [], fetchedAt: 0 };
    if (classScope === "current") recordsSelectedClass = "all";

    populateRecordsUnitFilterSelect(unitIds);
    if (statusEl) statusEl.textContent = `⏳ 正在從 Cloudflare 資料庫即時彙整 ${classCodes.length} 班 × ${unitIds.length} 單元...`;

    try {
      const bundle = await window.SexEdCloud.fetchMultiClassRecords({
        classCodes,
        unitIds,
        onProgress: (done, total) => {
          if (statusEl) statusEl.textContent = `⏳ 正在即時載入雲端紀錄（${done} / ${total}）...`;
        }
      });
      lastExportBundle = bundle;

      if (recordsTab === "aiqa") {
        await loadTeacherExtQaRecords();
      } else {
        applyTeacherRecordsFilters();
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ 彙整失敗：${err.message}`;
    }
  };

  window.applyTeacherRecordsFilters = function () {
    const statusEl = document.getElementById("exportStatusLabel");
    const roleBarEl = document.getElementById("teacherRoleFilterBar");
    const kpiEl = document.getElementById("recordsKpiGrid");
    const gridEl = document.getElementById("exportClassStatsGrid");
    const previewEl = document.getElementById("exportPreviewWrap");

    const unitFilter = document.getElementById("recordsUnitFilterSelect")?.value || "all";
    const statusFilter = document.getElementById("recordsStatusFilterSelect")?.value || "all";
    const keyword = document.getElementById("recordsSearchInput")?.value || "";

    // 先算不含角色篩選的基底，方便顯示各角色即時次數
    const baseNoRole = filterRecordsList(lastExportBundle.records || [], {
      classCode: recordsSelectedClass,
      unitId: unitFilter,
      status: statusFilter,
      roleId: "all",
      keyword
    });
    const filtered = recordsRoleFilter === "all"
      ? baseNoRole
      : baseNoRole.filter((r) => r.roleId === recordsRoleFilter);

    if (roleBarEl) {
      const roleOptions = [
        { id: "all", label: "👥 全部角色" },
        { id: "boy", label: "🧢 男生" },
        { id: "girl", label: "🎀 女生" },
        { id: "dad", label: "👔 爸爸" },
        { id: "mom", label: "👜 媽媽" },
        { id: "passerby", label: "🧋 路人" }
      ];
      roleBarEl.innerHTML = roleOptions.map((opt) => {
        const cnt = opt.id === "all"
          ? baseNoRole.length
          : baseNoRole.filter((r) => r.roleId === opt.id).length;
        return `
          <button type="button" class="role-filter-chip ${recordsRoleFilter === opt.id ? "active" : ""}" onclick="selectTeacherRecordsRole('${opt.id}')">
            ${opt.label} (${cnt})
          </button>
        `;
      }).join("");
    }

    const uniqueStudents = new Set(filtered.map((r) => r.authorKey || `${r.classCode}_${r.seat}_${r.name}`)).size;
    const sumLikes = filtered.reduce((s, r) => s + (Number(r.likes) || 0), 0);
    const sumAnger = filtered.reduce((s, r) => s + (Number(r.anger) || 0), 0);
    const openUnitsCnt = lastLoadedUnitIds.filter((uid) => window.SexEdCloud.isUnitThreadsEnabled(uid)).length;

    if (statusEl) {
      const clsTxt = recordsSelectedClass === "all" ? `全部 ${lastLoadedClassCodes.length} 班` : `已篩選 ${recordsSelectedClass}班`;
      const roleTxt = recordsRoleFilter === "all" ? "全角色" : `角色：${getRoleMeta(recordsRoleFilter).name}`;
      statusEl.textContent = `✅ 即時檢視：${clsTxt} · ${roleTxt} · 符合 ${filtered.length} / ${(lastExportBundle.records || []).length} 則留言（開放中單元 ${openUnitsCnt}/${lastLoadedUnitIds.length} · 更新 ${formatTime(lastExportBundle.fetchedAt)}）`;
    }

    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="records-kpi-card"><div class="records-kpi-label">💬 符合條件留言</div><div class="records-kpi-val">${filtered.length}</div></div>
        <div class="records-kpi-card"><div class="records-kpi-label">🧑‍🎓 參與人數</div><div class="records-kpi-val">${uniqueStudents}</div></div>
        <div class="records-kpi-card"><div class="records-kpi-label">🌈 彩虹認同總數</div><div class="records-kpi-val">${sumLikes}</div></div>
        <div class="records-kpi-card"><div class="records-kpi-label">🔥 彩虹炎上總數</div><div class="records-kpi-val">${sumAnger}</div></div>
      `;
    }

    if (gridEl) {
      const classBase = filterRecordsList(lastExportBundle.records || [], {
        classCode: "all",
        unitId: unitFilter,
        status: statusFilter,
        roleId: recordsRoleFilter,
        keyword
      });
      gridEl.innerHTML = lastLoadedClassCodes.map((cls) => {
        const cnt = classBase.filter((r) => String(r.classCode) === String(cls)).length;
        const isSel = recordsSelectedClass === cls;
        return `
          <div class="export-class-stat clickable ${cnt > 0 ? "has-data" : ""} ${isSel ? "selected-class" : ""}"
               onclick="toggleTeacherRecordsClassFilter('${cls}')"
               title="點擊切換只看 ${cls}班">
            <div class="export-class-code">${cls}班</div>
            <div class="export-class-num">${cnt} 則</div>
          </div>
        `;
      }).join("");
    }

    if (!previewEl) return;

    // 分頁 2：各單元討論狀態與次數總覽（35 單元）
    if (recordsTab === "units") {
      let unitSummary = buildUnitStatsSummary(lastLoadedUnitIds, filtered);
      if (unitFilter !== "all") unitSummary = unitSummary.filter((x) => x.unitId === unitFilter);
      if (statusFilter === "open") unitSummary = unitSummary.filter((x) => x.isOpen);
      if (statusFilter === "closed") unitSummary = unitSummary.filter((x) => !x.isOpen);
      if (keyword.trim()) {
        const kw = keyword.trim().toLowerCase();
        unitSummary = unitSummary.filter((x) => x.unit && (x.unit.title + x.unit.number + x.unit.tag).toLowerCase().includes(kw));
      }

      previewEl.innerHTML = `
        <table class="export-preview-table unit-stats-table">
          <thead>
            <tr>
              <th>單元</th>
              <th>討論狀態（可點切換）</th>
              <th>留言次數</th>
              <th>參與班數</th>
              <th>各角色分佈次數</th>
              <th>互動</th>
              <th>瀏覽</th>
            </tr>
          </thead>
          <tbody>
            ${unitSummary.map((row) => `
              <tr>
                <td style="font-weight:800;">
                  [${row.unit ? `${row.unit.lesson === 1 ? "一" : "二"}·${row.unit.number}` : ""}] ${escapeHtml(row.unit ? row.unit.title : row.unitId)}
                </td>
                <td>
                  <button type="button" class="unit-status-pill ${row.isOpen ? "open" : "closed"}" style="border:none;cursor:pointer;" onclick="toggleUnitThreadsFromRecords('${row.unitId}')">
                    ${row.isOpen ? "💬 開放中" : "🔒 已關閉"}
                  </button>
                </td>
                <td style="font-weight:900;color:var(--indigo);white-space:nowrap;">${row.postCount} 次</td>
                <td style="white-space:nowrap;">${row.classCount} 班</td>
                <td>
                  <div class="role-mini-pills">
                    <span class="role-mini-pill">男:${row.roleCounts.boy}</span>
                    <span class="role-mini-pill">女:${row.roleCounts.girl}</span>
                    <span class="role-mini-pill">爸:${row.roleCounts.dad}</span>
                    <span class="role-mini-pill">媽:${row.roleCounts.mom}</span>
                    <span class="role-mini-pill">路:${row.roleCounts.passerby}</span>
                  </div>
                </td>
                <td style="white-space:nowrap;">🌈${row.likes} 🔥${row.anger}</td>
                <td>
                  <button type="button" class="btn btn-sm" style="padding:3px 8px;font-size:0.74rem;" onclick="jumpToUnitRecords('${row.unitId}')">🔍 看紀錄</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
      return;
    }

    // 分頁 3：延伸話題 AI 提問紀錄
    if (recordsTab === "aiqa") {
      const qaFiltered = filterRecordsList(lastExtQaBundle.records || [], {
        classCode: recordsSelectedClass,
        unitId: unitFilter,
        status: "all",
        roleId: "all",
        keyword
      });
      if (!qaFiltered.length) {
        previewEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--ink-muted);font-size:0.85rem;">此範圍內目前尚無學生在延伸話題向羊咩咩提問的紀錄。</div>`;
        return;
      }
      previewEl.innerHTML = `
        <table class="export-preview-table">
          <thead>
            <tr><th>班級／學生</th><th>單元與延伸話題</th><th>學生提問</th><th>羊咩咩 Gemini 回覆</th><th>時間</th></tr>
          </thead>
          <tbody>
            ${qaFiltered.slice(0, 100).map((r) => {
              const u = getUnitById(r.unitId);
              return `<tr>
                <td style="white-space:nowrap;font-weight:800;">${escapeHtml(r.classCode)}班 ${escapeHtml(r.seat)}號 ${escapeHtml(r.name)}</td>
                <td><div style="font-weight:800;">${u ? `[${u.number}] ${escapeHtml(u.title.slice(0, 12))}` : escapeHtml(r.unitId)}</div><div style="font-size:0.74rem;color:var(--ink-muted);">${escapeHtml((r.extTitle || "").slice(0, 22))}</div></td>
                <td>${escapeHtml(r.question)}</td>
                <td>${escapeHtml(r.answer)}${r.modelUsed ? `<div style="font-size:0.7rem;color:var(--ink-muted);">⚡ ${escapeHtml(r.modelUsed)}</div>` : ""}</td>
                <td style="white-space:nowrap;">${formatTime(r.createdAt)}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      `;
      return;
    }

    // 分頁 1：各班學生討論紀錄（支援角色篩選）
    if (!filtered.length) {
      previewEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--ink-muted);font-size:0.85rem;">目前篩選條件下尚無符合的學生發言紀錄。</div>`;
      return;
    }
    const topRows = filtered.slice(0, 150).map((r) => {
      const u = getUnitById(r.unitId);
      const isOpen = window.SexEdCloud.isUnitThreadsEnabled(r.unitId);
      const rMeta = getRoleMeta(r.roleId);
      return `<tr>
        <td style="white-space:nowrap;font-weight:800;">${escapeHtml(r.classCode)}班 ${escapeHtml(r.seat)}號 ${escapeHtml(r.name)}</td>
        <td>
          <div>${u ? `[${u.number}] ${escapeHtml(u.title.slice(0, 12))}` : escapeHtml(r.unitId)}</div>
          <span class="unit-status-pill ${isOpen ? "open" : "closed"}" style="margin-top:2px;">${isOpen ? "💬 開放" : "🔒 關閉"}</span>
        </td>
        <td style="white-space:nowrap;"><span class="role-chip ${rMeta.chipClass}">${escapeHtml(rMeta.name)}</span></td>
        <td>${escapeHtml(r.text)}</td>
        <td style="white-space:nowrap;">🌈${r.likes} 🔥${r.anger}</td>
        <td style="white-space:nowrap;">${formatTime(r.createdAt)}</td>
      </tr>`;
    }).join("");
    previewEl.innerHTML = `
      <table class="export-preview-table">
        <thead>
          <tr><th>班級／學生</th><th>單元與狀態</th><th>扮演角色</th><th>留言內容</th><th>互動</th><th>時間</th></tr>
        </thead>
        <tbody>${topRows}</tbody>
      </table>
    `;
  };

  window.exportRecordsToGoogleSheetsCsv = function () {
    if (!window.isTeacherUser()) return;
    const recs = getFilteredTeacherRecords();
    if (!recs.length) {
      showToast("目前篩選條件下沒有可匯出的留言紀錄喔！");
      return;
    }
    const csv = buildSheetsCsv(recs);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `談談性_GoogleSheets各班紀錄_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast(`📗 已下載 Google Sheets 專用 CSV（共 ${recs.length} 則紀錄）！`);
  };

  window.copyAndOpenGoogleSheets = async function () {
    if (!window.isTeacherUser()) return;
    const recs = getFilteredTeacherRecords();
    if (!recs.length) {
      showToast("目前篩選條件下沒有可複製的留言紀錄喔！");
      return;
    }
    const tsv = buildSheetsTsv(recs);
    try {
      await navigator.clipboard.writeText(tsv);
      showToast(`📋 已複製 ${recs.length} 則試算表資料！正在開啟 Google Sheets，按 Ctrl+V 即可直接貼上！`);
      window.open("https://sheets.new", "_blank", "noopener");
    } catch (_) {
      window.exportRecordsToGoogleSheetsCsv();
    }
  };

  window.exportRecordsToGoogleDocsWord = function () {
    if (!window.isTeacherUser()) return;
    const recs = getFilteredTeacherRecords();
    if (!recs.length) {
      showToast("目前篩選條件下沒有可匯出的留言紀錄喔！");
      return;
    }
    const html = buildGoogleDocsHtml(recs, "青春期談談性｜各班 Threads 討論完整紀錄");
    const blob = new Blob(["\uFEFF" + html], { type: "application/msword;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `談談性_GoogleDocs各班紀錄_${new Date().toISOString().slice(0, 10)}.doc`;
    a.click();
    showToast(`📘 已下載 Google Docs / Word 精美排版文件（共 ${recs.length} 則紀錄）！`);
  };

  window.copyAndOpenGoogleDocs = async function () {
    if (!window.isTeacherUser()) return;
    const recs = getFilteredTeacherRecords();
    if (!recs.length) {
      showToast("目前篩選條件下沒有可複製的留言紀錄喔！");
      return;
    }
    const html = buildGoogleDocsHtml(recs, "青春期談談性｜各班 Threads 討論完整紀錄");
    const plain = buildSheetsTsv(recs);
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([plain], { type: "text/plain" })
          })
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
      showToast(`📝 已複製精美排版富文本！正在開啟 Google Docs，按 Ctrl+V 即可直接貼上！`);
      window.open("https://docs.new", "_blank", "noopener");
    } catch (_) {
      window.exportRecordsToGoogleDocsWord();
    }
  };

  // ==================== 外觀與平板操作輔助 ====================
  window.toggleThemeMode = function () {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("sexed_theme_v1", next); } catch (_) {}
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = next === "dark" ? "☀️ 明亮" : "🌙 護眼";
  };

  const FONT_MODES = ["md", "lg", "xl"];
  window.cycleFontSize = function () {
    const html = document.documentElement;
    const cur = html.getAttribute("data-font") || "md";
    const next = FONT_MODES[(FONT_MODES.indexOf(cur) + 1) % FONT_MODES.length];
    html.setAttribute("data-font", next);
    try { localStorage.setItem("sexed_font_v1", next); } catch (_) {}
    const btn = document.getElementById("fontBtn");
    if (btn) btn.textContent = next === "md" ? "A+" : (next === "lg" ? "A++" : "A標準");
  };

  window.toggleTocDrawer = function () {
    const isMobile = window.innerWidth <= 960;
    if (isMobile) {
      document.getElementById("tocSidebar").classList.toggle("mobile-open");
      document.getElementById("mobileDrawerMask").classList.toggle("open");
    } else {
      document.getElementById("appLayout").classList.toggle("sidebar-collapsed");
    }
  };

  window.closeMobileDrawer = function () {
    document.getElementById("tocSidebar").classList.remove("mobile-open");
    document.getElementById("mobileDrawerMask").classList.remove("open");
  };

  window.handleTocSearch = function (val) {
    tocSearchText = val || "";
    renderToc();
  };

  // 匯出純函式供自動化測試腳本驗證
  window.__SEXED_TEST_API__ = {
    sortPostsList,
    buildSheetsCsv,
    buildSheetsTsv,
    buildGoogleDocsHtml,
    triggerPostEffect,
    switchViewTab: window.switchViewTab,
    setTocFilter: window.setTocFilter,
    getOwnGenderRoleId,
    hasStudentPostedOwnGender,
    getRoleLockState,
    filterRecordsList,
    buildUnitStatsSummary,
    renderExtensionTopicsHtml
  };

  // ==================== 初始化 ====================
  function bootstrap() {
    try {
      const savedTheme = localStorage.getItem("sexed_theme_v1");
      if (savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        const btn = document.getElementById("themeBtn");
        if (btn) btn.textContent = "☀️ 明亮";
      }
      const savedFont = localStorage.getItem("sexed_font_v1");
      if (savedFont) document.documentElement.setAttribute("data-font", savedFont);
    } catch (_) {}

    populateLoginClassSelect();

    window.SexEdCloud.on("status", (st) => {
      const badge = document.getElementById("cloudStatusBadge");
      if (!badge) return;
      badge.className = `cloud-badge ${st.mode === "ws" ? "" : "warn"}`;
      badge.innerHTML = `<span class="cloud-dot"></span><span>${st.mode === "ws" ? "即時連線" : escapeHtml(st.detail)}</span>`;
    });

    window.SexEdCloud.on("threads", (ev) => {
      if (ev.topicId === getActiveTopicId()) {
        currentTopicData = ev.data;
        renderQuickFocusBar();
        renderThreadsPanel();
      }
    });

    window.SexEdCloud.on("reaction", (ev) => {
      if (ev.topicId === getActiveTopicId() && ev.fromRemote) {
        requestAnimationFrame(() => triggerPostEffect(ev.postId, ev.type));
      }
    });

    window.SexEdCloud.on("config", () => {
      updateHeaderAuthUI();
      ensureAllowedUnit();
      renderToc();
      renderReader();
      renderThreadsPanel();
      if (document.getElementById("teacherModal")?.classList.contains("open")) {
        renderTeacherUnitSwitches();
      }
    });

    window.SexEdCloud.init();

    // 支援從動畫劇場返回特定單元與討論分頁 (?unit=c4-uXX&tab=threads)
    try {
      const qs = new URLSearchParams(window.location.search);
      const qUnit = qs.get("unit");
      const qTab = qs.get("tab");
      if (qUnit && allUnits.some((u) => u.id === qUnit)) {
        currentUnitId = qUnit;
      }
      if (qTab === "threads" || qTab === "ebook") {
        activeViewTab = qTab;
      }
    } catch (_) {}

    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (user) {
      window.onAuthStateChanged(user);
    } else {
      renderToc();
      renderReader();
      renderThreadsPanel();
      openLoginGate();
    }
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
