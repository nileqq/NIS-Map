/**
 * Hugging Face Router API Client (OpenAI-compatible)
 * Ключ: huggingface_api_key (токен с huggingface.co/settings/tokens)
 * Эндпоинт: router.huggingface.co
 */

import type { EmotionResult, AlternativeReply, EscalationResult } from "../engine/types.js";
import type { AiContext } from "../engine/types.js";
import { detectEmotionAndNeeds } from "../engine/emotion.js";
import { generateAlternatives } from "../engine/rewrite.js";
import { scoreEscalation } from "../engine/escalation.js";
import { ALTERNATIVES_EXAMPLES } from "./examples.js";

const API_URL = "https://router.huggingface.co/v1/chat/completions";
const MODEL = "mistralai/Mistral-7B-Instruct-v0.2";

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
    throw new Error(`Hugging Face API: ${res.status} ${err}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
    error?: string;
    estimated_time?: number;
  };
  const raw = data?.choices?.[0]?.message?.content;
  const text =
    typeof raw === "string"
      ? raw
      : Array.isArray(raw)
        ? raw.map((p: { text?: string }) => p?.text ?? "").join("")
        : "";
  if (text) return text;
  if (data?.error) {
    if (data.error.includes("loading") || data.estimated_time) {
      throw new Error("Модель загружается. Подождите ~20 сек и повторите.");
    }
    throw new Error(data.error);
  }
  return "";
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

export function createHuggingFaceClient(apiKey: string): {
  detectEmotionAndNeeds(text: string, context?: string): Promise<EmotionResult>;
  generateAlternatives(ctx: AiContext): Promise<AlternativeReply>;
  scoreEscalation(text: string, ctx?: { themText?: string; context?: string }): Promise<EscalationResult>;
} {
  return {
    async detectEmotionAndNeeds(text: string, context?: string): Promise<EmotionResult> {
      const ctxBlock = context ? `\nКонтекст:\n${context}\n\n` : "";
      const prompt = `Ты эксперт по анализу эмоций. Отвечай ТОЛЬКО JSON: {"emotion": "название", "hidden_need": "потребность"}. Без лишнего.
${ctxBlock}Сообщение: "${text}"`;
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
      const ctxBlock = ctx.context ? `\nКонтекст (Я=отправитель, Собеседник=получатель):\n${ctx.context}\n\n` : "";
      const prompt = `Роли: Я пишу ответ. Собеседник получит мой ответ.

${ALTERNATIVES_EXAMPLES}

Собеседник написал: "${ctx.themText}"${ctx.myDraft ? `\nМой черновик: "${ctx.myDraft}"` : ""}
${ctxBlock}
Сгенерируй 3 варианта ОТ МЕНЯ ДЛЯ СОБЕСЕДНИКА в том же формате JSON. Только JSON.`;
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
      const prompt = `Ты эксперт по конфликтам. Шкала 0-100: 0-30 низкий, 31-60 средний, 61-100 высокий. Не занижай. Отвечай ТОЛЬКО JSON:
{"conflict_score": число, "risk_label": "low"|"medium"|"high", "forecast": "одно предложение"}. Только JSON.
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
