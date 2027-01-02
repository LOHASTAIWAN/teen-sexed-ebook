/* ==========================================================================
   羊咩咩（幽默又最懂青少年的性教育女老師）日漫羊造型 × 動態眨眼 × 表情徽章 × 6 種搞笑真羊叫聲
   (sheep-teacher-fx.js v15)
   - 移植自 2027 日漫造型羊互動引擎（純 Web Audio 三共振峰聲道合成，零延遲、離線可用）
   - 6 種日漫羊造型一鍵切換：珍咩（預設）/ 綿綿 / 鼾咩 / 閃咩 / 咩哥 / 灌咩
   ========================================================================== */

(function () {
  const STYLE_STORAGE_KEY = "sexed_sheep_teacher_style_v1";

  const SHEEP_TEACHER_STYLES = [
    {
      id: "zhenmei",
      shortName: "珍咩",
      label: "珍咩 🧋✨",
      title: "羊咩咩（珍奶系幽默女老師）",
      imgWebp: "assets/sheep/zhenmei.webp",
      imgPng: "assets/sheep/zhenmei.png",
      badgeBg: "linear-gradient(135deg,#ec4899,#f472b6)",
      voice: "baby_lamb",
      emote: "🧋✨",
      blinkType: "eyes",
      skin: "#fff1e0",
      eyes: [
        { cx: 40, cy: 35, rx: 6.2, ry: 5.5 },
        { cx: 61, cy: 32, rx: 5.5, ry: 5.2 }
      ],
      blinkDur: 3.1,
      blinkDelay: 0.9,
      quotes: [
        "咩～咩呀♪ 喝口珍奶，有什麼害羞的問題儘管問！",
        "身體界線跟微糖去冰一樣，要照自己喜歡的來喔！",
        "別怕尷尬，羊咩咩什麼大風大浪都聽過啦～"
      ]
    },
    {
      id: "mianmian",
      shortName: "綿綿",
      label: "綿綿 💕羞",
      title: "羊咩咩（溫柔暖心女老師）",
      imgWebp: "assets/sheep/mianmian.webp",
      imgPng: "assets/sheep/mianmian.png",
      badgeBg: "linear-gradient(135deg,#a855f7,#f472b6)",
      voice: "shy_bleat",
      emote: "💕羞",
      blinkType: "eyes",
      skin: "#fff0e0",
      eyes: [
        { cx: 48, cy: 43, rx: 6.2, ry: 4.5 },
        { cx: 72.5, cy: 43, rx: 5.8, ry: 4.4 }
      ],
      blinkDur: 3.9,
      blinkDelay: 1.4,
      quotes: [
        "咩…♡ 你的感受很重要，不用為了別人勉強自己喔",
        "其實你已經超級勇敢、超級棒了！",
        "有不敢跟爸媽說的心事，先悄悄問羊咩咩吧♡"
      ]
    },
    {
      id: "hanmei",
      shortName: "鼾咩",
      label: "鼾咩 💤Zzz",
      title: "羊咩咩（佛系學霸女老師）",
      imgWebp: "assets/sheep/hanmei.webp",
      imgPng: "assets/sheep/hanmei.png",
      badgeBg: "linear-gradient(135deg,#0891b2,#38bdf8)",
      voice: "yawn_goat",
      emote: "💤Zzz",
      blinkType: "eyes",
      skin: "#fff1e0",
      eyes: [
        { cx: 50, cy: 36, rx: 6.0, ry: 3.2 },
        { cx: 75, cy: 36, rx: 5.2, ry: 3.2 }
      ],
      blinkDur: 4.5,
      blinkDelay: 0.7,
      quotes: [
        "呼～咩～～段考熬夜不只長不高，月經也會抗議喔…",
        "我沒打瞌睡，我是在幫你查最新醫學資料！",
        "深呼吸放鬆，大部分青春期煩惱其實都超正常～"
      ]
    },
    {
      id: "shanmei",
      shortName: "閃咩",
      label: "閃咩 ✨SSR!",
      title: "羊咩咩（電競梗王女老師）",
      imgWebp: "assets/sheep/shanmei.webp",
      imgPng: "assets/sheep/shanmei.png",
      badgeBg: "linear-gradient(135deg,#7c3aed,#06b6d4)",
      voice: "vibrato_gamer",
      emote: "✨SSR!",
      blinkType: "eyes",
      skin: "#fff0e2",
      eyes: [
        { cx: 49, cy: 37.5, rx: 6.2, ry: 5.0 }
      ],
      blinkDur: 3.3,
      blinkDelay: 1.9,
      quotes: [
        "咩哈哈哈哈～保護自己的觀念點滿直接變 SSR 級！",
        "把 A 片當教材就像打排位不看地圖，必翻車啦！",
        "遇到怪人越界直接開大絕拒絕，羊咩咩幫你 Carry！"
      ]
    },
    {
      id: "mege",
      shortName: "咩哥",
      label: "咩哥 ⚡必勝!",
      title: "羊咩咩（墨鏡霸氣女老師）",
      imgWebp: "assets/sheep/mege.webp",
      imgPng: "assets/sheep/mege.png",
      badgeBg: "linear-gradient(135deg,#dc2626,#f59e0b)",
      voice: "scream_goat",
      emote: "⚡必勝!",
      blinkType: "glint",
      blinkDur: 3.4,
      blinkDelay: 0.4,
      quotes: [
        "咩——啊！！誰敢笑你身材，直接霸氣嗆回去！",
        "不拍私密照、不聽鬼話情勒，保護自己必勝！",
        "墨鏡一戴誰都不愛，身體自主權永遠歸你自己！"
      ]
    },
    {
      id: "guanmei",
      shortName: "灌咩",
      label: "灌咩 🔥🏀",
      title: "羊咩咩（熱血體育系女老師）",
      imgWebp: "assets/sheep/guanmei.webp",
      imgPng: "assets/sheep/guanmei.png",
      badgeBg: "linear-gradient(135deg,#ea580c,#fbbf24)",
      voice: "hype_triple",
      emote: "🔥🏀",
      blinkType: "eyes",
      skin: "#fff0de",
      eyes: [
        { cx: 33, cy: 32.5, rx: 6.2, ry: 5.6 },
        { cx: 54.5, cy: 31.5, rx: 5.2, ry: 5.4 }
      ],
      blinkDur: 2.8,
      blinkDelay: 1.5,
      quotes: [
        "咩！咩！咩！！跑 800 公尺挑對運動內衣超重要！",
        "健康發育靠睡飽＋多運動，別信網路奇怪偏方！",
        "尊重隊友也尊重界線，球場跟感情都一樣帥！"
      ]
    }
  ];

  let sharedAudioCtx = null;
  function getSheepAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AC();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  }

  /* 三共振峰真羊聲道合成器（F1/F2/F3 口腔鼻腔共振 ＋ 聲帶顫音 ＋ 氣音噪音） */
  function synthGoatSyllable(ctx, startTime, cfg) {
    const dur = cfg.dur || 0.45;
    const fStart = cfg.fStart || 260;
    const fMid = cfg.fMid || fStart * 1.12;
    const fEnd = cfg.fEnd || fStart * 0.88;
    const vibHz = cfg.vibHz || 12;
    const vibDepth = cfg.vibDepth || 18;
    const tremDepth = cfg.tremDepth || 0.32;
    const vol = cfg.vol || 0.34;
    const formants = cfg.formants || [
      { f: 720, q: 4.2, g: 1.0 },
      { f: 1850, q: 5.5, g: 0.72 },
      { f: 2950, q: 6.0, g: 0.35 }
    ];

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";

    osc1.frequency.setValueAtTime(fStart, startTime);
    osc1.frequency.linearRampToValueAtTime(fMid, startTime + dur * 0.32);
    osc1.frequency.exponentialRampToValueAtTime(Math.max(80, fEnd), startTime + dur);

    osc2.frequency.setValueAtTime(fStart * 1.007, startTime);
    osc2.frequency.linearRampToValueAtTime(fMid * 1.007, startTime + dur * 0.32);
    osc2.frequency.exponentialRampToValueAtTime(Math.max(80, fEnd * 1.007), startTime + dur);

    const vib = ctx.createOscillator();
    const vibFreqGain = ctx.createGain();
    vib.type = "sine";
    vib.frequency.setValueAtTime(vibHz, startTime);
    vibFreqGain.gain.setValueAtTime(vibDepth, startTime);
    vib.connect(vibFreqGain);
    vibFreqGain.connect(osc1.frequency);
    vibFreqGain.connect(osc2.frequency);

    const noiseLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = (Math.random() * 2 - 1) * (cfg.breath || 0.12);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const sourceBus = ctx.createGain();
    sourceBus.gain.value = 0.85;
    osc1.connect(sourceBus);
    osc2.connect(sourceBus);
    noise.connect(sourceBus);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, startTime);
    master.gain.linearRampToValueAtTime(vol, startTime + 0.035);
    master.gain.setValueAtTime(vol * 0.92, startTime + dur * 0.65);
    master.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    const trem = ctx.createOscillator();
    const tremGain = ctx.createGain();
    trem.type = "sine";
    trem.frequency.setValueAtTime(vibHz, startTime);
    tremGain.gain.setValueAtTime(vol * tremDepth, startTime);
    trem.connect(tremGain);
    tremGain.connect(master.gain);

    formants.forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(fm.f, startTime);
      bp.Q.setValueAtTime(fm.q, startTime);
      const fg = ctx.createGain();
      fg.gain.value = fm.g;
      sourceBus.connect(bp);
      bp.connect(fg);
      fg.connect(master);
    });

    master.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    noise.start(startTime);
    vib.start(startTime);
    trem.start(startTime);

    const stopAt = startTime + dur + 0.04;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    noise.stop(stopAt);
    vib.stop(stopAt);
    trem.stop(stopAt);
  }

  function playSheepFunnyVoice(voiceType) {
    try {
      const ctx = getSheepAudioCtx();
      if (!ctx) return;
      const t = ctx.currentTime + 0.01;

      if (voiceType === "scream_goat") {
        synthGoatSyllable(ctx, t, {
          dur: 0.2, fStart: 210, fMid: 260, fEnd: 310, vibHz: 11, vibDepth: 12, breath: 0.14, vol: 0.32
        });
        synthGoatSyllable(ctx, t + 0.18, {
          dur: 0.68, fStart: 420, fMid: 540, fEnd: 465, vibHz: 16.5, vibDepth: 34, tremDepth: 0.42, breath: 0.22, vol: 0.38,
          formants: [{ f: 880, q: 3.8, g: 1.0 }, { f: 2150, q: 5.0, g: 0.85 }, { f: 3200, q: 5.5, g: 0.45 }]
        });
      } else if (voiceType === "baby_lamb") {
        synthGoatSyllable(ctx, t, {
          dur: 0.24, fStart: 470, fMid: 530, fEnd: 495, vibHz: 10, vibDepth: 16, breath: 0.08, vol: 0.32,
          formants: [{ f: 920, q: 4.5, g: 1.0 }, { f: 2300, q: 5.5, g: 0.75 }, { f: 3400, q: 6.0, g: 0.35 }]
        });
        synthGoatSyllable(ctx, t + 0.28, {
          dur: 0.36, fStart: 510, fMid: 600, fEnd: 560, vibHz: 11.5, vibDepth: 20, breath: 0.08, vol: 0.34,
          formants: [{ f: 960, q: 4.5, g: 1.0 }, { f: 2400, q: 5.5, g: 0.78 }, { f: 3450, q: 6.0, g: 0.35 }]
        });
      } else if (voiceType === "yawn_goat") {
        synthGoatSyllable(ctx, t, {
          dur: 0.85, fStart: 245, fMid: 210, fEnd: 140, vibHz: 6.2, vibDepth: 14, tremDepth: 0.28, breath: 0.25, vol: 0.36,
          formants: [{ f: 560, q: 3.6, g: 1.0 }, { f: 1420, q: 4.8, g: 0.65 }, { f: 2500, q: 5.5, g: 0.25 }]
        });
      } else if (voiceType === "hype_triple") {
        [0, 0.19, 0.38].forEach((offset, idx) => {
          synthGoatSyllable(ctx, t + offset, {
            dur: idx === 2 ? 0.36 : 0.15,
            fStart: 310 + idx * 55,
            fMid: 365 + idx * 65,
            fEnd: 330 + idx * 45,
            vibHz: 13 + idx * 2,
            vibDepth: 20 + idx * 4,
            breath: 0.15,
            vol: 0.34
          });
        });
      } else if (voiceType === "vibrato_gamer") {
        synthGoatSyllable(ctx, t, {
          dur: 0.62, fStart: 340, fMid: 430, fEnd: 510, vibHz: 19.5, vibDepth: 36, tremDepth: 0.48, breath: 0.14, vol: 0.35,
          formants: [{ f: 820, q: 4.0, g: 1.0 }, { f: 2050, q: 5.2, g: 0.8 }, { f: 3100, q: 5.8, g: 0.4 }]
        });
      } else {
        synthGoatSyllable(ctx, t, {
          dur: 0.42, fStart: 520, fMid: 480, fEnd: 420, vibHz: 8.5, vibDepth: 12, tremDepth: 0.22, breath: 0.2, vol: 0.28,
          formants: [{ f: 900, q: 4.8, g: 0.95 }, { f: 2250, q: 5.5, g: 0.68 }, { f: 3300, q: 6.0, g: 0.3 }]
        });
      }
    } catch (_) {}
  }

  function buildSheepBlinkOverlay(s) {
    if (s.blinkType === "glint") {
      return `
        <svg class="sheep-blink-svg sheep-glint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
             style="animation-duration:${s.blinkDur}s;animation-delay:${s.blinkDelay}s;">
          <polygon points="44,27 50,27 46,37 40,37" fill="#ffffff" opacity="0.88"/>
          <polygon points="64,27 69,27 65,36 60,36" fill="#ffffff" opacity="0.88"/>
        </svg>
      `;
    }
    const eyes = Array.isArray(s.eyes) ? s.eyes : [];
    const skin = s.skin || "#fff0de";
    const marks = eyes.map((e) => `
      <ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${skin}"/>
      <path d="M${(e.cx - e.rx * 0.85).toFixed(1)} ${(e.cy + 0.5).toFixed(1)} Q${e.cx} ${(e.cy + e.ry * 0.72).toFixed(1)} ${(e.cx + e.rx * 0.85).toFixed(1)} ${(e.cy + 0.5).toFixed(1)}"
            fill="none" stroke="#4a2c1d" stroke-width="2.1" stroke-linecap="round"/>
    `).join("");
    return `
      <svg class="sheep-blink-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
           style="animation-duration:${s.blinkDur}s;animation-delay:${s.blinkDelay}s;">
        ${marks}
      </svg>
    `;
  }

  function getSheepStyleById(id) {
    return SHEEP_TEACHER_STYLES.find((s) => s.id === id) || SHEEP_TEACHER_STYLES[0];
  }

  function getSelectedSheepStyle() {
    try {
      const saved = localStorage.getItem(STYLE_STORAGE_KEY);
      if (saved) return getSheepStyleById(saved);
    } catch (_) {}
    return SHEEP_TEACHER_STYLES[0]; // 預設：珍咩（珍奶系幽默女老師）
  }

  function setSelectedSheepStyle(id) {
    const style = getSheepStyleById(id);
    try { localStorage.setItem(STYLE_STORAGE_KEY, style.id); } catch (_) {}
    return style;
  }

  function renderSheepTeacherAvatarHtml(styleId) {
    const s = styleId ? getSheepStyleById(styleId) : getSelectedSheepStyle();
    return `
      <button type="button" class="teacher-avatar-frame sheep-interactive" data-sheep-id="${s.id}"
              onclick="triggerSheepTeacherReaction(this)"
              title="點我聽「羊咩咩（${s.shortName}）」搞笑真羊叫聲＋互動表情！">
        <span class="sheep-emote-badge" style="background:${s.badgeBg};">${s.emote}</span>
        <span class="sheep-body-wrap">
          <picture>
            <source srcset="${s.imgWebp}?v=20270102-v15" type="image/webp" />
            <img class="sheep-avatar-img" src="${s.imgPng}?v=20270102-v15" alt="羊咩咩（${s.shortName}）" draggable="false" loading="lazy" decoding="async" />
          </picture>
          ${buildSheepBlinkOverlay(s)}
        </span>
        <span class="sheep-tap-hint">點我咩叫 🔊</span>
      </button>
    `;
  }

  function renderSheepStylePickerHtml() {
    const cur = getSelectedSheepStyle();
    return `
      <div class="sheep-style-picker" role="group" aria-label="切換羊咩咩日漫造型">
        <span class="sheep-picker-label">🐑 切換羊咩咩造型：</span>
        ${SHEEP_TEACHER_STYLES.map((s) => `
          <button type="button"
                  class="sheep-style-chip ${s.id === cur.id ? "active" : ""}"
                  style="${s.id === cur.id ? `background:${s.badgeBg};color:#fff;border-color:transparent;` : ""}"
                  onclick="selectSheepTeacherStyle('${s.id}')">
            ${s.label}
          </button>
        `).join("")}
      </div>
    `;
  }

  const quoteCounters = {};
  window.triggerSheepTeacherReaction = function (btnEl) {
    const id = (btnEl && btnEl.getAttribute("data-sheep-id")) || getSelectedSheepStyle().id;
    const s = getSheepStyleById(id);
    playSheepFunnyVoice(s.voice);

    if (btnEl) {
      btnEl.classList.remove("is-bouncing");
      void btnEl.offsetWidth;
      btnEl.classList.add("is-bouncing");
      const emote = btnEl.querySelector(".sheep-emote-badge");
      if (emote) {
        emote.classList.add("show");
        clearTimeout(btnEl._emoteTimer);
        btnEl._emoteTimer = setTimeout(() => emote.classList.remove("show"), 1900);
      }
      clearTimeout(btnEl._bounceTimer);
      btnEl._bounceTimer = setTimeout(() => btnEl.classList.remove("is-bouncing"), 950);
    }

    const qIdx = quoteCounters[s.id] || 0;
    quoteCounters[s.id] = qIdx + 1;
    const line = s.quotes[qIdx % s.quotes.length];
    if (typeof window.showToast === "function") {
      window.showToast(`🐑 羊咩咩（${s.shortName} ${s.emote}）：${line}`);
    }
  };

  window.SheepTeacherFX = {
    SHEEP_TEACHER_STYLES,
    getSheepStyleById,
    getSelectedSheepStyle,
    setSelectedSheepStyle,
    playSheepFunnyVoice,
    buildSheepBlinkOverlay,
    renderSheepTeacherAvatarHtml,
    renderSheepStylePickerHtml
  };
})();
