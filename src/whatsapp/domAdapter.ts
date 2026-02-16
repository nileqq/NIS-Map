/**
 * WhatsApp Web DOM Adapter
 * Поиск сообщений, поля ввода, chatId. Селекторы могут меняться — слой адаптации.
 */

const DEBUG = false;
function log(...args: unknown[]) {
  if (DEBUG) console.log("[ConflictTranslator]", ...args);
}

/**
 * Ищет узлы сообщений в DOM WhatsApp Web
 * WhatsApp использует data-атрибуты и структуру с сообщениями в панели чата
 */
export function findMessageNodes(): Element[] {
  try {
    // Селекторы для WhatsApp Web (могут обновляться)
    const selectors = [
      '[data-testid="msg-container"]',
      '[data-id*="true_"]',
      'div[role="application"] div[role="row"]',
      '.message-in, .message-out',
      '[data-pre-plain-text]'
    ];
    for (const sel of selectors) {
      const nodes = document.querySelectorAll(sel);
      if (nodes.length > 0) {
        log("findMessageNodes: found via", sel, nodes.length);
        return Array.from(nodes);
      }
    }
    // Fallback: ищем по структуре — сообщения в чате часто в определённых контейнерах
    const chatPanel = document.querySelector('[data-testid="conversation-panel-body"]') ?? 
                      document.querySelector('#main [role="application"]');
    if (chatPanel) {
      const rows = chatPanel.querySelectorAll('[data-id], [data-pre-plain-text], .copyable-text');
      return Array.from(rows).filter(n => (n.textContent?.trim()?.length ?? 0) > 0);
    }
  } catch (e) {
    log("findMessageNodes error", e);
  }
  return [];
}

export interface ParsedMessage {
  id: string;
  ts: number;
  author: "me" | "them";
  text: string;
}

/**
 * Извлекает только текст сообщения, без UI-артефактов WhatsApp (tail-out, msg-dblcheck, таймстампы)
 */
function extractMessageText(node: Element): string {
  let raw = node.textContent ?? "";
  const prePlain = node.getAttribute?.("data-pre-plain-text") ?? node.querySelector?.("[data-pre-plain-text]")?.getAttribute?.("data-pre-plain-text");
  if (prePlain && raw.startsWith(prePlain)) {
    raw = raw.slice(prePlain.length);
  }
  raw = raw
    .replace(/\s*tail-out\s*/gi, " ")
    .replace(/\s*msg-dblcheck\s*/gi, " ")
    .replace(/\s*msg-check\s*/gi, " ")
    .replace(/\s*\d{1,2}:\d{2}\s*/g, " ")
    .replace(/\[\d{1,2}:\d{2},\s*\d{2}\.\d{2}\.\d{4}\]\s*\S+:\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return raw;
}

/**
 * Парсит узел сообщения в структуру { id, ts, author, text }
 * Эвристика: справа = me, слева = them
 */
export function parseMessageNode(node: Element): ParsedMessage | null {
  try {
    const text = extractMessageText(node);
    if (!text) return null;

    const id = (node.getAttribute?.("data-id") ?? node.getAttribute?.("data-testid") ?? "") || `n_${Math.random().toString(36).slice(2)}`;
    const prePlain = node.getAttribute?.("data-pre-plain-text") ?? "";
    // data-pre-plain-text часто: "[HH:MM, DD.MM.YYYY] Имя: "
    let author: "me" | "them" = "them";

    // Эвристика по позиции/классу
    const el = node.closest?.('.message-out, [data-tab="5"], [dir="rtl"]') ?? node;
    const isOut = el?.classList?.contains?.("message-out") ?? 
                  el?.getAttribute?.("data-tab") === "5" ??
                  (el as HTMLElement)?.dir === "rtl" ??
                  node.closest?.('[data-id*="true"]') !== null;

    if (isOut) author = "me";
    else {
      const parent = node.parentElement;
      const grand = parent?.parentElement;
      // В WhatsApp Web исходящие обычно справа (flex-end), входящие слева
      const style = (grand ?? parent ?? node) as HTMLElement;
      const justifyContent = style?.style?.justifyContent ?? 
        window.getComputedStyle?.(style)?.justifyContent ?? "";
      if (justifyContent.includes("flex-end") || justifyContent.includes("end")) author = "me";
    }

    const ts = Date.now(); // упрощение; можно парсить из pre-plain-text

    return { id, ts, author, text };
  } catch (e) {
    log("parseMessageNode error", e);
    return null;
  }
}

/**
 * Находит chatId текущего чата (для хранения в storage)
 */
export function findChatId(): string | null {
  try {
    const url = window.location.href;
    const m = url.match(/chat\/([^/?]+)/) ?? url.match(/phone=([^&]+)/);
    if (m) return m[1];
    const input = document.querySelector('input[data-testid="chat-list-search"]');
    // Альтернатива: искать в активном заголовке чата
    const header = document.querySelector('[data-testid="conversation-info-header"]');
    return (header?.getAttribute?.("data-chat-id") ?? null) || "default";
  } catch {
    return "default";
  }
}

/**
 * Находит поле ввода сообщения (composer) — именно в основной панели чата, НЕ поиск!
 */
export function findComposerInput(): HTMLDivElement | HTMLTextAreaElement | null {
  try {
    const main = document.querySelector("#main");
    const scope = main ?? document.body;
    const selectors = [
      '[data-testid="conversation-compose-box-input"]',
      'div.pluggable-input-body.copyable-text.selectable-text',
      '.copyable-area [contenteditable="true"][role="textbox"]',
      'footer [contenteditable="true"][role="textbox"]',
      'footer div[contenteditable="true"]',
      '[contenteditable="true"][data-tab="1"]'
    ];
    for (const sel of selectors) {
      const el = scope.querySelector(sel);
      if (el && (el instanceof HTMLDivElement || el instanceof HTMLTextAreaElement)) {
        return el as HTMLDivElement | HTMLTextAreaElement;
      }
    }
    const fallback = scope.querySelector('div[contenteditable="true"][role="textbox"]');
    if (fallback && (fallback instanceof HTMLDivElement || fallback instanceof HTMLTextAreaElement)) {
      return fallback as HTMLDivElement | HTMLTextAreaElement;
    }
  } catch (e) {
    log("findComposerInput error", e);
  }
  return null;
}

/**
 * Читает текущий черновик (текст в поле ввода, который ещё не отправлен)
 */
export function getComposerDraft(): string {
  try {
    const input = findComposerInput();
    if (!input) return "";
    if (input instanceof HTMLTextAreaElement) return (input.value ?? "").trim();
    if (input.contentEditable === "true") return (input.innerText ?? input.textContent ?? "").trim();
  } catch (e) {
    log("getComposerDraft error", e);
  }
  return "";
}
