/* ==========================================================================
   青春期性教育互動電子書 — Cloudflare 雲端即時同步設定檔
   後端引擎：Cloudflare Workers + SQLite Durable Objects + WebSocket Hibernation
   - 獨立資料空間 roomId = "cyhs-sexed-2026"，與其他課程完全隔離
   - 採 WebSocket-First 零 HTTP 輪詢 + Edge Ping/Pong 休眠省流 + 單單元 Topic Sharding
   ========================================================================== */

window.SEXED_SYNC_CONFIG = {
  // 預設接通已部署之 Cloudflare Worker（透過獨立 roomId 隔離 SQLite DO 資料庫）
  // 若日後另行部署 cf-worker/worker.js，於教師後台或此處更新網址即可無縫切換
  workerUrl: "https://youth-court-sync.fruit-a1-english.workers.dev",
  roomId: "cyhs-sexed-2026",
  // WebSocket 正常時「完全零 HTTP 輪詢」；僅在斷線時啟動低頻備援
  fallbackPollMs: 25000,
  // 課程設定快取存活時間（毫秒）
  configTtlMs: 30000,
  // 閒置 15 分鐘自動休眠 WebSocket 節省 Cloudflare 額度
  idlePauseMs: 900000
};
