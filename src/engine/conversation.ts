/**
 * Dialogue Deconstruction Engine
 * Извлечение и структурирование диалога в пары "Он сказал X → Я ответил Y"
 */

import type { Message, TurnPair } from "./types.js";

/**
 * Извлекает массив реплик из сырых данных (может приходить из content script)
 */
export function extractConversation(raw: Array<{ id?: string; ts?: number; author: "me" | "them"; text: string }>): Message[] {
  return raw.map((r, i) => ({
    id: r.id ?? `msg_${i}_${Date.now()}`,
    ts: r.ts ?? Date.now(),
    author: r.author,
    text: (r.text || "").trim()
  })).filter(m => m.text.length > 0);
}

/**
 * Строит пару "Он сказал X → Я ответил Y"
 * Берёт последнюю реплику собеседника и следующий за ней мой ответ (или null, если ещё не ответил)
 */
export function buildTurnPair(messages: Message[], myDraftOrSelected: string | null = null): TurnPair | null {
  const sorted = [...messages].sort((a, b) => a.ts - b.ts);
  const lastThem = [...sorted].reverse().find(m => m.author === "them");
  if (!lastThem) return null;

  const myNext = sorted.find(m => m.author === "me" && m.ts > lastThem.ts);
  const me: Message | null = myDraftOrSelected
    ? { id: "draft", ts: Date.now(), author: "me", text: myDraftOrSelected }
    : myNext ?? null;

  return { them: lastThem, me };
}

/**
 * Форматирует последние N сообщений для контекста ИИ
 */
export function formatContext(messages: Message[], n = 5): string {
  const sorted = [...messages].sort((a, b) => a.ts - b.ts);
  const last = sorted.slice(-n);
  return last
    .map(m => (m.author === "me" ? `Я: ${m.text}` : `Собеседник: ${m.text}`))
    .join("\n");
}
