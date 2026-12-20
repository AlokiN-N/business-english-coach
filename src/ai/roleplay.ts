import type { Scenario } from '../types';
import { countFillers, countWords, findLinkers } from './grammar';

export interface RoleplayTurnResult {
  replyEn: string;
  replyRu: string;
  tipRu: string;
  usedFollowUpIndex: number;
}

interface IntentResponse {
  name: string;
  re: RegExp;
  answers: Record<string, { en: string; ru: string }>;
}

const DEFAULT_ANSWERS = {
  money: {
    en: 'On budget, we keep a fixed framework, so clear business value matters more than abstract promises.',
    ru: 'По бюджету у нас фиксированная рамка, поэтому понятная польза для бизнеса важнее общих обещаний.',
  },
  team: {
    en: 'Our team is international and fairly compact — people work closely together and communicate directly.',
    ru: 'Наша команда международная и довольно компактная — люди тесно работают друг с другом и общаются напрямую.',
  },
  timeline: {
    en: 'Ideally, we would like to see concrete progress within the first month and keep to our quarter milestones.',
    ru: 'В идеале мы хотели бы увидеть конкретный прогресс в течение первого месяца и придерживаться квартальных этапов.',
  },
  general: {
    en: "That's a sensible question — let's look at what works best in practice and how it affects our goals.",
    ru: 'Разумный вопрос — давай посмотрим, что лучше всего работает на практике и как это влияет на наши цели.',
  },
};

function categoryAnswer(overrides: Partial<typeof DEFAULT_ANSWERS>, base = DEFAULT_ANSWERS): typeof DEFAULT_ANSWERS {
  return { ...base, ...overrides } as typeof DEFAULT_ANSWERS;
}

const CATEGORY_ANSWERS: Record<string, typeof DEFAULT_ANSWERS> = {
  HR: categoryAnswer({
    money: {
      en: 'For this role, the package includes a base salary, an annual performance bonus and training budget. Is compensation your main priority?',
      ru: 'Для этой позиции в пакет входят базовый оклад, годовой бонус по результатам и бюджет на обучение. Компенсация — ваш главный приоритет?',
    },
    team: {
      en: 'You would join a friendly team of about twelve people who collaborate closely with operations and finance.',
      ru: 'Вы присоединитесь к дружной команде примерно из двенадцати человек, которые тесно работают с операционным отделом и финансистами.',
    },
    timeline: {
      en: 'We would like someone to start within the next four to six weeks, once the onboarding plan is ready.',
      ru: 'Мы хотели бы, чтобы человек вышел на работу в течение ближайших четырёх–шести недель, когда план адаптации будет готов.',
    },
  }),
  Presentations: categoryAnswer({
    money: {
      en: 'Our budget ceiling is flexible only if we can see a clear financial return within the first year.',
      ru: 'Наш бюджет гибок только в том случае, если мы видим понятную финансовую отдачу в течение первого года.',
    },
  }),
  Negotiation: categoryAnswer({
    money: {
      en: 'My target is around ten to fifteen percent below your current unit price, depending on volume and contract length.',
      ru: 'Моя целевая цена примерно на десять–пятнадцать процентов ниже вашей текущей цены за единицу — в зависимости от объёма и срока контракта.',
    },
    timeline: {
      en: 'We normally sign supplier agreements for twelve months, with quarterly reviews of volumes.',
      ru: 'Обычно мы подписываем договоры с поставщиками на двенадцать месяцев с пересмотром объёмов каждый квартал.',
    },
  }),
};

function pickMoneyAnswer(scenario: Scenario) {
  const pack = CATEGORY_ANSWERS[scenario.category] || DEFAULT_ANSWERS;
  return pack.money;
}

function pickTeamAnswer(scenario: Scenario) {
  const pack = CATEGORY_ANSWERS[scenario.category] || DEFAULT_ANSWERS;
  return pack.team;
}

function pickTimelineAnswer(scenario: Scenario) {
  const pack = CATEGORY_ANSWERS[scenario.category] || DEFAULT_ANSWERS;
  return pack.timeline;
}

export function generateRoleplayReply(
  userText: string,
  scenario: Scenario,
  turnIndex: number,
  usedFollowUpIndices: number[],
): RoleplayTurnResult {
  const text = userText.trim();
  const words = countWords(text);
  const lower = text.toLowerCase();
  const linkers = findLinkers(text);
  const fillers = countFillers(text).count;

  const askedQuestion = /\?/.test(text) || /\b(can you|could you|what about|how about|do you|what is|when will)\b/i.test(text);

  // Pick unused follow-up aligned with mentioned tags
  const candidates = scenario.followUps.map((f, idx) => ({ f, idx })).filter((c) => !usedFollowUpIndices.includes(c.idx));
  let chosenIdx = turnIndex % Math.max(1, scenario.followUps.length);
  if (candidates.length > 0) {
    let bestScore = -1;
    for (const c of candidates) {
      let score = c.idx * 0.05; // tie-break stable
      for (const t of c.f.tags || []) {
        if (lower.includes(t.toLowerCase())) score += 3;
      }
      // Keep natural progression when nothing matches
      if (score > bestScore) {
        bestScore = score;
        chosenIdx = c.idx;
      }
    }
    if (bestScore < 0.5) {
      // Advance sequentially among unused
      chosenIdx = candidates[0].idx;
    }
  }

  // Compose bridge acknowledging what user said
  let bridgeEn = 'I see what you mean.';
  let bridgeRu = 'Понимаю, что вы имеете в виду.';
  const mentionedBusiness = scenario.vocabBank.find((v) => lower.includes(v.word.toLowerCase().split(' ')[0]));

  if (words < 6) {
    bridgeEn = "Sorry, I didn't quite catch the details — could you explain that a little more?";
    bridgeRu = 'Простите, я не до конца уловила детали — не могли бы вы пояснить это чуть подробнее?';
  } else if (askedQuestion) {
    // Answer the user's question briefly, then continue
    const isMoney = /salary|money|budget|price|cost|bonus|pay|dollar/.test(lower);
    const isTeam = /team|people|colleagues|culture/.test(lower);
    const isTime = /when|deadline|date|time|start|schedule|long/.test(lower);
    const a = isMoney ? pickMoneyAnswer(scenario) : isTeam ? pickTeamAnswer(scenario) : isTime ? pickTimelineAnswer(scenario) : categoryAnswer({}).general;
    bridgeEn = a.en;
    bridgeRu = a.ru;
  } else if (mentionedBusiness) {
    bridgeEn = `That's a good point about ${mentionedBusiness.word}. Thank you for explaining.`;
    bridgeRu = `Хорошая мысль по поводу темы «${mentionedBusiness.ru}». Спасибо, что объяснили.`;
  } else if (linkers.length >= 2 && words >= 22) {
    const options = [
      { en: 'That makes sense — I like how clearly you explained the reasons.', ru: 'Это логично — мне нравится, как понятно вы объяснили причины.' },
      { en: "Good, that's a clear and practical point.", ru: 'Хорошо, это чёткая и практичная мысль.' },
      { en: 'I appreciate the concrete details — very helpful.', ru: 'Спасибо за конкретные детали — это очень помогает.' },
    ];
    const pick = options[turnIndex % options.length];
    bridgeEn = pick.en;
    bridgeRu = pick.ru;
  } else if (words < 16) {
    bridgeEn = "Thanks — and could you add a specific example or a bit more detail?";
    bridgeRu = 'Спасибо — а могли бы вы добавить конкретный пример или чуть больше деталей?';
  }

  // If user asked a question, don't immediately fire "Sorry I didn't catch"; combine answer + next question
  let replyEn = `${bridgeEn} ${scenario.followUps[chosenIdx]?.en || ''}`.trim();
  let replyRu = `${bridgeRu} ${scenario.followUps[chosenIdx]?.ru || ''}`.trim();

  // Avoid double question mark oddity (both are fine in speech — bridge has answer, followUp has question)

  const tips: string[] = [];
  if (words < 12) tips.push('Попробуйте следующий ответ расширить до 2–3 предложений (около 25 слов).');
  if (linkers.length === 0 && words >= 8) tips.push('Используйте связки: because, for example, so, however.');
  if (fillers >= 3) tips.push('Старайтесь меньше использовать «um / like» — делайте короткую паузу вместо этого.');
  if (scenario.starters[turnIndex % scenario.starters.length]) {
    tips.push(`Полезная опора для этой реплики: «${scenario.starters[turnIndex % scenario.starters.length]}»`);
  }

  if (usedFollowUpIndices.length >= scenario.followUps.length - 1 || turnIndex >= 3) {
    // Graceful wrap-up of roleplay after last follow-up
    if (turnIndex >= scenario.followUps.length) {
      replyEn = "That's everything I wanted to cover for today — thank you for this discussion, it was very constructive. I'll summarize your feedback with the team and follow up with you shortly.";
      replyRu = 'Это всё, что я хотела обсудить сегодня, — спасибо за разговор, было очень конструктивно. Я обобщу итоги с командой и скоро свяжусь с вами.';
    }
  }

  return { replyEn, replyRu, tipRu: tips[0] || 'Отлично, продолжайте в том же деловом тоне!', usedFollowUpIndex: chosenIdx };
}
