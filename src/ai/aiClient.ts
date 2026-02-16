/**
 * AI Client abstraction
 * Groq (приоритет) / Hugging Face / Mock. Ключи — в chrome.storage.local.
 */

import type { EmotionResult, AlternativeReply, EscalationResult } from "../engine/types.js";
import { detectEmotionAndNeeds } from "../engine/emotion.js";
import { generateAlternatives } from "../engine/rewrite.js";
import { scoreEscalation } from "../engine/escalation.js";
import { createGroqClient } from "./groqClient.js";
import { createHuggingFaceClient } from "./huggingFaceClient.js";

import type { AiContext } from "../engine/types.js";
export type { AiContext };

export interface AiClient {
  detectEmotionAndNeeds(text: string, context?: string): Promise<EmotionResult>;
  generateAlternatives(ctx: AiContext): Promise<AlternativeReply>;
  scoreEscalation(text: string, ctx?: { themText?: string; context?: string }): Promise<EscalationResult>;
}

/**
 * Mock AI Client — fallback без ИИ (словари + regex)
 */
export class MockAiClient implements AiClient {
  async detectEmotionAndNeeds(text: string, _context?: string): Promise<EmotionResult> {
    return detectEmotionAndNeeds(text);
  }

  async generateAlternatives(ctx: { themText: string; myDraft?: string }): Promise<AlternativeReply> {
    return generateAlternatives(ctx);
  }

  async scoreEscalation(text: string, ctx?: { themText?: string }): Promise<EscalationResult> {
    return scoreEscalation(text, ctx);
  }
}

export type AiProvider = "groq" | "huggingface" | "mock";

export async function createAiClient(): Promise<{ client: AiClient; provider: AiProvider }> {
  try {
    const stored = await chrome.storage.local.get(["groq_api_key", "huggingface_api_key"]);
    const groqKey = String(stored?.groq_api_key ?? "").trim();
    const hfKey = String(stored?.huggingface_api_key ?? "").trim();
    if (groqKey && groqKey.startsWith("gsk_")) return { client: createGroqClient(groqKey) as AiClient, provider: "groq" };
    if (hfKey && hfKey.startsWith("hf_")) return { client: createHuggingFaceClient(hfKey) as AiClient, provider: "huggingface" };
  } catch {
    /* ignore */
  }
  return { client: new MockAiClient(), provider: "mock" };
}
