/* ==========================================================================
   青春期性教育互動電子書 — 高效能 Cloudflare 雲端同步引擎 (cloud-sync.js v11)
   - 後端：Cloudflare Workers + SQLite Durable Objects + WebSocket Hibernation
   - 關鍵安全與教學規則：
     1. 各單元 Threads 討論「預設全部關閉」（unitThreadsEnabled: {}），由教師逐單元自由開關
     2. 嚴格班級隔離：學生只能訂閱、檢視與留言自己所屬班級（301–312），無法跨班存取
     3. 教師限定多班級即時紀錄彙整 API：可一次拉取所有班級即時紀錄並轉換 Google Sheets / Docs
     4. 高效能省流：WebSocket 零輪詢、Topic Sharding、Edge Ping/Pong 休眠、15 分鐘閒置休眠
   ========================================================================== */

(function () {
  const CFG = window.SEXED_SYNC_CONFIG || {};
  const API_URL_KEY = "sexed_ebook_cloud_api_url_v1";
  const TEACHER_CLASS_KEY = "sexed_ebook_teacher_class_v1";
  const OFFLINE_QUEUE_KEY = "sexed_ebook_offline_queue_v1";
  const COURSE_CONFIG_KEY = "sexed_ebook_course_config_v2";

  const DEFAULT_API_URL = (CFG.workerUrl || "https://youth-court-sync.fruit-a1-english.workers.dev").replace(/\/+$/, "");
  const URL_ROOM_OVERRIDE = (() => {
    try {
      const r = new URLSearchParams(window.location.search).get("room");
      return r && /^[a-zA-Z0-9_-]{3,60}$/.test(r) ? r : "";
    } catch (_) { return ""; }
  })();
  const DEFAULT_ROOM_ID = URL_ROOM_OVERRIDE || CFG.roomId || "cyhs-sexed-2026";
  const FALLBACK_POLL_MS = Number(CFG.fallbackPollMs) || 25000;
  const IDLE_PAUSE_MS = Number(CFG.idlePauseMs) || 900000;

  // 各單元 Threads 預設全部關閉：僅 unitThreadsEnabled[unitId] === true 才開放
  const DEFAULT_COURSE_CONFIG = {
    startUnitId: "c3-u01",
    accessMode: "lesson1",       // "lesson1" | "lesson2" | "from_start" | "single" | "all"
    unitThreadsEnabled: {},      // 逐單元開關字典，預設空物件 = 全部 35 單元皆關閉
    threadsLockMode: "readonly", // "readonly"（鎖定發言可看舊文）| "hide"（完全隱藏討論區）
    aiConfig: {
      enabled: true,
      dailyConsentMode: true,    // 預設啟用「每日一鍵同意」模式：金鑰永久記住免重打，每天點一下同意即開通全天
      approvedDate: "",          // 已核准啟用的日期 YYYY-MM-DD（台灣時間）
      model: "gemini-3.5-flash-lite",
      proxyUrl: "",
      sharedApiKey: "",
      shareKeyToClass: true
    },
    updatedAt: 0
  };

  const TOPIC_MEM_TTL_MS = 45000;
  const topicLastFetchAt = new Map();
  let rateLimitedUntil = 0;

  let ws = null;
  let wsConnected = false;
  let wsConnecting = false;
  let reconnectTimer = null;
  let heartbeatTimer = null;
  let fallbackTimer = null;
  let configPollTimer = null;
  let currentTopicId = null;
  let lastActivityAt = Date.now();
  let isIdlePaused = false;
  let reconnectAttempt = 0;

  const listeners = {
    status: new Set(),
    threads: new Set(),
    reaction: new Set(),
    config: new Set()
  };

  const topicCache = new Map();
  let cachedCourseConfig = loadLocalCourseConfig();

  function getCloudApiUrl() {
    try {
      const saved = (localStorage.getItem(API_URL_KEY) || "").trim();
      if (saved) return saved.replace(/\/+$/, "");
    } catch (_) {}
    return DEFAULT_API_URL;
  }

  function setCloudApiUrl(url) {
    if (typeof window.isTeacherUser === "function" && !window.isTeacherUser()) return;
    const clean = String(url || "").trim().replace(/\/+$/, "");
    try {
      if (clean) localStorage.setItem(API_URL_KEY, clean);
      else localStorage.removeItem(API_URL_KEY);
    } catch (_) {}
    reconnectWebSocket(true);
  }

  function getRoomId() {
    return DEFAULT_ROOM_ID;
  }

  // 嚴格班級隔離：學生永遠鎖定為自己班級；只有教師可切換檢視班級
  function getActiveClassCode() {
    const user = typeof window.getEffectiveUser === "function" ? window.getEffectiveUser() : null;
    if (user && !user.isTeacher) {
      return String(user.classCode || "");
    }
    try {
      const saved = localStorage.getItem(TEACHER_CLASS_KEY);
      if (saved && /^3(0[1-9]|1[0-2])$/.test(saved)) return saved;
    } catch (_) {}
    return "301";
  }

  function setTeacherViewClass(code) {
    if (typeof window.isTeacherUser !== "function" || !window.isTeacherUser()) return false;
    if (!/^3(0[1-9]|1[0-2])$/.test(String(code || ""))) return false;
    try { localStorage.setItem(TEACHER_CLASS_KEY, String(code)); } catch (_) {}
    return true;
  }

  function makeTopicId(classCode, unitId, promptKey = "t1") {
    return `${classCode}__${unitId}__${promptKey}`;
  }

  function makeExtQaTopicId(classCode, unitId, extId) {
    return `${classCode}__${unitId}__qa_${extId}`;
  }

  function localTopicStorageKey(topicId) {
    return `sexed_threads_cache_v2_${getRoomId()}_${topicId}`;
  }

  function readLocalTopic(topicId) {
    if (!topicId) return { posts: {}, reactions: {}, rev: { v: 0, resetAt: 0 } };
    if (topicCache.has(topicId)) return topicCache.get(topicId);
    try {
      const raw = localStorage.getItem(localTopicStorageKey(topicId));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const norm = {
            posts: parsed.posts || {},
            reactions: parsed.reactions || {},
            rev: parsed.rev || { v: 0, resetAt: 0 }
          };
          topicCache.set(topicId, norm);
          return norm;
        }
      }
    } catch (_) {}
    const empty = { posts: {}, reactions: {}, rev: { v: 0, resetAt: 0 } };
    topicCache.set(topicId, empty);
    return empty;
  }

  function saveLocalTopic(topicId, data) {
    if (!topicId) return;
    topicCache.set(topicId, data);
    try {
      localStorage.setItem(localTopicStorageKey(topicId), JSON.stringify(data));
    } catch (_) {}
  }

  function resolvePostRoleId(post) {
    const valid = new Set(["boy", "girl", "dad", "mom", "passerby", "teacher"]);
    let r = "";
    if (post && post.group && String(post.group).startsWith("role:")) {
      r = String(post.group).slice(5);
    } else if (post && post.roleId) {
      r = String(post.roleId);
    }
    if (r === "parent") return "dad";
    return valid.has(r) ? r : "passerby";
  }

  function normalizePost(post) {
    if (!post || typeof post !== "object") return post;
    return {
      ...post,
      roleId: resolvePostRoleId(post)
    };
  }

  function normalizeCourseConfig(rawCfg) {
    const src = rawCfg && typeof rawCfg === "object" ? rawCfg : {};
    const unitMap = src.unitThreadsEnabled && typeof src.unitThreadsEnabled === "object" && !Array.isArray(src.unitThreadsEnabled)
      ? { ...src.unitThreadsEnabled }
      : {};
    const rawAi = src.aiConfig && typeof src.aiConfig === "object" ? src.aiConfig : {};
    return {
      ...DEFAULT_COURSE_CONFIG,
      startUnitId: src.startUnitId || DEFAULT_COURSE_CONFIG.startUnitId,
      accessMode: src.accessMode || DEFAULT_COURSE_CONFIG.accessMode,
      unitThreadsEnabled: unitMap,
      threadsLockMode: src.threadsLockMode === "hide" ? "hide" : "readonly",
      aiConfig: {
        enabled: rawAi.enabled !== false,
        dailyConsentMode: rawAi.dailyConsentMode !== false,
        approvedDate: String(rawAi.approvedDate || "").trim(),
        model: String(rawAi.model || DEFAULT_COURSE_CONFIG.aiConfig.model).trim() || "gemini-3.5-flash-lite",
        proxyUrl: String(rawAi.proxyUrl || "").trim().replace(/\/+$/, ""),
        sharedApiKey: String(rawAi.sharedApiKey || "").trim(),
        shareKeyToClass: rawAi.shareKeyToClass !== false
      },
      updatedAt: Number(src.updatedAt) || 0
    };
  }

  function loadLocalCourseConfig() {
    try {
      const raw = localStorage.getItem(`${COURSE_CONFIG_KEY}_${getRoomId()}`);
      if (raw) return normalizeCourseConfig(JSON.parse(raw));
    } catch (_) {}
    return normalizeCourseConfig(null);
  }

  function saveLocalCourseConfig(cfg) {
    cachedCourseConfig = normalizeCourseConfig(cfg);
    try {
      localStorage.setItem(`${COURSE_CONFIG_KEY}_${getRoomId()}`, JSON.stringify(cachedCourseConfig));
    } catch (_) {}
    emit("config", cachedCourseConfig);
  }

  // 判斷指定單元的 Threads 討論是否開放（未明確開啟者，預設一律為 false 關閉！）
  function isUnitThreadsEnabled(unitId) {
    if (!unitId) return false;
    const map = cachedCourseConfig && cachedCourseConfig.unitThreadsEnabled;
    return Boolean(map && map[unitId] === true);
  }

  function emit(event, payload) {
    const set = listeners[event];
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (e) { console.error(e); }
    });
  }

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = new Set();
    listeners[event].add(fn);
    return () => listeners[event].delete(fn);
  }

  function emitStatus(mode, detail) {
    emit("status", {
      mode,
      detail,
      wsConnected,
      apiUrl: getCloudApiUrl(),
      roomId: getRoomId()
    });
  }

  async function apiFetch(path, method = "GET", body = undefined) {
    if (Date.now() < rateLimitedUntil) {
      const waitSec = Math.ceil((rateLimitedUntil - Date.now()) / 1000);
      const err = new Error(`Cloudflare 限流保護冷卻中（剩餘 ${waitSec} 秒），已自動切換本地快取`);
      err.status = 429;
      throw err;
    }
    const api = getCloudApiUrl();
    const url = `${api}/api/room/${encodeURIComponent(getRoomId())}${path}`;
    const opts = {
      method,
      headers: { "Content-Type": "application/json" }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (res.status === 429) {
      rateLimitedUntil = Date.now() + 60000;
      emitStatus("polling", "⚠️ 雲端流量保護（60秒自動冷卻，已啟用本地暫存）");
      const err = new Error("HTTP 429 Rate Limited");
      err.status = 429;
      throw err;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  function enqueueOffline(path, method, body) {
    try {
      const q = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]");
      q.push({ path, method, body, ts: Date.now() });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(q.slice(-80)));
    } catch (_) {}
  }

  async function flushOfflineQueue() {
    let q = [];
    try { q = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]"); } catch (_) {}
    if (!q.length) return;
    const remain = [];
    for (const item of q) {
      try {
        await apiFetch(item.path, item.method, item.body);
      } catch (_) {
        remain.push(item);
      }
    }
    try { localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remain)); } catch (_) {}
  }

  function startHeartbeat() {
    stopHeartbeat();
    heartbeatTimer = setInterval(() => {
      if (Date.now() - lastActivityAt > IDLE_PAUSE_MS) {
        pauseForIdle();
        return;
      }
      if (ws && ws.readyState === WebSocket.OPEN) {
        try { ws.send("ping"); } catch (_) {}
      }
    }, 45000);
  }

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function stopFallbackPoll() {
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function startFallbackPoll() {
    stopFallbackPoll();
    fallbackTimer = setInterval(() => {
      if (wsConnected || isIdlePaused || document.hidden) return;
      if (currentTopicId) fetchThreadsHttp(currentTopicId);
    }, FALLBACK_POLL_MS);
  }

  function pauseForIdle() {
    if (isIdlePaused) return;
    isIdlePaused = true;
    stopHeartbeat();
    stopFallbackPoll();
    if (ws) {
      try { ws.close(1000, "idle pause"); } catch (_) {}
      ws = null;
    }
    wsConnected = false;
    emitStatus("idle", "閒置自動休眠（觸控即刻喚醒）");
  }

  function wakeFromActivity() {
    lastActivityAt = Date.now();
    if (isIdlePaused) {
      isIdlePaused = false;
      connectWebSocket();
      fetchCourseConfig(true);
    }
  }

  function sendWsJson(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(obj));
        return true;
      } catch (_) {}
    }
    return false;
  }

  function connectWebSocket() {
    if (isIdlePaused || wsConnecting) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

    const api = getCloudApiUrl();
    if (!api) return;
    const wsUrl = api.replace(/^http/i, "ws") + `/ws?room=${encodeURIComponent(getRoomId())}`;
    wsConnecting = true;
    emitStatus("connecting", "正在連線 Cloudflare 即時通道...");

    try {
      const socket = new WebSocket(wsUrl);
      ws = socket;

      socket.onopen = () => {
        wsConnecting = false;
        wsConnected = true;
        reconnectAttempt = 0;
        stopFallbackPoll();
        startHeartbeat();
        emitStatus("ws", "⚡ Cloudflare WebSocket 零輪詢即時同步中");
        flushOfflineQueue();
        if (currentTopicId) {
          sendWsJson({ type: "subscribe", channel: "threads", id: currentTopicId });
        }
      };

      socket.onmessage = (ev) => {
        if (ev.data === "pong") return;
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }

        if (msg.event === "connected" && msg.config) {
          saveLocalCourseConfig(msg.config);
        } else if (msg.event === "course_config_update" && msg.config) {
          saveLocalCourseConfig(msg.config);
        } else if (msg.event === "threads_full" && msg.topicId && msg.data) {
          const normPosts = {};
          Object.entries(msg.data.posts || {}).forEach(([pid, p]) => {
            normPosts[pid] = normalizePost(p);
          });
          const merged = {
            posts: normPosts,
            reactions: msg.data.reactions || {},
            rev: msg.data.rev || { v: Date.now(), resetAt: 0 }
          };
          saveLocalTopic(msg.topicId, merged);
          emit("threads", { topicId: msg.topicId, data: merged, kind: "full" });
        } else if (msg.event === "threads_post" && msg.topicId && msg.post) {
          const cur = readLocalTopic(msg.topicId);
          const p = normalizePost(msg.post);
          cur.posts[p.id] = p;
          if (msg.rev) cur.rev = msg.rev;
          saveLocalTopic(msg.topicId, cur);
          emit("threads", { topicId: msg.topicId, data: cur, kind: "post", post: p });
        } else if (msg.event === "threads_react" && msg.topicId && msg.postId && msg.userKey) {
          const cur = readLocalTopic(msg.topicId);
          if (!cur.reactions[msg.postId]) cur.reactions[msg.postId] = {};
          cur.reactions[msg.postId][msg.userKey] = msg.reaction;
          if (msg.rev) cur.rev = msg.rev;
          saveLocalTopic(msg.topicId, cur);
          emit("threads", { topicId: msg.topicId, data: cur, kind: "react", postId: msg.postId, reaction: msg.reaction });
          emit("reaction", { topicId: msg.topicId, postId: msg.postId, type: msg.reaction && msg.reaction.type, fromRemote: true });
        } else if (msg.event === "threads_reset" && msg.topicId) {
          const empty = { posts: {}, reactions: {}, rev: msg.rev || { v: Date.now(), resetAt: Date.now() } };
          saveLocalTopic(msg.topicId, empty);
          emit("threads", { topicId: msg.topicId, data: empty, kind: "reset" });
        }
      };

      socket.onclose = () => {
        wsConnecting = false;
        wsConnected = false;
        stopHeartbeat();
        if (!isIdlePaused) {
          emitStatus("polling", "即時通道重連中（啟用低頻備援）");
          startFallbackPoll();
          scheduleReconnect();
        }
      };

      socket.onerror = () => {
        try { socket.close(); } catch (_) {}
      };
    } catch (_) {
      wsConnecting = false;
      wsConnected = false;
      startFallbackPoll();
      scheduleReconnect();
    }
  }

  function scheduleReconnect() {
    if (reconnectTimer || isIdlePaused) return;
    const delay = Math.min(30000, 1500 * Math.pow(1.6, reconnectAttempt++));
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connectWebSocket();
    }, delay);
  }

  function reconnectWebSocket(force = false) {
    if (force && ws) {
      try { ws.close(); } catch (_) {}
      ws = null;
      wsConnected = false;
      wsConnecting = false;
    }
    connectWebSocket();
  }

  // 嚴格班級檢核：學生不可訂閱非自己班級的 topicId
  function assertTopicAccess(topicId) {
    const user = typeof window.getEffectiveUser === "function" ? window.getEffectiveUser() : null;
    if (!user) return false;
    if (user.isTeacher) return true;
    return String(topicId || "").startsWith(`${user.classCode}__`);
  }

  async function subscribeTopic(topicId) {
    if (!topicId || !assertTopicAccess(topicId)) {
      return { posts: {}, reactions: {}, rev: { v: 0, resetAt: 0 } };
    }
    if (currentTopicId && currentTopicId !== topicId) {
      sendWsJson({ type: "unsubscribe", channel: "threads", id: currentTopicId });
    }
    currentTopicId = topicId;
    const local = readLocalTopic(topicId);

    if (wsConnected) {
      sendWsJson({ type: "subscribe", channel: "threads", id: topicId });
    } else {
      connectWebSocket();
      fetchThreadsHttp(topicId);
    }
    return local;
  }

  async function fetchThreadsHttp(topicId, silent = false, forceFresh = false) {
    if (!forceFresh && silent) {
      const lastTs = topicLastFetchAt.get(topicId) || 0;
      if (Date.now() - lastTs < TOPIC_MEM_TTL_MS && topicCache.has(topicId)) {
        return topicCache.get(topicId);
      }
    }
    try {
      const data = await apiFetch(`/threads/${encodeURIComponent(topicId)}`, "GET");
      if (data && typeof data === "object") {
        const normPosts = {};
        Object.entries(data.posts || {}).forEach(([pid, p]) => {
          normPosts[pid] = normalizePost(p);
        });
        const merged = {
          posts: normPosts,
          reactions: data.reactions || {},
          rev: data.rev || { v: Date.now(), resetAt: 0 }
        };
        topicLastFetchAt.set(topicId, Date.now());
        saveLocalTopic(topicId, merged);
        if (!silent) emit("threads", { topicId, data: merged, kind: "full" });
        return merged;
      }
    } catch (_) {}
    return readLocalTopic(topicId);
  }

  async function publishPost(topicId, postPayload) {
    wakeFromActivity();
    if (!assertTopicAccess(topicId)) {
      return { ok: false, error: "僅限於自己所屬班級留言" };
    }
    const now = Date.now();
    const roleId = ["boy", "girl", "dad", "mom", "passerby", "teacher"].includes(postPayload.roleId)
      ? postPayload.roleId
      : (postPayload.roleId === "parent" ? "dad" : "passerby");
    const post = {
      id: postPayload.id || `p_${now}_${Math.random().toString(36).slice(2, 7)}`,
      roleId,
      group: `role:${roleId}`,
      author: postPayload.author || "匿名同學",
      authorKey: postPayload.authorKey || "anon",
      classCode: postPayload.classCode || getActiveClassCode(),
      seat: String(postPayload.seat || ""),
      name: String(postPayload.name || ""),
      gender: String(postPayload.gender || ""),
      isTeacher: Boolean(postPayload.isTeacher),
      text: String(postPayload.text || "").trim().slice(0, 900),
      createdAt: now
    };

    const cur = readLocalTopic(topicId);
    cur.posts[post.id] = post;
    saveLocalTopic(topicId, cur);
    emit("threads", { topicId, data: cur, kind: "post", post });

    const path = `/threads/${encodeURIComponent(topicId)}/post`;
    try {
      const res = await apiFetch(path, "POST", post);
      return { ok: true, res, post };
    } catch (err) {
      enqueueOffline(path, "POST", post);
      return { ok: false, queued: true, post, error: err && err.message };
    }
  }

  async function sendReaction(topicId, postId, type, user) {
    wakeFromActivity();
    if (!assertTopicAccess(topicId)) {
      return { ok: false, error: "僅限於自己所屬班級互動" };
    }
    const userKey = user.isTeacher
      ? `TEACHER_${type}_${Date.now()}`
      : `${user.classCode}_${user.seat}_${user.studentId}`;

    const cur = readLocalTopic(topicId);
    if (!cur.reactions[postId]) cur.reactions[postId] = {};
    if (!user.isTeacher && cur.reactions[postId][userKey]) {
      return { ok: false, duplicate: true, existing: cur.reactions[postId][userKey] };
    }

    const rx = {
      type,
      byName: user.name || "同學",
      classCode: user.classCode || "",
      seat: String(user.seat || ""),
      at: Date.now()
    };

    cur.reactions[postId][userKey] = rx;
    saveLocalTopic(topicId, cur);
    emit("threads", { topicId, data: cur, kind: "react", postId, reaction: rx });
    emit("reaction", { topicId, postId, type, fromRemote: false });

    const path = `/threads/${encodeURIComponent(topicId)}/react`;
    const body = { postId, userKey, type, byName: rx.byName, classCode: rx.classCode, seat: rx.seat };
    try {
      const res = await apiFetch(path, "POST", body);
      return { ok: true, res };
    } catch (err) {
      enqueueOffline(path, "POST", body);
      return { ok: false, queued: true };
    }
  }

  async function resetTopic(topicId) {
    if (typeof window.isTeacherUser === "function" && !window.isTeacherUser()) {
      return { ok: false, error: "僅限教師操作" };
    }
    const empty = { posts: {}, reactions: {}, rev: { v: Date.now(), resetAt: Date.now() } };
    saveLocalTopic(topicId, empty);
    emit("threads", { topicId, data: empty, kind: "reset" });
    try {
      await apiFetch(`/threads/${encodeURIComponent(topicId)}/reset`, "POST", {});
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message };
    }
  }

  // 延伸話題 AI 問答紀錄（以獨立 topic 儲存於同一班級隔離空間）
  async function fetchExtQa(classCode, unitId, extId) {
    const topicId = makeExtQaTopicId(classCode, unitId, extId);
    if (!assertTopicAccess(topicId)) return [];
    const data = await fetchThreadsHttp(topicId, true);
    const items = Object.values((data && data.posts) || {}).sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
    return items;
  }

  async function publishExtQaEntry(classCode, unitId, extId, { user, question, answer, modelUsed }) {
    const topicId = makeExtQaTopicId(classCode, unitId, extId);
    if (!assertTopicAccess(topicId)) {
      return { ok: false, error: "僅限於自己所屬班級提問" };
    }
    const payloadText = JSON.stringify({
      q: String(question || "").trim().slice(0, 180),
      a: String(answer || "").trim().slice(0, 600),
      m: String(modelUsed || "")
    });
    return await publishPost(topicId, {
      roleId: user.isTeacher ? "teacher" : (user.gender === "男" ? "boy" : (user.gender === "女" ? "girl" : "passerby")),
      author: user.isTeacher ? "指導老師" : `${user.classCode}班 ${user.seat}號 ${user.name}`,
      authorKey: user.isTeacher ? "TEACHER" : `${user.classCode}_${user.seat}_${user.studentId}`,
      classCode: user.isTeacher ? classCode : user.classCode,
      seat: user.seat,
      name: user.name,
      gender: user.gender || "",
      isTeacher: Boolean(user.isTeacher),
      text: payloadText
    });
  }

  async function fetchMultiClassExtQa({ classCodes = [], unitIds = [], extMap = {}, onProgress = null } = {}) {
    if (typeof window.isTeacherUser !== "function" || !window.isTeacherUser()) {
      throw new Error("權限不足：此功能僅限指導老師使用");
    }
    const tasks = [];
    classCodes.forEach((cls) => {
      unitIds.forEach((uid) => {
        const exts = extMap[uid] || [];
        exts.forEach((ex) => {
          tasks.push({
            classCode: String(cls),
            unitId: String(uid),
            extId: ex.id,
            extTitle: ex.title,
            topicId: makeExtQaTopicId(cls, uid, ex.id)
          });
        });
      });
    });

    const records = [];
    let done = 0;
    const BATCH = 12;
    for (let i = 0; i < tasks.length; i += BATCH) {
      const slice = tasks.slice(i, i + BATCH);
      const results = await Promise.all(slice.map(async (t) => {
        const data = await fetchThreadsHttp(t.topicId, true);
        return { ...t, data };
      }));
      results.forEach((item) => {
        const posts = Object.values((item.data && item.data.posts) || {});
        posts.forEach((p) => {
          let parsed = { q: p.text, a: "", m: "" };
          try {
            const obj = JSON.parse(p.text);
            if (obj && typeof obj === "object" && "q" in obj) parsed = obj;
          } catch (_) {}
          records.push({
            ...p,
            classCode: p.classCode || item.classCode,
            unitId: item.unitId,
            extId: item.extId,
            extTitle: item.extTitle,
            question: parsed.q || "",
            answer: parsed.a || "",
            modelUsed: parsed.m || ""
          });
        });
      });
      done += slice.length;
      if (typeof onProgress === "function") {
        try { onProgress(done, tasks.length); } catch (_) {}
      }
    }
    records.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    return { records, fetchedAt: Date.now() };
  }

  // 教師專屬：即時並行彙整多班級 × 多單元之留言與互動紀錄（含各單元與各角色統計）
  async function fetchMultiClassRecords({ classCodes = [], unitIds = [], promptKey = "t1", onProgress = null } = {}) {
    if (typeof window.isTeacherUser !== "function" || !window.isTeacherUser()) {
      throw new Error("權限不足：此功能僅限指導老師使用");
    }
    const tasks = [];
    classCodes.forEach((cls) => {
      unitIds.forEach((uid) => {
        tasks.push({ classCode: String(cls), unitId: String(uid), topicId: makeTopicId(cls, uid, promptKey) });
      });
    });

    const records = [];
    const byClassCount = {};
    classCodes.forEach((c) => { byClassCount[String(c)] = 0; });

    let done = 0;
    const BATCH = 6;
    for (let i = 0; i < tasks.length; i += BATCH) {
      const slice = tasks.slice(i, i + BATCH);
      const results = await Promise.all(slice.map(async (t) => {
        const data = await fetchThreadsHttp(t.topicId, true, false);
        return { ...t, data };
      }));

      results.forEach((item) => {
        const posts = Object.values((item.data && item.data.posts) || {});
        const rxMap = (item.data && item.data.reactions) || {};
        posts.forEach((p) => {
          const rxs = Object.values(rxMap[p.id] || {});
          const likes = rxs.filter((x) => x.type === "likes").length;
          const anger = rxs.filter((x) => x.type === "anger").length;
          const cls = p.classCode || item.classCode;
          byClassCount[cls] = (byClassCount[cls] || 0) + 1;
          records.push({
            ...p,
            classCode: cls,
            unitId: item.unitId,
            topicId: item.topicId,
            likes,
            anger,
            totalReactions: likes + anger
          });
        });
      });

      done += slice.length;
      if (typeof onProgress === "function") {
        try { onProgress(done, tasks.length); } catch (_) {}
      }
    }

    records.sort((a, b) =>
      String(a.classCode).localeCompare(String(b.classCode))
      || String(a.unitId).localeCompare(String(b.unitId))
      || (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0)
    );

    return { records, byClassCount, totalTasks: tasks.length, fetchedAt: Date.now() };
  }

  function getCourseConfig() {
    return cachedCourseConfig;
  }

  async function fetchCourseConfig(force = false) {
    try {
      const remote = await apiFetch("/course-config", "GET");
      if (remote && typeof remote === "object") {
        const norm = normalizeCourseConfig(remote);
        if (force || (Number(norm.updatedAt) || 0) >= (Number(cachedCourseConfig.updatedAt) || 0)) {
          saveLocalCourseConfig(norm);
        }
      }
    } catch (_) {}
    return cachedCourseConfig;
  }

  async function saveCourseConfig(partial) {
    if (typeof window.isTeacherUser === "function" && !window.isTeacherUser()) {
      return { ok: false, error: "僅限教師修改課程設定" };
    }
    const next = normalizeCourseConfig({
      ...cachedCourseConfig,
      ...partial,
      unitThreadsEnabled: partial && partial.unitThreadsEnabled
        ? { ...partial.unitThreadsEnabled }
        : { ...(cachedCourseConfig.unitThreadsEnabled || {}) },
      aiConfig: partial && partial.aiConfig
        ? { ...(cachedCourseConfig.aiConfig || {}), ...partial.aiConfig }
        : { ...(cachedCourseConfig.aiConfig || {}) },
      updatedAt: Date.now()
    });
    saveLocalCourseConfig(next);
    try {
      await apiFetch("/course-config", "PUT", next);
      return { ok: true, config: next };
    } catch (err) {
      return { ok: false, config: next, error: err && err.message };
    }
  }

  async function setUnitThreadsEnabled(unitId, enabled) {
    const nextMap = { ...(cachedCourseConfig.unitThreadsEnabled || {}) };
    if (enabled) nextMap[unitId] = true;
    else delete nextMap[unitId];
    return await saveCourseConfig({ unitThreadsEnabled: nextMap });
  }

  async function setUnitsThreadsBatch(unitIds, enabled) {
    const nextMap = { ...(cachedCourseConfig.unitThreadsEnabled || {}) };
    (unitIds || []).forEach((uid) => {
      if (enabled) nextMap[uid] = true;
      else delete nextMap[uid];
    });
    return await saveCourseConfig({ unitThreadsEnabled: nextMap });
  }

  async function testConnection(customUrl) {
    const target = (customUrl || getCloudApiUrl()).replace(/\/+$/, "");
    const t0 = performance.now();
    const res = await fetch(`${target}/api/health`);
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { ok: true, ms, data };
  }

  function init() {
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach((ev) => {
      window.addEventListener(ev, wakeFromActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        wakeFromActivity();
        fetchCourseConfig(true);
      }
    });
    connectWebSocket();
    fetchCourseConfig(true);
    // WebSocket 正常連線時「完全零 HTTP 輪詢」；僅在斷線時每 60 秒低頻備援拉取設定，大幅省下 95% Cloudflare 請求額度
    configPollTimer = setInterval(() => {
      if (!document.hidden && !isIdlePaused && !wsConnected) {
        fetchCourseConfig(false);
      }
    }, 60000);
  }

  window.SexEdCloud = {
    init,
    on,
    getCloudApiUrl,
    setCloudApiUrl,
    getRoomId,
    getActiveClassCode,
    setTeacherViewClass,
    makeTopicId,
    makeExtQaTopicId,
    readLocalTopic,
    subscribeTopic,
    publishPost,
    sendReaction,
    resetTopic,
    fetchExtQa,
    publishExtQaEntry,
    fetchMultiClassExtQa,
    fetchMultiClassRecords,
    getCourseConfig,
    isUnitThreadsEnabled,
    fetchCourseConfig,
    saveCourseConfig,
    setUnitThreadsEnabled,
    setUnitsThreadsBatch,
    testConnection,
    wakeFromActivity
  };
})();
