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
  let lastExportBundle = { records: [], byClassCount: {}, fetchedAt: 0 };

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
    const animeEp = (window.ANIME_EPISODES || []).find((e) => e.unitId === unit.id);
    const animeSceneUrl = animeEp && window.ANIME_SCENES ? window.ANIME_SCENES[animeEp.scene] : "assets/anime/scene_01_classroom_sunrise.webp";
    const animeBgmLabel = animeEp && window.ANIME_BGM_LABELS ? window.ANIME_BGM_LABELS[animeEp.mood] : "🎹 溫馨校園";
    const animeCardHtml = animeEp
      ? `
        <a class="anime-launch-card" href="case-anime.html?unit=${encodeURIComponent(unit.id)}&autoplay=1" title="點擊以全螢幕開啟本單元日版動畫劇場">
          <div class="anime-launch-thumb-wrap">
            <img class="anime-launch-thumb" src="${animeSceneUrl}" alt="${escapeHtml(unit.title)} 動畫預覽" loading="lazy" />
            <div class="anime-launch-play-ring"><span class="anime-launch-play-btn" aria-hidden="true">▶</span></div>
          </div>
          <div class="anime-launch-body">
            <div class="anime-launch-badges">
              <span class="anime-launch-pill hot">🎬 ${escapeHtml(animeEp.epLabel)} 4 幕爆笑小劇場</span>
              <span class="anime-launch-pill">${escapeHtml(animeBgmLabel)}</span>
              <span class="anime-launch-pill">滿版雙角色對戲</span>
            </div>
            <div class="anime-launch-title">${escapeHtml(animeEp.title)}</div>
            <div class="anime-launch-desc">💡 ${escapeHtml(animeEp.punchline || "拒絕說教！真實校園爆笑對話 × 櫻花光影滿版全螢幕播放。")}</div>
            <div class="anime-launch-cta">▶ 一鍵滿版開演本集小劇場 →</div>
          </div>
        </a>
      `
      : `
        <a class="anime-launch-card" href="case-anime.html" title="開啟第二節課第四章 21 單元日版動畫劇場">
          <div class="anime-launch-thumb-wrap">
            <img class="anime-launch-thumb" src="assets/anime/scene_02_rooftop_clouds.webp" alt="第四章動畫劇場預覽" loading="lazy" />
            <div class="anime-launch-play-ring"><span class="anime-launch-play-btn" aria-hidden="true">▶</span></div>
          </div>
          <div class="anime-launch-body">
            <div class="anime-launch-badges">
              <span class="anime-launch-pill hot">🎬 零說教小劇場</span>
              <span class="anime-launch-pill">21 集 × 4 幕對話</span>
              <span class="anime-launch-pill">84 句台灣國語配音</span>
            </div>
            <div class="anime-launch-title">《青春期小劇場：別再裝沒事了！》</div>
            <div class="anime-launch-desc">滿版日式浪漫光影 × 雙角色對手戲 × 爆笑台灣國中日常，大電視與平板皆零黑邊！</div>
            <div class="anime-launch-cta">▶ 搶先開啟滿版動畫劇場 →</div>
          </div>
        </a>
      `;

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

      ${animeCardHtml}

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
  }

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
    const curRole = getRoleMeta(selectedRoleId);

    // 嚴格班級隔離過濾：學生絕不會看到其他班級貼文
    const postsMap = (currentTopicData && currentTopicData.posts) || {};
    const rxMap = (currentTopicData && currentTopicData.reactions) || {};
    const realPosts = Object.values(postsMap).filter((p) => {
      if (!p || typeof p !== "object") return false;
      if (isTeacher) return true;
      return !p.classCode || String(p.classCode) === String(user.classCode) || Boolean(p.isTeacher);
    });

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
          <div class="role-picker-wrap">
            <div class="role-picker-label">🎭 步驟 1：選擇你要扮演的角色（五選一：男生／女生／爸爸／媽媽／路人）</div>
            <div class="role-grid">
              ${ROLES.map((r) => `
                <button type="button" class="role-btn ${r.id === selectedRoleId ? "active" : ""}" onclick="selectRole('${r.id}')">
                  ${renderCuteAvatar(r.id)}
                  <span class="role-name">${r.name}</span>
                  <span class="role-sub">${r.sub}</span>
                </button>
              `).join("")}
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
    const classCode = user.isTeacher ? window.SexEdCloud.getActiveClassCode() : user.classCode;
    const topicId = window.SexEdCloud.makeTopicId(classCode, currentUnitId, currentPromptKey);
    const res = await window.SexEdCloud.publishPost(topicId, {
      roleId: selectedRoleId,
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
      showToast(`✅ 已即時發表至【${classCode}班】並永久存入資料庫！`);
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

  // ==================== 教師管理中心（簡易各單元開關） ====================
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
    renderTeacherUnitSwitches();
    document.getElementById("teacherModal").classList.add("open");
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

    const res = await window.SexEdCloud.saveCourseConfig({
      startUnitId,
      accessMode,
      threadsLockMode
    });

    currentUnitId = startUnitId;
    closeTeacherModal();
    renderToc();
    renderReader();
    subscribeActiveTopic();
    showToast(res.ok ? "💾 課程設定已即時同步至全班平板！" : "⚠️ 已先儲存本機，雲端連線恢復後自動同步。");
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

  window.openTeacherRecordsModal = function () {
    if (!window.isTeacherUser()) {
      showToast("🔒 此功能僅限指導老師使用！");
      return;
    }
    document.getElementById("teacherRecordsModal").classList.add("open");
    refreshTeacherRecordsCenter();
  };

  window.closeTeacherRecordsModal = function () {
    const m = document.getElementById("teacherRecordsModal");
    if (m) m.classList.remove("open");
  };

  window.refreshTeacherRecordsCenter = async function () {
    if (!window.isTeacherUser()) return;
    const classScope = document.getElementById("exportClassScopeSelect")?.value || "all";
    const unitScope = document.getElementById("exportUnitScopeSelect")?.value || "current";
    const statusEl = document.getElementById("exportStatusLabel");
    const gridEl = document.getElementById("exportClassStatsGrid");
    const previewEl = document.getElementById("exportPreviewWrap");

    const classCodes = classScope === "current"
      ? [window.SexEdCloud.getActiveClassCode()]
      : (window.CLASS_OPTIONS || []).map((c) => c.code);

    let unitIds = [currentUnitId];
    if (unitScope === "lesson1") unitIds = allUnits.filter((u) => u.lesson === 1).map((u) => u.id);
    else if (unitScope === "lesson2") unitIds = allUnits.filter((u) => u.lesson === 2).map((u) => u.id);
    else if (unitScope === "all") unitIds = allUnits.map((u) => u.id);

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

      if (statusEl) {
        statusEl.textContent = `✅ 即時彙整完成！共 ${bundle.records.length} 則留言（涵蓋 ${classCodes.length} 班 × ${unitIds.length} 單元 · 更新時間 ${formatTime(bundle.fetchedAt)}）`;
      }

      if (gridEl) {
        gridEl.innerHTML = classCodes.map((cls) => {
          const cnt = bundle.byClassCount[cls] || 0;
          return `
            <div class="export-class-stat ${cnt > 0 ? "has-data" : ""}">
              <div class="export-class-code">${cls}班</div>
              <div class="export-class-num">${cnt} 則</div>
            </div>
          `;
        }).join("");
      }

      if (previewEl) {
        if (!bundle.records.length) {
          previewEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--ink-muted);font-size:0.85rem;">此範圍內目前尚無學生發言紀錄。</div>`;
        } else {
          const topRows = bundle.records.slice(0, 80).map((r) => {
            const u = getUnitById(r.unitId);
            return `<tr>
              <td style="white-space:nowrap;font-weight:800;">${escapeHtml(r.classCode)}班 ${escapeHtml(r.seat)}號 ${escapeHtml(r.name)}</td>
              <td>${u ? `[${u.number}] ${escapeHtml(u.title.slice(0, 12))}` : escapeHtml(r.unitId)}</td>
              <td style="white-space:nowrap;">${escapeHtml(getRoleMeta(r.roleId).name)}</td>
              <td>${escapeHtml(r.text)}</td>
              <td style="white-space:nowrap;">🌈${r.likes} 🔥${r.anger}</td>
            </tr>`;
          }).join("");
          previewEl.innerHTML = `
            <table class="export-preview-table">
              <thead>
                <tr><th>班級／學生</th><th>單元</th><th>角色</th><th>留言內容</th><th>互動</th></tr>
              </thead>
              <tbody>${topRows}</tbody>
            </table>
          `;
        }
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ 彙整失敗：${err.message}`;
    }
  };

  window.exportRecordsToGoogleSheetsCsv = function () {
    if (!window.isTeacherUser()) return;
    const recs = lastExportBundle.records || [];
    if (!recs.length) {
      showToast("目前範圍內沒有可匯出的留言紀錄喔！");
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
    const recs = lastExportBundle.records || [];
    if (!recs.length) {
      showToast("目前範圍內沒有可複製的留言紀錄喔！");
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
    const recs = lastExportBundle.records || [];
    if (!recs.length) {
      showToast("目前範圍內沒有可匯出的留言紀錄喔！");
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
    const recs = lastExportBundle.records || [];
    if (!recs.length) {
      showToast("目前範圍內沒有可複製的留言紀錄喔！");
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
    setTocFilter: window.setTocFilter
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
