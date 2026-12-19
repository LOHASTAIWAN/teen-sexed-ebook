/* ==========================================================================
   青春期談談性｜互動電子書 × Threads 動態角色討論 主程式 (app.js)
   ========================================================================== */

(function () {
  // 四大角色設定與動態可愛 SVG 頭像
  const ROLES = [
    {
      id: "boy",
      name: "男生",
      sub: "少年視角",
      chipClass: "boy",
      placeholder: "以「男生」的視角說說你的真實想法或經驗..."
    },
    {
      id: "girl",
      name: "女生",
      sub: "少女視角",
      chipClass: "girl",
      placeholder: "以「女生」的視角說說你的感受或建議..."
    },
    {
      id: "parent",
      name: "父母",
      sub: "家長視角",
      chipClass: "parent",
      placeholder: "如果站在「父母」的角度，你會怎麼擔心或回應？"
    },
    {
      id: "passerby",
      name: "路人",
      sub: "旁觀吃瓜",
      chipClass: "passerby",
      placeholder: "以理性「路人」的角度發表你的觀察..."
    }
  ];

  function getRoleMeta(id) {
    return ROLES.find((r) => r.id === id) || ROLES[3];
  }

  // 動態可愛 SVG 角色頭像生成器
  function renderCuteAvatar(roleId, sizeClass = "") {
    if (roleId === "boy") {
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <defs>
            <linearGradient id="bgBoy" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#2563eb"/>
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#bgBoy)"/>
          <g class="av-bob">
            <path class="av-wiggle" d="M31 12 Q35 3 41 9 Q36 11 34 15" fill="#1e293b"/>
            <circle cx="32" cy="34" r="18" fill="#fde6d0"/>
            <path d="M14 31 Q15 14 32 14 Q49 14 50 31 Q44 23 32 23 Q20 23 14 31 Z" fill="#1e293b"/>
            <g class="av-blink">
              <circle cx="25" cy="34" r="2.6" fill="#0f172a"/>
              <circle cx="39" cy="34" r="2.6" fill="#0f172a"/>
              <circle cx="25.9" cy="33.1" r="0.9" fill="#fff"/>
              <circle cx="39.9" cy="33.1" r="0.9" fill="#fff"/>
            </g>
            <ellipse cx="21" cy="38" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.7"/>
            <ellipse cx="43" cy="38" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.7"/>
            <path d="M27 41 Q32 45 37 41" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <text class="av-float" x="48" y="16" font-size="11">✨</text>
        </svg>
      </span>`;
    }
    if (roleId === "girl") {
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <defs>
            <linearGradient id="bgGirl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f472b6"/><stop offset="100%" stop-color="#db2777"/>
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#bgGirl)"/>
          <g class="av-bob">
            <circle cx="15" cy="24" r="7" fill="#581c87"/>
            <circle cx="49" cy="24" r="7" fill="#581c87"/>
            <circle cx="32" cy="35" r="17.5" fill="#ffe4d6"/>
            <path d="M14 32 Q16 14 32 14 Q48 14 50 32 Q42 24 32 25 Q22 24 14 32 Z" fill="#581c87"/>
            <g class="av-wiggle">
              <path d="M44 17 L52 13 L50 21 Z" fill="#fde047"/>
              <circle cx="46" cy="18" r="2.2" fill="#f59e0b"/>
            </g>
            <g class="av-blink">
              <circle cx="25.5" cy="35" r="2.6" fill="#3b0764"/>
              <circle cx="38.5" cy="35" r="2.6" fill="#3b0764"/>
              <circle cx="26.4" cy="34" r="1" fill="#fff"/>
              <circle cx="39.4" cy="34" r="1" fill="#fff"/>
            </g>
            <ellipse cx="20.5" cy="39" rx="3.5" ry="2" fill="#fb7185" opacity="0.72"/>
            <ellipse cx="43.5" cy="39" rx="3.5" ry="2" fill="#fb7185" opacity="0.72"/>
            <path d="M28 42 Q32 46 36 42" fill="none" stroke="#be123c" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <text class="av-float" x="5" y="17" font-size="11">💖</text>
        </svg>
      </span>`;
    }
    if (roleId === "parent") {
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <defs>
            <linearGradient id="bgParent" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#ea580c"/>
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#bgParent)"/>
          <g class="av-bob">
            <circle cx="32" cy="35" r="18" fill="#fde6d0"/>
            <path d="M14 31 Q16 14 32 14 Q48 14 50 31 Q42 22 32 22 Q22 22 14 31 Z" fill="#78350f"/>
            <circle cx="25" cy="34" r="5" fill="none" stroke="#451a03" stroke-width="1.8"/>
            <circle cx="39" cy="34" r="5" fill="none" stroke="#451a03" stroke-width="1.8"/>
            <line x1="30" y1="34" x2="34" y2="34" stroke="#451a03" stroke-width="1.8"/>
            <g class="av-blink">
              <circle cx="25" cy="34" r="2" fill="#451a03"/>
              <circle cx="39" cy="34" r="2" fill="#451a03"/>
            </g>
            <ellipse cx="20" cy="39.5" rx="3" ry="1.8" fill="#fca5a5" opacity="0.65"/>
            <ellipse cx="44" cy="39.5" rx="3" ry="1.8" fill="#fca5a5" opacity="0.65"/>
            <path d="M26 42 Q32 47 38 42" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <text class="av-float" x="47" y="16" font-size="11">☀️</text>
        </svg>
      </span>`;
    }
    // passerby（路人：超萌吃瓜貓耳路人）
    return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="bgPass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#bgPass)"/>
        <g class="av-bob">
          <path d="M17 26 L19 13 L29 21 Z" fill="#fff"/>
          <path d="M47 26 L45 13 L35 21 Z" fill="#fff"/>
          <path d="M19.5 24 L20.5 16.5 L26.5 21.5 Z" fill="#f9a8d4"/>
          <path d="M44.5 24 L43.5 16.5 L37.5 21.5 Z" fill="#f9a8d4"/>
          <ellipse cx="32" cy="36" rx="18" ry="16" fill="#ffffff"/>
          <g class="av-blink">
            <rect x="19" y="30" width="11" height="7" rx="3.5" fill="#1e1b4b"/>
            <rect x="34" y="30" width="11" height="7" rx="3.5" fill="#1e1b4b"/>
            <line x1="30" y1="33" x2="34" y2="33" stroke="#1e1b4b" stroke-width="2"/>
            <line x1="21" y1="32" x2="24" y2="35" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>
            <line x1="36" y1="32" x2="39" y2="35" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <path d="M29 41 Q32 44 35 41" fill="none" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="20" cy="40" rx="2.8" ry="1.6" fill="#f9a8d4" opacity="0.8"/>
          <ellipse cx="44" cy="40" rx="2.8" ry="1.6" fill="#f9a8d4" opacity="0.8"/>
        </g>
        <text class="av-float" x="47" y="16" font-size="11">🌈</text>
      </svg>
    </span>`;
  }

  // ==================== 狀態管理 ====================
  const allUnits = window.SEXED_ALL_UNITS || [];
  let currentUnitId = allUnits[0] ? allUnits[0].id : "c3-u01";
  let currentPromptKey = "t1";
  let selectedRoleId = "girl";
  let tocSearchText = "";
  let currentTopicData = { posts: {}, reactions: {}, rev: { v: 0 } };
  let lastSubmitAt = 0;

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
    if (cfg.accessMode === "all") return true;
    if (cfg.accessMode === "single") return targetIdx === startIdx;
    return targetIdx >= startIdx; // "from_start"
  }

  function ensureAllowedUnit() {
    const cfg = window.SexEdCloud.getCourseConfig();
    if (!isUnitAllowedForUser(currentUnitId)) {
      currentUnitId = cfg.startUnitId || (allUnits[0] && allUnits[0].id) || "c3-u01";
      currentPromptKey = "t1";
    }
  }

  // ==================== Toast ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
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

  // ==================== 🌈 彩虹泡泡 & 🔥 彩虹火焰特效引擎 ====================
  function triggerPostEffect(postId, type) {
    const card = document.querySelector(`.thread-card[data-post-id="${CSS.escape(postId)}"]`);
    if (!card) return;
    let layer = card.querySelector(".fx-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "fx-layer";
      card.appendChild(layer);
    }

    if (type === "likes") {
      // 🌈 認同：彩虹泡泡
      card.classList.remove("fx-rainbow-bubble-glow");
      void card.offsetWidth;
      card.classList.add("fx-rainbow-bubble-glow");

      for (let i = 0; i < 15; i++) {
        const b = document.createElement("span");
        b.className = "rainbow-bubble";
        const sz = 14 + Math.random() * 20;
        b.style.width = `${sz}px`;
        b.style.height = `${sz}px`;
        b.style.left = `${8 + Math.random() * 82}%`;
        b.style.setProperty("--dx", `${(Math.random() - 0.5) * 68}px`);
        b.style.setProperty("--dur", `${1.05 + Math.random() * 0.75}s`);
        b.style.animationDelay = `${Math.random() * 0.25}s`;
        layer.appendChild(b);
        setTimeout(() => b.remove(), 2100);
      }
    } else if (type === "anger") {
      // 🔥 炎上：彩虹火焰
      card.classList.remove("fx-rainbow-flame-glow");
      void card.offsetWidth;
      card.classList.add("fx-rainbow-flame-glow");

      for (let i = 0; i < 16; i++) {
        const f = document.createElement("span");
        f.className = "rainbow-flame";
        const sz = 16 + Math.random() * 18;
        f.style.setProperty("--sz", `${sz}px`);
        f.style.left = `${5 + Math.random() * 88}%`;
        f.style.setProperty("--dx", `${(Math.random() - 0.5) * 56}px`);
        f.style.setProperty("--dur", `${0.95 + Math.random() * 0.55}s`);
        f.style.animationDelay = `${Math.random() * 0.22}s`;
        layer.appendChild(f);
        setTimeout(() => f.remove(), 1900);
      }
    }
  }

  // ==================== 渲染目錄 ====================
  function renderToc() {
    const container = document.getElementById("tocContent");
    if (!container) return;
    const cfg = window.SexEdCloud.getCourseConfig();
    const kw = tocSearchText.trim().toLowerCase();

    let html = "";
    (window.SEXED_BOOK.chapters || []).forEach((ch) => {
      const units = ch.units.filter((u) => {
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
              return `
                <button type="button"
                  class="toc-unit-btn ${active ? "active" : ""} ${allowed ? "" : "locked"}"
                  onclick="selectUnit('${u.id}')">
                  <span class="toc-unit-num">${u.number}</span>
                  <span style="flex:1;">
                    ${allowed ? "" : "🔒 "}${escapeHtml(u.title)}
                    ${isStart ? `<span class="toc-start-tag">指定起點</span>` : ""}
                  </span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    });

    container.innerHTML = html || `<p style="color:var(--ink-muted);font-size:0.85rem;text-align:center;">找不到符合的單元</p>`;
  }

  // ==================== 渲染電子書閱讀頁 ====================
  function renderReader() {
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

    const paper = document.getElementById("ebookPaper");
    if (!paper) return;

    paper.innerHTML = `
      <div class="ebook-meta-row">
        <div class="ebook-badges">
          <span class="badge-pill badge-chapter">${escapeHtml(unit.chapterBadge)} · 單元 ${escapeHtml(unit.number)}</span>
          <span class="badge-pill badge-page">📖 原書 ${escapeHtml(unit.pages)}</span>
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

      <div class="ebook-pager">
        <button type="button" class="btn" ${canPrev ? `onclick="selectUnit('${prevUnit.id}')"` : "disabled style='opacity:0.45;cursor:not-allowed;'"}>
          ◀ 上一單元${prevUnit ? `：${escapeHtml(prevUnit.title.slice(0, 10))}…` : ""}
        </button>
        <button type="button" class="btn btn-primary" onclick="scrollToThreads()">
          💬 進入本單元 Threads 討論 ▼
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
    return window.SexEdCloud.makeTopicId(classCode, currentUnitId, currentPromptKey);
  }

  function renderThreadsPanel() {
    const panel = document.getElementById("threadsPanel");
    if (!panel) return;
    const cfg = window.SexEdCloud.getCourseConfig();
    const isTeacher = window.isTeacherUser && window.isTeacherUser();

    // 若老師關閉討論且設定為完全隱藏（學生端隱藏，教師仍可預覽並重新開啟）
    if (!cfg.threadsEnabled && cfg.threadsLockMode === "hide" && !isTeacher) {
      panel.innerHTML = `
        <div class="threads-closed-banner" style="margin-bottom:0;">
          🔒 指導老師目前暫時關閉本單元的 Threads 討論區，請專心閱讀上方電子書內容，等候老師通知開放！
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
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const canPost = Boolean(cfg.threadsEnabled || isTeacher);
    const curRole = getRoleMeta(selectedRoleId);

    // 整理貼文（學生真實貼文＋情境引導貼文）
    const postsMap = (currentTopicData && currentTopicData.posts) || {};
    const rxMap = (currentTopicData && currentTopicData.reactions) || {};
    const realPosts = Object.values(postsMap).sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    const seedPosts = (activePrompt.seeds || []).map((s, i) => ({
      id: `seed_${currentUnitId}_${activePrompt.key}_${i}`,
      isSeed: true,
      roleId: s.roleId,
      author: s.author,
      text: s.text,
      createdAt: 0
    }));
    const allPosts = [...realPosts, ...seedPosts];

    const myUserKey = user
      ? (user.isTeacher ? "TEACHER" : `${user.classCode}_${user.seat}_${user.studentId}`)
      : "";

    panel.innerHTML = `
      <div class="threads-header">
        <div>
          <h3 class="threads-title">🌀 班級即時 Threads 討論｜${escapeHtml(classLabel)}（${escapeHtml(classCode)}）</h3>
          <div style="font-size:0.82rem;color:var(--ink-muted);font-weight:600;">
            請從下方 2 個青少年思辨主題任選一個，挑選可愛動態角色發言！被認同會爆出🌈彩虹泡泡、被炎上會燃起🔥彩虹火焰！
          </div>
        </div>
        ${isTeacher ? `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <select class="form-select" style="min-height:36px;width:auto;padding:4px 10px;font-size:0.82rem;" onchange="handleTeacherClassSwitch(this.value)" aria-label="切換檢視班級">
              ${(window.CLASS_OPTIONS || []).map((c) => `<option value="${c.code}" ${c.code === classCode ? "selected" : ""}>${c.code} ${c.label}</option>`).join("")}
            </select>
            <button type="button" class="btn btn-sm" onclick="exportCurrentTopicCsv()">📥 匯出 CSV</button>
          </div>
        ` : ""}
      </div>

      ${!cfg.threadsEnabled ? `
        <div class="threads-closed-banner">
          ⏸️ 教師目前暫時關閉 Threads 討論發言（僅供瀏覽現有串文，老師隨時可一鍵重新開啟）。
        </div>
      ` : ""}

      <!-- 2 個青少年高動機討論主題二選一 -->
      <div class="prompt-picker-grid">
        ${prompts.map((p, idx) => `
          <button type="button" class="prompt-card ${p.key === activePrompt.key ? "active" : ""}" onclick="selectPrompt('${p.key}')">
            <div class="prompt-card-badge">🔥 討論主題 ${idx === 0 ? "A" : "B"} · ${escapeHtml(p.tag)}</div>
            <div class="prompt-card-title">${escapeHtml(p.title)}</div>
            <div class="prompt-card-desc">${escapeHtml(p.desc)}</div>
          </button>
        `).join("")}
      </div>

      <!-- 4 角色動態可愛選擇器 + 發文區 -->
      ${canPost ? `
        <div class="composer-box">
          <div class="role-picker-wrap">
            <div class="role-picker-label">🎭 步驟 1：選擇你要扮演的動態角色（四選一）</div>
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

          <div class="role-picker-label">✍️ 步驟 2：針對【${escapeHtml(activePrompt.title)}】發表串文</div>
          <textarea id="threadComposerInput" class="composer-textarea" maxlength="250" placeholder="${escapeHtml(curRole.placeholder)}" oninput="updateCharCount(this.value)"></textarea>
          <div class="composer-footer">
            <span class="char-hint" id="composerCharHint">目前已選角色：【${curRole.name}】 · 0 / 250 字（自動同步存入 Cloudflare 資料庫）</span>
            <button type="button" class="btn btn-primary" onclick="submitThreadPost()">🚀 立即發佈串文</button>
          </div>
        </div>
      ` : ""}

      <!-- 串文列表 -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:0.84rem;font-weight:800;color:var(--ink-secondary);">
        <span>📢 本班本主題共 ${realPosts.length} 則學生串文（＋ ${seedPosts.length} 則情境引導）</span>
        <span style="font-size:0.76rem;color:var(--ink-muted);">點擊「🌈 認同」噴彩虹泡泡 · 點擊「🔥 炎上」燃彩虹火焰</span>
      </div>

      <div class="threads-feed" id="threadsFeed">
        ${allPosts.map((post) => {
          const rMeta = getRoleMeta(post.roleId);
          const postRx = rxMap[post.id] || {};
          const rxValues = Object.values(postRx);
          const likeCount = rxValues.filter((x) => x.type === "likes").length;
          const flameCount = rxValues.filter((x) => x.type === "anger").length;
          const myRx = user && !user.isTeacher ? postRx[myUserKey] : null;
          const authorDisplay = post.isSeed
            ? post.author
            : (post.isTeacher
                ? `👑 ${post.name || "指導老師"}`
                : `${post.classCode || ""}班 ${post.seat || ""}號 ${post.name || "同學"}`);

          return `
            <article class="thread-card ${post.isSeed ? "seed-card" : ""}" data-post-id="${escapeHtml(post.id)}">
              <div class="fx-layer"></div>
              <div class="thread-card-top">
                ${renderCuteAvatar(rMeta.id, "sm")}
                <div class="thread-card-body">
                  <div class="thread-meta">
                    <span class="thread-author">${escapeHtml(authorDisplay)}</span>
                    <span class="role-chip ${rMeta.chipClass}">角色：${rMeta.name}</span>
                    ${post.isSeed ? `<span class="role-chip" style="background:var(--bg-subtle);color:var(--ink-muted);">情境引導</span>` : ""}
                    <span class="thread-time">${post.isSeed ? "暖身題" : formatTime(post.createdAt)}</span>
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
    const topicId = getActiveTopicId();
    currentTopicData = await window.SexEdCloud.subscribeTopic(topicId);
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

  window.selectPrompt = function (promptKey) {
    currentPromptKey = promptKey;
    subscribeActiveTopic();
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
      hint.textContent = `目前已選角色：【${r.name}】 · ${val.length} / 250 字（自動同步存入 Cloudflare 資料庫）`;
    }
  };

  window.submitThreadPost = async function () {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      openLoginGate();
      return;
    }
    const cfg = window.SexEdCloud.getCourseConfig();
    if (!cfg.threadsEnabled && !user.isTeacher) {
      showToast("⏸️ 老師目前已關閉討論發言！");
      return;
    }
    if (Date.now() - lastSubmitAt < 1200) return;

    const ta = document.getElementById("threadComposerInput");
    const text = String(ta ? ta.value : "").trim();
    if (!text) {
      showToast("請先輸入你想發表的觀點內容！");
      if (ta) ta.focus();
      return;
    }

    lastSubmitAt = Date.now();
    const topicId = getActiveTopicId();
    const res = await window.SexEdCloud.publishPost(topicId, {
      roleId: selectedRoleId,
      author: user.isTeacher ? "指導老師" : `${user.classCode}班 ${user.seat}號 ${user.name}`,
      authorKey: user.isTeacher ? "TEACHER" : `${user.classCode}_${user.seat}_${user.studentId}`,
      classCode: window.SexEdCloud.getActiveClassCode(),
      seat: user.seat,
      name: user.name,
      gender: user.gender,
      isTeacher: user.isTeacher,
      text
    });

    if (ta) ta.value = "";
    if (res.queued) {
      showToast("📶 目前網路不穩，串文已暫存本地並將於連線恢復時自動補傳！");
    } else {
      showToast("✅ 串文已即時同步並存入 Cloudflare 資料庫！");
    }
  };

  window.handleReact = async function (postId, type) {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (!user) {
      openLoginGate();
      return;
    }
    const cfg = window.SexEdCloud.getCourseConfig();
    if (!cfg.threadsEnabled && !user.isTeacher) {
      showToast("⏸️ 老師目前已關閉討論互動！");
      return;
    }
    const topicId = getActiveTopicId();
    const res = await window.SexEdCloud.sendReaction(topicId, postId, type, user);
    if (res.duplicate) {
      showToast("你已經對這則串文表態過囉！（每人每則限一次）");
      // 即使重覆點也輕微播放一次視覺回饋提醒已投過
      return;
    }
    // 立刻觸發彩虹泡泡或彩虹火焰！
    requestAnimationFrame(() => triggerPostEffect(postId, type));
  };

  window.scrollToThreads = function () {
    const el = document.getElementById("threadsPanel");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ==================== 登入驗證門禁 ====================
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
    const g7 = (window.CLASS_OPTIONS || []).filter((c) => c.code.startsWith("1"));
    const g9 = (window.CLASS_OPTIONS || []).filter((c) => c.code.startsWith("3"));
    sel.innerHTML = `
      <option value="">請選擇班級...</option>
      <optgroup label="中一（七年級 101–111）">
        ${g7.map((c) => `<option value="${c.code}">${c.code}（${c.label}）</option>`).join("")}
      </optgroup>
      <optgroup label="中三（九年級 301–312）">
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
    showToast(`🎉 歡迎 ${res.student.classCode}班 ${res.student.name}！已帶你進入指定閱讀單元。`);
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
    showToast("👑 已登入教師管理模式！您可設定起始單元並隨時開關 Threads 討論。");
  };

  function updateHeaderAuthUI() {
    const user = window.getEffectiveUser && window.getEffectiveUser();
    const pill = document.getElementById("userStatusPill");
    const teacherBtns = document.getElementById("teacherQuickControls");
    const logoutBtn = document.getElementById("logoutBtn");
    const cfg = window.SexEdCloud.getCourseConfig();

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
        quickToggle.className = `btn btn-sm ${cfg.threadsEnabled ? "btn-teal" : "btn-danger"}`;
        quickToggle.textContent = cfg.threadsEnabled ? "💬 Threads：開放中（點此關閉）" : "🔒 Threads：已關閉（點此開啟）";
      }
    }
  }

  window.onAuthStateChanged = function (user) {
    updateHeaderAuthUI();
    if (!user) {
      openLoginGate();
      return;
    }
    closeLoginGate();
    // 學生登入後自動進入老師設定的起始／指定單元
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

  // ==================== 教師設定後台 ====================
  window.quickToggleThreads = async function () {
    if (!window.isTeacherUser()) return;
    const cfg = window.SexEdCloud.getCourseConfig();
    const nextEnabled = !cfg.threadsEnabled;
    await window.SexEdCloud.saveCourseConfig({ threadsEnabled: nextEnabled });
    showToast(nextEnabled ? "✅ 已開啟全班 Threads 討論！" : "🔒 已即時關閉全班 Threads 討論！");
  };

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
    document.getElementById("teacherAccessModeSelect").value = cfg.accessMode || "from_start";
    document.getElementById("teacherThreadsToggle").checked = Boolean(cfg.threadsEnabled);
    document.getElementById("teacherLockModeSelect").value = cfg.threadsLockMode || "readonly";
    document.getElementById("teacherCloudUrlInput").value = window.SexEdCloud.getCloudApiUrl();
    document.getElementById("teacherModal").classList.add("open");
  };

  window.closeTeacherModal = function () {
    document.getElementById("teacherModal").classList.remove("open");
  };

  window.saveTeacherSettings = async function () {
    if (!window.isTeacherUser()) return;
    const startUnitId = document.getElementById("teacherStartUnitSelect").value;
    const accessMode = document.getElementById("teacherAccessModeSelect").value;
    const threadsEnabled = document.getElementById("teacherThreadsToggle").checked;
    const threadsLockMode = document.getElementById("teacherLockModeSelect").value;
    const newUrl = document.getElementById("teacherCloudUrlInput").value.trim();

    if (newUrl && newUrl !== window.SexEdCloud.getCloudApiUrl()) {
      window.SexEdCloud.setCloudApiUrl(newUrl);
    }

    const res = await window.SexEdCloud.saveCourseConfig({
      startUnitId,
      accessMode,
      threadsEnabled,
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
    window.SexEdCloud.setTeacherViewClass(code);
    subscribeActiveTopic();
  };

  window.exportCurrentTopicCsv = function () {
    const posts = Object.values((currentTopicData && currentTopicData.posts) || {});
    const rxMap = (currentTopicData && currentTopicData.reactions) || {};
    if (!posts.length) {
      showToast("本班這個主題目前還沒有學生發言喔！");
      return;
    }
    const header = ["時間", "班級", "座號", "姓名", "選擇角色", "發言內容", "🌈認同數", "🔥炎上數"];
    const rows = posts.map((p) => {
      const rxs = Object.values(rxMap[p.id] || {});
      const likes = rxs.filter((x) => x.type === "likes").length;
      const anger = rxs.filter((x) => x.type === "anger").length;
      return [
        new Date(p.createdAt || Date.now()).toLocaleString("zh-TW"),
        p.classCode || "",
        p.seat || "",
        p.name || "",
        getRoleMeta(p.roleId).name,
        `"${String(p.text || "").replace(/"/g, '""')}"`,
        likes,
        anger
      ].join(",");
    });
    const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `談談性Threads_${window.SexEdCloud.getActiveClassCode()}_${currentUnitId}_${currentPromptKey}.csv`;
    a.click();
    showToast("📥 已匯出本班討論紀錄 CSV！");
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

  // ==================== 初始化 ====================
  function bootstrap() {
    // 還原護眼主題與字體大小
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

    // 訂閱 Cloudflare 雲端事件
    window.SexEdCloud.on("status", (st) => {
      const badge = document.getElementById("cloudStatusBadge");
      if (!badge) return;
      badge.className = `cloud-badge ${st.mode === "ws" ? "" : "warn"}`;
      badge.innerHTML = `<span class="cloud-dot"></span><span>${st.mode === "ws" ? "Cloudflare 零輪詢即時中" : escapeHtml(st.detail)}</span>`;
    });

    window.SexEdCloud.on("threads", (ev) => {
      if (ev.topicId === getActiveTopicId()) {
        currentTopicData = ev.data;
        renderThreadsPanel();
      }
    });

    window.SexEdCloud.on("reaction", (ev) => {
      if (ev.topicId === getActiveTopicId() && ev.fromRemote) {
        // 收到其他同學即時認同或炎上，立刻在畫面上噴出彩虹泡泡或彩虹火焰！
        requestAnimationFrame(() => triggerPostEffect(ev.postId, ev.type));
      }
    });

    window.SexEdCloud.on("config", () => {
      updateHeaderAuthUI();
      ensureAllowedUnit();
      renderToc();
      renderReader();
      renderThreadsPanel();
    });

    window.SexEdCloud.init();

    // 檢查是否已登入
    const user = window.getEffectiveUser && window.getEffectiveUser();
    if (user) {
      window.onAuthStateChanged(user);
    } else {
      renderToc();
      renderReader();
      openLoginGate();
    }
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
