/**
 * Emotion + Subtext Detector
 * Baseline: правила (словари триггеров) + tone score
 */

import { EMOTION_TRIGGERS, HIDDEN_NEED_TRIGGERS } from "./patterns.js";
import type { EmotionResult } from "./types.js";

function countMatches(text: string, words: string[]): number {
  const lower = text.toLowerCase();
  return words.filter(w => lower.includes(w.toLowerCase())).length;
}

function findBestMatch(text: string, triggers: Record<string, string[]>): string {
  let best = "нейтральное";
  let maxCount = 0;
  for (const [emotion, words] of Object.entries(triggers)) {
    const c = countMatches(text, words);
    if (c > maxCount) {
      maxCount = c;
      best = emotion;
    }
  }
  return best;
}

/**
 * Детектирует эмоцию и скрытую потребность в тексте (rule-based)
 */
export function detectEmotionAndNeeds(text: string): EmotionResult {
  const t = (text || "").trim();
  if (!t) {
    return { emotion: "нейтральное", hidden_need: "—", tone_score: 0.5 };
  }

  const emotion = findBestMatch(t, EMOTION_TRIGGERS);
  const hidden_need = findBestMatch(t, HIDDEN_NEED_TRIGGERS);
  if (hidden_need === "нейтральное") {
    // переиспользуем ключ из HIDDEN_NEED - если совпал "нейтральное" значит нет совпадений
    // в HIDDEN_NEED_TRIGGERS ключи типа "страх потери контроля" - нейтральное это отсутствие матча
  }

  // tone_score: 0 = спокойный, 1 = напряжённый
  const aggressiveWords = ["злюсь", "бесит", "ненавижу", "достало", "хватит", "прекрати", "уйду"];
  const softWords = ["пожалуйста", "мне важно", "я понимаю", "спасибо"];
  let tone = 0.5;
  if (countMatches(t, aggressiveWords) > 0) tone += 0.2;
  if (countMatches(t, softWords) > 0) tone -= 0.15;
  if (t.length > 200) tone += 0.05; // длинные сообщения часто эмоциональнее
  tone = Math.max(0, Math.min(1, tone));

  const needLabel = hidden_need === "нейтральное" ? "—" : hidden_need;
  return { emotion, hidden_need: needLabel, tone_score: tone };
}
