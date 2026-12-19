/* ==========================================================================
   青春期談談性｜互動電子書 × Threads 動態角色討論 主程式 (app.js)
   ========================================================================== */

(function () {
  // 四大角色設定與全身時尚動態可愛 SVG 角色立繪
  const ROLES = [
    {
      id: "boy",
      name: "男生",
      sub: "街頭潮男穿搭",
      chipClass: "boy",
      placeholder: "以「男生」的視角說說你的真實想法或經驗..."
    },
    {
      id: "girl",
      name: "女生",
      sub: "Y2K 甜酷少女",
      chipClass: "girl",
      placeholder: "以「女生」的視角說說你的感受或建議..."
    },
    {
      id: "parent",
      name: "父母",
      sub: "文青時尚爸媽",
      chipClass: "parent",
      placeholder: "如果站在「父母」的角度，你會怎麼擔心或回應？"
    },
    {
      id: "passerby",
      name: "路人",
      sub: "珍奶吃瓜潮貓",
      chipClass: "passerby",
      placeholder: "以理性「路人」的角度發表你的觀察..."
    }
  ];

  function getRoleMeta(id) {
    return ROLES.find((r) => r.id === id) || ROLES[3];
  }

  // 全身超可愛時尚 Q 版動態 SVG 角色生成器（viewBox 0 0 88 128）
  function renderCuteAvatar(roleId, sizeClass = "") {
    const uid = `${roleId}_${Math.random().toString(36).slice(2, 6)}`;
    if (roleId === "boy") {
      // 男生：反戴潮流棒球帽 + 掛頸耳機 + 撞色 Oversize 帽T + 寬褲 + 紅白高筒球鞋 + 比YA
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 88 128">
          <defs>
            <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bae6fd"/>
            </linearGradient>
            <linearGradient id="hood_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#2563eb"/>
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="80" height="120" rx="18" fill="url(#bg_${uid})"/>
          <ellipse cx="44" cy="116" rx="22" ry="5" fill="#0284c7" opacity="0.18"/>
          <g class="av-sway">
            <!-- 寬版工裝褲 & 紅白高筒潮鞋 -->
            <rect x="30" y="88" width="12" height="20" rx="5" fill="#1e293b"/>
            <rect x="46" y="88" width="12" height="20" rx="5" fill="#1e293b"/>
            <rect x="27" y="106" width="16" height="8" rx="4" fill="#ef4444"/>
            <rect x="27" y="111" width="16" height="3.5" rx="1.7" fill="#ffffff"/>
            <rect x="45" y="106" width="16" height="8" rx="4" fill="#ef4444"/>
            <rect x="45" y="111" width="16" height="3.5" rx="1.7" fill="#ffffff"/>

            <!-- Oversize 撞色潮牌帽T -->
            <path d="M24 62 Q44 55 64 62 L68 91 Q44 96 20 91 Z" fill="url(#hood_${uid})"/>
            <rect x="32" y="77" width="24" height="11" rx="5" fill="#1d4ed8" opacity="0.45"/>
            <path d="M44 66 L41 72 L45 72 L42 78 L48 70 L44 70 Z" fill="#fde047"/>

            <!-- 左手插口袋 / 右手比YA微擺 -->
            <path d="M24 66 Q16 74 22 84" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
            <g class="av-wiggle" style="transform-origin:64px 68px;">
              <path d="M64 66 Q73 60 72 50" fill="none" stroke="#2563eb" stroke-width="8" stroke-linecap="round"/>
              <circle cx="72" cy="48" r="5" fill="#fde6d0"/>
              <path d="M70 44 L68 38 M73 44 L76 38" stroke="#fde6d0" stroke-width="2.4" stroke-linecap="round"/>
            </g>

            <!-- 掛頸潮牌耳機 -->
            <path d="M33 59 Q44 66 55 59" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>
            <rect x="29" y="57" width="6" height="9" rx="3" fill="#facc15"/>
            <rect x="53" y="57" width="6" height="9" rx="3" fill="#facc15"/>

            <!-- Q版大頭 & 反戴潮流棒球帽 -->
            <g class="av-bob">
              <circle cx="44" cy="39" r="20" fill="#fde6d0"/>
              <!-- 蓬鬆碎髮 -->
              <path d="M24 36 Q26 19 44 19 Q62 19 64 36 Q56 26 44 27 Q32 26 24 36 Z" fill="#1e293b"/>
              <!-- 反戴撞色棒球帽 -->
              <path d="M25 26 Q44 12 63 26 Z" fill="#0284c7"/>
              <rect x="56" y="22" width="16" height="5" rx="2.5" fill="#facc15"/>
              <circle cx="44" cy="17" r="2.2" fill="#facc15"/>
              <!-- 靈動雙眼眨眼 -->
              <g class="av-blink">
                <circle cx="36.5" cy="40" r="2.9" fill="#0f172a"/>
                <circle cx="51.5" cy="40" r="2.9" fill="#0f172a"/>
                <circle cx="37.5" cy="39" r="1.1" fill="#ffffff"/>
                <circle cx="52.5" cy="39" r="1.1" fill="#ffffff"/>
              </g>
              <ellipse cx="31.5" cy="44.5" rx="3.5" ry="1.9" fill="#fda4af" opacity="0.72"/>
              <ellipse cx="56.5" cy="44.5" rx="3.5" ry="1.9" fill="#fda4af" opacity="0.72"/>
              <path d="M39 47 Q44 52 49 47" fill="none" stroke="#9a3412" stroke-width="2.3" stroke-linecap="round"/>
            </g>
          </g>
          <text class="av-float" x="10" y="22" font-size="12">⚡</text>
          <text class="av-float" x="68" y="24" font-size="11" style="animation-delay:0.6s;">✨</text>
        </svg>
      </span>`;
    }

    if (roleId === "girl") {
      // 女生：Y2K 雙丸子頭蝴蝶結 + 粉紫短版針織罩衫 + 格紋百褶裙 + 泡泡襪厚底瑪莉珍鞋 + 愛心小廢包
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 88 128">
          <defs>
            <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fdf2f8"/><stop offset="100%" stop-color="#f5d0fe"/>
            </linearGradient>
            <linearGradient id="top_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f472b6"/><stop offset="100%" stop-color="#a855f7"/>
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="80" height="120" rx="18" fill="url(#bg_${uid})"/>
          <ellipse cx="44" cy="116" rx="22" ry="5" fill="#db2777" opacity="0.18"/>
          <g class="av-sway">
            <!-- 美腿 + 泡泡襪 + 厚底瑪莉珍鞋 -->
            <rect x="34" y="92" width="7" height="14" rx="3" fill="#ffe4d6"/>
            <rect x="47" y="92" width="7" height="14" rx="3" fill="#ffe4d6"/>
            <rect x="32.5" y="100" width="10" height="9" rx="4" fill="#ffffff"/>
            <rect x="45.5" y="100" width="10" height="9" rx="4" fill="#ffffff"/>
            <rect x="30" y="107" width="14" height="7.5" rx="3.7" fill="#1e1b4b"/>
            <rect x="44" y="107" width="14" height="7.5" rx="3.7" fill="#1e1b4b"/>

            <!-- 紫色 Y2K 百褶短裙 -->
            <path d="M29 80 L59 80 L65 95 Q44 98 23 95 Z" fill="#7c3aed"/>
            <path d="M35 80 L32 95 M44 80 L44 96 M53 80 L56 95" stroke="#c4b5fd" stroke-width="1.5" opacity="0.7"/>

            <!-- 粉紫短版針織罩衫 + 白色小背心 -->
            <path d="M27 61 Q44 56 61 61 L60 81 L28 81 Z" fill="url(#top_${uid})"/>
            <rect x="38" y="61" width="12" height="20" rx="3" fill="#ffffff"/>
            <!-- 俏皮雙手 -->
            <path d="M27 65 Q17 72 20 80" fill="none" stroke="#f472b6" stroke-width="7.5" stroke-linecap="round"/>
            <circle cx="20" cy="81" r="4.2" fill="#ffe4d6"/>
            <g class="av-wiggle" style="transform-origin:61px 65px;">
              <path d="M61 65 Q71 58 72 49" fill="none" stroke="#a855f7" stroke-width="7.5" stroke-linecap="round"/>
              <circle cx="72" cy="48" r="4.4" fill="#ffe4d6"/>
            </g>

            <!-- 斜背迷你愛心小廢包 -->
            <line x1="33" y1="60" x2="57" y2="83" stroke="#fde047" stroke-width="2" stroke-dasharray="3 2"/>
            <path d="M58 83 C58 80 54 80 54 83 C54 86 58 89 58 89 C58 89 62 86 62 83 C62 80 58 80 58 83 Z" fill="#fb7185" stroke="#fff" stroke-width="1"/>

            <!-- Q版大頭 & 雙丸子頭 + 閃亮蝴蝶結髮夾 -->
            <g class="av-bob">
              <circle cx="23" cy="24" r="9.5" fill="#4c1d95"/>
              <circle cx="65" cy="24" r="9.5" fill="#4c1d95"/>
              <!-- 蝴蝶結裝飾 -->
              <path d="M18 19 L25 22 L19 26 Z M69 19 L63 22 L69 26 Z" fill="#fde047"/>
              <circle cx="44" cy="39" r="19.5" fill="#ffe4d6"/>
              <path d="M24 36 Q26 18 44 18 Q62 18 64 36 Q55 27 44 28 Q33 27 24 36 Z" fill="#4c1d95"/>
              <text x="51" y="28" font-size="9">⭐</text>
              <g class="av-blink">
                <circle cx="37" cy="40" r="2.9" fill="#3b0764"/>
                <circle cx="51" cy="40" r="2.9" fill="#3b0764"/>
                <circle cx="38" cy="38.8" r="1.1" fill="#ffffff"/>
                <circle cx="52" cy="38.8" r="1.1" fill="#ffffff"/>
              </g>
              <ellipse cx="31.5" cy="44.5" rx="3.8" ry="2" fill="#fb7185" opacity="0.72"/>
              <ellipse cx="56.5" cy="44.5" rx="3.8" ry="2" fill="#fb7185" opacity="0.72"/>
              <path d="M39.5 47 Q44 51.5 48.5 47" fill="none" stroke="#be123c" stroke-width="2.2" stroke-linecap="round"/>
            </g>
          </g>
          <text class="av-float" x="8" y="21" font-size="12">💖</text>
          <text class="av-float" x="67" y="21" font-size="11" style="animation-delay:0.5s;">✨</text>
        </svg>
      </span>`;
    }

    if (roleId === "parent") {
      // 父母：奶油杏色時尚風衣 + 英倫格紋圍巾 + 潮金絲眼鏡 + 手拿外帶熱拿鐵 + 寬褲小白鞋
      return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
        <svg viewBox="0 0 88 128">
          <defs>
            <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fed7aa"/>
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="80" height="120" rx="18" fill="url(#bg_${uid})"/>
          <ellipse cx="44" cy="116" rx="22" ry="5" fill="#d97706" opacity="0.2"/>
          <g class="av-sway">
            <!-- 深藍休閒寬褲 + 時尚小白鞋 -->
            <rect x="30" y="88" width="12" height="20" rx="4" fill="#1e3a8a"/>
            <rect x="46" y="88" width="12" height="20" rx="4" fill="#1e3a8a"/>
            <rect x="28" y="106" width="15" height="8" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
            <rect x="45" y="106" width="15" height="8" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>

            <!-- 奶油杏色時尚短版風衣 -->
            <path d="M24 61 Q44 56 64 61 L66 93 Q44 96 22 93 Z" fill="#f59e0b"/>
            <path d="M25 61 Q44 56 63 61 L65 92 L23 92 Z" fill="#eab308" opacity="0.35"/>
            <line x1="44" y1="62" x2="44" y2="93" stroke="#b45309" stroke-width="1.5"/>
            <circle cx="40" cy="74" r="1.8" fill="#78350f"/>
            <circle cx="40" cy="83" r="1.8" fill="#78350f"/>

            <!-- 紅橘英倫格紋圍巾 -->
            <rect x="29" y="56" width="30" height="9" rx="4.5" fill="#dc2626"/>
            <rect x="47" y="61" width="9" height="16" rx="3" fill="#ef4444"/>
            <line x1="33" y1="56" x2="33" y2="65" stroke="#fde047" stroke-width="1.5"/>
            <line x1="43" y1="56" x2="43" y2="65" stroke="#fde047" stroke-width="1.5"/>

            <!-- 左手自然擺動 / 右手拿時尚外帶拿鐵 -->
            <path d="M24 66 Q17 75 21 84" fill="none" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
            <g class="av-wiggle" style="transform-origin:63px 67px;">
              <path d="M63 66 Q70 72 69 78" fill="none" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
              <!-- 外帶咖啡杯 -->
              <path d="M64 70 L74 70 L72.5 83 L65.5 83 Z" fill="#ffffff" stroke="#78350f" stroke-width="1.2"/>
              <rect x="63" y="67.5" width="12" height="3" rx="1.5" fill="#78350f"/>
              <rect x="65" y="74" width="8" height="4.5" fill="#d97706"/>
            </g>

            <!-- Q版大頭 & 文青微捲髮 + 質感圓框眼鏡 -->
            <g class="av-bob">
              <circle cx="44" cy="39" r="19.5" fill="#fde6d0"/>
              <path d="M24 36 Q25 17 44 17 Q63 17 64 36 Q55 25 44 26 Q33 25 24 36 Z" fill="#78350f"/>
              <!-- 潮金絲圓框眼鏡 -->
              <circle cx="36.5" cy="40" r="5.6" fill="rgba(255,255,255,0.28)" stroke="#b45309" stroke-width="2"/>
              <circle cx="51.5" cy="40" r="5.6" fill="rgba(255,255,255,0.28)" stroke="#b45309" stroke-width="2"/>
              <line x1="42.1" y1="40" x2="45.9" y2="40" stroke="#b45309" stroke-width="2"/>
              <g class="av-blink">
                <circle cx="36.5" cy="40" r="2.2" fill="#451a03"/>
                <circle cx="51.5" cy="40" r="2.2" fill="#451a03"/>
              </g>
              <ellipse cx="30.5" cy="45.5" rx="3.2" ry="1.7" fill="#fca5a5" opacity="0.68"/>
              <ellipse cx="57.5" cy="45.5" rx="3.2" ry="1.7" fill="#fca5a5" opacity="0.68"/>
              <path d="M38.5 48 Q44 53 49.5 48" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
            </g>
          </g>
          <text class="av-float" x="64" y="22" font-size="12">☀️</text>
          <text class="av-float" x="9" y="24" font-size="11" style="animation-delay:0.4s;">☕</text>
        </svg>
      </span>`;
    }

    // passerby（路人：彩虹漁夫帽露貓耳 + 潮流墨鏡 + 紫色工裝背心 + 手拿珍奶吃瓜酷貓）
    return `<span class="cute-avatar ${sizeClass}" aria-hidden="true">
      <svg viewBox="0 0 88 128">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ede9fe"/><stop offset="100%" stop-color="#cffafe"/>
          </linearGradient>
          <linearGradient id="hat_${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ec4899"/><stop offset="50%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="80" height="120" rx="18" fill="url(#bg_${uid})"/>
        <ellipse cx="44" cy="116" rx="22" ry="5" fill="#7c3aed" opacity="0.18"/>
        <g class="av-sway">
          <!-- 牛仔寬褲 + 撞色厚底老爹鞋 -->
          <rect x="30" y="88" width="12" height="19" rx="5" fill="#3b82f6"/>
          <rect x="46" y="88" width="12" height="19" rx="5" fill="#3b82f6"/>
          <rect x="27" y="105" width="16" height="9" rx="4.5" fill="#a855f7"/>
          <rect x="27" y="110.5" width="16" height="3.5" rx="1.7" fill="#fde047"/>
          <rect x="45" y="105" width="16" height="9" rx="4.5" fill="#06b6d4"/>
          <rect x="45" y="110.5" width="16" height="3.5" rx="1.7" fill="#fde047"/>

          <!-- 螢光薄荷綠衛衣 + 紫色機能工裝背心 -->
          <path d="M24 62 Q44 56 64 62 L66 90 Q44 94 22 90 Z" fill="#2dd4bf"/>
          <path d="M29 61 L59 61 L60 89 L28 89 Z" fill="#6d28d9"/>
          <rect x="31" y="75" width="9" height="9" rx="2" fill="#8b5cf6"/>
          <rect x="48" y="75" width="9" height="9" rx="2" fill="#8b5cf6"/>

          <!-- 左手滑手機 / 右手舉起珍奶 -->
          <path d="M24 66 Q16 74 20 82" fill="none" stroke="#2dd4bf" stroke-width="7.5" stroke-linecap="round"/>
          <rect x="13" y="75" width="8" height="12" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
          <g class="av-wiggle" style="transform-origin:64px 66px;">
            <path d="M64 66 Q73 70 72 78" fill="none" stroke="#2dd4bf" stroke-width="7.5" stroke-linecap="round"/>
            <!-- 珍珠奶茶杯 -->
            <path d="M66 67 L77 67 L75 82 L68 82 Z" fill="#fde68a" stroke="#92400e" stroke-width="1.2"/>
            <line x1="71.5" y1="60" x2="71.5" y2="74" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="70" cy="79" r="1.4" fill="#1e1b4b"/>
            <circle cx="73" cy="79" r="1.4" fill="#1e1b4b"/>
            <circle cx="71.5" cy="76.5" r="1.4" fill="#1e1b4b"/>
          </g>

          <!-- 萌貓大頭 + 彩虹潮漁夫帽 + 反光墨鏡 -->
          <g class="av-bob">
            <ellipse cx="44" cy="41" rx="19" ry="17" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
            <!-- 彩虹潮流漁夫帽 -->
            <path d="M25 29 Q44 13 63 29 Z" fill="url(#hat_${uid})"/>
            <ellipse cx="44" cy="29" rx="25" ry="5" fill="url(#hat_${uid})"/>
            <!-- 從帽子裡探出的可愛白貓耳 -->
            <path d="M28 22 L30 11 L38 19 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
            <path d="M60 22 L58 11 L50 19 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
            <path d="M30 20 L31.2 14.5 L35.5 18.5 Z" fill="#f9a8d4"/>
            <path d="M58 20 L56.8 14.5 L52.5 18.5 Z" fill="#f9a8d4"/>
            <!-- 潮流反光墨鏡 -->
            <g class="av-blink">
              <rect x="29" y="34" width="13" height="8.5" rx="4" fill="#1e1b4b"/>
              <rect x="46" y="34" width="13" height="8.5" rx="4" fill="#1e1b4b"/>
              <line x1="42" y1="38" x2="46" y2="38" stroke="#1e1b4b" stroke-width="2.2"/>
              <line x1="32" y1="36" x2="36" y2="40" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="49" y1="36" x2="53" y2="40" stroke="#f472b6" stroke-width="1.8" stroke-linecap="round"/>
            </g>
            <ellipse cx="30" cy="45" rx="3.2" ry="1.8" fill="#f9a8d4" opacity="0.85"/>
            <ellipse cx="58" cy="45" rx="3.2" ry="1.8" fill="#f9a8d4" opacity="0.85"/>
            <path d="M40 46 Q42 49 44 46 Q46 49 48 46" fill="none" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
          </g>
        </g>
        <text class="av-float" x="8" y="21" font-size="11">🌈</text>
        <text class="av-float" x="68" y="21" font-size="11" style="animation-delay:0.5s;">🧋</text>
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
    const targetUnit = allUnits[targetIdx];
    if (cfg.accessMode === "all") return true;
    if (cfg.accessMode === "lesson1") return targetUnit && targetUnit.chapterId === "ch3";
    if (cfg.accessMode === "lesson2") return targetUnit && targetUnit.chapterId === "ch4";
    if (cfg.accessMode === "single") return targetIdx === startIdx;
    return targetIdx >= startIdx; // "from_start"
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

  // ==================== 渲染兩節課切換列 ====================
  function renderLessonBar() {
    const nav = document.getElementById("lessonNavBar");
    if (!nav) return;
    const unit = getUnitById(currentUnitId);
    const activeLesson = unit ? unit.lesson : 1;
    const l1Allowed = allUnits.some((u) => u.lesson === 1 && isUnitAllowedForUser(u.id));
    const l2Allowed = allUnits.some((u) => u.lesson === 2 && isUnitAllowedForUser(u.id));

    nav.innerHTML = `
      <button type="button" class="lesson-tab ${activeLesson === 1 ? "active" : ""} ${l1Allowed ? "" : "locked"}" onclick="switchLesson(1)">
        <div>
          <div class="lesson-tab-title">${l1Allowed ? "📘" : "🔒"} 第一節課｜第三章（14 單元）</div>
          <div class="lesson-tab-sub">性教育讓家長和孩子更加親近（p.114–150）</div>
        </div>
        <span class="badge-pill badge-chapter">14 單元</span>
      </button>
      <button type="button" class="lesson-tab ${activeLesson === 2 ? "active" : ""} ${l2Allowed ? "" : "locked"}" onclick="switchLesson(2)">
        <div>
          <div class="lesson-tab-title">${l2Allowed ? "💖" : "🔒"} 第二節課｜第四章（21 單元）</div>
          <div class="lesson-tab-sub">關於性，青春期女孩最想知道的問題（p.151–197）</div>
        </div>
        <span class="badge-pill badge-topic">21 單元</span>
      </button>
    `;
  }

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
    renderLessonBar();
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
            針對下方本單元焦點議題，挑選全身可愛時尚角色發言！被認同爆出🌈彩虹泡泡、被炎上燃起🔥彩虹火焰！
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

      <!-- 本單元精選 1 個青少年高動機焦點討論主題 -->
      <div class="prompt-hero-card">
        <div class="prompt-card-badge">🔥 本單元精選焦點討論 · ${escapeHtml(activePrompt.tag)}</div>
        <div class="prompt-card-title">${escapeHtml(activePrompt.title)}</div>
        <div class="prompt-card-desc">${escapeHtml(activePrompt.desc)}</div>
      </div>

      <!-- 4 角色全身時尚可愛選擇器 + 發文區 -->
      ${canPost ? `
        <div class="composer-box">
          <div class="role-picker-wrap">
            <div class="role-picker-label">🎭 步驟 1：選擇你要扮演的全身時尚角色（四選一）</div>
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
