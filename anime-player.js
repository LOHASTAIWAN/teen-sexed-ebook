/* ==========================================================================
   青春期談談性｜滿版日式浪漫雙角色動畫劇場播放器 (anime-player.js v13.0)
   - AnimeBgmEngine：4 大情緒日系鋼琴弦樂即時合成 + 自動 Ducking
   - Dual-Character Stage：雙角色同台對手戲（說話高亮彈動／傾聽退後壓暗）
   - Canvas Ambient FX：櫻花粉瓣 / 金色星塵 / 溫柔螢光 / 雨夜光絲
   - Seamless Preload：預載下一句台灣國語 MP3，無縫自動連播 84 句
   - Smart HUD：播放中靜置自動淡出浮動控制列，滿版 90%+ 絕美畫面
   ========================================================================== */

class AnimeBgmEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.padGain = null;
    this.pianoGain = null;
    this.currentMood = null;
    this.muted = false;
    this.ducked = false;
    this.playing = false;
    this.loopTimer = null;
    this.stepIdx = 0;

    this.moods = {
      warm_campus: {
        tempoMs: 660,
        baseVol: 0.25,
        padCutoff: 980,
        chords: [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 62], [57, 60, 64, 67]],
        melody: [72, 74, 76, 72, 79, 76, 74, 72, 71, 74, 76, 79, 76, 72, 69, 72]
      },
      suspense: {
        tempoMs: 540,
        baseVol: 0.22,
        padCutoff: 640,
        chords: [[50, 53, 57, 62], [49, 52, 55, 61], [48, 52, 55, 60], [46, 50, 53, 58]],
        melody: [62, 65, 64, 62, 61, 64, 67, 64, 60, 64, 62, 60, 58, 62, 61, 64]
      },
      sad_conflict: {
        tempoMs: 800,
        baseVol: 0.23,
        padCutoff: 760,
        chords: [[52, 55, 59, 62], [48, 52, 55, 59], [55, 59, 62, 66], [47, 50, 54, 59]],
        melody: [71, 69, 67, 64, 67, 69, 71, 74, 71, 67, 66, 64, 62, 64, 66, 67]
      },
      solemn_court: {
        tempoMs: 760,
        baseVol: 0.21,
        padCutoff: 730,
        chords: [[48, 51, 55, 58], [44, 48, 51, 55], [46, 50, 53, 58], [43, 47, 50, 55]],
        melody: [67, 70, 72, 67, 68, 70, 72, 75, 74, 70, 67, 70, 67, 63, 65, 67]
      }
    };
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.22;
      this.masterGain.connect(this.ctx.destination);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.52;
      this.padGain.connect(this.masterGain);

      this.pianoGain = this.ctx.createGain();
      this.pianoGain.gain.value = 0.88;
      this.pianoGain.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return true;
  }

  midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  updateMasterVolume() {
    if (!this.ctx || !this.masterGain) return;
    const cfg = this.moods[this.currentMood] || this.moods.warm_campus;
    const target = this.muted ? 0 : (this.ducked ? cfg.baseVol * 0.28 : cfg.baseVol);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, this.ducked ? 0.14 : 0.42);
  }

  setMuted(flag) { this.muted = Boolean(flag); this.updateMasterVolume(); }
  setDucking(flag) { this.ducked = Boolean(flag); this.updateMasterVolume(); }

  playPiano(midi, dur = 1.6, gainAmt = 0.14) {
    if (!this.ctx || !this.pianoGain) return;
    const now = this.ctx.currentTime;
    const freq = this.midiToFreq(midi);
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const flt = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    o1.type = "triangle"; o1.frequency.setValueAtTime(freq, now);
    o2.type = "sine"; o2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.value = 0.24;

    flt.type = "lowpass";
    flt.frequency.setValueAtTime(freq * 4.5, now);
    flt.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.3), now + dur);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmt, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    o1.connect(flt); o2.connect(g2); g2.connect(flt); flt.connect(env); env.connect(this.pianoGain);
    o1.start(now); o2.start(now); o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
  }

  playPad(chord, dur = 2.6, cutoff = 850) {
    if (!this.ctx || !this.padGain) return;
    const now = this.ctx.currentTime;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass"; flt.frequency.setValueAtTime(cutoff, now);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.65);
    env.gain.linearRampToValueAtTime(0.04, now + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.35);
    flt.connect(env); env.connect(this.padGain);

    chord.forEach((m) => {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(this.midiToFreq(m), now);
      o.detune.setValueAtTime((Math.random() - 0.5) * 8, now);
      o.connect(flt); o.start(now); o.stop(now + dur + 0.4);
    });
  }

  start(moodKey = "warm_campus") {
    if (!this.ensureCtx()) return;
    const mood = this.moods[moodKey] ? moodKey : "warm_campus";
    if (this.playing && this.currentMood === mood) { this.updateMasterVolume(); return; }
    this.stop();
    this.currentMood = mood;
    this.playing = true;
    this.stepIdx = 0;
    this.updateMasterVolume();

    const cfg = this.moods[mood];
    const tick = () => {
      if (!this.playing) return;
      const chordIdx = Math.floor(this.stepIdx / 4) % cfg.chords.length;
      const pos = this.stepIdx % 4;
      const chord = cfg.chords[chordIdx];
      if (pos === 0) {
        this.playPad(chord, (cfg.tempoMs * 4) / 1000, cfg.padCutoff);
        this.playPiano(chord[0] - 12, 2.2, 0.15);
      }
      this.playPiano(chord[pos % chord.length] + (pos === 3 ? 12 : 0), 1.3, 0.11);
      if (pos === 0 || pos === 2) this.playPiano(cfg.melody[this.stepIdx % cfg.melody.length], 1.75, 0.12);
      this.stepIdx++;
      this.loopTimer = setTimeout(tick, cfg.tempoMs);
    };
    tick();
  }

  stop() {
    this.playing = false;
    clearTimeout(this.loopTimer);
    this.loopTimer = null;
  }
}

window.AnimeBgmEngine = AnimeBgmEngine;

/* ==================== 日式浪漫粒子引擎（櫻花 / 星塵 / 螢光 / 細雨） ==================== */
class AmbientParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.mode = "petals";
    this.items = [];
    this.running = false;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.w = this.canvas.width = window.innerWidth;
    this.h = this.canvas.height = window.innerHeight;
  }

  setMode(mode) {
    this.mode = mode || "sparkles";
    this.items = [];
    const count = this.mode === "rain" ? 70 : (this.mode === "none" ? 0 : 32);
    for (let i = 0; i < count; i++) {
      this.items.push(this.spawn(true));
    }
    if (!this.running) this.loop();
  }

  spawn(randomY = false) {
    return {
      x: Math.random() * (this.w || 1280),
      y: randomY ? Math.random() * (this.h || 720) : -20,
      r: this.mode === "petals" ? (5 + Math.random() * 6) : (1.5 + Math.random() * 3.5),
      vx: this.mode === "petals" ? (-0.6 - Math.random() * 0.9) : (this.mode === "rain" ? -1.4 : (Math.random() - 0.5) * 0.4),
      vy: this.mode === "rain" ? (10 + Math.random() * 6) : (this.mode === "fireflies" ? (-0.25 - Math.random() * 0.45) : (0.5 + Math.random() * 1.1)),
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.04,
      a: 0.35 + Math.random() * 0.55
    };
  }

  loop() {
    if (!this.ctx) return;
    this.running = true;
    const draw = () => {
      this.ctx.clearRect(0, 0, this.w, this.h);
      for (let i = 0; i < this.items.length; i++) {
        const p = this.items[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        if (this.mode === "petals") {
          this.ctx.save();
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rot);
          this.ctx.fillStyle = `rgba(255, 204, 224, ${p.a})`;
          this.ctx.beginPath();
          this.ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        } else if (this.mode === "rain") {
          this.ctx.strokeStyle = `rgba(191, 219, 254, ${p.a * 0.45})`;
          this.ctx.lineWidth = 1.2;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p.x - 5, p.y + 18);
          this.ctx.stroke();
        } else if (this.mode === "fireflies") {
          this.ctx.fillStyle = `rgba(254, 240, 138, ${p.a * (0.6 + 0.4 * Math.sin(p.rot * 6))})`;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fill();
          if (p.y < -10) this.items[i] = { ...this.spawn(false), y: this.h + 10 };
          continue;
        } else {
          this.ctx.fillStyle = `rgba(255, 250, 220, ${p.a * (0.5 + 0.5 * Math.sin(p.rot * 5))})`;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fill();
        }

        if (p.y > this.h + 24 || p.x < -30 || p.x > this.w + 30) {
          this.items[i] = this.spawn(false);
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}

/* ==================== 滿版動畫劇場主控引擎 ==================== */
(function () {
  const dramas = window.ANIME_DRAMAS || [];
  const flatLines = window.ANIME_FLAT_LINES || [];
  const roles = window.ANIME_ROLES || {};
  const scenes = window.ANIME_SCENES || {};
  const bgmLabels = window.ANIME_BGM_LABELS || {};

  const bgm = new AnimeBgmEngine();
  let particles = null;

  const audioMain = new Audio();
  audioMain.preload = "auto";
  const audioPreload = new Audio();
  audioPreload.preload = "auto";

  let currentIdx = 0;
  let isPlaying = false;
  let autoAdvance = true;
  let bgmMuted = false;
  let lastSceneKey = "";
  let useBgA = true;
  let activeLeftRole = "boy";
  let activeRightRole = "girl";
  let nextTimer = null;
  let hudIdleTimer = null;

  const el = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = el("theaterToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function wakeHud() {
    const root = el("theaterRoot");
    if (root) root.classList.remove("hud-hidden");
    clearTimeout(hudIdleTimer);
    if (isPlaying) {
      hudIdleTimer = setTimeout(() => {
        const drawerOpen = el("dramaDrawer")?.classList.contains("open");
        if (isPlaying && !drawerOpen && root) root.classList.add("hud-hidden");
      }, 3600);
    }
  }

  function crossfadeScene(sceneKey) {
    if (sceneKey === lastSceneKey) return;
    lastSceneKey = sceneKey;
    const url = scenes[sceneKey] || "";
    const layerA = el("bgLayerA");
    const layerB = el("bgLayerB");
    if (!layerA || !layerB) return;

    if (useBgA) {
      layerB.style.backgroundImage = `url('${url}')`;
      layerB.classList.add("active");
      layerA.classList.remove("active");
    } else {
      layerA.style.backgroundImage = `url('${url}')`;
      layerA.classList.add("active");
      layerB.classList.remove("active");
    }
    useBgA = !useBgA;
  }

  function renderDramaDrawer() {
    const wrap = el("dramaListWrap");
    if (!wrap) return;
    wrap.innerHTML = dramas.map((d, epIdx) => `
      <button type="button" class="drama-item" data-ep-idx="${epIdx}" onclick="window.AnimeTheater.goToEpisode(${epIdx}, true)">
        <img class="drama-thumb" src="${scenes[d.scene] || ""}" alt="" loading="lazy" />
        <div class="drama-meta">
          <div class="drama-kicker">${d.epLabel} · ${bgmLabels[d.bgm] || ""}</div>
          <div class="drama-title">${d.title}</div>
          <div class="drama-orig">原書：${d.origTitle}</div>
        </div>
      </button>
    `).join("");
  }

  function updateControls() {
    const line = flatLines[currentIdx];
    const root = el("theaterRoot");
    if (root) root.classList.toggle("is-playing", isPlaying);

    const playBtn = el("btnPlayPause");
    const muteBtn = el("btnMuteBgm");
    const autoBtn = el("btnAutoNext");
    const prevBtn = el("btnPrevLine");
    const nextBtn = el("btnNextLine");
    const counter = el("lineCounter");
    const discuss = el("btnOpenThreads");

    if (playBtn) playBtn.innerHTML = isPlaying ? "⏸ 暫停" : "▶ 播放";
    if (muteBtn) muteBtn.textContent = bgmMuted ? "🔇" : "🎵";
    if (autoBtn) autoBtn.classList.toggle("active", autoAdvance);
    if (prevBtn) prevBtn.disabled = currentIdx <= 0;
    if (nextBtn) nextBtn.disabled = currentIdx >= flatLines.length - 1;
    if (counter) counter.textContent = `${currentIdx + 1} / ${flatLines.length}`;
    if (discuss && line) {
      discuss.href = `index.html?unit=${encodeURIComponent(line.unitId)}&tab=threads`;
    }
  }

  function preloadNext(idx) {
    const next = flatLines[idx + 1];
    if (next && next.audio) {
      audioPreload.src = next.audio;
      audioPreload.load();
    }
  }

  function renderLine(idx, shouldPlay = false) {
    currentIdx = Math.max(0, Math.min(flatLines.length - 1, idx));
    const line = flatLines[currentIdx];
    if (!line) return;

    const prevLine = currentIdx > 0 ? flatLines[currentIdx - 1] : null;
    const epChanged = !prevLine || prevLine.epIdx !== line.epIdx;

    // 切換背景場景與氛圍粒子
    crossfadeScene(line.scene);
    if (particles && (epChanged || !particles.items.length)) {
      particles.setMode(line.particle);
    }

    // 智慧分配左/右雙角色立繪（避免同一角色頻繁跳邊）
    let spSide = "left";
    if (line.speaker === activeRightRole) {
      spSide = "right";
      if (line.other && line.other !== activeRightRole) activeLeftRole = line.other;
    } else if (line.speaker === activeLeftRole) {
      spSide = "left";
      if (line.other && line.other !== activeLeftRole) activeRightRole = line.other;
    } else {
      // 新角色登場：替換目前非說話方的位置
      const replaceRight = prevLine && prevLine.speaker === activeLeftRole;
      if (replaceRight) {
        activeRightRole = line.speaker;
        spSide = "right";
        if (line.other && line.other !== line.speaker) activeLeftRole = line.other;
      } else {
        activeLeftRole = line.speaker;
        spSide = "left";
        if (line.other && line.other !== line.speaker) activeRightRole = line.other;
      }
    }

    const leftRole = roles[activeLeftRole] || roles.boy;
    const rightRole = roles[activeRightRole] || roles.girl;
    const spRole = roles[line.speaker] || roles.girl;

    const leftSlot = el("actorLeft");
    const rightSlot = el("actorRight");
    const imgLeft = el("imgLeft");
    const imgRight = el("imgRight");
    const moodLeft = el("moodLeft");
    const moodRight = el("moodRight");

    if (imgLeft) imgLeft.src = leftRole.avatar;
    if (imgRight) imgRight.src = rightRole.avatar;
    if (moodLeft) moodLeft.textContent = spSide === "left" ? line.emoji : "";
    if (moodRight) moodRight.textContent = spSide === "right" ? line.emoji : "";

    if (leftSlot) {
      leftSlot.classList.toggle("is-speaking", spSide === "left");
      leftSlot.classList.toggle("is-listening", spSide !== "left");
    }
    if (rightSlot) {
      rightSlot.classList.toggle("is-speaking", spSide === "right");
      rightSlot.classList.toggle("is-listening", spSide !== "right");
    }

    // 浮動標題
    if (el("stageEpLabel")) el("stageEpLabel").textContent = line.epLabel;
    if (el("stageBgmLabel")) el("stageBgmLabel").textContent = bgmLabels[line.bgm] || "";
    if (el("stageOrigTitle")) el("stageOrigTitle").textContent = line.origTitle;
    if (el("stageEpTitle")) el("stageEpTitle").textContent = line.epTitle;

    // 電影字幕與 4 幕進度小點
    const spPill = el("speakerPill");
    if (spPill) spPill.style.background = spRole.color || "#fb7185";
    if (el("speakerName")) el("speakerName").textContent = `${spRole.name}（${spRole.tag}）`;
    if (el("actDots")) {
      el("actDots").innerHTML = Array.from({ length: line.totalInEp }, (_, i) =>
        `<span class="act-dot ${i === line.lineIdx ? "on" : ""}"></span>`
      ).join("");
    }
    if (el("subtitleText")) el("subtitleText").textContent = line.text;

    const punch = el("punchlineBanner");
    if (punch) {
      punch.textContent = `✨ ${line.punchline}`;
      punch.classList.toggle("show", line.isEpEnd);
    }

    // 高亮右側 21 集選單
    document.querySelectorAll(".drama-item").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-ep-idx")) === line.epIdx);
    });

    // 重置進度與預載下一句
    const seek = el("audioSeekBar");
    if (seek) seek.value = 0;
    preloadNext(currentIdx);

    audioMain.pause();
    audioMain.src = line.audio;
    audioMain.load();

    if (shouldPlay) {
      playCurrent();
    } else {
      isPlaying = false;
      bgm.setDucking(false);
      updateControls();
      wakeHud();
    }
  }

  async function playCurrent() {
    const line = flatLines[currentIdx];
    if (!line) return;
    isPlaying = true;
    el("startOverlay")?.classList.add("hidden");
    bgm.start(line.bgm || "warm_campus");
    bgm.setMuted(bgmMuted);
    bgm.setDucking(true);
    updateControls();
    wakeHud();

    try {
      await audioMain.play();
    } catch (_) {
      isPlaying = false;
      bgm.setDucking(false);
      updateControls();
      showToast("請輕觸「▶ 播放」啟動配音與鋼琴配樂");
    }
  }

  function startCinema() {
    // 嘗試在大電視上直接開啟滿版，不阻擋自動播放
    playCurrent();
  }

  function pauseCurrent() {
    isPlaying = false;
    clearTimeout(nextTimer);
    audioMain.pause();
    bgm.setDucking(false);
    updateControls();
    wakeHud();
  }

  function togglePlay() {
    if (isPlaying) pauseCurrent();
    else playCurrent();
  }

  function goToEpisode(epIdx, playNow = true) {
    const found = flatLines.findIndex((l) => l.epIdx === epIdx);
    if (found < 0) return;
    el("dramaDrawer")?.classList.remove("open");
    renderLine(found, playNow);
  }

  function jumpEpisodeDelta(delta) {
    const curEp = flatLines[currentIdx]?.epIdx || 0;
    const nextEp = Math.max(0, Math.min(dramas.length - 1, curEp + delta));
    goToEpisode(nextEp, isPlaying);
  }

  function toggleMuteBgm() {
    bgmMuted = !bgmMuted;
    bgm.setMuted(bgmMuted);
    updateControls();
    showToast(bgmMuted ? "🔇 配樂已靜音（保留角色配音）" : "🎵 日系鋼琴弦樂配樂已開啟");
  }

  function toggleAutoNext() {
    autoAdvance = !autoAdvance;
    updateControls();
    showToast(autoAdvance ? "🔁 自動連播已開啟" : "⏹ 自動連播已關閉");
  }

  function toggleFullscreen() {
    const root = el("theaterRoot") || document.documentElement;
    if (!document.fullscreenElement) {
      if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  }

  function toggleDrawer() {
    el("dramaDrawer")?.classList.toggle("open");
    wakeHud();
  }

  function initEvents() {
    audioMain.addEventListener("timeupdate", () => {
      const seek = el("audioSeekBar");
      if (seek && Number.isFinite(audioMain.duration) && audioMain.duration > 0) {
        seek.value = Math.min(100, Math.round((audioMain.currentTime / audioMain.duration) * 100));
      }
    });

    audioMain.addEventListener("ended", () => {
      bgm.setDucking(false);
      const line = flatLines[currentIdx];
      if (autoAdvance && currentIdx < flatLines.length - 1) {
        clearTimeout(nextTimer);
        // 集尾金句多停留 1.5 秒讓學生笑完＋記住核心，句間緊湊 0.35 秒超順！
        const pauseMs = line && line.isEpEnd ? 1500 : 350;
        nextTimer = setTimeout(() => renderLine(currentIdx + 1, true), pauseMs);
      } else {
        isPlaying = false;
        updateControls();
        wakeHud();
        if (currentIdx >= flatLines.length - 1) showToast("🎉 21 集《青春期小劇場》全部放映完畢！");
      }
    });

    el("audioSeekBar")?.addEventListener("input", (e) => {
      if (Number.isFinite(audioMain.duration) && audioMain.duration > 0) {
        audioMain.currentTime = (Number(e.target.value) / 100) * audioMain.duration;
      }
    });

    // 滑鼠移動或平板輕觸喚醒控制列
    ["mousemove", "touchstart", "pointerdown"].forEach((ev) => {
      document.addEventListener(ev, wakeHud, { passive: true });
    });

    document.addEventListener("keydown", (e) => {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      wakeHud();
      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      else if (e.code === "ArrowRight") { e.preventDefault(); if (currentIdx < flatLines.length - 1) renderLine(currentIdx + 1, isPlaying); }
      else if (e.code === "ArrowLeft") { e.preventDefault(); if (currentIdx > 0) renderLine(currentIdx - 1, isPlaying); }
      else if (e.code === "ArrowDown") { e.preventDefault(); jumpEpisodeDelta(1); }
      else if (e.code === "ArrowUp") { e.preventDefault(); jumpEpisodeDelta(-1); }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleFullscreen(); }
      else if (e.key === "m" || e.key === "M") { e.preventDefault(); toggleMuteBgm(); }
    });
  }

  function bootstrap() {
    particles = new AmbientParticles(el("ambientCanvas"));
    renderDramaDrawer();
    initEvents();

    const params = new URLSearchParams(window.location.search);
    const reqUnit = params.get("unit");
    const autoPlay = params.get("autoplay") === "1";

    let startIdx = 0;
    if (reqUnit) {
      const idx = flatLines.findIndex((l) => l.unitId === reqUnit);
      if (idx >= 0) startIdx = idx;
    }
    renderLine(startIdx, autoPlay);
  }

  window.AnimeTheater = {
    startCinema,
    play: playCurrent,
    pause: pauseCurrent,
    togglePlay,
    prev: () => { if (currentIdx > 0) renderLine(currentIdx - 1, isPlaying); },
    next: () => { if (currentIdx < flatLines.length - 1) renderLine(currentIdx + 1, isPlaying); },
    goToEpisode,
    toggleMuteBgm,
    toggleAutoNext,
    toggleFullscreen,
    toggleDrawer,
    getState: () => ({ currentIdx, totalLines: flatLines.length, totalEpisodes: dramas.length, isPlaying, bgmMuted, autoAdvance })
  };

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
