import type { AnswerEvaluation, Scenario } from '../types';
import { applyGrammarSuggestions, checkGrammar, countFillers, countWords, findLinkers, findPoliteMarkers } from './grammar';

/** Shared vocabulary bank extraction helper */
function matchedVocab(textLower: string, scenario: Scenario): string[] {
  const found: string[] = [];
  for (const v of scenario.vocabBank) {
    const clean = v.word.toLowerCase().replace(/\s*\/\s*/g, ' ');
    const parts = clean.split(/\s+/).slice(0, 3).join(' ');
    if (textLower.includes(v.word.toLowerCase()) || textLower.includes(parts)) found.push(v.word);
  }
  return Array.from(new Set(found));
}

function improvedSentence(text: string, scenario: Scenario): string {
  const withGrammar = applyGrammarSuggestions(text);
  const trimmed = withGrammar.trim().replace(/\s+/g, ' ');
  if (!trimmed) return scenario.modelEn;
  const firstUpper = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  // Capitalize standalone "i" and after sentence endings lightly
  return firstUpper
    .replace(/\bi\b/g, 'I')
    .replace(/\.\s+([a-z])/g, (_, ch: string) => `. ${ch.toUpperCase()}`)
    .replace(/\?(\s+)([a-z])/g, (_, sp: string, ch: string) => `?${sp}${ch.toUpperCase()}`);
}

/**
 * Evaluates a spoken or typed response to a studio scenario prompt.
 * Deterministic, offline, privacy-friendly, with transparent rubrics and specific suggestions.
 */
export function evaluateScenarioAnswer(text: string, scenario: Scenario, levelAdjust = 0): AnswerEvaluation {
  const clean = (text || '').trim();
  const wordsCount = countWords(clean);
  const lower = clean.toLowerCase();

  // 1. Coverage of expected scenario points (0..25)
  const coveredPoints = scenario.expectedPoints.map((p) =>
    p.keywords.some((kw) => {
      if (kw.includes(' ') || kw.length > 3 || kw === '?' || kw === '%') {
        return kw === '?' ? clean.includes('?') : lower.includes(kw.toLowerCase());
      }
      return new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(lower);
    }),
  );
  let coveredWeight = 0;
  scenario.expectedPoints.forEach((pt, i) => {
    if (coveredPoints[i]) coveredWeight += pt.weight;
  });
  // Rescale to 25 points
  const coverageScore = Math.round((coveredWeight / 100) * 25);

  // 2. Vocabulary & business lexis (0..25)
  const vocabHits = matchedVocab(lower, scenario);
  // Extra general business vocabulary bonus
  const generalBiz = ['budget', 'client', 'project', 'team', 'schedule', 'meeting', 'deal', 'contract', 'price', 'value', 'goal', 'target', 'priority', 'deadline', 'proposal', 'agreement', 'customer', 'revenue', 'cost', 'result'];
  const genFound = generalBiz.filter((w) => new RegExp(`\\b${w}`, 'i').test(lower)).length;
  const vocabScore = Math.min(25, vocabHits.length * 5 + Math.min(10, genFound * 2));

  // 3. Structure & fluency (0..25)
  const linkers = findLinkers(clean);
  const fillers = countFillers(clean);
  const sentences = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 3);
  const questions = (clean.match(/\?/g) || []).length;
  const isQuestionScenario = scenario.id === 's07'; // networking strongly rewards asking back
  const structureScore = Math.min(
    25,
    (wordsCount >= 15 ? 7 : wordsCount >= 8 ? 4 : 0) +
      (wordsCount >= 35 ? 5 : 0) +
      Math.min(7, linkers.length * 2) +
      (sentences.length >= 2 ? 3 : 0) +
      (questions > 0 ? (isQuestionScenario ? 5 : 2) : 0) +
      (scenario.id === 's07' && questions > 0 ? 3 : 0),
  );

  // 4. Tone, grammar & clarity (0..25)
  const grammarIssues = checkGrammar(clean);
  const polite = findPoliteMarkers(clean);
  const grammarPoints = Math.max(4, 13 - grammarIssues.length * 2.5);
  const politePoints = Math.min(7, polite.length * 1.8 + (scenario.id === 's05' || scenario.id === 's02' ? (polite.length ? 2 : 0) : 0));
  const fillerPenalty = Math.min(5, Math.max(0, fillers.count - 1) * 1.5);
  const toneScore = Math.max(0, Math.round(grammarPoints + politePoints + 4 - fillerPenalty));

  const rawTotal = coverageScore + vocabScore + structureScore + toneScore;
  const total = Math.max(5, Math.min(100, Math.round(rawTotal + levelAdjust)));

  const strengthsRu: string[] = [];
  const improvementsRu: string[] = [];
  const hits: string[] = [];

  if (vocabHits.length > 0) {
    strengthsRu.push(`Отлично использована бизнес-лексика: ${vocabHits.slice(0, 5).map((w) => `«${w}»`).join(', ')}.`);
    hits.push(...vocabHits);
  }
  if (linkers.length > 0) {
    strengthsRu.push(`Хорошая логика речи: есть связки ${linkers.slice(0, 4).map((l) => `«${l}»`).join(', ')}.`);
  }
  if (coveredPoints.filter(Boolean).length >= 3) {
    strengthsRu.push(`По сути задачи раскрыто ${coveredPoints.filter(Boolean).length} из ${scenario.expectedPoints.length} ключевых пунктов — Emma услышала ответ по делу.`);
  }
  if (polite.length >= 2) {
    strengthsRu.push('Профессиональный, вежливый тон: в ответе есть вежливые формулировки.');
  }
  if (strengthsRu.length === 0 && wordsCount >= 6) {
    strengthsRu.push('Вы решились ответить по-английски — это главный шаг! Теперь добавим конкретику и фразы ниже.');
  }

  scenario.expectedPoints.forEach((p, i) => {
    if (!coveredPoints[i]) improvementsRu.push(`Добавьте: ${p.labelRu}.`);
  });
  if (wordsCount < 14) {
    improvementsRu.unshift(`Ответ получился очень коротким (${wordsCount} сл.). Старайтесь говорить минимум 20–35 слов: 2–4 развёрнутые фразы.`);
  } else if (wordsCount > 160) {
    improvementsRu.push('Ответ довольно длинный — в деловой коммуникации хорошо помогает структура «главное за 30–40 секунд».');
  }
  if (isQuestionScenario && questions === 0) {
    improvementsRu.push('В small talk важно задать встречный вопрос Emma (в конце добавьте «?») — так разговор не закончится.');
  }
  if (linkers.length === 0 && wordsCount >= 10) {
    improvementsRu.push('Соединяйте мысли связками: because (потому что), so (поэтому), for example (например), however (однако).');
  }
  if (fillers.count >= 3) {
    improvementsRu.push(`Много слов-паразитов (${fillers.found.map((f) => `«${f}»`).join(', ')}). Вместо паузы «um» лучше короткая уверенная фраза: «Well, …» или «Let me think for a second.»`);
  }
  if (grammarIssues.length > 0) {
    improvementsRu.push('Посмотрите исправления грамматики ниже — эти формы важно держать под контролем в бизнес-среде.');
  }

  return {
    total,
    subscores: [
      { label: 'Полнота по задаче', value: coverageScore, max: 25 },
      { label: 'Бизнес-лексика', value: vocabScore, max: 25 },
      { label: 'Структура и связность', value: structureScore, max: 25 },
      { label: 'Тон и грамматика', value: toneScore, max: 25 },
    ],
    hits: Array.from(new Set(hits)),
    strengthsRu: strengthsRu.slice(0, 4),
    improvementsRu: improvementsRu.slice(0, 5),
    grammarIssues,
    improvedVersionEn: improvedSentence(clean, scenario),
    coveredPoints,
    wordsCount,
  };
}

/**
 * Compares learner's repeated phrase against target for pronunciation/shadowing mode.
 * Uses word-level edit distance and key-word recall — estimates how intelligible the phrase sounded.
 */
export function evaluateShadowing(spokenText: string, targetEn: string) {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .split(/\s+/)
      .map((w) => w.replace(/'/g, ''))
      .filter(Boolean);

  const target = normalize(targetEn);
  const spoken = normalize(spokenText);

  // DP edit distance with operations tracking via word alignment
  const m = target.length;
  const n = spoken.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (target[i - 1] === spoken[j - 1] ? 0 : 1),
      );
    }
  }
  // Backtrack simple alignment
  const marks: { word: string; status: 'ok' | 'close' | 'missed' }[] = [];
  let i = m;
  let j = n;
  const rev: { word: string; status: 'ok' | 'close' | 'missed' }[] = [];
  const soundSim = (a: string, b: string) => {
    if (a === b) return true;
    if (Math.min(a.length, b.length) >= 3 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)))) return true;
    // Levenshtein <= 2 for longer words
    if (Math.abs(a.length - b.length) <= 2 && a.length >= 4) {
      return levenshtein(a, b) <= 2;
    }
    return false;
  };

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (target[i - 1] === spoken[j - 1] ? 0 : 1)) {
      const t = target[i - 1];
      const exact = t === spoken[j - 1];
      const close = !exact && soundSim(t, spoken[j - 1]);
      rev.push({ word: target[i - 1], status: exact ? 'ok' : close ? 'close' : 'missed' });
      i--; j--;
    } else if (i > 0 && (j === 0 || dp[i][j] === dp[i - 1][j] + 1)) {
      rev.push({ word: target[i - 1], status: 'missed' });
      i--;
    } else {
      j--;
    }
  }
  for (let k = rev.length - 1; k >= 0; k--) marks.push(rev[k]);
  void marks.length;

  let weightedHits = 0;
  marks.forEach((mk) => {
    if (mk.status === 'ok') weightedHits += 1;
    else if (mk.status === 'close') weightedHits += 0.55;
  });
  const rawScore = m > 0 ? (weightedHits / m) * 100 : 0;
  const penalized = Math.min(100, Math.round(rawScore - (n === 0 ? 100 : n === 1 && m > 4 ? 30 : 0)));
  const score = n === 0 ? 0 : penalized;

  const missed = marks.filter((x) => x.status === 'missed').map((x) => x.word);
  const tips: string[] = [];
  if (score >= 88) tips.push('Отличное совпадение! Фразу легко понять — попробуйте сказать её ещё и чуть быстрее, без пауз между словами.');
  else if (score >= 68) tips.push('Хороший результат! Большая часть фразы звучит чётко.');
  else tips.push('Попробуйте послушать модель ещё раз на скорости 0.8× и повторить короткими смысловыми группами (по 3–4 слова).');

  if (missed.length > 0) {
    tips.push(`Что распознавание не расслышало или услышало иначе: ${missed.slice(0, 6).map((w) => `«${w}»`).join(', ')}.`);
  }
  void dp;

  return { score, words: marks, tips, matchedCount: marks.filter((w) => w.status === 'ok').length, targetCount: m };
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}
