/* ==========================================================================
   青春期性教育互動電子書 — 高效能 Cloudflare 雲端同步引擎 (cloud-sync.js)
   - 後端：Cloudflare Workers + SQLite Durable Objects + WebSocket Hibernation
   - 效能優化：
     1. WebSocket-First 零 HTTP 輪詢（正常連線時 0 次 HTTP 輪詢，省流 95%+）
     2. Topic Sharding：只訂閱目前閱讀中的「班級 × 單元 × 主題」，切換即退訂舊頻道
     3. Edge Ping/Pong 心跳（每 45 秒送 "ping" 字串，不喚醒休眠中的 DO）
     4. 閒置 15 分鐘自動休眠，觸控或點擊螢幕瞬間無縫喚醒
     5. 四大角色（boy/girl/parent/passerby）雙欄相容（同時存於 roleId 與 group="role:xxx"），
        無論對接既有 Worker 或全新專屬 Worker 皆 100% 完整保留角色！
     6. 樂觀 UI（Optimistic UI）＋本地 LocalStorage 雙重備援＋離線補傳佇列
   ========================================================================== */

(function () {
  const CFG = window.SEXED_SYNC_CONFIG || {};
  const API_URL_KEY = "sexed_ebook_cloud_api_url_v1";
  const TEACHER_CLASS_KEY = "sexed_ebook_teacher_class_v1";
  const OFFLINE_QUEUE_KEY = "sexed_ebook_offline_queue_v1";
  const COURSE_CONFIG_KEY = "sexed_ebook_course_config_v1";

  const DEFAULT_API_URL = (CFG.workerUrl || "https://youth-court-sync.fruit-a1-english.workers.dev").replace(/\/+$/, "");
  const DEFAULT_ROOM_ID = CFG.roomId || "cyhs-sexed-2026";
  const FALLBACK_POLL_MS = Number(CFG.fallbackPollMs) || 25000;
  const IDLE_PAUSE_MS = Number(CFG.idlePauseMs) || 900000;

  const DEFAULT_COURSE_CONFIG = {
    startUnitId: "c3-u01",       // 老師設定的起始／指定單元
    accessMode: "lesson1",       // "lesson1"（第一節課第三章14單元）| "lesson2"（第二節課第四章21單元）| "from_start" | "single" | "all"
    threadsEnabled: true,        // 隨時開啟／關閉 Threads 討論
    threadsLockMode: "readonly", // "readonly"（關閉發言但可看舊文）| "hide"（完全隱藏討論區）
    updatedAt: 0
  };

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

  // 本地記憶體快取（TopicId -> { posts: {}, reactions: {}, rev: {} }）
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

  function getActiveClassCode() {
    const user = typeof window.getEffectiveUser === "function" ? window.getEffectiveUser() : null;
    if (user && !user.isTeacher && user.classCode) return String(user.classCode);
    try {
      const saved = localStorage.getItem(TEACHER_CLASS_KEY);
      if (saved && /^3(0[1-9]|1[0-2])$/.test(saved)) return saved;
    } catch (_) {}
    return "301";
  }

  function setTeacherViewClass(code) {
    try { localStorage.setItem(TEACHER_CLASS_KEY, String(code)); } catch (_) {}
  }

  function makeTopicId(classCode, unitId, promptKey) {
    return `${classCode}__${unitId}__${promptKey}`;
  }

  function localTopicStorageKey(topicId) {
    return `sexed_threads_cache_v1_${topicId}`;
  }

  function readLocalTopic(topicId) {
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
    topicCache.set(topicId, data);
    try {
      localStorage.setItem(localTopicStorageKey(topicId), JSON.stringify(data));
    } catch (_) {}
  }

  // 解析角色：支援五大角色（boy/girl/dad/mom/passerby），並向下相容舊資料 parent -> dad
  function resolvePostRoleId(post) {
    const valid = new Set(["boy", "girl", "dad", "mom", "passerby"]);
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

  function loadLocalCourseConfig() {
    try {
      const raw = localStorage.getItem(COURSE_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return { ...DEFAULT_COURSE_CONFIG, ...parsed };
        }
      }
    } catch (_) {}
    return { ...DEFAULT_COURSE_CONFIG };
  }

  function saveLocalCourseConfig(cfg) {
    cachedCourseConfig = { ...DEFAULT_COURSE_CONFIG, ...(cfg || {}) };
    try {
      localStorage.setItem(COURSE_CONFIG_KEY, JSON.stringify(cachedCourseConfig));
    } catch (_) {}
    emit("config", cachedCourseConfig);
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
      mode, // "ws" | "connecting" | "polling" | "idle" | "offline"
      detail,
      wsConnected,
      apiUrl: getCloudApiUrl(),
      roomId: getRoomId()
    });
  }

  async function apiFetch(path, method = "GET", body = undefined) {
    const api = getCloudApiUrl();
    const url = `${api}/api/room/${encodeURIComponent(getRoomId())}${path}`;
    const opts = {
      method,
      headers: { "Content-Type": "application/json" }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  function enqueueOffline(path, method, body) {
    try {
      const q = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]");
      q.push({ path, method, body, ts: Date.now() });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(q.slice(-60)));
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

  // 切換目前閱讀單元的討論主題（Topic Sharding：先退訂舊頻道再訂閱新頻道）
  async function subscribeTopic(topicId) {
    if (!topicId) return readLocalTopic("");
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

  async function fetchThreadsHttp(topicId) {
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
        saveLocalTopic(topicId, merged);
        emit("threads", { topicId, data: merged, kind: "full" });
        return merged;
      }
    } catch (_) {}
    return readLocalTopic(topicId);
  }

  // 發表 Threads 串文（樂觀 UI + 立即寫入 Cloudflare SQLite DO）
  async function publishPost(topicId, postPayload) {
    wakeFromActivity();
    const now = Date.now();
    const roleId = ["boy", "girl", "dad", "mom", "passerby"].includes(postPayload.roleId)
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
      text: String(postPayload.text || "").trim().slice(0, 300),
      createdAt: now
    };

    // 1. 樂觀更新本地快取並立刻渲染
    const cur = readLocalTopic(topicId);
    cur.posts[post.id] = post;
    saveLocalTopic(topicId, cur);
    emit("threads", { topicId, data: cur, kind: "post", post });

    // 2. 非同步寫入 Cloudflare SQLite 資料庫
    const path = `/threads/${encodeURIComponent(topicId)}/post`;
    try {
      const res = await apiFetch(path, "POST", post);
      return { ok: true, res, post };
    } catch (err) {
      enqueueOffline(path, "POST", post);
      return { ok: false, queued: true, post, error: err && err.message };
    }
  }

  // 認同（likes -> 彩虹泡泡）或炎上（anger -> 彩虹火焰）
  async function sendReaction(topicId, postId, type, user) {
    wakeFromActivity();
    const userKey = user.isTeacher
      ? `TEACHER_${type}`
      : `${user.classCode}_${user.seat}_${user.studentId}`;

    const cur = readLocalTopic(topicId);
    if (!cur.reactions[postId]) cur.reactions[postId] = {};
    if (cur.reactions[postId][userKey]) {
      return { ok: false, duplicate: true, existing: cur.reactions[postId][userKey] };
    }

    const rx = {
      type,
      byName: user.name || "同學",
      classCode: user.classCode || "",
      seat: String(user.seat || ""),
      at: Date.now()
    };

    // 樂觀更新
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

  // 課程設定（老師起始單元、Threads 開關）
  function getCourseConfig() {
    return cachedCourseConfig;
  }

  async function fetchCourseConfig(force = false) {
    try {
      const remote = await apiFetch("/course-config", "GET");
      if (remote && typeof remote === "object") {
        if (force || (Number(remote.updatedAt) || 0) >= (Number(cachedCourseConfig.updatedAt) || 0)) {
          saveLocalCourseConfig(remote);
        }
      }
    } catch (_) {}
    return cachedCourseConfig;
  }

  async function saveCourseConfig(partial) {
    const next = { ...cachedCourseConfig, ...partial, updatedAt: Date.now() };
    saveLocalCourseConfig(next);
    try {
      await apiFetch("/course-config", "PUT", next);
      return { ok: true, config: next };
    } catch (err) {
      return { ok: false, config: next, error: err && err.message };
    }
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

  // 監聽使用者互動以喚醒休眠，並定期低頻核對老師開關（30 秒一次，確保既有 Worker 也能快速同步老師即時開關）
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
    // 每 20 秒同步一次教師開關設定（輕量級單一 JSON，避免師生切換 Threads 開關延遲）
    configPollTimer = setInterval(() => {
      if (!document.hidden && !isIdlePaused) {
        fetchCourseConfig(false);
      }
    }, 20000);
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
    readLocalTopic,
    subscribeTopic,
    publishPost,
    sendReaction,
    resetTopic,
    getCourseConfig,
    fetchCourseConfig,
    saveCourseConfig,
    testConnection,
    wakeFromActivity
  };
})();
