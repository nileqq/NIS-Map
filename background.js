"use strict";
(() => {
  // src/engine/patterns.ts
  var EMOTION_TRIGGERS = {
    \u0437\u043B\u043E\u0441\u0442\u044C: [
      "\u0437\u043B\u044E\u0441\u044C",
      "\u0431\u0435\u0441\u0438\u0442",
      "\u0440\u0430\u0437\u0434\u0440\u0430\u0436\u0430\u0435\u0442",
      "\u0434\u043E\u0441\u0442\u0430\u043B\u043E",
      "\u043A\u0430\u043A \u0442\u044B \u043C\u043E\u0433",
      "\u0432\u043E\u0437\u043C\u0443\u0442\u0438\u0442\u0435\u043B\u044C\u043D\u043E",
      "\u043D\u0435\u043F\u0440\u0438\u0435\u043C\u043B\u0435\u043C\u043E",
      "\u043E\u0442\u0432\u0440\u0430\u0442\u0438\u0442\u0435\u043B\u044C\u043D\u043E",
      "\u043D\u0435\u043D\u0430\u0432\u0438\u0436\u0443",
      "\u043E\u0442\u0432\u0440\u0430\u0449\u0435\u043D\u0438\u0435"
    ],
    \u043E\u0431\u0438\u0434\u0430: [
      "\u043E\u0431\u0438\u0434\u043D\u043E",
      "\u043E\u0431\u0438\u0436\u0435\u043D",
      "\u043D\u0435\u0441\u043F\u0440\u0430\u0432\u0435\u0434\u043B\u0438\u0432\u043E",
      "\u043C\u0435\u043D\u044F \u043D\u0435 \u043F\u043E\u043D\u0438\u043C\u0430\u044E\u0442",
      "\u043C\u0435\u043D\u044F \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u044E\u0442",
      "\u043D\u0435 \u0446\u0435\u043D\u0438\u0448\u044C",
      "\u0437\u0430\u0431\u044B\u043B",
      "\u043F\u0440\u0435\u043D\u0435\u0431\u0440\u0435\u0436\u0435\u043D\u0438\u0435",
      "\u0431\u043E\u043B\u044C\u043D\u043E",
      "\u0440\u0430\u043D\u0438\u0442"
    ],
    \u0441\u0442\u0440\u0430\u0445: [
      "\u0431\u043E\u044E\u0441\u044C",
      "\u0441\u0442\u0440\u0430\u0448\u043D\u043E",
      "\u0432\u043E\u043B\u043D\u0443\u044E\u0441\u044C",
      "\u043F\u0435\u0440\u0435\u0436\u0438\u0432\u0430\u044E",
      "\u043D\u0435 \u0443\u0432\u0435\u0440\u0435\u043D",
      "\u0430 \u0432\u0434\u0440\u0443\u0433",
      "\u043F\u043E\u0442\u0435\u0440\u044F\u0442\u044C",
      "\u0440\u0438\u0441\u043A",
      "\u043E\u043F\u0430\u0441\u043D\u043E",
      "\u0442\u0440\u0435\u0432\u043E\u0436\u043D\u043E"
    ],
    \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u044C: [
      "\u0443\u0441\u0442\u0430\u043B",
      "\u0443\u0441\u0442\u0430\u043B\u0430",
      "\u0432\u044B\u043C\u043E\u0442\u0430\u043B\u0441\u044F",
      "\u0434\u043E\u0441\u0442\u0430\u043B\u043E",
      "\u043D\u0430\u0434\u043E\u0435\u043B\u043E",
      "\u0445\u0432\u0430\u0442\u0438\u0442",
      "\u0443\u0436\u0435 \u043D\u0435 \u043C\u043E\u0433\u0443",
      "\u043D\u0435\u0442 \u0441\u0438\u043B",
      "\u0438\u0441\u0442\u043E\u0449\u0435\u043D"
    ],
    \u0440\u0430\u0437\u043E\u0447\u0430\u0440\u043E\u0432\u0430\u043D\u0438\u0435: [
      "\u0440\u0430\u0437\u043E\u0447\u0430\u0440\u043E\u0432\u0430\u043D",
      "\u043D\u0435 \u043E\u0436\u0438\u0434\u0430\u043B",
      "\u0436\u0434\u0430\u043B \u0434\u0440\u0443\u0433\u043E\u0433\u043E",
      "\u043F\u043B\u043E\u0445\u043E",
      "\u043D\u0435 \u0442\u0430\u043A",
      "\u043D\u0435\u0443\u0434\u0430\u0447\u0430",
      "\u043F\u0440\u043E\u0432\u0430\u043B",
      "\u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u043E\u0441\u044C",
      "\u043D\u0430\u0434\u0435\u044F\u043B\u0441\u044F"
    ]
  };
  var HIDDEN_NEED_TRIGGERS = {
    "\u0441\u0442\u0440\u0430\u0445 \u043F\u043E\u0442\u0435\u0440\u0438 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044F": ["\u0432\u0441\u0451 \u0441\u0430\u043C", "\u0431\u0435\u0437 \u043C\u0435\u043D\u044F", "\u043D\u0435 \u0441\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0435\u0448\u044C", "\u0440\u0435\u0448\u0430\u0435\u0448\u044C \u0437\u0430 \u043C\u0435\u043D\u044F", "\u043D\u0435 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0435\u0448\u044C"],
    "\u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u0432 \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u0438": ["\u043D\u0435 \u0446\u0435\u043D\u0438\u0448\u044C", "\u043D\u0435 \u0441\u0447\u0438\u0442\u0430\u0435\u0448\u044C\u0441\u044F", "\u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u0435\u0448\u044C", "\u043F\u0440\u0435\u043D\u0435\u0431\u0440\u0435\u0433\u0430\u0435\u0448\u044C", "\u0432\u044B\u0441\u043C\u0435\u0438\u0432\u0430\u0435\u0448\u044C"],
    "\u0433\u0440\u0430\u043D\u0438\u0446\u044B": ["\u0445\u0432\u0430\u0442\u0438\u0442", "\u0441\u0442\u043E\u043F", "\u043F\u0440\u0435\u043A\u0440\u0430\u0442\u0438", "\u043D\u0435 \u043B\u0435\u0437\u044C", "\u0441\u0432\u043E\u0451 \u0434\u0435\u043B\u043E", "\u0432\u0442\u043E\u0440\u0433\u0430\u0435\u0448\u044C\u0441\u044F"],
    "\u044F\u0441\u043D\u043E\u0441\u0442\u044C": ["\u043D\u0435 \u043F\u043E\u043D\u044F\u0442\u043D\u043E", "\u043E\u0431\u044A\u044F\u0441\u043D\u0438", "\u0443\u0442\u043E\u0447\u043D\u0438", "\u0447\u0442\u043E \u0438\u043C\u0435\u0435\u0448\u044C \u0432 \u0432\u0438\u0434\u0443", "\u0440\u0430\u0437\u0431\u0435\u0440\u0438\u0441\u044C", "\u043F\u0440\u043E\u044F\u0441\u043D\u0438"],
    "\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0430": ["\u043F\u043E\u043C\u043E\u0433\u0438", "\u043D\u0443\u0436\u043D\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0430", "\u043E\u0434\u0438\u043D \u043D\u0430 \u043E\u0434\u0438\u043D", "\u0431\u0440\u043E\u0441\u0438\u043B", "\u043D\u0435 \u0440\u044F\u0434\u043E\u043C"]
  };
  var ESCALATION_TRIGGERS = {
    \u0442\u044B_\u043E\u0431\u0432\u0438\u043D\u0435\u043D\u0438\u044F: /\b(ты\s+(всегда|никогда|опять|вечно|снова)|ты\s+виноват|ты\s+всё)\b/gi,
    \u0443\u043B\u044C\u0442\u0438\u043C\u0430\u0442\u0443\u043C\u044B: /\b(иначе|или\s+всё|последний\s+шанс|больше\s+никогда|всё\s+кончено)\b/gi,
    \u0441\u0430\u0440\u043A\u0430\u0437\u043C: /(конечно|ну да|ага|разумеется|ещё бы)(\s|$)/gi,
    \u043A\u0430\u043F\u0441: /\b[A-ZА-Я]{4,}\b/,
    \u043E\u0431\u043E\u0431\u0449\u0435\u043D\u0438\u044F: /\b(всегда|никогда|все|никто|ничего|ничто)\b/gi,
    \u0443\u0433\u0440\u043E\u0437\u044B: /\b(уйду|брошу|разведусь|уволю|подам)\b/gi,
    \u043C\u0430\u0442: /[а-я]*[хш][уеё][йи][а-я]*/gi,
    \u043F\u0430\u0441\u0441\u0438\u0432\u043D\u0430\u044F_\u0430\u0433\u0440\u0435\u0441\u0441\u0438\u044F: /\b(ладно|как скажешь|неважно|без разницы|делай что хочешь)\b/gi
  };
  var DEESCALATION_TRIGGERS = {
    \u044F_\u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F: /\b(я\s+чувствую|мне\s+важно|я\s+хочу|мне\s+нужно|я\s+понимаю)\b/gi,
    \u043F\u0440\u043E\u0441\u044C\u0431\u044B: /\b(пожалуйста|можешь|не мог бы|будь добр)\b/gi,
    \u0432\u043E\u043F\u0440\u043E\u0441\u044B: /\?/,
    \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u0438\u043A\u0430: /\b(конкретно|именно|например|в частности)\b/gi
  };

  // src/engine/emotion.ts
  function countMatches(text, words) {
    const lower = text.toLowerCase();
    return words.filter((w) => lower.includes(w.toLowerCase())).length;
  }
  function findBestMatch(text, triggers) {
    let best = "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0435";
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
  function detectEmotionAndNeeds(text) {
    const t = (text || "").trim();
    if (!t) {
      return { emotion: "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0435", hidden_need: "\u2014", tone_score: 0.5 };
    }
    const emotion = findBestMatch(t, EMOTION_TRIGGERS);
    const hidden_need = findBestMatch(t, HIDDEN_NEED_TRIGGERS);
    if (hidden_need === "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0435") {
    }
    const aggressiveWords = ["\u0437\u043B\u044E\u0441\u044C", "\u0431\u0435\u0441\u0438\u0442", "\u043D\u0435\u043D\u0430\u0432\u0438\u0436\u0443", "\u0434\u043E\u0441\u0442\u0430\u043B\u043E", "\u0445\u0432\u0430\u0442\u0438\u0442", "\u043F\u0440\u0435\u043A\u0440\u0430\u0442\u0438", "\u0443\u0439\u0434\u0443"];
    const softWords = ["\u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430", "\u043C\u043D\u0435 \u0432\u0430\u0436\u043D\u043E", "\u044F \u043F\u043E\u043D\u0438\u043C\u0430\u044E", "\u0441\u043F\u0430\u0441\u0438\u0431\u043E"];
    let tone = 0.5;
    if (countMatches(t, aggressiveWords) > 0)
      tone += 0.2;
    if (countMatches(t, softWords) > 0)
      tone -= 0.15;
    if (t.length > 200)
      tone += 0.05;
    tone = Math.max(0, Math.min(1, tone));
    const needLabel = hidden_need === "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0435" ? "\u2014" : hidden_need;
    return { emotion, hidden_need: needLabel, tone_score: tone };
  }

  // src/engine/rewrite.ts
  function soften(text) {
    let t = text.replace(/\bты\s+всегда\b/gi, "\u0438\u043D\u043E\u0433\u0434\u0430 \u043F\u043E\u043B\u0443\u0447\u0430\u0435\u0442\u0441\u044F \u0442\u0430\u043A, \u0447\u0442\u043E").replace(/\bты\s+никогда\b/gi, "\u0447\u0430\u0441\u0442\u043E \u0431\u044B\u0432\u0430\u0435\u0442, \u0447\u0442\u043E \u043D\u0435").replace(/\bты\s+виноват\b/gi, "\u043C\u043D\u0435 \u043A\u0430\u0436\u0435\u0442\u0441\u044F, \u0447\u0442\u043E \u043F\u0440\u043E\u0438\u0437\u043E\u0448\u043B\u043E \u0432\u043E\u0442 \u0447\u0442\u043E").replace(/\bкак\s+ты\s+мог\b/gi, "\u043C\u043D\u0435 \u0432\u0430\u0436\u043D\u043E \u043F\u043E\u043D\u044F\u0442\u044C, \u043A\u0430\u043A \u044D\u0442\u043E \u0432\u044B\u0448\u043B\u043E");
    return t.trim() || text;
  }
  function toIMessage(text) {
    return text.replace(/\bты\s+сделал\b/gi, "\u044F \u0437\u0430\u043C\u0435\u0442\u0438\u043B, \u0447\u0442\u043E").replace(/\bты\s+не\b/gi, "\u043C\u043D\u0435 \u043A\u0430\u0436\u0435\u0442\u0441\u044F, \u0447\u0442\u043E").replace(/\bэто\s+из-за\s+тебя\b/gi, "\u044F \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u044E, \u0447\u0442\u043E \u044D\u0442\u043E \u0441\u0432\u044F\u0437\u0430\u043D\u043E \u0441 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u0435\u0439");
  }
  function generateAlternatives(context) {
    const { emotion, hidden_need } = detectEmotionAndNeeds(context.themText);
    const draft = context.myDraft || "";
    const empathetic = draft ? `\u041F\u043E\u043D\u0438\u043C\u0430\u044E, \u0447\u0442\u043E \u0442\u044B \u043C\u043E\u0436\u0435\u0448\u044C \u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C ${emotion}. ${toIMessage(soften(draft))} \u041C\u043D\u0435 \u0432\u0430\u0436\u043D\u043E, \u0447\u0442\u043E\u0431\u044B \u043C\u044B \u043C\u043E\u0433\u043B\u0438 \u043E\u0431\u0441\u0443\u0434\u0438\u0442\u044C \u044D\u0442\u043E \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E.` : `\u041F\u043E\u043D\u0438\u043C\u0430\u044E, \u0447\u0442\u043E \u044D\u0442\u043E \u043C\u043E\u0436\u0435\u0442 \u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C ${emotion}. ${hidden_need !== "\u2014" ? `\u041F\u043E\u0445\u043E\u0436\u0435, \u0434\u043B\u044F \u0442\u0435\u0431\u044F \u0432\u0430\u0436\u043D\u0430 ${hidden_need}. ` : ""}\u041C\u043D\u0435 \u0431\u044B \u0445\u043E\u0442\u0435\u043B\u043E\u0441\u044C \u0443\u0441\u043B\u044B\u0448\u0430\u0442\u044C \u0442\u0432\u043E\u044E \u0442\u043E\u0447\u043A\u0443 \u0437\u0440\u0435\u043D\u0438\u044F \u0438 \u043D\u0430\u0439\u0442\u0438 \u0440\u0435\u0448\u0435\u043D\u0438\u0435 \u0432\u043C\u0435\u0441\u0442\u0435.`;
    const rational = draft ? `${soften(draft)} \u0414\u0430\u0432\u0430\u0439 \u0440\u0430\u0437\u0431\u0435\u0440\u0451\u043C \u043F\u043E \u0444\u0430\u043A\u0442\u0430\u043C: \u0447\u0442\u043E \u0438\u043C\u0435\u043D\u043D\u043E \u043F\u0440\u043E\u0438\u0437\u043E\u0448\u043B\u043E \u0438 \u043A\u0430\u043A\u0438\u0435 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0435 \u0448\u0430\u0433\u0438 \u043D\u0430\u043C \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0442?` : `\u0414\u0430\u0432\u0430\u0439 \u0440\u0430\u0437\u0431\u0435\u0440\u0451\u043C \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u044E \u043F\u043E \u0444\u0430\u043A\u0442\u0430\u043C. \u0427\u0442\u043E \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E \u043F\u0440\u043E\u0438\u0437\u043E\u0448\u043B\u043E? \u041A\u0430\u043A\u0438\u0435 \u0443 \u043D\u0430\u0441 \u0435\u0441\u0442\u044C \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u044B \u0440\u0435\u0448\u0435\u043D\u0438\u044F \u0438 \u043A\u0430\u043A\u043E\u0439 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0448\u0430\u0433 \u0431\u0443\u0434\u0435\u0442 \u043B\u043E\u0433\u0438\u0447\u043D\u044B\u043C?`;
    const socratic = "\u041C\u043E\u0433\u0443 \u0437\u0430\u0434\u0430\u0442\u044C \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0443\u0442\u043E\u0447\u043D\u044F\u044E\u0449\u0438\u0445 \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u0432? \u0427\u0442\u043E \u0434\u043B\u044F \u0442\u0435\u0431\u044F \u0432 \u044D\u0442\u043E\u0439 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u0438 \u0441\u0430\u043C\u043E\u0435 \u0432\u0430\u0436\u043D\u043E\u0435? \u041A\u0430\u043A \u0431\u044B \u0442\u044B \u0445\u043E\u0442\u0435\u043B(\u0430), \u0447\u0442\u043E\u0431\u044B \u044D\u0442\u043E \u0432\u044B\u0433\u043B\u044F\u0434\u0435\u043B\u043E \u0432 \u0438\u0434\u0435\u0430\u043B\u0435? \u0415\u0441\u0442\u044C \u043B\u0438 \u0447\u0442\u043E-\u0442\u043E, \u0447\u0442\u043E \u043C\u044B \u043C\u043E\u0436\u0435\u043C \u0441\u0434\u0435\u043B\u0430\u0442\u044C \u043F\u043E-\u0434\u0440\u0443\u0433\u043E\u043C\u0443, \u0447\u0442\u043E\u0431\u044B \u0438\u0437\u0431\u0435\u0436\u0430\u0442\u044C \u043F\u043E\u0434\u043E\u0431\u043D\u043E\u0433\u043E \u0432 \u0431\u0443\u0434\u0443\u0449\u0435\u043C?";
    return { empathetic, rational, socratic };
  }

  // src/engine/escalation.ts
  function countRegex(text, regex) {
    const matches = text.match(regex);
    return matches ? matches.length : 0;
  }
  function scoreEscalation(text, _context) {
    const t = (text || "").trim();
    let score = 50;
    score += countRegex(t, ESCALATION_TRIGGERS.\u0442\u044B_\u043E\u0431\u0432\u0438\u043D\u0435\u043D\u0438\u044F) * 12;
    score += countRegex(t, ESCALATION_TRIGGERS.\u0443\u043B\u044C\u0442\u0438\u043C\u0430\u0442\u0443\u043C\u044B) * 15;
    score += countRegex(t, ESCALATION_TRIGGERS.\u0441\u0430\u0440\u043A\u0430\u0437\u043C) * 8;
    score += countRegex(t, ESCALATION_TRIGGERS.\u043E\u0431\u043E\u0431\u0449\u0435\u043D\u0438\u044F) * 6;
    score += countRegex(t, ESCALATION_TRIGGERS.\u0443\u0433\u0440\u043E\u0437\u044B) * 20;
    score += countRegex(t, ESCALATION_TRIGGERS.\u043C\u0430\u0442) * 25;
    score += countRegex(t, ESCALATION_TRIGGERS.\u043F\u0430\u0441\u0441\u0438\u0432\u043D\u0430\u044F_\u0430\u0433\u0440\u0435\u0441\u0441\u0438\u044F) * 6;
    if (ESCALATION_TRIGGERS.\u043A\u0430\u043F\u0441.test(t))
      score += 10;
    score -= countRegex(t, DEESCALATION_TRIGGERS.\u044F_\u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F) * 8;
    score -= countRegex(t, DEESCALATION_TRIGGERS.\u043F\u0440\u043E\u0441\u044C\u0431\u044B) * 5;
    if (DEESCALATION_TRIGGERS.\u0432\u043E\u043F\u0440\u043E\u0441\u044B.test(t))
      score -= 3;
    score -= countRegex(t, DEESCALATION_TRIGGERS.\u043A\u043E\u043D\u043A\u0440\u0435\u0442\u0438\u043A\u0430) * 4;
    score = Math.max(0, Math.min(100, score));
    let risk_label = "low";
    if (score >= 70)
      risk_label = "high";
    else if (score >= 40)
      risk_label = "medium";
    let forecast;
    if (score >= 60) {
      forecast = "\u0421\u043A\u043E\u0440\u0435\u0435 \u0443\u0445\u0443\u0434\u0448\u0438\u0442 \u2014 \u0442\u043E\u043D \u0438\u043B\u0438 \u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u043A\u0438 \u043C\u043E\u0433\u0443\u0442 \u0443\u0441\u0438\u043B\u0438\u0442\u044C \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435.";
    } else if (score <= 35) {
      forecast = "\u0421\u043A\u043E\u0440\u0435\u0435 \u0443\u043B\u0443\u0447\u0448\u0438\u0442 \u2014 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439 \u0442\u043E\u043D \u0438 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u043A\u0438.";
    } else {
      forecast = "\u041D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E \u2014 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B \u043D\u044E\u0430\u043D\u0441\u044B, \u0441\u0442\u043E\u0438\u0442 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u043A\u0438.";
    }
    return { conflict_score: score, risk_label, forecast };
  }

  // src/ai/huggingFaceClient.ts
  var MODEL = "mistralai/Mistral-7B-Instruct-v0.2";
  async function generate(prompt, apiKey) {
    const url = `https://api-inference.huggingface.co/models/${MODEL}`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 800,
          return_full_text: false,
          temperature: 0.7,
          do_sample: true
        }
      })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Hugging Face API: ${res.status} ${err}`);
    }
    const data = await res.json();
    if (Array.isArray(data) && data[0]?.generated_text) {
      return data[0].generated_text.trim();
    }
    const errObj = data;
    if (errObj?.error) {
      if (errObj.error.includes("loading") || errObj.estimated_time) {
        throw new Error("\u041C\u043E\u0434\u0435\u043B\u044C \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u0442\u0441\u044F. \u041F\u043E\u0434\u043E\u0436\u0434\u0438\u0442\u0435 ~20 \u0441\u0435\u043A \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.");
      }
      throw new Error(errObj.error);
    }
    return "";
  }
  function extractJson(text) {
    const cleaned = text.replace(/```json?\s*|\s*```/g, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match)
      return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
  function createHuggingFaceClient(apiKey) {
    return {
      async detectEmotionAndNeeds(text) {
        const prompt = `\u0422\u044B \u044D\u043A\u0441\u043F\u0435\u0440\u0442 \u043F\u043E \u0430\u043D\u0430\u043B\u0438\u0437\u0443 \u044D\u043C\u043E\u0446\u0438\u0439 \u0432 \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0435. \u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0422\u041E\u041B\u042C\u041A\u041E \u0432 \u0444\u043E\u0440\u043C\u0430\u0442\u0435 JSON: {"emotion": "\u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u044D\u043C\u043E\u0446\u0438\u0438", "hidden_need": "\u0441\u043A\u0440\u044B\u0442\u0430\u044F \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C"}. \u0411\u0435\u0437 \u043B\u0438\u0448\u043D\u0435\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430.
\u041F\u0440\u043E\u0430\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u0443\u0439 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435: "${text}"`;
        const out = await generate(prompt, apiKey);
        const parsed = extractJson(out);
        if (parsed) {
          return {
            emotion: String(parsed.emotion ?? "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0435"),
            hidden_need: String(parsed.hidden_need ?? "\u2014"),
            tone_score: 0.5
          };
        }
        return detectEmotionAndNeeds(text);
      },
      async generateAlternatives(ctx) {
        const prompt = `\u0422\u044B \u043C\u0435\u0434\u0438\u0430\u0442\u043E\u0440 \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0438. \u0414\u0430\u0439 3 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u0430 \u043E\u0442\u0432\u0435\u0442\u0430 \u0432 JSON:
{"empathetic": "\u044D\u043C\u043F\u0430\u0442\u0438\u0447\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442 \u0441 \u043F\u0440\u0438\u0437\u043D\u0430\u043D\u0438\u0435\u043C \u0447\u0443\u0432\u0441\u0442\u0432", "rational": "\u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439 \u0434\u0435\u043B\u043E\u0432\u043E\u0439 \u043E\u0442\u0432\u0435\u0442", "socratic": "2-4 \u0443\u0442\u043E\u0447\u043D\u044F\u044E\u0449\u0438\u0445 \u0432\u043E\u043F\u0440\u043E\u0441\u0430 \u0431\u0435\u0437 \u043E\u0431\u0432\u0438\u043D\u0435\u043D\u0438\u0439"}. \u0422\u043E\u043B\u044C\u043A\u043E JSON.
\u0421\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A \u043D\u0430\u043F\u0438\u0441\u0430\u043B: "${ctx.themText}"${ctx.myDraft ? `
\u0427\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u043E\u0442\u0432\u0435\u0442\u0430: "${ctx.myDraft}"` : ""}.`;
        const out = await generate(prompt, apiKey);
        const parsed = extractJson(out);
        if (parsed) {
          return {
            empathetic: String(parsed.empathetic ?? ""),
            rational: String(parsed.rational ?? ""),
            socratic: String(parsed.socratic ?? "")
          };
        }
        return generateAlternatives(ctx);
      },
      async scoreEscalation(text, ctx) {
        const prompt = `\u0422\u044B \u044D\u043A\u0441\u043F\u0435\u0440\u0442 \u043F\u043E \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0430\u043C. \u041E\u0446\u0435\u043D\u0438 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u044D\u0441\u043A\u0430\u043B\u0430\u0446\u0438\u0438 \u043E\u0442\u0432\u0435\u0442\u0430. \u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0422\u041E\u041B\u042C\u041A\u041E JSON:
{"conflict_score": \u0447\u0438\u0441\u043B\u043E 0-100, "risk_label": "low"|"medium"|"high", "forecast": "\u043E\u0434\u043D\u043E \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435: \u0443\u043B\u0443\u0447\u0448\u0438\u0442/\u0443\u0445\u0443\u0434\u0448\u0438\u0442 \u0438 \u043F\u043E\u0447\u0435\u043C\u0443"}. \u0422\u043E\u043B\u044C\u043A\u043E JSON.
\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A\u0430: "${ctx?.themText ?? ""}"
\u041C\u043E\u0439 \u043E\u0442\u0432\u0435\u0442: "${text}"`;
        const out = await generate(prompt, apiKey);
        const parsed = extractJson(out);
        if (parsed) {
          return {
            conflict_score: Math.min(100, Math.max(0, Number(parsed.conflict_score) ?? 50)),
            risk_label: ["low", "medium", "high"].includes(String(parsed.risk_label)) ? parsed.risk_label : "medium",
            forecast: String(parsed.forecast ?? "\u2014")
          };
        }
        return scoreEscalation(text, ctx);
      }
    };
  }

  // src/ai/aiClient.ts
  var MockAiClient = class {
    async detectEmotionAndNeeds(text) {
      return detectEmotionAndNeeds(text);
    }
    async generateAlternatives(context) {
      return generateAlternatives(context);
    }
    async scoreEscalation(text, context) {
      return scoreEscalation(text, context);
    }
  };
  async function createAiClient() {
    try {
      const stored = await chrome.storage.local.get("huggingface_api_key");
      const key = (stored.huggingface_api_key ?? "").trim();
      if (key)
        return createHuggingFaceClient(key);
    } catch {
    }
    return new MockAiClient();
  }

  // src/engine/conversation.ts
  function extractConversation(raw) {
    return raw.map((r, i) => ({
      id: r.id ?? `msg_${i}_${Date.now()}`,
      ts: r.ts ?? Date.now(),
      author: r.author,
      text: (r.text || "").trim()
    })).filter((m) => m.text.length > 0);
  }
  function buildTurnPair(messages, myDraftOrSelected = null) {
    const sorted = [...messages].sort((a, b) => a.ts - b.ts);
    const lastThem = [...sorted].reverse().find((m) => m.author === "them");
    if (!lastThem)
      return null;
    const myNext = sorted.find((m) => m.author === "me" && m.ts > lastThem.ts);
    const me = myDraftOrSelected ? { id: "draft", ts: Date.now(), author: "me", text: myDraftOrSelected } : myNext ?? null;
    return { them: lastThem, me };
  }

  // src/background.ts
  var DEBUG = false;
  function log(...args) {
    if (DEBUG)
      console.log("[ConflictTranslator BG]", ...args);
  }
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {
    chrome.action.onClicked.addListener(async (tab) => {
      if (tab?.id) {
        try {
          await chrome.sidePanel.open({ tabId: tab.id });
        } catch (e) {
          log("sidePanel.open error", e);
        }
      }
    });
  });
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    handleMessage(msg, sender).then(sendResponse).catch((e) => {
      log("handleMessage error", e);
      sendResponse({ ok: false, error: String(e) });
    });
    return true;
  });
  async function getActiveTabId() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab?.id;
  }
  async function handleMessage(msg, sender) {
    switch (msg.type) {
      case "analyze": {
        const { messages, myDraft, selectedText } = msg.payload ?? {};
        const extracted = extractConversation(messages ?? []);
        const pair = buildTurnPair(extracted, myDraft ?? selectedText ?? null);
        if (!pair)
          return { ok: false, error: "\u041D\u0435\u0442 \u0440\u0435\u043F\u043B\u0438\u043A\u0438 \u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A\u0430" };
        const themText = pair.them.text;
        const myText = (myDraft ?? selectedText ?? pair.me?.text ?? "").trim() || null;
        const ai = await createAiClient();
        const alternatives = await ai.generateAlternatives({ themText, myDraft: myText ?? void 0 });
        const [emotionRes, escalationRes] = await Promise.all([
          ai.detectEmotionAndNeeds(themText),
          ai.scoreEscalation(myText ?? alternatives.empathetic, { themText })
        ]);
        const result = {
          said: themText,
          emotion: emotionRes.emotion,
          hidden_need: emotionRes.hidden_need,
          alternatives,
          escalation: escalationRes
        };
        const tabId = await getActiveTabId() ?? sender.tab?.id;
        const chatId = await getChatIdFromTab(tabId);
        if (chatId) {
          const key = `analysis_${chatId}`;
          const stored = (await chrome.storage.local.get(key))[key] ?? [];
          const history = Array.isArray(stored) ? stored.slice(-9) : [];
          history.push({ ts: Date.now(), result });
          await chrome.storage.local.set({ [key]: history });
        }
        return { ok: true, result };
      }
      case "scoreReply": {
        const { text, themText } = msg.payload ?? {};
        const ai = await createAiClient();
        const esc = await ai.scoreEscalation(text ?? "", { themText });
        return { ok: true, escalation: esc };
      }
      case "getMessages": {
        const tabId = await getActiveTabId() ?? sender.tab?.id;
        if (!tabId)
          return { ok: false, error: "No active tab" };
        const resp = await chrome.tabs.sendMessage(tabId, { type: "getMessages", limit: 20 });
        return resp;
      }
      case "insertText": {
        const tabId = await getActiveTabId() ?? sender.tab?.id;
        if (!tabId)
          return { ok: false, error: "No active tab" };
        const text = msg.payload?.text ?? "";
        const resp = await chrome.tabs.sendMessage(tabId, { type: "insertText", text });
        return resp;
      }
      case "getChatId": {
        const tabId = await getActiveTabId() ?? sender.tab?.id;
        if (!tabId)
          return { ok: false, error: "No active tab" };
        const resp = await chrome.tabs.sendMessage(tabId, { type: "getChatId" });
        return resp;
      }
      default:
        return { ok: false, error: "Unknown type" };
    }
  }
  async function getChatIdFromTab(tabId) {
    if (!tabId)
      return "default";
    try {
      const resp = await chrome.tabs.sendMessage(tabId, { type: "getChatId" });
      return resp?.chatId ?? "default";
    } catch {
      return "default";
    }
  }
})();
//# sourceMappingURL=background.js.map
