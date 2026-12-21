import type { GrammarIssue } from '../types';

interface Rule {
  re: RegExp;
  replace: string | ((m: string, ...args: string[]) => string);
  reason: string;
  reasonEn: string;
  mustNotMatch?: RegExp;
}

const RULES: Rule[] = [
  { re: /\bI am agree\b/gi, replace: 'I agree', reason: 'Agree уже содержит смысл «быть согласным» — глагол to be не нужен.', reasonEn: 'The verb "agree" already means "be agreeable", so you don\'t need "am". Say "I agree".' },
  { re: /\bwe are agree\b/gi, replace: 'we agree', reason: 'Правильно «we agree», без am/are.', reasonEn: 'Use "we agree" without "are" — "agree" is a verb by itself.' },
  { re: /\bare you agree\b/gi, replace: 'do you agree', reason: 'Вопрос строится с do: «Do you agree?».', reasonEn: 'Questions with "agree" start with "do": "Do you agree?".' },
  { re: /\b(discuss|discussing)\s+about\b/gi, replace: (m, w) => (w.toLowerCase() === 'discussing' ? 'discussing' : 'discuss'), reason: 'Глагол discuss используется без предлога: discuss something (не discuss about).', reasonEn: 'The verb "discuss" never needs "about". Just say "discuss the budget".' },
  { re: /\b(cann?|could|should|must|would|will|might) to ([a-z]+)\b/gi, replace: (m, modal, verb) => `${modal.toLowerCase() === 'cann' ? 'can' : modal.toLowerCase()} ${verb}`, reason: 'После модальных глаголов (can, should, must, would…) берётся голый инфинитив без to.', reasonEn: 'After modal verbs (can, could, should, must, would) use the base verb without "to".' },
  { re: /\b(he|she|it) don't\b/gi, replace: (_m, p) => `${p} doesn't`, reason: "С he / she / it в настоящем простом времени используется doesn't, а не don't.", reasonEn: 'With "he", "she" or "it" in the present simple, use "doesn\'t" instead of "don\'t".' },
  { re: /\b(he|she) have\b/gi, replace: (_m, p) => `${p} has`, reason: 'С he и she используется форма has, а не have.', reasonEn: 'Use "has" (not "have") with "he" and "she".' },
  { re: /\b(he|she|it) are\b/gi, replace: (m, p) => `${p} is`, reason: 'С he / she / it используется форма глагола to be — is.', reasonEn: 'With "he", "she" or "it" use "is", not "are".' },
  { re: /\bthey is\b/gi, replace: 'they are', reason: 'С they используется форма are.', reasonEn: 'With "they" use "are", not "is".' },
  { re: /\bI is\b/gi, replace: 'I am', reason: 'С местоимением I используется форма am.', reasonEn: 'Use "I am" (never "I is").' },
  { re: /\bmore better\b/gi, replace: 'better', reason: 'Сравнительная степень better не нуждается в more.', reasonEn: '"Better" is already comparative — drop "more".' },
  { re: /\bmore easier\b/gi, replace: 'easier', reason: 'Прилагательные на -y (easy) образуют сравнение через -ier: easier.', reasonEn: 'Use "easier" on its own — comparative adjectives like this don\'t take "more".' },
  { re: /\bmost easiest\b/gi, replace: 'easiest', reason: 'Превосходная степень easy — easiest, без most.', reasonEn: 'Use "easiest" without "most" for the superlative.' },
  { re: /\binformations\b/gi, replace: 'information', reason: 'Information — неисчисляемое существительное, окончания -s у него не бывает.', reasonEn: '"Information" is uncountable — it never takes an -s. Say "some information".' },
  { re: /\badvices\b/gi, replace: 'advice', reason: 'Advice — неисчисляемое существительное: «a piece of advice», без -s.', reasonEn: '"Advice" is uncountable — say "some advice" or "a piece of advice", without -s.' },
  { re: /\bequipments\b/gi, replace: 'equipment', reason: 'Equipment (оборудование) обычно неисчисляемо: без -s.', reasonEn: '"Equipment" is uncountable in business English — leave off the -s.' },
  { re: /\bpeoples\b/gi, replace: 'people', reason: 'В значении «люди» употребляется people (без -s).', reasonEn: 'When you mean people in general, "people" is already plural — no -s.' },
  { re: /\bgoed\b/gi, replace: 'went', reason: 'Неправильный глагол go → went (прошедшее время), а не goed.', reasonEn: '"Go" is an irregular verb — its past form is "went", not "goed".' },
  { re: /\bmaked\b/gi, replace: 'made', reason: 'Неправильный глагол make → made.', reasonEn: 'The past form of "make" is "made", not "maked".' },
  { re: /\btaked\b/gi, replace: 'took', reason: 'Глагол take в прошедшем времени — took.', reasonEn: 'The past form of "take" is "took", not "taked".' },
  { re: /\bhave did\b/gi, replace: 'have done', reason: 'После have в Present Perfect идёт третья форма глагола: have done.', reasonEn: 'After "have" in the present perfect, use the third form of the verb: "have done".' },
  { re: /\bhave went\b/gi, replace: 'have gone', reason: 'Present Perfect: have + V3 (gone). Для конкретного момента в прошлом используй went без have.', reasonEn: 'Present perfect uses "have + past participle": "have gone". For a finished past time, just use "went".' },
  { re: /\bshould of\b/gi, replace: 'should have', reason: 'Правильная конструкция should have (+ V3), а не should of.', reasonEn: 'Write "should have" (or "should\'ve") — "should of" is a common sound-alike mistake.' },
  { re: /\bwould of\b/gi, replace: 'would have', reason: 'Правильная конструкция would have, а не would of.', reasonEn: 'Use "would have" (or "would\'ve") instead of "would of".' },
  { re: /\bcould of\b/gi, replace: 'could have', reason: 'Правильная конструкция could have, а не could of.', reasonEn: 'Use "could have" (or "could\'ve") instead of "could of".' },
  { re: /\bdepends of\b/gi, replace: 'depends on', reason: 'Устойчивое выражение: depend on (не of).', reasonEn: 'The fixed phrase is "depend on" — use the preposition "on".' },
  { re: /\bdepend of\b/gi, replace: 'depend on', reason: 'Устойчивое выражение: depend on.', reasonEn: 'Say "depend on" (not "depend of").' },
  { re: /\bresponsible of\b/gi, replace: 'responsible for', reason: 'Предлог после responsible — for: responsible for the project.', reasonEn: 'Use the preposition "for" after "responsible": "responsible for the budget".' },
  { re: /\bfocus in\b/gi, replace: 'focus on', reason: 'Фразовый глагол: focus on something (сфокусироваться на чём-то).', reasonEn: 'The phrasal verb is "focus on" something.' },
  { re: /\bfocused in\b/gi, replace: 'focused on', reason: 'Устойчивая связка: focused on.', reasonEn: 'Say "focused on", not "focused in".' },
  { re: /\binterested on\b/gi, replace: 'interested in', reason: 'Интересоваться чем-то — be interested in something.', reasonEn: 'Use "interested in" (not "interested on") to talk about topics or offers.' },
  { re: /\bgood in ([a-z]+)/gi, replace: 'good at $1', reason: 'Про навыки говорят be good at something: good at negotiations.', reasonEn: 'For skills, use "good at" something: "good at negotiations".' },
  { re: /\b(listen) (music|people|client|clients|partner|me|him|her)\b/gi, replace: 'listen to $2', reason: 'Глаголу listen обычно нужен предлог to: listen to me / the client.', reasonEn: '"Listen" usually takes the preposition "to": "listen to the client".' },
  { re: /\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, replace: 'on $1', reason: 'Дни недели употребляются с предлогом on: on Monday.', reasonEn: 'Use "on" with days of the week: "on Monday".' },
  { re: /\bat (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, replace: 'on $1', reason: 'Дни недели употребляются с предлогом on: on Friday.', reasonEn: 'Use "on" (not "at") with days of the week: "on Friday".' },
  { re: /\bin next (week|month|year)\b/gi, replace: 'next $1', reason: 'С указателями next и last предлоги in / on обычно не ставятся: next week, last month.', reasonEn: 'Don\'t use "in" before "next" — just say "next week".' },
  { re: /\bin last (week|month|year)\b/gi, replace: 'last $1', reason: 'Правильно просто last week / last year, без предлога in.', reasonEn: 'Just say "last week" or "last year" without "in".' },
  { re: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a few) (years|months|weeks|days|hours)\b/gi, replace: 'for $1 $2', reason: 'С промежутком времени (for five years) используется for; since ставится с точкой отсчёта (since 2022).', reasonEn: 'Use "for" with a length of time ("for five years"). Use "since" with a starting point ("since 2022").' },
  { re: /\bfrom (\d+)\s+(years|months|weeks)\s+ago\b/gi, replace: '$1 $2 ago', reason: 'Достаточно сказать «three years ago», без from.', reasonEn: 'Just say "three years ago" — no "from" needed.' },
  { re: /\bam very\b/gi, replace: 'I am very', reason: 'В английском почти всегда нужно подлежащее: «I am very happy».', reasonEn: 'English sentences need a subject — say "I am very...".' },
  { re: /\bHappy to meet you\b/g, replace: 'Nice to meet you', reason: 'Нейтрально-теплое деловое приветствие при знакомстве: «Nice to meet you».', reasonEn: 'A warm, standard business greeting when meeting someone is "Nice to meet you".' },
  { re: /\b[Ii]\s+want\s+(you|that|a|an)\b/gi, replace: (m, next) => `I would like ${next}`, reason: 'В деловом английском «I want» звучит резко; мягче и профессиональнее — «I would like…».', reasonEn: '"I want" can sound blunt in business English. "I would like..." sounds more polite and professional.' },
  { re: /\bgive me (the|your|a)\b/gi, replace: 'could you please send me $1', reason: 'Прямой приказ «give me» вежливее заменить просьбой: «Could you please…?».', reasonEn: 'Instead of the direct command "give me", soften it into a request: "could you please...".' },
  { re: /\bASAP\b/g, replace: 'as soon as possible', reason: 'В формальных письмах полная форма «as soon as possible» звучит профессиональнее, чем аббревиатура ASAP.', reasonEn: 'In formal business communication, "as soon as possible" sounds more professional than "ASAP".' },
  {
    re: /\b(didn't|did not)\s+(worked|needed|agreed|called|emailed|asked|planned|managed|finished)\b/gi,
    replace: (m, neg, verb) => `${neg} ${({ worked: 'work', needed: 'need', agreed: 'agree', called: 'call', emailed: 'email', asked: 'ask', planned: 'plan', managed: 'manage', finished: 'finish' } as Record<string, string>)[verb.toLowerCase()] || verb}`,
    reason: 'После did / didn’t употребляется начальная форма глагола без -ed: didn’t work.',
    reasonEn: 'After "didn\'t", use the base form of the verb without -ed: "didn\'t work".',
  },
  {
    re: /\b(didn't|did not)\s+(sent|went|came|took|made|gave)\b/gi,
    replace: (m, neg, verb) => `${neg} ${({ sent: 'send', went: 'go', came: 'come', took: 'take', made: 'make', gave: 'give' } as Record<string, string>)[verb.toLowerCase()] || verb}`,
    reason: 'После didn’t ставится первая форма глагола (didn’t send, didn’t go), а не вторая.',
    reasonEn: 'After "didn\'t", use the base form of the verb ("didn\'t go", "didn\'t send"), not the past form.',
  },
  // Extra high-confidence business learner patterns (appended after core rules so priority is unchanged)
  {
    re: /\b(he|she)\s+(go|want|need|work|like)\b/gi,
    replace: (_m, p, v) => `${p} ${({ go: 'goes', want: 'wants', need: 'needs', work: 'works', like: 'likes' } as Record<string, string>)[v.toLowerCase()]}`,
    reason: 'В Present Simple с he/she глагол получает окончание -s.',
    reasonEn: 'In the present simple, verbs with "he" or "she" take an -s ending ("he goes", "she works").',
  },
  {
    re: /\b(didn't|did not)\s+(received|replied|prepared|decided|increased|reduced|arrived|accepted)\b/gi,
    replace: (m, neg, verb) => `${neg} ${({ received: 'receive', replied: 'reply', prepared: 'prepare', decided: 'decide', increased: 'increase', reduced: 'reduce', arrived: 'arrive', accepted: 'accept' } as Record<string, string>)[verb.toLowerCase()]}`,
    reason: 'После didn\'t используется начальная форма глагола без -ed.',
    reasonEn: 'After "didn\'t", always use the base form of the verb, without -ed.',
  },
  {
    re: /\b(I|you|we|they) has\b/gi,
    replace: (_m, p) => `${p} have`,
    reason: 'С местоимениями I, you, we, they используется форма have.',
    reasonEn: 'Use "have" (not "has") with "I", "you", "we" and "they".',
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
      reasonEn: '"Hey man / bro" is too casual for clients or managers. Use a polite greeting with their name.',
    });
  }
  if (/\byou guys\b/.test(lower)) {
    issues.push({
      original: 'you guys',
      suggestion: 'everyone / the team',
      reasonRu: 'В формальной встрече или письме лучше заменить разговорное «you guys» на «everyone» или «the team».',
      reasonEn: 'In a formal meeting or email, "everyone" or "the team" sounds more professional than "you guys".',
    });
  }
  // Double spaces & repeated words
  const m = /\b(\w+)\s+\1\b/gi.exec(text);
  if (m && !/that that/i.test(m[0])) {
    issues.push({
      original: m[0],
      suggestion: m[1],
      reasonRu: 'Слово повторено дважды — достаточно одного раза (часто бывает при распознавании речи, можно оставить если это пауза).',
      reasonEn: 'This word is repeated. Use it once (unless you repeated it intentionally while thinking).',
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
    issues.push({ original: m[0], suggestion: repl, reasonRu: rule.reason, reasonEn: rule.reasonEn });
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
