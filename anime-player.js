/* ==========================================================================
   青春期談談性｜虛擬日版風格動畫劇場播放器 & 多情緒鋼琴弦樂配樂引擎
   - AnimeBgmEngine：Web Audio API 即時合成 4 大情緒日系鋼琴弦樂 BGM
     （warm_campus 溫馨校園 / suspense 懸疑緊張 / sad_conflict 衝突悲傷 / solemn_court 莊嚴思辨）
   - 支援 Ducking（角色開口配音時自動壓低 BGM 音量，語畢平滑回升）
   - 預載下一句音訊（Preload Next Audio）達成無縫自動連播
   - 支援教室大電視全螢幕（F）與快捷鍵（Space 播放/暫停、←/→ 上/下一句、M 靜音 BGM）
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

    // 4 大情緒和弦進行（MIDI 音高）
    this.moods = {
      warm_campus: {
        tempoMs: 680,
        baseVol: 0.24,
        padCutoff: 950,
        chords: [
          [53, 57, 60, 64], // Fmaj7
          [55, 59, 62, 67], // G6
          [52, 55, 59, 62], // Em7
          [57, 60, 64, 67]  // Am7
        ],
        melody: [72, 74, 76, 72, 79, 76, 74, 72, 71, 74, 76, 79, 76, 72, 69, 72]
      },
      suspense: {
        tempoMs: 560,
        baseVol: 0.22,
        padCutoff: 620,
        chords: [
          [50, 53, 57, 62], // Dm
          [49, 52, 55, 61], // C#dim
          [48, 52, 55, 60], // C/E tension
          [46, 50, 53, 58]  // Bbmaj7
        ],
        melody: [62, 65, 64, 62, 61, 64, 67, 64, 60, 64, 62, 60, 58, 62, 61, 64]
      },
      sad_conflict: {
        tempoMs: 820,
        baseVol: 0.23,
        padCutoff: 780,
        chords: [
          [52, 55, 59, 62], // Em7
          [48, 52, 55, 59], // Cmaj7
          [55, 59, 62, 66], // Gmaj7
          [47, 50, 54, 59]  // Bm7
        ],
        melody: [71, 69, 67, 64, 67, 69, 71, 74, 71, 67, 66, 64, 62, 64, 66, 67]
      },
      solemn_court: {
        tempoMs: 780,
        baseVol: 0.21,
        padCutoff: 720,
        chords: [
          [48, 51, 55, 58], // Cm7
          [44, 48, 51, 55], // Abmaj7
          [46, 50, 53, 58], // Bb
          [43, 47, 50, 55]  // Gsus / G
        ],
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
      this.pianoGain.gain.value = 0.85;
      this.pianoGain.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  updateMasterVolume() {
    if (!this.ctx || !this.masterGain) return;
    const moodCfg = this.moods[this.currentMood] || this.moods.warm_campus;
    const target = this.muted ? 0 : (this.ducked ? moodCfg.baseVol * 0.3 : moodCfg.baseVol);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, this.ducked ? 0.16 : 0.45);
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    this.updateMasterVolume();
  }

  setDucking(flag) {
    this.ducked = Boolean(flag);
    this.updateMasterVolume();
  }

  playPianoNote(midi, dur = 1.6, gainAmt = 0.14) {
    if (!this.ctx || !this.pianoGain) return;
    const now = this.ctx.currentTime;
    const freq = this.midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.3), now + dur);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmt, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.25;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.pianoGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  playStringPad(chord, dur = 2.8, cutoff = 850) {
    if (!this.ctx || !this.padGain) return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.7);
    env.gain.linearRampToValueAtTime(0.04, now + dur * 0.75);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.4);

    filter.connect(env);
    env.connect(this.padGain);

    chord.forEach((m) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(this.midiToFreq(m), now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.45);
    });
  }

  start(moodKey = "warm_campus") {
    if (!this.ensureCtx()) return;
    const mood = this.moods[moodKey] ? moodKey : "warm_campus";
    if (this.playing && this.currentMood === mood) {
      this.updateMasterVolume();
      return;
    }
    this.stop();
    this.currentMood = mood;
    this.playing = true;
    this.stepIdx = 0;
    this.updateMasterVolume();

    const cfg = this.moods[mood];
    const tick = () => {
      if (!this.playing) return;
      const chordIdx = Math.floor(this.stepIdx / 4) % cfg.chords.length;
      const posInBar = this.stepIdx % 4;
      const chord = cfg.chords[chordIdx];

      if (posInBar === 0) {
        this.playStringPad(chord, (cfg.tempoMs * 4) / 1000, cfg.padCutoff);
        this.playPianoNote(chord[0] - 12, 2.4, 0.16);
      }

      const arpNote = chord[posInBar % chord.length] + (posInBar === 3 ? 12 : 0);
      this.playPianoNote(arpNote, 1.35, 0.11);

      if (posInBar === 0 || posInBar === 2) {
        const melNote = cfg.melody[this.stepIdx % cfg.melody.length];
        this.playPianoNote(melNote, 1.85, 0.125);
      }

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

/* ==================== 獨立動畫劇場主控引擎 ==================== */
(function () {
  const episodes = window.ANIME_EPISODES || [];
  const roles = window.ANIME_ROLES || {};
  const scenes = window.ANIME_SCENES || {};
  const bgmLabels = window.ANIME_BGM_LABELS || {};

  const bgm = new AnimeBgmEngine();
  const audioMain = new Audio();
  audioMain.preload = "auto";
  const audioPreload = new Audio();
  audioPreload.preload = "auto";

  let currentIdx = 0;
  let isPlaying = false;
  let autoAdvance = true;
  let bgmMuted = false;
  let subtitleTimer = null;

  function getEl(id) {
    return document.getElementById(id);
  }

  function formatSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function showTheaterToast(msg) {
    const el = getEl("theaterToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showTheaterToast._t);
    showTheaterToast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function preloadNextEpisode(idx) {
    const nextEp = episodes[idx + 1];
    if (nextEp && nextEp.audio) {
      audioPreload.src = nextEp.audio;
      audioPreload.load();
    }
  }

  function renderEpisodeList() {
    const list = getEl("episodeListWrap");
    if (!list) return;
    list.innerHTML = episodes.map((ep, idx) => {
      const r = roles[ep.role] || roles.narrator;
      return `
        <button type="button" class="ep-item ${idx === currentIdx ? "active" : ""}" onclick="window.AnimeTheater.goTo(${idx}, true)">
          <img class="ep-thumb" src="${scenes[ep.scene] || ""}" alt="" loading="lazy" />
          <div class="ep-meta">
            <div class="ep-kicker">${ep.epLabel} · ${bgmLabels[ep.mood] || ""}</div>
            <div class="ep-title">${ep.title}</div>
            <div class="ep-sub">${r ? r.name : ""}</div>
          </div>
        </button>
      `;
    }).join("");
  }

  function updateControlsUI() {
    const ep = episodes[currentIdx];
    const playBtn = getEl("btnPlayPause");
    const muteBtn = getEl("btnMuteBgm");
    const autoBtn = getEl("btnAutoNext");
    const prevBtn = getEl("btnPrevEp");
    const nextBtn = getEl("btnNextEp");
    const progressEl = getEl("episodeCounter");
    const discussLink = getEl("btnOpenThreads");

    if (playBtn) playBtn.innerHTML = isPlaying ? "⏸ 暫停" : "▶ 播放";
    if (muteBtn) muteBtn.innerHTML = bgmMuted ? "🔇 BGM靜音" : "🎵 BGM開啟";
    if (autoBtn) autoBtn.classList.toggle("active", autoAdvance);
    if (prevBtn) prevBtn.disabled = currentIdx <= 0;
    if (nextBtn) nextBtn.disabled = currentIdx >= episodes.length - 1;
    if (progressEl) progressEl.textContent = `${currentIdx + 1} / ${episodes.length}`;
    if (discussLink && ep) {
      if (ep.unitId && ep.unitId.startsWith("c4-")) {
        discussLink.href = `index.html?unit=${encodeURIComponent(ep.unitId)}&tab=threads`;
        discussLink.style.display = "inline-flex";
      } else {
        discussLink.href = "index.html";
      }
    }

    const stage = getEl("animeStage");
    if (stage) stage.classList.toggle("speaking", isPlaying);
  }

  function renderStage(idx, shouldPlay = false) {
    currentIdx = Math.max(0, Math.min(episodes.length - 1, idx));
    const ep = episodes[currentIdx];
    if (!ep) return;
    const role = roles[ep.role] || roles.narrator;
    const sceneUrl = scenes[ep.scene] || "";

    // 切換 16:9 背景場景並重啟 Ken Burns 慢速運鏡
    const bgA = getEl("sceneBackdrop");
    if (bgA) {
      bgA.classList.remove("kenburns-active");
      bgA.style.backgroundImage = `url('${sceneUrl}')`;
      void bgA.offsetWidth;
      bgA.classList.add("kenburns-active");
    }

    // 切換虛擬人物立繪與位置
    const charWrap = getEl("characterLayer");
    const charImg = getEl("characterImg");
    if (charWrap && charImg) {
      charWrap.className = `character-layer side-${ep.side || "center"}`;
      charImg.src = role.avatar;
      charImg.alt = role.name;
    }

    // 上方標題與 BGM 情緒標籤
    const epBadge = getEl("stageEpBadge");
    const epTitle = getEl("stageEpTitle");
    const epSub = getEl("stageEpSub");
    const bgmBadge = getEl("stageBgmBadge");
    if (epBadge) epBadge.textContent = ep.epLabel;
    if (epTitle) epTitle.textContent = ep.title;
    if (epSub) epSub.textContent = ep.subtitle;
    if (bgmBadge) bgmBadge.textContent = bgmLabels[ep.mood] || "🎹 溫馨校園";

    // 下方電影字幕區（角色名牌 + 高對比大字字幕 + 重點筆記）
    const spName = getEl("speakerName");
    const spVoice = getEl("speakerVoice");
    const capText = getEl("subtitleText");
    const takeText = getEl("takeawayText");
    if (spName) {
      spName.textContent = role.name;
      spName.style.background = role.color || "#ec4899";
    }
    if (spVoice) spVoice.textContent = role.voiceLabel || "";
    if (capText) capText.textContent = ep.caption;
    if (takeText) takeText.textContent = `💡 ${ep.takeaway || ""}`;

    // 重置時間進度條
    const bar = getEl("audioSeekBar");
    const curT = getEl("timeCurrent");
    const durT = getEl("timeDuration");
    if (bar) bar.value = 0;
    if (curT) curT.textContent = "0:00";
    if (durT) durT.textContent = "--:--";

    // 預載下一句音訊
    preloadNextEpisode(currentIdx);

    // 設定音訊並視需要自動播放
    audioMain.pause();
    audioMain.src = ep.audio;
    audioMain.load();

    // 同步右側章節選單高亮
    document.querySelectorAll(".ep-item").forEach((btn, i) => {
      btn.classList.toggle("active", i === currentIdx);
    });
    const activeItem = document.querySelector(".ep-item.active");
    if (activeItem) activeItem.scrollIntoView({ block: "nearest", behavior: "smooth" });

    if (shouldPlay) {
      playCurrent();
    } else {
      isPlaying = false;
      bgm.setDucking(false);
      updateControlsUI();
    }
  }

  async function playCurrent() {
    const ep = episodes[currentIdx];
    if (!ep) return;
    isPlaying = true;
    bgm.start(ep.mood || "warm_campus");
    bgm.setMuted(bgmMuted);
    bgm.setDucking(true);
    updateControlsUI();

    const startOverlay = getEl("startOverlay");
    if (startOverlay) startOverlay.classList.add("hidden");

    try {
      await audioMain.play();
    } catch (err) {
      isPlaying = false;
      bgm.setDucking(false);
      updateControlsUI();
      showTheaterToast("請點擊「▶ 播放」啟動配音與鋼琴配樂");
    }
  }

  function pauseCurrent() {
    isPlaying = false;
    audioMain.pause();
    bgm.setDucking(false);
    updateControlsUI();
  }

  function togglePlay() {
    if (isPlaying) pauseCurrent();
    else playCurrent();
  }

  function toggleMuteBgm() {
    bgmMuted = !bgmMuted;
    bgm.setMuted(bgmMuted);
    updateControlsUI();
    showTheaterToast(bgmMuted ? "🔇 已靜音背景配樂（保留真人配音）" : "🎵 已恢復日系鋼琴弦樂配樂");
  }

  function toggleAutoNext() {
    autoAdvance = !autoAdvance;
    updateControlsUI();
    showTheaterToast(autoAdvance ? "🔁 已開啟自動連播下一單元" : "⏹ 已關閉自動連播");
  }

  function toggleFullscreen() {
    const wrap = getEl("theaterRoot") || document.documentElement;
    if (!document.fullscreenElement) {
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {});
      else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  }

  function toggleDrawer() {
    const panel = getEl("episodeDrawer");
    if (panel) panel.classList.toggle("open");
  }

  function initEvents() {
    audioMain.addEventListener("loadedmetadata", () => {
      const durT = getEl("timeDuration");
      if (durT) durT.textContent = formatSec(audioMain.duration);
    });

    audioMain.addEventListener("timeupdate", () => {
      const bar = getEl("audioSeekBar");
      const curT = getEl("timeCurrent");
      const dur = audioMain.duration || 1;
      if (bar && Number.isFinite(audioMain.duration)) {
        bar.value = Math.min(100, Math.round((audioMain.currentTime / dur) * 100));
      }
      if (curT) curT.textContent = formatSec(audioMain.currentTime);
    });

    audioMain.addEventListener("ended", () => {
      bgm.setDucking(false);
      if (autoAdvance && currentIdx < episodes.length - 1) {
        clearTimeout(subtitleTimer);
        subtitleTimer = setTimeout(() => {
          renderStage(currentIdx + 1, true);
        }, 650);
      } else {
        isPlaying = false;
        updateControlsUI();
        if (currentIdx >= episodes.length - 1) {
          showTheaterToast("🎉 第四章 21 單元全部放映完畢！");
        }
      }
    });

    const bar = getEl("audioSeekBar");
    if (bar) {
      bar.addEventListener("input", () => {
        if (Number.isFinite(audioMain.duration)) {
          audioMain.currentTime = (Number(bar.value) / 100) * audioMain.duration;
        }
      });
    }

    // 教室大電視快捷鍵：Space / ArrowLeft / ArrowRight / F / M
    document.addEventListener("keydown", (e) => {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        if (currentIdx < episodes.length - 1) renderStage(currentIdx + 1, isPlaying);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        if (currentIdx > 0) renderStage(currentIdx - 1, isPlaying);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleMuteBgm();
      }
    });
  }

  function bootstrap() {
    renderEpisodeList();
    initEvents();

    // 讀取網址 ?unit=c4-uXX 直接定位到該單元
    const params = new URLSearchParams(window.location.search);
    const reqUnit = params.get("unit");
    const autoPlay = params.get("autoplay") === "1";
    let startIdx = 0;
    if (reqUnit) {
      const found = episodes.findIndex((e) => e.unitId === reqUnit || e.id === reqUnit);
      if (found >= 0) startIdx = found;
    }
    renderStage(startIdx, autoPlay);
  }

  window.AnimeTheater = {
    play: playCurrent,
    pause: pauseCurrent,
    togglePlay,
    prev: () => { if (currentIdx > 0) renderStage(currentIdx - 1, isPlaying); },
    next: () => { if (currentIdx < episodes.length - 1) renderStage(currentIdx + 1, isPlaying); },
    goTo: (idx, playNow = true) => {
      renderStage(idx, playNow);
      const panel = getEl("episodeDrawer");
      if (panel && window.innerWidth <= 1024) panel.classList.remove("open");
    },
    toggleMuteBgm,
    toggleAutoNext,
    toggleFullscreen,
    toggleDrawer,
    getState: () => ({ currentIdx, isPlaying, bgmMuted, autoAdvance, total: episodes.length })
  };

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
