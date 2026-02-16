/**
 * Тестовые фикстуры и runDemoAnalysis
 */

import { extractConversation, buildTurnPair } from "./engine/conversation.js";
import { detectEmotionAndNeeds } from "./engine/emotion.js";
import { generateAlternatives } from "./engine/rewrite.js";
import { scoreEscalation } from "./engine/escalation.js";
import { createAiClient } from "./ai/aiClient.js";

export const DEMO_MESSAGES = [
  { id: "1", ts: Date.now() - 60000, author: "them" as const, text: "Ты опять забыл про договорённость. Тебе вообще важно то, что мы обсуждали?" },
  { id: "2", ts: Date.now() - 30000, author: "me" as const, text: "Ну ты же знаешь, как у меня с этим. Не надо сразу наезжать." },
  { id: "3", ts: Date.now() - 10000, author: "them" as const, text: "Наезжать? Я просто устала от пустых обещаний. Каждый раз одно и то же." }
];

export function runDemoAnalysis() {
  const extracted = extractConversation(DEMO_MESSAGES);
  const pair = buildTurnPair(extracted);
  if (!pair) return console.log("No turn pair");

  const themText = pair.them.text;
  const emotion = detectEmotionAndNeeds(themText);
  const alternatives = generateAlternatives({ themText });
  const escalation = scoreEscalation(alternatives.empathetic, { themText });

  console.log("=== Conflict Translator Demo ===\n");
  console.log("1. Сказано:", themText);
  console.log("\n2. Эмоция:", emotion.emotion);
  console.log("3. Скрытая потребность:", emotion.hidden_need);
  console.log("\n4. Альтернативы:");
  console.log("   Эмпатичный:", alternatives.empathetic);
  console.log("   Рациональный:", alternatives.rational);
  console.log("   Сократовский:", alternatives.socratic);
  console.log("\n5. Эскалация:", escalation.conflict_score, escalation.risk_label, "—", escalation.forecast);
  return { pair, emotion, alternatives, escalation };
}

export async function runDemoAnalysisAsync() {
  const ai = createAiClient();
  const extracted = extractConversation(DEMO_MESSAGES);
  const pair = buildTurnPair(extracted);
  if (!pair) return console.log("No turn pair");

  const [emotion, alternatives, escalation] = await Promise.all([
    ai.detectEmotionAndNeeds(pair.them.text),
    ai.generateAlternatives({ themText: pair.them.text }),
    ai.scoreEscalation("Понимаю, что это может вызывать разочарование...", { themText: pair.them.text })
  ]);

  console.log("=== Conflict Translator Demo (async) ===\n");
  console.log("1. Сказано:", pair.them.text);
  console.log("\n2. Эмоция:", emotion.emotion);
  console.log("3. Скрытая потребность:", emotion.hidden_need);
  console.log("\n4. Альтернативы:", alternatives);
  console.log("\n5. Эскалация:", escalation);
  return { pair, emotion, alternatives, escalation };
}
