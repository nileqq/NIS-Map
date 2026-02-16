/**
 * UI Медиатор — side panel
 * Путь: Сказано → Эмоция → Скрытый смысл → Рекомендация + 3 ответа
 */

import type { AnalysisResult, AlternativeReply } from "../engine/types.js";

let cachedMessages: Array<{ id: string; ts: number; author: "me" | "them"; text: string }> = [];
let cachedDraft = "";
let lastResult: AnalysisResult | null = null;

const $ = (id: string) => document.getElementById(id)!;

function isExtensionContext(): boolean {
  return typeof chrome !== "undefined" && !!chrome?.runtime?.sendMessage;
}

async function send<T>(type: string, payload?: unknown): Promise<T> {
  if (!isExtensionContext()) {
    throw new Error(
      "Откройте панель через иконку расширения (на web.whatsapp.com), а не напрямую."
    );
  }
  const r = await chrome.runtime.sendMessage({ type, payload });
  if (!r?.ok && r?.error) throw new Error(r.error);
  return r as T;
}

async function refreshMessages() {
  try {
    const r = await send<{ messages: typeof cachedMessages; draft?: string }>("getMessages");
    cachedMessages = r?.messages ?? [];
    cachedDraft = (r?.draft ?? "").trim();
    const lastThem = [...cachedMessages].reverse().find(m => m.author === "them");
    const said = lastThem?.text ?? "—";
    $("said").textContent = said;
    updateDraftDisplay();
  } catch (err) {
    $("said").textContent = "Ошибка: откройте чат на web.whatsapp.com";
    console.error(err);
  }
}

function updateDraftDisplay() {
  const box = document.getElementById("draftBox");
  const text = document.getElementById("draftText");
  if (!box || !text) return;
  if (cachedDraft) {
    text.textContent = cachedDraft;
    box.style.display = "block";
  } else {
    text.textContent = "";
    box.style.display = "none";
  }
}

async function analyze() {
  try {
    const fresh = await send<{ messages: typeof cachedMessages; draft?: string }>("getMessages");
    cachedMessages = fresh?.messages ?? cachedMessages;
    cachedDraft = (fresh?.draft ?? "").trim();
    updateDraftDisplay();

    const r = await send<{ result: AnalysisResult }>("analyze", {
      messages: cachedMessages,
      myDraft: cachedDraft || null,
      selectedText: null
    });
    lastResult = r.result;
    renderResult(r.result);
  } catch (e) {
    alert("Ошибка анализа: " + (e instanceof Error ? e.message : String(e)));
    console.error(e);
  }
}

function toStr(v: unknown): string {
  if (typeof v === "string") return v;
  if (v == null) return "";
  if (typeof v === "object") {
    if ("text" in v && typeof (v as { text?: unknown }).text === "string") return (v as { text: string }).text;
    const s = JSON.stringify(v);
    if (s === "{}") return "";
    if (s.startsWith('"') && s.endsWith('"')) return s.slice(1, -1);
    return s;
  }
  const s = String(v);
  return s === "[object Object]" ? "" : s;
}

const FALLBACK_ALTS = {
  empathetic: "Понимаю твою точку зрения. Мне важно обсудить это спокойно и найти решение вместе.",
  rational: "Давай разберём ситуацию по фактам. Что произошло и какие следующие шаги будут логичными?",
  socratic: "Что для тебя в этой ситуации самое важное? Как бы ты хотел(а), чтобы это выглядело в идеале?"
};

function renderResult(r: AnalysisResult & { provider?: string }) {
  $("said").textContent = toStr(r.said);
  $("emotion").textContent = toStr(r.emotion);
  $("hiddenNeed").textContent = toStr(r.hidden_need);

  const alts = r.alternatives ?? {};
  const emp = toStr(alts.empathetic) || FALLBACK_ALTS.empathetic;
  const rat = toStr(alts.rational) || FALLBACK_ALTS.rational;
  const soc = toStr(alts.socratic) || FALLBACK_ALTS.socratic;

  $("altEmpathetic").textContent = emp;
  $("altRational").textContent = rat;
  $("altSocratic").textContent = soc;

  const providerNote = document.getElementById("providerNote");
  if (providerNote) {
    const labels: Record<string, string> = { groq: "Groq (ИИ)", huggingface: "Hugging Face (ИИ)", mock: "Шаблоны (без ИИ)" };
    providerNote.textContent = labels[r.provider ?? "mock"] ?? "";
    providerNote.style.display = "inline";
  }

  updateEscalationFor(r.escalation, emp);
}

async function updateEscalationFor(esc: AnalysisResult["escalation"], _sampleText?: string) {
  $("conflictScore").textContent = `Скоринг: ${esc.conflict_score}`;
  const riskEl = $("riskLabel");
  riskEl.textContent = esc.risk_label;
  riskEl.className = `risk ${esc.risk_label}`;
  $("forecast").textContent = esc.forecast;
}

async function insertText(text: string) {
  try {
    const r = await send<{ ok: boolean }>("insertText", { text });
    if (r?.ok) {
      // краткая обратная связь
      const btn = document.activeElement as HTMLButtonElement;
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = "Вставлено!";
        setTimeout(() => { btn.textContent = orig; }, 1500);
      }
    } else {
      alert("Не удалось вставить. Убедитесь, что чат WhatsApp открыт.");
    }
  } catch (e) {
    alert("Ошибка: " + (e instanceof Error ? e.message : String(e)));
  }
}

async function loadApiKeys() {
  if (typeof chrome?.storage?.local?.get !== "function") return;
  const r = await chrome.storage.local.get(["groq_api_key", "huggingface_api_key"]);
  const groq = document.getElementById("groqKeyInput") as HTMLInputElement;
  const hf = document.getElementById("hfKeyInput") as HTMLInputElement;
  if (groq) groq.value = (r.groq_api_key ?? "").trim();
  if (hf) hf.value = (r.huggingface_api_key ?? "").trim();
}

function init() {
  $("btnRefresh").addEventListener("click", refreshMessages);
  $("btnAnalyze").addEventListener("click", analyze);

  const btnSave = document.getElementById("btnSaveKey");
  const groqInput = document.getElementById("groqKeyInput") as HTMLInputElement;
  const hfInput = document.getElementById("hfKeyInput") as HTMLInputElement;
  if (btnSave) {
    btnSave.addEventListener("click", async () => {
      const groq = groqInput?.value.trim() ?? "";
      const hf = hfInput?.value.trim() ?? "";
      await chrome.storage.local.set({ groq_api_key: groq, huggingface_api_key: hf });
      btnSave.textContent = groq || hf ? "Сохранено ✓" : "Удалено";
      setTimeout(() => { btnSave.textContent = "Сохранить"; }, 1500);
    });
  }

  loadApiKeys();

  document.querySelectorAll("[data-insert]").forEach(btn => {
    btn.addEventListener("click", () => {
      const type = (btn as HTMLElement).dataset.insert as keyof AlternativeReply;
      const text = toStr(lastResult?.alternatives?.[type]);
      if (text) insertText(text);
    });
  });

  if (!isExtensionContext()) {
    $("said").textContent =
      "Откройте панель через иконку расширения на странице web.whatsapp.com.";
    return;
  }
  refreshMessages();
}

init();
