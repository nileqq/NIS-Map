/**
 * Escalation Analyzer
 * Скоринг конфликта и прогноз эскалации
 */

import { ESCALATION_TRIGGERS, DEESCALATION_TRIGGERS } from "./patterns.js";
import type { EscalationResult } from "./types.js";

function countRegex(text: string, regex: RegExp): number {
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

/**
 * Оценивает эскалацию для текста в контексте
 */
export function scoreEscalation(text: string, _context?: { themText?: string }): EscalationResult {
  const t = (text || "").trim();
  let score = 50; // нейтральная база

  // эскалация
  score += countRegex(t, ESCALATION_TRIGGERS.ты_обвинения) * 12;
  score += countRegex(t, ESCALATION_TRIGGERS.ультиматумы) * 15;
  score += countRegex(t, ESCALATION_TRIGGERS.сарказм) * 8;
  score += countRegex(t, ESCALATION_TRIGGERS.обобщения) * 6;
  score += countRegex(t, ESCALATION_TRIGGERS.угрозы) * 20;
  score += countRegex(t, ESCALATION_TRIGGERS.мат) * 25;
  score += countRegex(t, ESCALATION_TRIGGERS.пассивная_агрессия) * 6;
  if (ESCALATION_TRIGGERS.капс.test(t)) score += 10;

  // деэскалация
  score -= countRegex(t, DEESCALATION_TRIGGERS.я_сообщения) * 8;
  score -= countRegex(t, DEESCALATION_TRIGGERS.просьбы) * 5;
  if (DEESCALATION_TRIGGERS.вопросы.test(t)) score -= 3;
  score -= countRegex(t, DEESCALATION_TRIGGERS.конкретика) * 4;

  score = Math.max(0, Math.min(100, score));

  let risk_label: "low" | "medium" | "high" = "low";
  if (score >= 70) risk_label = "high";
  else if (score >= 40) risk_label = "medium";

  let forecast: string;
  if (score >= 60) {
    forecast = "Скорее ухудшит — тон или формулировки могут усилить напряжение.";
  } else if (score <= 35) {
    forecast = "Скорее улучшит — спокойный тон и конструктивные формулировки.";
  } else {
    forecast = "Нейтрально — возможны нюансы, стоит проверить формулировки.";
  }

  return { conflict_score: score, risk_label, forecast };
}
