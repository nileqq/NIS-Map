"use strict";
(() => {
  // src/whatsapp/domAdapter.ts
  var DEBUG = false;
  function log(...args) {
    if (DEBUG)
      console.log("[ConflictTranslator]", ...args);
  }
  function findMessageNodes() {
    try {
      const selectors = [
        '[data-testid="msg-container"]',
        '[data-id*="true_"]',
        'div[role="application"] div[role="row"]',
        ".message-in, .message-out",
        "[data-pre-plain-text]"
      ];
      for (const sel of selectors) {
        const nodes = document.querySelectorAll(sel);
        if (nodes.length > 0) {
          log("findMessageNodes: found via", sel, nodes.length);
          return Array.from(nodes);
        }
      }
      const chatPanel = document.querySelector('[data-testid="conversation-panel-body"]') ?? document.querySelector('#main [role="application"]');
      if (chatPanel) {
        const rows = chatPanel.querySelectorAll("[data-id], [data-pre-plain-text], .copyable-text");
        return Array.from(rows).filter((n) => (n.textContent?.trim()?.length ?? 0) > 0);
      }
    } catch (e) {
      log("findMessageNodes error", e);
    }
    return [];
  }
  function parseMessageNode(node) {
    try {
      const text = (node.textContent ?? "").trim();
      if (!text)
        return null;
      const id = (node.getAttribute?.("data-id") ?? node.getAttribute?.("data-testid") ?? "") || `n_${Math.random().toString(36).slice(2)}`;
      const prePlain = node.getAttribute?.("data-pre-plain-text") ?? "";
      let author = "them";
      const el = node.closest?.('.message-out, [data-tab="5"], [dir="rtl"]') ?? node;
      const isOut = el?.classList?.contains?.("message-out") ?? el?.getAttribute?.("data-tab") === "5" ?? el?.dir === "rtl" ?? node.closest?.('[data-id*="true"]') !== null;
      if (isOut)
        author = "me";
      else {
        const parent = node.parentElement;
        const grand = parent?.parentElement;
        const style = grand ?? parent ?? node;
        const justifyContent = style?.style?.justifyContent ?? window.getComputedStyle?.(style)?.justifyContent ?? "";
        if (justifyContent.includes("flex-end") || justifyContent.includes("end"))
          author = "me";
      }
      const ts = Date.now();
      return { id, ts, author, text };
    } catch (e) {
      log("parseMessageNode error", e);
      return null;
    }
  }
  function findChatId() {
    try {
      const url = window.location.href;
      const m = url.match(/chat\/([^/?]+)/) ?? url.match(/phone=([^&]+)/);
      if (m)
        return m[1];
      const input = document.querySelector('input[data-testid="chat-list-search"]');
      const header = document.querySelector('[data-testid="conversation-info-header"]');
      return (header?.getAttribute?.("data-chat-id") ?? null) || "default";
    } catch {
      return "default";
    }
  }
  function findComposerInput() {
    try {
      const main = document.querySelector("#main");
      const scope = main ?? document.body;
      const selectors = [
        '[data-testid="conversation-compose-box-input"]',
        "div.pluggable-input-body.copyable-text.selectable-text",
        '.copyable-area [contenteditable="true"][role="textbox"]',
        'footer [contenteditable="true"][role="textbox"]',
        'footer div[contenteditable="true"]',
        '[contenteditable="true"][data-tab="1"]'
      ];
      for (const sel of selectors) {
        const el = scope.querySelector(sel);
        if (el && (el instanceof HTMLDivElement || el instanceof HTMLTextAreaElement)) {
          return el;
        }
      }
      const fallback = scope.querySelector('div[contenteditable="true"][role="textbox"]');
      if (fallback && (fallback instanceof HTMLDivElement || fallback instanceof HTMLTextAreaElement)) {
        return fallback;
      }
    } catch (e) {
      log("findComposerInput error", e);
    }
    return null;
  }

  // src/contentScript.ts
  var DEBUG2 = false;
  function log2(...args) {
    if (DEBUG2)
      console.log("[ConflictTranslator CS]", ...args);
  }
  function getLastMessages(n = 20) {
    const nodes = findMessageNodes();
    const parsed = [];
    const seen = /* @__PURE__ */ new Set();
    for (let i = Math.max(0, nodes.length - n); i < nodes.length; i++) {
      const p = parseMessageNode(nodes[i]);
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        parsed.push({ ...p, ts: p.ts || Date.now() - (nodes.length - i) * 1e3 });
      }
    }
    parsed.sort((a, b) => a.ts - b.ts);
    log2("getLastMessages", parsed.length, parsed);
    return parsed;
  }
  function insertIntoComposer(text) {
    try {
      const input = findComposerInput();
      if (!input) {
        log2("Composer not found");
        return false;
      }
      input.focus();
      if (input instanceof HTMLTextAreaElement) {
        input.value = text;
        input.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertText" }));
        return true;
      }
      if (input.contentEditable === "true") {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(input);
        sel?.removeAllRanges();
        sel?.addRange(range);
        document.execCommand("insertText", false, text);
        input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
        return true;
      }
    } catch (e) {
      log2("insertIntoComposer error", e);
    }
    return false;
  }
  function getChatId() {
    return findChatId() ?? "default";
  }
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    try {
      if (msg.type === "getMessages") {
        const messages = getLastMessages(msg.limit ?? 20);
        sendResponse({ ok: true, messages });
      } else if (msg.type === "insertText") {
        const ok = insertIntoComposer(msg.text ?? "");
        sendResponse({ ok });
      } else if (msg.type === "getChatId") {
        sendResponse({ ok: true, chatId: getChatId() });
      } else {
        sendResponse({ ok: false, error: "Unknown message type" });
      }
    } catch (e) {
      log2("onMessage error", e);
      sendResponse({ ok: false, error: String(e) });
    }
    return true;
  });
  log2("Content script loaded");
})();
//# sourceMappingURL=contentScript.js.map
