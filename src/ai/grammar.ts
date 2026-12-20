import type { GrammarIssue } from '../types';

interface Rule {
  re: RegExp;
  replace: string | ((m: string, ...args: string[]) => string);
  reason: string;
  mustNotMatch?: RegExp;
}

const RULES: Rule[] = [
  { re: /\bI am agree\b/gi, replace: 'I agree', reason: 'Agree уже содержит смысл «быть согласным» — глагол to be не нужен.' },
  { re: /\bwe are agree\b/gi, replace: 'we agree', reason: 'Правильно «we agree», без am/are.' },
  { re: /\bare you agree\b/gi, replace: 'do you agree', reason: 'Вопрос строится с do: «Do you agree?».' },
  { re: /\b(discuss|discussing)\s+about\b/gi, replace: (m, w) => (w.toLowerCase() === 'discussing' ? 'discussing' : 'discuss'), reason: 'Глагол discuss используется без предлога: discuss something (не discuss about).' },
  { re: /\b(cann?|could|should|must|would|will|might) to ([a-z]+)\b/gi, replace: (m, modal, verb) => `${modal.toLowerCase() === 'cann' ? 'can' : modal.toLowerCase()} ${verb}`, reason: 'После модальных глаголов (can, should, must, would…) берётся голый инфинитив без to.' },
  { re: /\b(he|she|it) don't\b/gi, replace: (_m, p) => `${p} doesn't`, reason: "С he / she / it в настоящем простом времени используется doesn't, а не don't." },
  { re: /\b(he|she) have\b/gi, replace: (_m, p) => `${p} has`, reason: 'С he и she используется форма has, а не have.' },
  { re: /\b(he|she|it) are\b/gi, replace: (m, p) => `${p} is`, reason: 'С he / she / it используется форма глагола to be — is.' },
  { re: /\bthey is\b/gi, replace: 'they are', reason: 'С they используется форма are.' },
  { re: /\bI is\b/gi, replace: 'I am', reason: 'С местоимением I используется форма am.' },
  { re: /\bmore better\b/gi, replace: 'better', reason: 'Сравнительная степень better не нуждается в more.' },
  { re: /\bmore easier\b/gi, replace: 'easier', reason: 'Прилагательные на -y (easy) образуют сравнение через -ier: easier.' },
  { re: /\bmost easiest\b/gi, replace: 'easiest', reason: 'Превосходная степень easy — easiest, без most.' },
  { re: /\binformations\b/gi, replace: 'information', reason: 'Information — неисчисляемое существительное, окончания -s у него не бывает.' },
  { re: /\badvices\b/gi, replace: 'advice', reason: 'Advice — неисчисляемое существительное: «a piece of advice», без -s.' },
  { re: /\bequipments\b/gi, replace: 'equipment', reason: 'Equipment (оборудование) обычно неисчисляемо: без -s.' },
  { re: /\bpeoples\b/gi, replace: 'people', reason: 'В значении «люди» употребляется people (без -s).' },
  { re: /\bgoed\b/gi, replace: 'went', reason: 'Неправильный глагол go → went (прошедшее время), а не goed.' },
  { re: /\bmaked\b/gi, replace: 'made', reason: 'Неправильный глагол make → made.' },
  { re: /\btaked\b/gi, replace: 'took', reason: 'Глагол take в прошедшем времени — took.' },
  { re: /\bhave did\b/gi, replace: 'have done', reason: 'После have в Present Perfect идёт третья форма глагола: have done.' },
  { re: /\bhave went\b/gi, replace: 'have gone', reason: 'Present Perfect: have + V3 (gone). Для конкретного момента в прошлом используй went без have.' },
  { re: /\bshould of\b/gi, replace: 'should have', reason: 'Правильная конструкция should have (+ V3), а не should of.' },
  { re: /\bwould of\b/gi, replace: 'would have', reason: 'Правильная конструкция would have, а не would of.' },
  { re: /\bcould of\b/gi, replace: 'could have', reason: 'Правильная конструкция could have, а не could of.' },
  { re: /\bdepends of\b/gi, replace: 'depends on', reason: 'Устойчивое выражение: depend on (не of).' },
  { re: /\bdepend of\b/gi, replace: 'depend on', reason: 'Устойчивое выражение: depend on.' },
  { re: /\bresponsible of\b/gi, replace: 'responsible for', reason: 'Предлог после responsible — for: responsible for the project.' },
  { re: /\bfocus in\b/gi, replace: 'focus on', reason: 'Фразовый глагол: focus on something (сфокусироваться на чём-то).' },
  { re: /\bfocused in\b/gi, replace: 'focused on', reason: 'Устойчивая связка: focused on.' },
  { re: /\binterested on\b/gi, replace: 'interested in', reason: 'Интересоваться чем-то — be interested in something.' },
  { re: /\bgood in ([a-z]+)/gi, replace: 'good at $1', reason: 'Про навыки говорят be good at something: good at negotiations.' },
  { re: /\b(listen) (music|people|client|clients|partner|me|him|her)\b/gi, replace: 'listen to $2', reason: 'Глаголу listen обычно нужен предлог to: listen to me / the client.' },
  { re: /\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, replace: 'on $1', reason: 'Дни недели употребляются с предлогом on: on Monday.' },
  { re: /\bat (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, replace: 'on $1', reason: 'Дни недели употребляются с предлогом on: on Friday.' },
  { re: /\bin next (week|month|year)\b/gi, replace: 'next $1', reason: 'С указателями next и last предлоги in / on обычно не ставятся: next week, last month.' },
  { re: /\bin last (week|month|year)\b/gi, replace: 'last $1', reason: 'Правильно просто last week / last year, без предлога in.' },
  { re: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a few) (years|months|weeks|days|hours)\b/gi, replace: 'for $1 $2', reason: 'С промежутком времени (for five years) используется for; since ставится с точкой отсчёта (since 2022).' },
  { re: /\bfrom (\d+)\s+(years|months|weeks)\s+ago\b/gi, replace: '$1 $2 ago', reason: 'Достаточно сказать «three years ago», без from.' },
  { re: /\bam very\b/gi, replace: 'I am very', reason: 'В английском почти всегда нужно подлежащее: «I am very happy».' },
  { re: /\bHappy to meet you\b/g, replace: 'Nice to meet you', reason: 'Нейтрально-теплое деловое приветствие при знакомстве: «Nice to meet you».' },
  { re: /\b[Ii]\s+want\s+(you|that|a|an)\b/gi, replace: (m, next) => `${m[0].toUpperCase() === 'I' ? 'I would like' : 'I would like'} ${next}`, reason: 'В деловом английском «I want» звучит резко; мягче и профессиональнее — «I would like…».' },
  { re: /\bgive me (the|your|a)\b/gi, replace: 'could you please send me $1', reason: 'Прямой приказ «give me» вежливее заменить просьбой: «Could you please…?».' },
  { re: /\bASAP\b/g, replace: 'as soon as possible', reason: 'В формальных письмах полная форма «as soon as possible» звучит профессиональнее, чем аббревиатура ASAP.' },
  {
    re: /\b(didn't|did not)\s+(worked|needed|agreed|called|emailed|asked|planned|managed|finished)\b/gi,
    replace: (m, neg, verb) => `${neg} ${({ worked: 'work', needed: 'need', agreed: 'agree', called: 'call', emailed: 'email', asked: 'ask', planned: 'plan', managed: 'manage', finished: 'finish' } as Record<string, string>)[verb.toLowerCase()] || verb}`,
    reason: 'После did / didn’t употребляется начальная форма глагола без -ed: didn’t work.',
  },
  {
    re: /\b(didn't|did not)\s+(sent|went|came|took|made|gave)\b/gi,
    replace: (m, neg, verb) => `${neg} ${({ sent: 'send', went: 'go', came: 'come', took: 'take', made: 'make', gave: 'give' } as Record<string, string>)[verb.toLowerCase()] || verb}`,
    reason: 'После didn’t ставится первая форма глагола (didn’t send, didn’t go), а не вторая.',
  },
];

const ACTIVE_RULES = RULES.filter((r) => !(r.mustNotMatch && String(r.mustNotMatch) === '/.*/'));

// Specific polite additions where context isn't simply a grammar error (only trigger rarely)
function addSoftRegisterNotes(text: string, issues: GrammarIssue[]) {
  const lower = text.toLowerCase();
  if (/\bhey (man|bro|dude|guys)\b/.test(lower)) {
    issues.push({
      original: 'hey man/bro',
      suggestion: 'Hi [Name] / Dear Mr./Ms. [Surname]',
      reasonRu: 'Для деловой коммуникации с клиентом или руководителем «hey man / bro» слишком фамильярно.',
    });
  }
  if (/\byou guys\b/.test(lower)) {
    issues.push({
      original: 'you guys',
      suggestion: 'everyone / the team',
      reasonRu: 'В формальной встрече или письме лучше заменить разговорное «you guys» на «everyone» или «the team».',
    });
  }
  // Double spaces & repeated words
  const m = /\b(\w+)\s+\1\b/gi.exec(text);
  if (m && !/that that/i.test(m[0])) {
    issues.push({
      original: m[0],
      suggestion: m[1],
      reasonRu: 'Слово повторено дважды — достаточно одного раза (часто бывает при распознавании речи, можно оставить если это пауза).',
    });
  }
}

export function checkGrammar(text: string): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  if (!text || text.trim().length < 3) return issues;

  for (const rule of ACTIVE_RULES) {
    if (issues.length >= 6) break;
    const r = new RegExp(rule.re.source, rule.re.flags);
    const matches = Array.from(text.matchAll(r));
    if (matches.length === 0) continue;
    const m = matches[0];
    if (rule.mustNotMatch && rule.mustNotMatch.test(m[0])) continue;
    let repl: string;
    if (typeof rule.replace === 'function') {
      repl = (rule.replace as (...args: string[]) => string)(m[0], ...(m.slice(1) as string[]));
    } else {
      repl = m[0].replace(rule.re, rule.replace as string);
    }
    if (!repl || repl.trim().toLowerCase() === m[0].trim().toLowerCase()) continue;
    if (issues.some((i) => i.original.toLowerCase() === m[0].toLowerCase())) continue;
    issues.push({ original: m[0], suggestion: repl, reasonRu: rule.reason });
  }
  addSoftRegisterNotes(text, issues);
  return issues.slice(0, 5);
}

export function countWords(text: string): number {
  const m = text.trim().match(/[A-Za-z0-9']+(?:-[A-Za-z0-9']+)*/g);
  return m ? m.length : 0;
}

/** Common filler words and discourse markers */
const FILLERS = ['um', 'uh', 'erm', 'hmm', 'mmm', 'like', 'you know', 'actually', 'basically', 'literally'];

export function countFillers(text: string): { count: number; found: string[] } {
  const lower = ` ${text.toLowerCase().replace(/[.,!?]/g, ' ')} `;
  const found: string[] = [];
  let count = 0;
  for (const f of FILLERS) {
    const re = new RegExp(`\\b${f.replace(' ', '\\s+')}\\b`, 'g');
    const m = lower.match(re);
    if (m) {
      count += m.length;
      found.push(f);
    }
  }
  return { count, found: Array.from(new Set(found)) };
}

const LINKERS = [
  'because', 'so', 'however', 'although', 'therefore', 'as a result', 'in addition', 'first', 'second',
  'finally', 'for example', 'for instance', 'on the other hand', 'also', 'besides', 'in terms of',
  'that means', 'which means', 'so that', 'in order to', 'meanwhile', 'otherwise', 'while',
];

export function findLinkers(text: string): string[] {
  const lower = text.toLowerCase();
  return LINKERS.filter((l) => new RegExp(`\\b${l.replace(/ /g, '\\s+')}\\b`).test(lower));
}

const POLITE_WORDS = [
  'could', 'would', 'please', 'appreciate', 'appreciated', 'thank', 'thanks', 'sorry', 'apologize',
  'apologise', 'afraid', 'might', 'may i', 'would you', 'could we', 'would it', 'helpful', 'understand',
];

export function findPoliteMarkers(text: string): string[] {
  const lower = text.toLowerCase();
  return POLITE_WORDS.filter((p) => lower.includes(p));
}

/** Applies high-confidence grammar suggestions to text (skipping soft register-only notes that aren't exact substrings). */
export function applyGrammarSuggestions(text: string): string {
  let out = text;
  for (const issue of checkGrammar(text)) {
    if (out.includes(issue.original) && issue.suggestion) {
      out = out.replace(issue.original, issue.suggestion);
    }
  }
  return out;
}
