/**
 * Alternative Reply Generator
 * Генерирует 3 варианта: эмпатичный, рациональный, сократовский
 * Baseline: шаблонный рерайт (смягчение тона, я-сообщения)
 */

import type { AlternativeReply } from "./types.js";
import { detectEmotionAndNeeds } from "./emotion.js";

function soften(text: string): string {
  let t = text
    .replace(/\bты\s+всегда\b/gi, "иногда получается так, что")
    .replace(/\bты\s+никогда\b/gi, "часто бывает, что не")
    .replace(/\bты\s+виноват\b/gi, "мне кажется, что произошло вот что")
    .replace(/\bкак\s+ты\s+мог\b/gi, "мне важно понять, как это вышло");
  return t.trim() || text;
}

function toIMessage(text: string): string {
  return text
    .replace(/\bты\s+сделал\b/gi, "я заметил, что")
    .replace(/\bты\s+не\b/gi, "мне кажется, что")
    .replace(/\bэто\s+из-за\s+тебя\b/gi, "я чувствую, что это связано с ситуацией");
}

/**
 * Генерирует 3 альтернативных ответа (baseline)
 */
export function generateAlternatives(
  context: { themText: string; myDraft?: string }
): AlternativeReply {
  const { emotion, hidden_need } = detectEmotionAndNeeds(context.themText);
  const draft = context.myDraft || "";

  const empathetic =
    draft
      ? `Понимаю, что ты можешь чувствовать ${emotion}. ${toIMessage(soften(draft))} Мне важно, чтобы мы могли обсудить это спокойно.`
      : `Понимаю, что это может вызывать ${emotion}. ${hidden_need !== "—" ? `Похоже, для тебя важна ${hidden_need}. ` : ""}Мне бы хотелось услышать твою точку зрения и найти решение вместе.`;

  const rational =
    draft
      ? `${soften(draft)} Давай разберём по фактам: что именно произошло и какие следующие шаги нам подходят?`
      : `Давай разберём ситуацию по фактам. Что конкретно произошло? Какие у нас есть варианты решения и какой следующий шаг будет логичным?`;

  const socratic =
    "Могу задать несколько уточняющих вопросов? Что для тебя в этой ситуации самое важное? Как бы ты хотел(а), чтобы это выглядело в идеале? Есть ли что-то, что мы можем сделать по-другому, чтобы избежать подобного в будущем?";

  return { empathetic, rational, socratic };
}
