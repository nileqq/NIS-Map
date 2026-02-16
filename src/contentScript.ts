/**
 * Content Script — инъекция на WhatsApp Web
 * Извлекает сообщения, слушает запросы от side panel
 */

import { findMessageNodes, parseMessageNode, findChatId, findComposerInput, getComposerDraft } from "./whatsapp/domAdapter.js";
import type { Message } from "./engine/types.js";

const DEBUG = false;
function log(...args: unknown[]) {
  if (DEBUG) console.log("[ConflictTranslator CS]", ...args);
}

/** Собирает последние N сообщений из чата */
export function getLastMessages(n = 20): Message[] {
  const nodes = findMessageNodes();
  const parsed: Message[] = [];
  const seen = new Set<string>();

  for (let i = Math.max(0, nodes.length - n); i < nodes.length; i++) {
    const p = parseMessageNode(nodes[i]);
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      parsed.push({ ...p, ts: p.ts || Date.now() - (nodes.length - i) * 1000 });
    }
  }

  // Сортируем по времени
  parsed.sort((a, b) => a.ts - b.ts);
  log("getLastMessages", parsed.length, parsed);
  return parsed;
}

/** Вставляет текст в поле ввода сообщений (composer в #main, не поиск) */
export function insertIntoComposer(text: string): boolean {
  try {
    const input = findComposerInput();
    if (!input) {
      log("Composer not found");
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
    log("insertIntoComposer error", e);
  }
  return false;
}

/** Возвращает chatId текущего чата */
export function getChatId(): string {
  return findChatId() ?? "default";
}

// Слушаем сообщения от background/panel
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  try {
    if (msg.type === "getMessages") {
      const messages = getLastMessages(msg.limit ?? 20);
      const draft = getComposerDraft();
      sendResponse({ ok: true, messages, draft });
    } else if (msg.type === "insertText") {
      const ok = insertIntoComposer(msg.text ?? "");
      sendResponse({ ok });
    } else if (msg.type === "getChatId") {
      sendResponse({ ok: true, chatId: getChatId() });
    } else {
      sendResponse({ ok: false, error: "Unknown message type" });
    }
  } catch (e) {
    log("onMessage error", e);
    sendResponse({ ok: false, error: String(e) });
  }
  return true; // async response
});

log("Content script loaded");
