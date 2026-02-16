"use strict";
(() => {
  // src/ui/panel.ts
  var cachedMessages = [];
  var lastResult = null;
  var $ = (id) => document.getElementById(id);
  function isExtensionContext() {
    return typeof chrome !== "undefined" && !!chrome?.runtime?.sendMessage;
  }
  async function send(type, payload) {
    if (!isExtensionContext()) {
      throw new Error(
        "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u0430\u043D\u0435\u043B\u044C \u0447\u0435\u0440\u0435\u0437 \u0438\u043A\u043E\u043D\u043A\u0443 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F (\u043D\u0430 web.whatsapp.com), \u0430 \u043D\u0435 \u043D\u0430\u043F\u0440\u044F\u043C\u0443\u044E."
      );
    }
    const r = await chrome.runtime.sendMessage({ type, payload });
    if (!r?.ok && r?.error)
      throw new Error(r.error);
    return r;
  }
  async function refreshMessages() {
    try {
      const r = await send("getMessages");
      cachedMessages = r?.messages ?? [];
      const lastThem = [...cachedMessages].reverse().find((m) => m.author === "them");
      const said = lastThem?.text ?? "\u2014";
      $("said").textContent = said;
    } catch (err) {
      $("said").textContent = "\u041E\u0448\u0438\u0431\u043A\u0430: \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0447\u0430\u0442 \u043D\u0430 web.whatsapp.com";
      console.error(err);
    }
  }
  async function analyze() {
    try {
      const r = await send("analyze", {
        messages: cachedMessages,
        myDraft: null,
        selectedText: null
      });
      lastResult = r.result;
      renderResult(r.result);
    } catch (e) {
      alert("\u041E\u0448\u0438\u0431\u043A\u0430 \u0430\u043D\u0430\u043B\u0438\u0437\u0430: " + (e instanceof Error ? e.message : String(e)));
      console.error(e);
    }
  }
  function renderResult(r) {
    $("said").textContent = r.said;
    $("emotion").textContent = r.emotion;
    $("hiddenNeed").textContent = r.hidden_need;
    const alts = r.alternatives;
    $("altEmpathetic").textContent = alts.empathetic;
    $("altRational").textContent = alts.rational;
    $("altSocratic").textContent = alts.socratic;
    updateEscalationFor(r.escalation, alts.empathetic);
  }
  async function updateEscalationFor(esc, _sampleText) {
    $("conflictScore").textContent = `\u0421\u043A\u043E\u0440\u0438\u043D\u0433: ${esc.conflict_score}`;
    const riskEl = $("riskLabel");
    riskEl.textContent = esc.risk_label;
    riskEl.className = `risk ${esc.risk_label}`;
    $("forecast").textContent = esc.forecast;
  }
  async function insertText(text) {
    try {
      const r = await send("insertText", { text });
      if (r?.ok) {
        const btn = document.activeElement;
        if (btn) {
          const orig = btn.textContent;
          btn.textContent = "\u0412\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u043E!";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        }
      } else {
        alert("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u0441\u0442\u0430\u0432\u0438\u0442\u044C. \u0423\u0431\u0435\u0434\u0438\u0442\u0435\u0441\u044C, \u0447\u0442\u043E \u0447\u0430\u0442 WhatsApp \u043E\u0442\u043A\u0440\u044B\u0442.");
      }
    } catch (e) {
      alert("\u041E\u0448\u0438\u0431\u043A\u0430: " + (e instanceof Error ? e.message : String(e)));
    }
  }
  async function loadApiKey() {
    if (typeof chrome?.storage?.local?.get !== "function")
      return;
    const r = await chrome.storage.local.get("huggingface_api_key");
    const input = document.getElementById("apiKeyInput");
    if (input)
      input.value = (r.huggingface_api_key ?? "").trim();
  }
  function init() {
    $("btnRefresh").addEventListener("click", refreshMessages);
    $("btnAnalyze").addEventListener("click", analyze);
    const btnSave = document.getElementById("btnSaveKey");
    const apiKeyInput = document.getElementById("apiKeyInput");
    if (btnSave && apiKeyInput) {
      btnSave.addEventListener("click", async () => {
        const key = apiKeyInput.value.trim();
        await chrome.storage.local.set({ huggingface_api_key: key });
        btnSave.textContent = key ? "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E \u2713" : "\u0423\u0434\u0430\u043B\u0435\u043D\u043E";
        setTimeout(() => {
          btnSave.textContent = "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C";
        }, 1500);
      });
    }
    loadApiKey();
    document.querySelectorAll("[data-insert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.insert;
        const text = lastResult?.alternatives?.[type];
        if (text)
          insertText(text);
      });
    });
    if (!isExtensionContext()) {
      $("said").textContent = "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u0430\u043D\u0435\u043B\u044C \u0447\u0435\u0440\u0435\u0437 \u0438\u043A\u043E\u043D\u043A\u0443 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F \u043D\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0435 web.whatsapp.com.";
      return;
    }
    refreshMessages();
  }
  init();
})();
//# sourceMappingURL=panel.js.map
