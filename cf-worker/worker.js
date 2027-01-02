/* ==========================================================================
   青春期性教育互動電子書 × Threads 討論 — 高效能 Cloudflare Worker
   引擎：Cloudflare Workers + SQLite Durable Objects + WebSocket Hibernation
   效能優化重點：
   1. Edge-level Auto Ping/Pong：心跳由邊緣節點直接回應，不喚醒休眠中的 DO，省下 90%+ 運算計費
   2. Topic Sharding 訂閱過濾：每位學生只訂閱「所屬班級 × 當前單元討論主題」，避免無關封包廣播
   3. Delta 差異廣播：新發言、認同（彩虹泡泡）、炎上（彩虹火焰）、教師即時開關設定皆採增量推送
   4. 四大角色完整保留：boy（男生）/ girl（女生）/ parent（父母）/ passerby（路人）
   5. 原子防重機制：PRIMARY KEY (topic_id, post_id, user_key) 確保每人對每則串文限表態一次
   ========================================================================== */

import { DurableObject } from "cloudflare:workers";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
};

const VALID_ROLES = new Set(["boy", "girl", "dad", "mom", "parent", "passerby", "teacher"]);
const VALID_REACTIONS = new Set(["likes", "reposts", "anger"]);
const PRESENCE_TTL_MS = 120 * 1000;

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" }
  });
}

function safeId(raw, fallback = "default") {
  const s = String(raw || "").trim();
  if (!s) return fallback;
  return s.replace(/[^a-zA-Z0-9_\u4e00-\u9fff:-]/g, "_").slice(0, 120) || fallback;
}

export class SexEdRoomDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;

    if (typeof this.ctx.setWebSocketAutoResponse === "function" && typeof WebSocketRequestResponsePair === "function") {
      this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    }

    this._initSchema();
  }

  _initSchema() {
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS threads_posts (
        topic_id TEXT NOT NULL,
        post_id TEXT NOT NULL,
        role_id TEXT NOT NULL,
        author TEXT NOT NULL,
        author_key TEXT NOT NULL,
        class_code TEXT NOT NULL DEFAULT '',
        seat TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL DEFAULT '',
        gender TEXT NOT NULL DEFAULT '',
        grp TEXT NOT NULL DEFAULT '',
        is_teacher INTEGER NOT NULL DEFAULT 0,
        text TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (topic_id, post_id)
      );

      CREATE TABLE IF NOT EXISTS threads_reactions (
        topic_id TEXT NOT NULL,
        post_id TEXT NOT NULL,
        user_key TEXT NOT NULL,
        type TEXT NOT NULL,
        by_name TEXT NOT NULL DEFAULT '',
        class_code TEXT NOT NULL DEFAULT '',
        seat TEXT NOT NULL DEFAULT '',
        at INTEGER NOT NULL,
        PRIMARY KEY (topic_id, post_id, user_key)
      );

      CREATE TABLE IF NOT EXISTS revs (
        channel_key TEXT PRIMARY KEY,
        rev INTEGER NOT NULL DEFAULT 0,
        reset_at INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS presence (
        user_key TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL,
        last_seen INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS kv_meta (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_posts_topic_time ON threads_posts (topic_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_rx_topic ON threads_reactions (topic_id);
      CREATE INDEX IF NOT EXISTS idx_presence_seen ON presence (last_seen);
    `);
  }

  _bumpRev(channelKey, resetAt = null) {
    const now = Date.now();
    const cur = this._getRev(channelKey);
    const nextReset = resetAt !== null ? resetAt : cur.resetAt;
    const nextV = Math.max(now, cur.v + 1);
    this.sql.exec(
      "INSERT INTO revs (channel_key, rev, reset_at) VALUES (?, ?, ?) ON CONFLICT(channel_key) DO UPDATE SET rev = excluded.rev, reset_at = excluded.reset_at",
      channelKey, nextV, nextReset
    );
    return { v: nextV, resetAt: nextReset };
  }

  _getRev(channelKey) {
    const rows = this.sql.exec("SELECT rev, reset_at FROM revs WHERE channel_key = ?", channelKey).toArray();
    if (!rows.length) return { v: 0, resetAt: 0 };
    return { v: Number(rows[0].rev) || 0, resetAt: Number(rows[0].reset_at) || 0 };
  }

  _readThreads(topicId) {
    const postRows = this.sql.exec(
      "SELECT * FROM threads_posts WHERE topic_id = ? ORDER BY created_at DESC LIMIT 500",
      topicId
    ).toArray();
    const posts = {};
    for (const r of postRows) {
      posts[r.post_id] = {
        id: r.post_id,
        roleId: r.role_id,
        author: r.author,
        authorKey: r.author_key,
        classCode: r.class_code,
        seat: r.seat,
        name: r.name,
        gender: r.gender,
        group: r.grp,
        isTeacher: Boolean(r.is_teacher),
        text: r.text,
        createdAt: Number(r.created_at) || 0
      };
    }

    const rxRows = this.sql.exec(
      "SELECT post_id, user_key, type, by_name, class_code, seat, at FROM threads_reactions WHERE topic_id = ?",
      topicId
    ).toArray();
    const reactions = {};
    for (const r of rxRows) {
      if (!reactions[r.post_id]) reactions[r.post_id] = {};
      reactions[r.post_id][r.user_key] = {
        type: r.type,
        byName: r.by_name,
        classCode: r.class_code,
        seat: r.seat,
        at: Number(r.at) || 0
      };
    }

    return { posts, reactions, rev: this._getRev(`threads:${topicId}`) };
  }

  _readCourseConfig() {
    const rows = this.sql.exec("SELECT v FROM kv_meta WHERE k = 'courseConfig'").toArray();
    if (!rows.length) return null;
    try { return JSON.parse(rows[0].v); } catch (_) { return null; }
  }

  _readPresence() {
    const cutoff = Date.now() - PRESENCE_TTL_MS;
    this.sql.exec("DELETE FROM presence WHERE last_seen < ?", cutoff);
    const rows = this.sql.exec("SELECT payload_json FROM presence ORDER BY last_seen DESC LIMIT 500").toArray();
    const users = [];
    for (const r of rows) {
      try {
        const u = JSON.parse(r.payload_json);
        if (u && u.userKey) users.push(u);
      } catch (_) {}
    }
    return users;
  }

  _broadcast(payload, filterFn = null) {
    const sockets = this.ctx.getWebSockets();
    if (!sockets || !sockets.length) return;
    const raw = JSON.stringify(payload);
    for (const ws of sockets) {
      try {
        if (filterFn) {
          const att = ws.deserializeAttachment() || {};
          if (!filterFn(att)) continue;
        }
        ws.send(raw);
      } catch (_) {
        try { ws.close(1011, "send error"); } catch (__) {}
      }
    }
  }

  webSocketMessage(ws, message) {
    if (typeof message !== "string") return;
    if (message === "ping") {
      try { ws.send("pong"); } catch (_) {}
      return;
    }
    let msg;
    try { msg = JSON.parse(message); } catch (_) { return; }
    const att = ws.deserializeAttachment() || { threads: [] };
    if (!Array.isArray(att.threads)) att.threads = [];

    if (msg.type === "subscribe") {
      const id = safeId(msg.id);
      if (msg.channel === "threads") {
        // 單一連線只保留最新 3 個訂閱頻道，避免舊單元廣播浪費頻寬
        att.threads = [...att.threads.filter((x) => x !== id).slice(-2), id];
        ws.serializeAttachment(att);
        ws.send(JSON.stringify({ event: "threads_full", topicId: id, data: this._readThreads(id) }));
      }
    } else if (msg.type === "unsubscribe") {
      const id = safeId(msg.id);
      if (msg.channel === "threads") {
        att.threads = att.threads.filter((x) => x !== id);
        ws.serializeAttachment(att);
      }
    } else if (msg.type === "get_config") {
      ws.send(JSON.stringify({ event: "course_config_update", config: this._readCourseConfig() }));
    }
  }

  webSocketClose(ws) { try { ws.close(); } catch (_) {} }
  webSocketError(ws) { try { ws.close(); } catch (_) {} }

  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    const segments = url.pathname.replace(/^\/+|\/+$/g, "").split("/");

    if (segments[0] === "ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return jsonResp({ error: "Expected WebSocket upgrade" }, 426);
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ threads: [] });
      try {
        server.send(JSON.stringify({
          event: "connected",
          serverTime: Date.now(),
          config: this._readCourseConfig()
        }));
      } catch (_) {}
      return new Response(null, { status: 101, webSocket: client });
    }

    const resource = segments[3] || "";
    const id = safeId(segments[4] || "");
    const action = segments[5] || "";

    try {
      if (resource === "threads" && id) {
        if (request.method === "GET" && !action) return jsonResp(this._readThreads(id));
        if (request.method === "GET" && action === "rev") return jsonResp(this._getRev(`threads:${id}`));

        if (request.method === "POST" && action === "post") {
          const body = await request.json();
          const text = String(body.text || "").trim().slice(0, 400);
          if (!text) return jsonResp({ ok: false, error: "留言內容不可為空" }, 400);

          const postId = safeId(body.id || `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
          const isTeacher = body.isTeacher ? 1 : 0;
          const rawRole = String(body.roleId || "passerby").trim();
          const roleId = VALID_ROLES.has(rawRole) ? rawRole : "passerby";
          const createdAt = Number(body.createdAt) || Date.now();
          const cleanPost = {
            id: postId,
            roleId,
            author: String(body.author || "匿名").slice(0, 80),
            authorKey: safeId(body.authorKey || "anon"),
            classCode: String(body.classCode || "").slice(0, 20),
            seat: String(body.seat || "").slice(0, 10),
            name: String(body.name || "").slice(0, 40),
            gender: String(body.gender || "").slice(0, 8),
            group: String(body.group || `role:${roleId}`).slice(0, 30),
            isTeacher: Boolean(isTeacher),
            text,
            createdAt
          };

          this.sql.exec(
            `INSERT INTO threads_posts
              (topic_id, post_id, role_id, author, author_key, class_code, seat, name, gender, grp, is_teacher, text, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(topic_id, post_id) DO UPDATE SET
               role_id = excluded.role_id,
               grp = excluded.grp,
               text = excluded.text,
               created_at = excluded.created_at`,
            id, cleanPost.id, cleanPost.roleId, cleanPost.author, cleanPost.authorKey,
            cleanPost.classCode, cleanPost.seat, cleanPost.name, cleanPost.gender,
            cleanPost.group, isTeacher, cleanPost.text, cleanPost.createdAt
          );
          const rev = this._bumpRev(`threads:${id}`);
          this._broadcast(
            { event: "threads_post", topicId: id, post: cleanPost, rev },
            (att) => Array.isArray(att.threads) && att.threads.includes(id)
          );
          return jsonResp({ ok: true, post: cleanPost, rev });
        }

        if (request.method === "POST" && action === "react") {
          const body = await request.json();
          const postId = safeId(body.postId);
          const userKey = safeId(body.userKey);
          const type = String(body.type || "");
          if (!postId || !userKey || !VALID_REACTIONS.has(type)) {
            return jsonResp({ ok: false, error: "無效的互動參數" }, 400);
          }

          const existingRows = this.sql.exec(
            "SELECT type, by_name, class_code, seat, at FROM threads_reactions WHERE topic_id = ? AND post_id = ? AND user_key = ?",
            id, postId, userKey
          ).toArray();
          if (existingRows.length) {
            const ex = existingRows[0];
            return jsonResp({
              ok: false,
              duplicate: true,
              existing: { type: ex.type, byName: ex.by_name, classCode: ex.class_code, seat: ex.seat, at: Number(ex.at) || 0 }
            });
          }

          const rx = {
            type,
            byName: String(body.byName || "").slice(0, 40),
            classCode: String(body.classCode || "").slice(0, 20),
            seat: String(body.seat || "").slice(0, 10),
            at: Date.now()
          };
          this.sql.exec(
            "INSERT OR IGNORE INTO threads_reactions (topic_id, post_id, user_key, type, by_name, class_code, seat, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            id, postId, userKey, rx.type, rx.byName, rx.classCode, rx.seat, rx.at
          );
          const rev = this._bumpRev(`threads:${id}`);
          this._broadcast(
            { event: "threads_react", topicId: id, postId, userKey, reaction: rx, rev },
            (att) => Array.isArray(att.threads) && att.threads.includes(id)
          );
          return jsonResp({ ok: true, reaction: rx, rev });
        }

        if (request.method === "POST" && action === "reset") {
          this.sql.exec("DELETE FROM threads_posts WHERE topic_id = ?", id);
          this.sql.exec("DELETE FROM threads_reactions WHERE topic_id = ?", id);
          const rev = this._bumpRev(`threads:${id}`, Date.now());
          this._broadcast(
            { event: "threads_reset", topicId: id, rev },
            (att) => Array.isArray(att.threads) && att.threads.includes(id)
          );
          return jsonResp({ ok: true, rev });
        }
      }

      if (resource === "course-config") {
        if (request.method === "GET") {
          return jsonResp(this._readCourseConfig());
        }
        if (request.method === "PUT") {
          const body = await request.json();
          const now = Date.now();
          const nextCfg = { ...body, updatedAt: now };
          this.sql.exec(
            "INSERT INTO kv_meta (k, v, updated_at) VALUES ('courseConfig', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at",
            JSON.stringify(nextCfg), now
          );
          this._broadcast({ event: "course_config_update", config: nextCfg });
          return jsonResp({ ok: true, updatedAt: now, config: nextCfg });
        }
      }

      if (resource === "presence") {
        if (request.method === "GET") return jsonResp({ users: this._readPresence() });
        if (request.method === "POST") {
          const body = await request.json();
          const uKey = safeId(body.userKey);
          if (!uKey || !body.name) return jsonResp({ ok: false }, 400);
          const now = Date.now();
          const entry = { ...body, userKey: uKey, lastSeen: now };
          this.sql.exec(
            "INSERT INTO presence (user_key, payload_json, last_seen) VALUES (?, ?, ?) ON CONFLICT(user_key) DO UPDATE SET payload_json = excluded.payload_json, last_seen = excluded.last_seen",
            uKey, JSON.stringify(entry), now
          );
          return jsonResp({ ok: true });
        }
      }

      return jsonResp({ error: "Not Found" }, 404);
    } catch (err) {
      return jsonResp({ ok: false, error: err && err.message ? err.message : "Internal Error" }, 500);
    }
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/api/health") {
      return jsonResp({
        ok: true,
        service: "sexed-ebook-sync",
        engine: "Cloudflare Workers + SQLite Durable Objects + WebSocket Hibernation",
        serverTime: new Date().toISOString()
      });
    }

    if (url.pathname === "/api/ask-teacher" && request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return jsonResp({ ok: false, error: "Worker 尚未設定 GEMINI_API_KEY Secret" }, 503);
      }
      try {
        const body = await request.json();
        const question = String(body.question || "").trim().slice(0, 180);
        if (!question) return jsonResp({ ok: false, error: "問題不可為空白" }, 400);
        const sys = [
          "你是「小暖老師」，全校國中生最信任、幽默風趣又專業的台灣性教育女老師。",
          "請以 120～190 字繁體中文口語簡單扼要、有趣、包容尊重地回答，絕不說教；涉及性暴力、約會暴力、外流勒索或意外懷孕時請溫柔附上 113／110／0800-25-7085 求助管道。"
        ].join("\n");
        const prompt = [
          `【單元】${body.unitTitle || ""}`,
          `【延伸話題】${body.extTitle || ""}`,
          body.extStory ? `【情境】${body.extStory}` : "",
          `【同學提問】${question}`
        ].filter(Boolean).join("\n");

        const candidates = [...new Set([String(body.model || "gemini-3.5-flash-lite"), "gemini-3.5-flash-lite", "gemini-3.6-flash"])];
        let lastErr = "Gemini 呼叫失敗";
        for (const model of candidates) {
          const thinkLv = (model.includes("3.5-flash") || model.includes("3.1-flash") || model.includes("3.6-flash")) ? "minimal" : "low";
          const gRes = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY,
              "Api-Revision": "2026-05-20"
            },
            body: JSON.stringify({
              model,
              system_instruction: sys,
              input: prompt,
              store: false,
              generation_config: { max_output_tokens: 2048, thinking_level: thinkLv }
            })
          });
          const gData = await gRes.json().catch(() => ({}));
          if (gRes.ok) {
            let answer = gData.output_text || "";
            if (!answer && Array.isArray(gData.steps)) {
              answer = gData.steps
                .filter((s) => s && (s.type === "model_output" || !s.type) && Array.isArray(s.content))
                .flatMap((s) => s.content)
                .filter((p) => p && p.type === "text" && p.text)
                .map((p) => p.text)
                .join("")
                .trim();
            }
            if (answer) return jsonResp({ ok: true, answer, modelUsed: model });
          } else {
            lastErr = (gData && gData.error && gData.error.message) || `HTTP ${gRes.status}`;
            if (gRes.status === 401 || gRes.status === 403) break;
          }
        }
        return jsonResp({ ok: false, error: lastErr }, 502);
      } catch (err) {
        return jsonResp({ ok: false, error: err && err.message ? err.message : "Proxy Error" }, 500);
      }
    }

    let roomId = "cyhs-sexed-2026";
    if (url.pathname.startsWith("/ws")) {
      roomId = safeId(url.searchParams.get("room") || "cyhs-sexed-2026", "cyhs-sexed-2026");
    } else {
      const m = url.pathname.match(/^\/api\/room\/([^/]+)/);
      if (m) roomId = safeId(decodeURIComponent(m[1]), "cyhs-sexed-2026");
    }

    const doId = env.SEXED_ROOM.idFromName(roomId);
    const stub = env.SEXED_ROOM.get(doId);
    return stub.fetch(request);
  }
};
