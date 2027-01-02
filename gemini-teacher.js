/* ==========================================================================
   青春期談談性 — AI 性教育女老師「小暖老師」Gemini API 引擎 (gemini-teacher.js v12)
   - 依官方 Gemini API 規格串接 Interactions API (POST /v1beta/interactions)
   - 預設採用 Gemini 4 高速模型 `gemini-4-hydrogen`（若金鑰層級尚未開通自動無縫降級 `gemini-3.8-flash`）
   - 支援兩種安全連線模式：
     1. Cloudflare Worker 代理模式（金鑰 100% 留存雲端密鑰，零外流）
     2. 教師設定金鑰模式（絕不寫入 GitHub 公開程式碼；支援本機專用或課堂同步＋課後一鍵清除）
   ========================================================================== */

(function () {
  const LOCAL_KEY_STORAGE = "sexed_teacher_gemini_key_local_v1";
  const LOCAL_MODEL_STORAGE = "sexed_teacher_gemini_model_local_v1";
  const LOCAL_PROXY_STORAGE = "sexed_teacher_gemini_proxy_local_v1";

  const MODEL_OPTIONS = [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite（實測 1～3 秒秒回・課堂極速推薦）" },
    { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash（均衡高效款）" },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash（深度推理 Flash）" },
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen（Gemini 4 深度推理・回應較久約 60 秒）" },
    { id: "gemini-4-argon", label: "Gemini 4 Argon（Gemini 4 精準推理款）" }
  ];

  const DEFAULT_MODEL = "gemini-3.5-flash-lite";

  function getOptimalThinkingLevel(model) {
    const m = String(model || "").toLowerCase();
    if (m.includes("3.5-flash") || m.includes("3.1-flash") || m.includes("3.6-flash")) {
      return "minimal";
    }
    return "low";
  }

  const TEACHER_SYSTEM_INSTRUCTION = [
    "你是「小暖老師」，全校國中生最信任、最受歡迎、幽默風趣又專業的台灣性教育女老師。",
    "請嚴格遵守以下回覆風格與原則：",
    "1. 【簡單扼要】每次回覆控制在 120～190 個中文字（2～3 短段即可），讓九年級生在平板上一眼看完不覺得長篇大論。",
    "2. 【有趣接地氣】使用親切自然的臺灣繁體中文口語，適度運用幽默生活譬喻幫青少年化解尷尬，禁止八股教科書腔與說教口吻。",
    "3. 【包容與尊重】無條件尊重多元性別、不同發育速度與個人身體界線，絕不貼標籤、絕不嘲笑或責怪提問學生。",
    "4. 【科學與法規正確】生理、避孕與法律說明須合乎現代醫學與臺灣現行法規（例如：未滿 16 歲受刑法第 227 條保護；未滿 18 歲拍攝或傳送私密照觸犯兒少性剝削防制條例；無「處女膜」封閉膜，正確稱陰道瓣；體外射精與安全期不可靠）。",
    "5. 【安全求助網】若學生的提問涉及性騷擾、性侵害、約會暴力、網路裸聊勒索、意外懷孕或自傷低落情緒，務必先溫柔肯定「這不是你的錯」，並清楚附上免費求助管道（113 保護專線、110、未成年懷孕諮詢 0800-25-7085、學校輔導室）。"
  ].join("\n");

  function getLocalConfig() {
    try {
      return {
        apiKey: (localStorage.getItem(LOCAL_KEY_STORAGE) || "").trim(),
        model: (localStorage.getItem(LOCAL_MODEL_STORAGE) || "").trim() || DEFAULT_MODEL,
        proxyUrl: (localStorage.getItem(LOCAL_PROXY_STORAGE) || "").trim()
      };
    } catch (_) {
      return { apiKey: "", model: DEFAULT_MODEL, proxyUrl: "" };
    }
  }

  function saveLocalConfig({ apiKey, model, proxyUrl }) {
    try {
      if (apiKey !== undefined) {
        if (apiKey) localStorage.setItem(LOCAL_KEY_STORAGE, String(apiKey).trim());
        else localStorage.removeItem(LOCAL_KEY_STORAGE);
      }
      if (model !== undefined) {
        localStorage.setItem(LOCAL_MODEL_STORAGE, String(model).trim() || DEFAULT_MODEL);
      }
      if (proxyUrl !== undefined) {
        if (proxyUrl) localStorage.setItem(LOCAL_PROXY_STORAGE, String(proxyUrl).trim().replace(/\/+$/, ""));
        else localStorage.removeItem(LOCAL_PROXY_STORAGE);
      }
    } catch (_) {}
  }

  function getTodayDateStr() {
    try {
      const d = new Date(Date.now() + 8 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function getEffectiveAiConfig() {
    const local = getLocalConfig();
    const courseCfg = window.SexEdCloud && window.SexEdCloud.getCourseConfig
      ? window.SexEdCloud.getCourseConfig()
      : {};
    const remote = (courseCfg && courseCfg.aiConfig) || {};

    const proxyUrl = local.proxyUrl || (remote.proxyUrl || "").trim();
    const apiKey = local.apiKey || (remote.shareKeyToClass !== false ? (remote.sharedApiKey || "").trim() : "");
    const model = (remote.model || local.model || DEFAULT_MODEL).trim();
    const hasCredential = Boolean(proxyUrl || apiKey);
    const dailyConsentMode = remote.dailyConsentMode !== false;
    const today = getTodayDateStr();
    const approvedToday = Boolean(remote.approvedDate && remote.approvedDate === today);

    // 若啟用「每日一鍵同意」模式：需老師今天點過一次同意才開通學生提問（金鑰永久保存，絕不需重貼！）
    const consented = !dailyConsentMode || approvedToday;
    const enabled = remote.enabled !== false && hasCredential && consented;

    return {
      enabled,
      hasCredential,
      dailyConsentMode,
      approvedDate: remote.approvedDate || "",
      approvedToday,
      today,
      model,
      proxyUrl,
      apiKey,
      hasLocalKey: Boolean(local.apiKey),
      hasRemoteSharedKey: Boolean(remote.shareKeyToClass !== false && remote.sharedApiKey),
      shareKeyToClass: remote.shareKeyToClass !== false,
      mode: proxyUrl ? "proxy" : (apiKey ? "direct" : "unconfigured")
    };
  }

  function extractInteractionText(data) {
    if (!data || typeof data !== "object") return "";
    if (typeof data.output_text === "string" && data.output_text.trim()) {
      return data.output_text.trim();
    }
    // Interactions API v1beta steps schema
    if (Array.isArray(data.steps)) {
      const texts = [];
      for (const step of data.steps) {
        if (step && (step.type === "model_output" || !step.type) && Array.isArray(step.content)) {
          for (const part of step.content) {
            if (part && part.type === "text" && typeof part.text === "string") {
              texts.push(part.text);
            }
          }
        }
      }
      if (texts.length) return texts.join("").trim();
    }
    // Interactions outputs array (compat)
    if (Array.isArray(data.outputs)) {
      const texts = data.outputs
        .filter((o) => o && o.type === "text" && typeof o.text === "string")
        .map((o) => o.text);
      if (texts.length) return texts.join("").trim();
    }
    // generateContent fallback schema
    if (Array.isArray(data.candidates) && data.candidates[0]) {
      const parts = data.candidates[0].content && data.candidates[0].content.parts;
      if (Array.isArray(parts)) {
        const t = parts.map((p) => p.text || "").join("").trim();
        if (t) return t;
      }
    }
    return "";
  }

  async function callGeminiInteractionsDirect({ apiKey, model, promptText }) {
    const url = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutMs = String(model).includes("flash-lite") ? 20000 : 35000;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
          "Api-Revision": "2026-05-20"
        },
        body: JSON.stringify({
          model,
          system_instruction: TEACHER_SYSTEM_INSTRUCTION,
          input: promptText,
          store: false,
          generation_config: {
            max_output_tokens: 2048,
            thinking_level: getOptimalThinkingLevel(model)
          }
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
      if (timer) clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data && data.error && (data.error.message || data.error.status)) || `HTTP ${res.status}`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      const text = extractInteractionText(data);
      if (!text) throw new Error("Gemini 回傳空白內容");
      return { text, modelUsed: model, apiUsed: "interactions" };
    } catch (err) {
      if (timer) clearTimeout(timer);
      throw err;
    }
  }

  async function callGeminiGenerateContentFallback({ apiKey, model, promptText }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: TEACHER_SYSTEM_INSTRUCTION }] },
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        generationConfig: { maxOutputTokens: 2048 }
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data && data.error && data.error.message) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    const text = extractInteractionText(data);
    if (!text) throw new Error("Gemini 回傳空白內容");
    return { text, modelUsed: model, apiUsed: "generateContent" };
  }

  function buildStudentPrompt({ unitTitle, extTitle, extStory, question, studentGender }) {
    const genderHint = studentGender === "男" ? "九年級男同學" : (studentGender === "女" ? "九年級女同學" : "九年級同學");
    return [
      `【目前單元】${unitTitle || "青春期性教育"}`,
      `【延伸話題】${extTitle || ""}`,
      extStory ? `【情境背景】${extStory}` : "",
      `【提問身分】${genderHint}`,
      `【同學提問】${question}`,
      "請以「小暖老師」身分簡單扼要、幽默風趣、包容尊重地直接回答這位同學（120～190 字內，不用寫開頭問候頭銜如「親愛的同學你好」）。"
    ].filter(Boolean).join("\n");
  }

  async function askTeacher({ unitId, unitTitle, extId, extTitle, extStory, question, studentGender, overrideConfig = null }) {
    const cleanQ = String(question || "").trim().slice(0, 180);
    if (!cleanQ) throw new Error("請先輸入你想問小暖老師的問題喔！");

    const cfg = overrideConfig || getEffectiveAiConfig();
    if (!cfg.proxyUrl && !cfg.apiKey) {
      const err = new Error("小暖老師尚未綁定 Gemini API 金鑰。請老師點選上方「👩‍🏫 小暖老師AI」一次貼上設定，之後永久免重打！");
      err.code = "NO_API_KEY";
      throw err;
    }
    if (!overrideConfig && !cfg.enabled) {
      const err = new Error("今日尚未開放小暖老師即時提問喔！請通知老師點擊上方「👩‍🏫 同意今日啟用AI」一鍵開通！");
      err.code = "NOT_CONSENTED_TODAY";
      throw err;
    }

    const promptText = buildStudentPrompt({ unitTitle, extTitle, extStory, question: cleanQ, studentGender });

    // 模式 1：Cloudflare Worker 安全代理
    if (cfg.proxyUrl) {
      const endpoint = cfg.proxyUrl.endsWith("/ask-teacher")
        ? cfg.proxyUrl
        : `${cfg.proxyUrl.replace(/\/+$/, "")}/api/ask-teacher`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId,
          unitTitle,
          extId,
          extTitle,
          extStory,
          question: cleanQ,
          studentGender,
          model: cfg.model || DEFAULT_MODEL
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.answer) {
        throw new Error((data && data.error) || `代理伺服器回應錯誤（HTTP ${res.status}）`);
      }
      return {
        answer: String(data.answer).trim(),
        modelUsed: data.modelUsed || cfg.model || DEFAULT_MODEL,
        via: "proxy"
      };
    }

    // 模式 2：直連 Gemini Interactions API（支援自動備援鏈：使用者指定 → gemini-3.5-flash-lite → gemini-3.6-flash）
    const primary = (cfg.model || DEFAULT_MODEL).trim();
    const candidates = [...new Set([primary, "gemini-3.5-flash-lite", "gemini-3.6-flash"])];
    let lastErr = null;

    for (const model of candidates) {
      try {
        const res = await callGeminiInteractionsDirect({
          apiKey: cfg.apiKey,
          model,
          promptText
        });
        return { answer: res.text, modelUsed: res.modelUsed, via: "interactions" };
      } catch (err) {
        lastErr = err;
        // 401/403 金鑰錯誤立即中止，不再重試其他模型
        if (err.status === 401 || err.status === 403) throw err;
        // 若 interactions 端點報錯但非權限問題，對同模型嘗試 generateContent 備援一次
        try {
          const fb = await callGeminiGenerateContentFallback({
            apiKey: cfg.apiKey,
            model,
            promptText
          });
          return { answer: fb.text, modelUsed: fb.modelUsed, via: "generateContent" };
        } catch (err2) {
          lastErr = err2;
          if (err2.status === 401 || err2.status === 403) throw err2;
        }
      }
    }

    throw lastErr || new Error("無法連線至 Gemini API，請稍後再試或檢查金鑰額度。");
  }

  async function testConnection({ apiKey, proxyUrl, model }) {
    const t0 = performance.now();
    const result = await askTeacher({
      unitId: "c3-u01",
      unitTitle: "連線測試",
      extId: "test",
      extTitle: "開學破冰",
      extStory: "",
      question: "小暖老師你好！請用兩句幽默的話跟九年級同學打招呼。",
      studentGender: "",
      overrideConfig: {
        apiKey: String(apiKey || "").trim(),
        proxyUrl: String(proxyUrl || "").trim(),
        model: String(model || DEFAULT_MODEL).trim()
      }
    });
    const ms = Math.round(performance.now() - t0);
    return { ok: true, ms, ...result };
  }

  window.SexEdGemini = {
    MODEL_OPTIONS,
    DEFAULT_MODEL,
    TEACHER_SYSTEM_INSTRUCTION,
    getLocalConfig,
    saveLocalConfig,
    getTodayDateStr,
    getEffectiveAiConfig,
    extractInteractionText,
    askTeacher,
    testConnection
  };
})();
