/**
 * Background Service Worker
 * Маршрутизация запросов, storage, вызовы AI client
 */

import { createAiClient, type AiProvider } from "./ai/aiClient.js";
import { extractConversation, buildTurnPair, formatContext } from "./engine/conversation.js";
import type { AnalysisResult } from "./engine/types.js";
const DEBUG = false;
function log(...args: unknown[]) {
  if (DEBUG) console.log("[ConflictTranslator BG]", ...args);
}

// Открыть side panel при клике на иконку
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {
  chrome.action.onClicked.addListener(async (tab) => {
    if (tab?.id) {
      try {
        await chrome.sidePanel.open({ tabId: tab.id });
      } catch (e) {
        log("sidePanel.open error", e);
      }
    }
  });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  handleMessage(msg, sender).then(sendResponse).catch(e => {
    log("handleMessage error", e);
    const errMsg = e instanceof Error ? e.message : String(e);
    sendResponse({ ok: false, error: errMsg });
  });
  return true;
});

async function getActiveTabId(): Promise<number | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.id;
}

const CONNECTION_ERR = "Receiving end does not exist";
const FRIENDLY_ERR =
  "Обновите страницу web.whatsapp.com (F5) и повторите. Расширение должно загрузиться в чат.";

async function sendToTab<T>(tabId: number, msg: unknown): Promise<T> {
  try {
    return await chrome.tabs.sendMessage(tabId, msg) as T;
  } catch (e) {
    const msgStr = String(e?.message ?? e);
    if (msgStr.includes(CONNECTION_ERR)) {
      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ["contentScript.js"]
        });
        return await chrome.tabs.sendMessage(tabId, msg) as T;
      } catch {
        throw new Error(FRIENDLY_ERR);
      }
    }
    throw e;
  }
}

async function handleMessage(msg: { type: string; payload?: unknown }, sender: chrome.runtime.MessageSender) {
  switch (msg.type) {
    case "analyze": {
      const { messages, myDraft, selectedText } = (msg.payload ?? {}) as {
        messages?: Array<{ id?: string; ts?: number; author: "me" | "them"; text: string }>;
        myDraft?: string;
        selectedText?: string;
      };
      const extracted = extractConversation(messages ?? []);
      const pair = buildTurnPair(extracted, myDraft ?? selectedText ?? null);
      if (!pair) return { ok: false, error: "Нет реплики собеседника" };

      const themText = pair.them.text;
      const myText = (myDraft ?? selectedText ?? pair.me?.text ?? "").trim() || null;
      const contextStr = formatContext(extracted, 5);

      const { client: ai, provider } = await createAiClient();
      let alternatives = await ai.generateAlternatives({ themText, myDraft: myText ?? undefined, context: contextStr });

      const [emotionRes, escalationRes] = await Promise.all([
        ai.detectEmotionAndNeeds(themText, contextStr),
        ai.scoreEscalation(myText ?? alternatives.empathetic, { themText, context: contextStr })
      ]);

      const fallbackAlts = {
        empathetic: "Понимаю твою точку зрения. Мне важно обсудить это спокойно и найти решение вместе.",
        rational: "Давай разберём ситуацию по фактам. Что произошло и какие следующие шаги будут логичными?",
        socratic: "Что для тебя в этой ситуации самое важное? Как бы ты хотел(а), чтобы это выглядело в идеале?"
      };
      if (!alternatives.empathetic && !alternatives.rational && !alternatives.socratic) {
        alternatives = fallbackAlts;
      } else {
        if (!alternatives.empathetic) alternatives.empathetic = fallbackAlts.empathetic;
        if (!alternatives.rational) alternatives.rational = fallbackAlts.rational;
        if (!alternatives.socratic) alternatives.socratic = fallbackAlts.socratic;
      }

      const result: AnalysisResult & { provider?: AiProvider } = {
        said: themText,
        emotion: emotionRes.emotion,
        hidden_need: emotionRes.hidden_need,
        alternatives,
        escalation: escalationRes,
        provider
      };

      // Сохраняем в storage
      const tabId = (await getActiveTabId()) ?? sender.tab?.id;
      const chatId = await getChatIdFromTab(tabId);
      if (chatId) {
        const key = `analysis_${chatId}`;
        const stored = (await chrome.storage.local.get(key))[key] ?? [];
        const history = Array.isArray(stored) ? stored.slice(-9) : [];
        history.push({ ts: Date.now(), result });
        await chrome.storage.local.set({ [key]: history });
      }

      return { ok: true, result };
    }

    case "scoreReply": {
      const { text, themText } = (msg.payload ?? {}) as { text?: string; themText?: string };
      const { client: ai } = await createAiClient();
      const esc = await ai.scoreEscalation(text ?? "", { themText });
      return { ok: true, escalation: esc };
    }

    case "getMessages": {
      const tabId = (await getActiveTabId()) ?? sender.tab?.id;
      if (!tabId) return { ok: false, error: "Откройте вкладку с web.whatsapp.com" };
      const resp = await sendToTab(tabId, { type: "getMessages", limit: 20 });
      return resp;
    }

    case "insertText": {
      const tabId = (await getActiveTabId()) ?? sender.tab?.id;
      if (!tabId) return { ok: false, error: "Откройте вкладку с web.whatsapp.com" };
      const text = (msg.payload as { text?: string })?.text ?? "";
      const resp = await sendToTab(tabId, { type: "insertText", text });
      return resp;
    }

    case "getChatId": {
      const tabId = (await getActiveTabId()) ?? sender.tab?.id;
      if (!tabId) return { ok: false, error: "Откройте вкладку с web.whatsapp.com" };
      const resp = await sendToTab(tabId, { type: "getChatId" });
      return resp;
    }

    default:
      return { ok: false, error: "Unknown type" };
  }
}

async function getChatIdFromTab(tabId?: number): Promise<string> {
  if (!tabId) return "default";
  try {
    const resp = await sendToTab<{ chatId?: string }>(tabId, { type: "getChatId" });
    return resp?.chatId ?? "default";
  } catch {
    return "default";
  }
}
