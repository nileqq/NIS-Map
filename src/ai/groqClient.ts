/**
 * Groq API Client (OpenAI-compatible)
 * Бесплатный тариф, быстрый. Ключ: groq_api_key (console.groq.com)
 */

import type { EmotionResult, AlternativeReply, EscalationResult } from "../engine/types.js";
import type { AiContext } from "../engine/types.js";
import { detectEmotionAndNeeds } from "../engine/emotion.js";
import { generateAlternatives } from "../engine/rewrite.js";
import { scoreEscalation } from "../engine/escalation.js";
import { ALTERNATIVES_EXAMPLES } from "./examples.js";

const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.1-8b-instant";

async function generate(prompt: string, apiKey: string): Promise<string> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.7
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API: ${res.status} ${err}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
  };
  const raw = data?.choices?.[0]?.message?.content;
  const text =
    typeof raw === "string"
      ? raw
      : Array.isArray(raw)
        ? raw.map((p: { text?: string }) => p?.text ?? "").join("")
        : "";
  return text.trim();
}

function extractJson(text: string): Record<string, unknown> | null {
  const cleaned = text.replace(/```json?\s*|\s*```/g, "").trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function forceString(v: unknown): string {
  if (typeof v === "string") return v;
  if (v == null) return "";
  if (typeof v === "object") {
    if ("text" in v && typeof (v as { text?: unknown }).text === "string") return (v as { text: string }).text;
    if ("content" in v && typeof (v as { content?: unknown }).content === "string") return (v as { content: string }).content;
  }
  const s = String(v);
  return s === "[object Object]" ? "" : s;
}

export function createGroqClient(apiKey: string): {
  detectEmotionAndNeeds(text: string): Promise<EmotionResult>;
  generateAlternatives(ctx: { themText: string; myDraft?: string }): Promise<AlternativeReply>;
  scoreEscalation(text: string, ctx?: { themText?: string }): Promise<EscalationResult>;
} {
  return {
    async detectEmotionAndNeeds(text: string, context?: string): Promise<EmotionResult> {
      const ctxBlock = context ? `\nКонтекст диалога:\n${context}\n\n` : "";
      const prompt = `Ты эксперт по анализу эмоций в переписке. Отвечай ТОЛЬКО в формате JSON: {"emotion": "название эмоции", "hidden_need": "скрытая потребность"}. Без лишнего текста.
${ctxBlock}Проанализируй последнее сообщение: "${text}"`;
      const out = await generate(prompt, apiKey);
      const parsed = extractJson(out);
      if (parsed) {
        return {
          emotion: forceString(parsed.emotion) || "нейтральное",
          hidden_need: forceString(parsed.hidden_need) || "—",
          tone_score: 0.5
        };
      }
      return detectEmotionAndNeeds(text);
    },

    async generateAlternatives(ctx: AiContext): Promise<AlternativeReply> {
      const ctxBlock = ctx.context ? `\nКонтекст (Я = отправитель, Собеседник = получит мой ответ):\n${ctx.context}\n\n` : "";
      const prompt = `ВАЖНО: Я переписываюсь в мессенджере. СОБЕСЕДНИК написал МНЕ. Мне нужны 3 варианта ответа, которые Я ОТПРАВЛЮ СОБЕСЕДНИКУ. Это мои сообщения — не его. От первого лица ("я", "мне").

${ALTERNATIVES_EXAMPLES}

Собеседник написал мне: "${ctx.themText}"${ctx.myDraft ? `\nМой черновик ответа: "${ctx.myDraft}"` : ""}
${ctxBlock}
Сгенерируй 3 варианта в том же формате JSON. Только JSON.`;
      const out = await generate(prompt, apiKey);
      const parsed = extractJson(out);
      if (parsed) {
        return {
          empathetic: forceString(parsed.empathetic),
          rational: forceString(parsed.rational),
          socratic: forceString(parsed.socratic)
        };
      }
      return generateAlternatives(ctx);
    },

    async scoreEscalation(text: string, ctx?: { themText?: string; context?: string }): Promise<EscalationResult> {
      const ctxBlock = ctx?.context ? `\nКонтекст:\n${ctx.context}\n\n` : "";
      const prompt = `Ты эксперт по конфликтам. Оцени уровень эскалации моего ответа по шкале 0-100.
Шкала: 0-30 низкий (конструктивно), 31-60 средний, 61-100 высокий (обвинения, ультиматумы, грубость, сарказм, капс).
Используй полный диапазон — не занижай. Отвечай ТОЛЬКО JSON: {"conflict_score": число, "risk_label": "low"|"medium"|"high", "forecast": "одно предложение"}. Только JSON.
${ctxBlock}Собеседник: "${ctx?.themText ?? ""}"
Мой ответ: "${text}"`;
      const out = await generate(prompt, apiKey);
      const parsed = extractJson(out);
      if (parsed) {
        return {
          conflict_score: Math.min(100, Math.max(0, Number(parsed.conflict_score) ?? 50)),
          risk_label: ["low", "medium", "high"].includes(String(parsed.risk_label))
            ? (parsed.risk_label as "low" | "medium" | "high")
            : "medium",
          forecast: forceString(parsed.forecast) || "—"
        };
      }
      return scoreEscalation(text, ctx);
    }
  };
}
