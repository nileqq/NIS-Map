/**
 * Общие типы для Conflict Translator
 */

export interface Message {
  id: string;
  ts: number;
  author: "me" | "them";
  text: string;
}

export interface TurnPair {
  them: Message;
  me: Message | null;
}

export interface EmotionResult {
  emotion: string;
  hidden_need: string;
  tone_score: number;
}

export interface AlternativeReply {
  empathetic: string;
  rational: string;
  socratic: string;
}

export interface EscalationResult {
  conflict_score: number;
  risk_label: "low" | "medium" | "high";
  forecast: string;
}

export interface AiContext {
  themText: string;
  myDraft?: string;
  context?: string;
}

export interface AnalysisResult {
  said: string;
  emotion: string;
  hidden_need: string;
  alternatives: AlternativeReply;
  escalation: EscalationResult;
  selectedAlternative?: keyof AlternativeReply;
}
