import type { Scenario } from '../types';

// Initial studio MP3s recorded in voice-00 (openings s01..s10).
// Model answer MP3s (s01-model..s10-model) are added in the next asset pass.
export const RECORDED_MODEL_IDS: string[] = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10'];

export const SCENARIOS: Scenario[] = [
  {
    id: 's01',
    num: 1,
    titleEn: 'Job Interview',
    titleRu: 'Собеседование',
    category: 'HR',
    categoryRu: 'Карьера и HR',
    level: 'B1',
    minutes: 3,
    roleEmmaRu: 'Менеджер по найму',
    roleUserRu: 'Кандидат на роль координатора проектов',
    contextRu:
      'Ты проходишь финальное собеседование на позицию Project Coordinator в международной компании. Emma — один из нанимающих менеджеров.',
    promptEn:
      "Thanks for coming in today, I'm Emma, one of the hiring managers here. To start us off, could you tell me a little about yourself and why you're interested in this project coordinator role?",
    promptRu:
      'Спасибо, что пришли сегодня. Я Эмма, один из менеджеров по найму. Для начала расскажите немного о себе и о том, почему вам интересна эта должность координатора проектов?',
    promptAudio: 'audio/lines/s01-open.mp3',
    modelAudio: 'audio/lines/s01-model.mp3',
    modelEn:
      "Thank you for having me today. Over the past four years, I've coordinated supply chain projects and led small cross-functional teams. In my last role, I introduced a simple tracking dashboard that cut delivery delays by fifteen percent. I'm excited about this role because I love turning messy tasks into clear plans. I'd be glad to bring that energy and structure to your team.",
    modelRu:
      'Спасибо за то, что приняли меня сегодня. Последние четыре года я координировала проекты в цепочке поставок и руководила небольшими кросс-функциональными командами. На прошлом месте работы я внедрила простую панель отслеживания задач, которая сократила задержки поставок на пятнадцать процентов. Меня привлекает эта роль, потому что я люблю превращать хаотичные задачи в понятные планы. Я бы с удовольствием внесла свой вклад своей энергией и организованностью в вашу команду.',
    expectedPoints: [
      { labelRu: 'Кратко рассказать о своём опыте', keywords: ['experience', 'worked', 'work', 'years', 'role', 'position', 'team', 'managed', 'coordinated', 'project'], weight: 25 },
      { labelRu: 'Объяснить мотивацию именно к этой роли', keywords: ['interested', 'because', 'reason', 'motivat', 'passionate', 'excited', 'attracted', 'appeal', 'love'], weight: 25 },
      { labelRu: 'Добавить конкретный навык или результат', keywords: ['skill', 'organiz', 'communicat', 'result', 'improv', 'increas', 'reduc', 'achiev', '%', 'percent'], weight: 25 },
      { labelRu: 'Использовать логичную связку или связку про будущее', keywords: ['in my previous', 'currently', 'over the past', 'so', 'thats why', "that's why", 'looking forward', 'bring', 'contribute'], weight: 25 },
    ],
    vocabBank: [
      { word: 'responsible for', ru: 'отвечать за' },
      { word: 'cross-functional team', ru: 'кросс-функциональная команда' },
      { word: 'meet deadlines', ru: 'соблюдать сроки' },
      { word: 'strong organizational skills', ru: 'сильные организационные навыки' },
      { word: 'key achievements', ru: 'ключевые достижения' },
      { word: 'stakeholders', ru: 'заинтересованные стороны' },
    ],
    usefulPhrases: [
      { en: "Over the past few years, I've worked as...", ru: 'Последние несколько лет я работал(а) в роли…' },
      { en: 'What attracts me most to this role is...', ru: 'Больше всего в этой роли меня привлекает…' },
      { en: 'In my previous position, I was responsible for...', ru: 'На предыдущем месте работы я отвечал(а) за…' },
      { en: 'One achievement I am particularly proud of is...', ru: 'Одно из достижений, которым я особенно горжусь, — это…' },
      { en: 'I believe I can bring value to your team by...', ru: 'Я считаю, что могу принести пользу вашей команде благодаря…' },
    ],
    structureTipRu:
      'Схема «Present – Past – Fit»: 1) кто ты сейчас (1 фраза), 2) 2 фразы релевантного опыта с результатом, 3) почему эта вакансия и компания.',
    starters: [
      "Currently, I work as a...",
      "Over the past three years, I've gained experience in...",
      "What interests me most about this role is...",
      'In my last job, I successfully...',
    ],
    followUps: [
      {
        en: 'That sounds relevant. Can you walk me through one specific project you led from start to finish and tell me what result you delivered?',
        ru: 'Звучит по делу. Расскажите по шагам об одном конкретном проекте, который вы вели от начала до конца, и какой результат получили?',
        tags: ['experience', 'project', 'team'],
      },
      {
        en: 'Thanks for sharing that. Tell me about a time when a deadline was at risk because a colleague fell behind. What did you do?',
        ru: 'Спасибо. Вспомните случай, когда срок был под угрозой из-за коллеги, который отставал. Что вы сделали?',
        tags: ['deadline', 'problem', 'delay', 'challenge'],
      },
      {
        en: "Good example. Working with several departments isn't always smooth — how do you handle it when two stakeholders want completely different things?",
        ru: 'Хороший пример. Работа с несколькими отделами бывает непростой — как вы поступаете, когда два заказчика хотят совершенно разного?',
        tags: ['stakeholder', 'conflict', 'communicat', 'department'],
      },
      {
        en: "We're nearly at the end of this interview. What questions do you have for us about the role or the team?",
        ru: 'Мы почти закончили собеседование. Какие вопросы у вас есть к нам о должности или команде?',
        tags: ['question', 'role', 'team'],
      },
    ],
  },
  {
    id: 's02',
    num: 2,
    titleEn: 'Salary Negotiation',
    titleRu: 'Обсуждение зарплаты',
    category: 'HR',
    categoryRu: 'Карьера и HR',
    level: 'B2',
    minutes: 3,
    roleEmmaRu: 'HR-директор',
    roleUserRu: 'Кандидат, получивший предложение о работе',
    contextRu:
      'Тебе предложили позицию, но компенсационный пакет ещё обсуждается. Emma спрашивает о финансовых ожиданиях и приоритетах.',
    promptEn:
      "Congratulations, we really like your profile and we're excited about having you on the team. Before we make it official, I'd love to hear your salary expectations and what's most important to you in a package.",
    promptRu:
      'Поздравляю, нам очень понравилось ваше резюме и опыт, и мы будем рады видеть вас в команде. Прежде чем всё оформить, я бы хотела услышать ваши зарплатные ожидания и что для вас самое важное в пакете условий.',
    promptAudio: 'audio/lines/s02-open.mp3',
    modelAudio: 'audio/lines/s02-model.mp3',
    modelEn:
      "Thank you — I'm really excited about the offer and the chance to work with your team. Based on my experience in project management and the market range for this position, I'm targeting a base salary between sixty and sixty-eight thousand dollars. Benefits and opportunities to learn also matter a lot to me. I'd be very happy to find a package that feels fair and sustainable for both sides.",
    modelRu:
      'Спасибо — я действительно рад(а) предложению и возможности работать с вашей командой. Исходя из моего опыта в управлении проектами и рыночной вилки для этой позиции, я ориентируюсь на базовый оклад в диапазоне от шестидесяти до шестидесяти восьми тысяч долларов. Льготы и возможности для обучения тоже для меня очень важны. Я буду рад(а) найти такой пакет условий, который был бы справедливым и выгодным для обеих сторон.',
    expectedPoints: [
      { labelRu: 'Поблагодарить и выразить позитивное отношение', keywords: ['thank', 'excited', 'appreciate', 'glad', 'happy', 'pleased', 'honoured', 'honored'], weight: 20 },
      { labelRu: 'Назвать конкретную сумму или диапазон', keywords: ['thousand', 'dollars', 'dollar', 'euros', 'salary', 'k ', 'annual', 'base'], weight: 30 },
      { labelRu: 'Обосновать цифру опытом или рынком', keywords: ['based on', 'experience', 'market', 'range', 'benchmark', 'similar', 'skills', 'track record'], weight: 25 },
      { labelRu: 'Показать готовность к диалогу и интерес к другим льготам', keywords: ['flexible', 'negotiat', 'benefits', 'package', 'bonus', 'vacation', 'learning', 'open to', 'discuss'], weight: 25 },
    ],
    vocabBank: [
      { word: 'base salary', ru: 'базовый оклад' },
      { word: 'salary expectations', ru: 'зарплатные ожидания' },
      { word: 'benefits package', ru: 'пакет льгот' },
      { word: 'annual bonus', ru: 'годовой бонус' },
      { word: 'market range', ru: 'рыночная вилка' },
      { word: 'compensation', ru: 'компенсация' },
    ],
    usefulPhrases: [
      { en: "I'm targeting a base salary in the range of...", ru: 'Я ориентируюсь на базовый оклад в диапазоне…' },
      { en: 'Based on my experience and market rates...', ru: 'Исходя из моего опыта и рыночных ставок…' },
      { en: 'Could you tell me more about the bonus structure?', ru: 'Не могли бы вы рассказать подробнее о системе бонусов?' },
      { en: "I'm open to discussing a flexible package.", ru: 'Я открыт(а) к обсуждению гибкого пакета условий.' },
      { en: 'Is there room for negotiation on the base salary?', ru: 'Есть ли возможность обсудить базовый оклад?' },
    ],
    structureTipRu:
      '1) Благодарность без долгих оправданий → 2) конкретная вилка (не одна цифра!) → 3) короткое обоснование (опыт, рынок, ценность) → 4) интерес к льготам и гибкости.',
    starters: [
      "Thank you, I'm really excited about this opportunity.",
      'Based on my experience and market data,',
      "I'm looking for a total package around...",
      "What's most important to me besides base pay is...",
    ],
    followUps: [
      {
        en: 'I see where you are coming from, though the budget for this level is a bit tighter. How flexible is that number on your side?',
        ru: 'Понимаю вашу позицию, но бюджет на этот уровень немного ограничен. Насколько эта цифра гибкая с вашей стороны?',
        tags: ['budget', 'flexible', 'number', 'salary'],
      },
      {
        en: 'We could review a signing bonus instead of a higher base salary. What do you think about combining a slightly lower base with performance bonuses?',
        ru: 'Вместо повышенного оклада мы могли бы рассмотреть бонус при найме. Как вы относитесь к тому, чтобы совместить чуть меньший оклад с бонусами за результаты?',
        tags: ['bonus', 'base', 'package'],
      },
      {
        en: 'Good to know. Besides money, we can sometimes be flexible with extra vacation days or training budget. Does that sound interesting to you?',
        ru: 'Понятно. Помимо денег мы иногда можем предложить дополнительные дни отпуска или бюджет на обучение. Это было бы вам интересно?',
        tags: ['vacation', 'training', 'benefits', 'learning'],
      },
      {
        en: 'Thanks — I have a much clearer picture now. Before we speak to the finance director, when would you ideally like to start if we reach an agreement?',
        ru: 'Спасибо, теперь у меня гораздо более ясная картина. Прежде чем я поговорю с финансовым директором — когда бы вы в идеале хотели выйти на работу, если мы договоримся?',
        tags: ['start', 'notice', 'date'],
      },
    ],
  },
  {
    id: 's03',
    num: 3,
    titleEn: 'Team Meeting Update',
    titleRu: 'Отчёт на командной встрече',
    category: 'Meetings',
    categoryRu: 'Встречи и команда',
    level: 'B1',
    minutes: 3,
    roleEmmaRu: 'Руководитель встречи',
    roleUserRu: 'Участник команды, отчитывающийся по своему блоку',
    contextRu:
      'Идёт еженедельная встреча по проекту. До просмотра слайдов по бюджету Emma просит тебя коротко рассказать о статусе твоей части работы.',
    promptEn:
      'Morning everyone, thanks for making time. Before we look at the budget slides, could you give us a quick update on your part of the project? Where are things going well, and is anything blocking you?',
    promptRu:
      'Всем доброе утро, спасибо, что нашли время. Прежде чем перейти к слайдам по бюджету, не могли бы вы коротко рассказать, что происходит с вашей частью проекта? Что идёт хорошо и что вас сейчас тормозит?',
    promptAudio: 'audio/lines/s03-open.mp3',
    modelAudio: 'audio/lines/s03-model.mp3',
    modelEn:
      "Thanks, Emma. I'm responsible for the supplier onboarding part of the project. Good news first: we've already signed contracts with three out of five suppliers, so we're right on schedule there. The main blocker right now is waiting for legal approval on two standard contracts. I've flagged this to our legal team today and expect an answer by Thursday. With your support, we can still hit our deadline.",
    modelRu:
      'Спасибо, Эмма. Я отвечаю за блок подключения поставщиков в проекте. Сначала хорошие новости: мы уже подписали договоры с тремя поставщиками из пяти, поэтому здесь мы строго по графику. Главный барьер прямо сейчас — мы ждём юридического согласования двух стандартных контрактов. Я сегодня передал(а) это нашей юридической команде и ожидаю ответа к четвергу. С вашей поддержкой мы всё ещё успеваем к сроку.',
    expectedPoints: [
      { labelRu: 'Назвать свою зону ответственности', keywords: ['responsible', 'my part', 'my area', 'i manage', 'i handle', 'i am working on', "i'm working on", 'in charge'], weight: 20 },
      { labelRu: 'Что уже сделано или идёт хорошо', keywords: ['good', 'well', 'finished', 'completed', 'already', 'on track', 'on schedule', 'progress', 'done', 'signed', 'launched'], weight: 25 },
      { labelRu: 'Назвать проблему или блокер', keywords: ['block', 'issue', 'problem', 'delay', 'stuck', 'waiting', 'challenge', 'concern', 'risk', 'slowing'], weight: 30 },
      { labelRu: 'План действий или следующий шаг', keywords: ['next step', 'by friday', 'by monday', 'by thursday', 'plan to', 'going to', 'will', 'expect', 'until', 'follow up'], weight: 25 },
    ],
    vocabBank: [
      { word: 'give a quick update', ru: 'коротко проинформировать об статусе' },
      { word: 'on track', ru: 'идти по плану' },
      { word: 'behind schedule', ru: 'отставать от графика' },
      { word: 'main blocker', ru: 'основная блокирующая проблема' },
      { word: 'flag an issue', ru: 'обратить внимание на проблему' },
      { word: 'next steps', ru: 'следующие шаги' },
    ],
    usefulPhrases: [
      { en: "Here's a quick update on my part of the project.", ru: 'Вот короткий статус по моей части проекта.' },
      { en: 'Things are moving on schedule, except for...', ru: 'Всё идёт по графику, кроме…' },
      { en: 'The main blocker at the moment is...', ru: 'Главное препятствие сейчас — это…' },
      { en: 'To solve this, we plan to...', ru: 'Чтобы решить это, мы планируем…' },
      { en: "We're still aiming to finish by...", ru: 'Мы по-прежнему планируем закончить к…' },
    ],
    structureTipRu:
      'Формула хорошего статуса за 45 секунд: 1) Зона ответственности → 2) Сделано/хорошо → 3) Блокер/риск → 4) Следующий шаг и срок.',
    starters: [
      "On my part of the project, things are mostly...",
      "We've already managed to...",
      "One thing that's slowing us down right now is...",
      "My next step is to...",
    ],
    followUps: [
      {
        en: 'Thanks — helpful summary. You mentioned a blocker; what support do you need from me or from other people in this room to remove it?',
        ru: 'Спасибо, полезная сводка. Вы упомянули препятствие — какая поддержка от меня или других участников этой встречи нужна, чтобы устранить его?',
        tags: ['block', 'support', 'issue'],
      },
      {
        en: "Okay. If this risk isn't solved this week, how would it affect our final delivery date?",
        ru: 'Хорошо. Если этот риск не устранить на этой неделе, как это повлияет на финальную дату сдачи?',
        tags: ['risk', 'deadline', 'date', 'impact'],
      },
      {
        en: "Understood. What specific milestone do you commit to deliver by next Friday's meeting?",
        ru: 'Понял(а). Какой конкретный промежуточный результат вы обязуетесь показать к следующей пятнице?',
        tags: ['milestone', 'friday', 'deliver'],
      },
    ],
  },
  {
    id: 's04',
    num: 4,
    titleEn: 'Presentation & Budget Pushback',
    titleRu: 'Презентация и возражение по цене',
    category: 'Presentations',
    categoryRu: 'Презентации и продажи',
    level: 'B2',
    minutes: 3,
    roleEmmaRu: 'Скептично настроенный клиент',
    roleUserRu: 'Представитель компании после презентации',
    contextRu:
      'Ты только что презентовал(а) решение потенциальному клиенту. Клиенту нравится идея, но цена кажется ему слишком высокой.',
    promptEn:
      'Thank you for that presentation. Overall it sounds promising, but I have to be honest — your proposal is still above our budget. What would you say to convince us that the extra cost is worth it?',
    promptRu:
      'Спасибо за презентацию. В целом звучит многообещающе, но должен быть честным — ваше предложение всё ещё выше нашего бюджета. Что вы скажете, чтобы убедить нас, что дополнительные затраты того стоят?',
    promptAudio: 'audio/lines/s04-open.mp3',
    modelAudio: 'audio/lines/s04-model.mp3',
    modelEn:
      "That's a fair concern, thank you for raising it. Although our upfront price is higher, our solution helps you save on support costs and cuts manual work by about twenty percent. Most clients cover the difference within the first six months. I'd also be happy to discuss a phased rollout or flexible payment terms, so you can see real results without taking a big risk at the start.",
    modelRu:
      'Это вполне справедливое опасение, спасибо, что подняли этот вопрос. Хотя начальная цена у нас выше, наше решение помогает экономить на поддержке и сокращает ручную работу примерно на двадцать процентов. Большинство клиентов окупают разницу в течение первых шести месяцев. Я бы также с удовольствием обсудил(а) поэтапный запуск или гибкие условия оплаты, чтобы вы увидели реальный результат без большого риска на старте.',
    expectedPoints: [
      { labelRu: 'Признать и уважить возражение без спора', keywords: ['understand', 'fair', 'point', 'appreciate', 'concern', 'valid', 'thank', 'hear you'], weight: 20 },
      { labelRu: 'Показать ценность или выгоду (ROI, экономия, эффект)', keywords: ['value', 'save', 'return', 'roi', 'benefit', 'efficien', 'productivity', 'long-term', 'long term', 'pay back', 'payback', 'quality'], weight: 35 },
      { labelRu: 'Привести пример, цифру или факт', keywords: ['percent', '%', 'months', 'clients', 'example', 'typically', 'case', 'proven', 'data'], weight: 20 },
      { labelRu: 'Предложить вариант компромисса или следующий шаг', keywords: ['option', 'phase', 'package', 'payment', 'trial', 'pilot', 'terms', 'alternative', 'flexible', 'step'], weight: 25 },
    ],
    vocabBank: [
      { word: 'return on investment (ROI)', ru: 'окупаемость инвестиций' },
      { word: 'worth the investment', ru: 'оправдывает вложения' },
      { word: 'long-term savings', ru: 'долгосрочная экономия' },
      { word: 'phased rollout', ru: 'поэтапный запуск' },
      { word: 'cost-effective', ru: 'экономически выгодный' },
      { word: 'value for money', ru: 'соотношение цены и качества' },
    ],
    usefulPhrases: [
      { en: "That's a very fair point, and I understand your concern.", ru: 'Это очень справедливое замечание, и я понимаю ваше опасение.' },
      { en: 'While the initial price is higher, look at the long-term impact.', ru: 'Несмотря на то что начальная цена выше, посмотрите на долгосрочный эффект.' },
      { en: 'On average, our clients see a return within...', ru: 'В среднем наши клиенты окупают затраты в течение…' },
      { en: 'We could also look at a scaled-down version to fit your budget.', ru: 'Мы также могли бы рассмотреть урезанную версию под ваш бюджет.' },
      { en: 'Would a phased payment plan help on your side?', ru: 'Помог бы вам поэтапный план оплаты?' },
    ],
    structureTipRu:
      'Не начинай со скидки! Используй FEEL–VALUE–OPTION: 1) Понимаю («Fair point…») → 2) Ценность/окупаемость с цифрой → 3) Предложи формат (пилот, фазы, пакет).',
    starters: [
      "That's a fair point, and budget is important.",
      'What matters here is the value over the next...',
      'For example, companies similar to yours...',
      'Would it help if we...',
    ],
    followUps: [
      {
        en: 'I like the ROI argument, but what makes your numbers realistic? Do you have a real case study from a client similar to us?',
        ru: 'Мне нравится аргумент про окупаемость, но почему вашим цифрам стоит верить? У вас есть реальный кейс клиента, похожего на нас?',
        tags: ['roi', 'numbers', 'percent', 'value'],
      },
      {
        en: "Even so, my finance team won't approve a big payment upfront. How would payment terms work in practice?",
        ru: 'Даже если так, мой финансовый отдел не утвердит крупный платёж сразу. Как бы выглядели условия оплаты на практике?',
        tags: ['payment', 'terms', 'upfront', 'phased'],
      },
      {
        en: 'Okay, suppose we like your team but can only approve seventy percent of this budget. What could you give us for that amount?',
        ru: 'Ладно, предположим, нам нравится ваше решение, но мы можем утвердить только семьдесят процентов этого бюджета. Что вы можете нам предложить за такую сумму?',
        tags: ['percent', 'scope', 'package', 'option'],
      },
    ],
  },
  {
    id: 's05',
    num: 5,
    titleEn: 'Handling an Angry Client',
    titleRu: 'Работа с недовольным клиентом',
    category: 'Customer Care',
    categoryRu: 'Клиентский сервис',
    level: 'B1',
    minutes: 3,
    roleEmmaRu: 'Разгневанный клиент BrightStone Retail',
    roleUserRu: 'Менеджер по клиентской поддержке',
    contextRu:
      'Клиент звонит напрямую: заказ должен был прийти вчера, складская команда клиента простаивает и теряет деньги. Ты отвечаешь за решение ситуации.',
    promptEn:
      "Hi, this is Emma calling from BrightStone Retail. Honestly, I'm quite frustrated — our order was supposed to arrive yesterday, and my warehouse team is still waiting. Can you tell me exactly what happened and when it will arrive?",
    promptRu:
      'Здравствуйте, это Эмма из BrightStone Retail. Честно говоря, я очень недовольна — наш заказ должен был прийти вчера, а моя команда на складе всё ещё ждёт. Можете точно сказать, что произошло и когда придёт заказ?',
    promptAudio: 'audio/lines/s05-open.mp3',
    modelAudio: 'audio/lines/s05-model.mp3',
    modelEn:
      "I'm very sorry about this delay — I completely understand why you're frustrated, especially with your warehouse team waiting. Let me take ownership right now. I've just contacted our logistics partner, and your shipment is already on the truck for priority delivery tomorrow morning by ten a.m. I'll also send you the tracking link within ten minutes and personally confirm delivery. To prevent this next time, we'll review our dispatch checks.",
    modelRu:
      'Мне очень жаль из-за этой задержки — я полностью понимаю ваше недовольство, особенно когда ваша команда на складе простаивает. Я беру ответственность на себя прямо сейчас. Я только что связалась с нашим логистическим партнёром: ваш груз уже в машине и будет доставлен в приоритетном порядке завтра утром к десяти часам. В течение десяти минут я также пришлю вам трек-номер и лично подтвержу доставку. Чтобы этого больше не повторилось, мы проверим процедуру отправки на складе.',
    expectedPoints: [
      { labelRu: 'Искренне извиниться и признать эмоции клиента', keywords: ['sorry', 'apologize', 'apologise', 'understand', 'frustrat', 'upset', 'disappoint', 'inconvenience'], weight: 25 },
      { labelRu: 'Дать конкретное объяснение (не отмахнуться)', keywords: ['happened', 'because', 'due to', 'issue with', 'carrier', 'customs', 'warehouse', 'shipment', 'mistake', 'error', 'cause'], weight: 20 },
      { labelRu: 'Назвать точное время/срок поставки', keywords: ['arrive', 'delivery', 'deliver', 'tomorrow', 'today', 'by ', 'o\'clock', 'a.m', 'p.m', 'morning', 'hours', 'days'], weight: 30 },
      { labelRu: 'Взять ответственность и назвать следующий шаг или компенсацию', keywords: ['i will', "i'll", 'i have contacted', 'tracking', 'personally', 'follow up', 'refund', 'discount', 'compensat', 'priority', 'make sure'], weight: 25 },
    ],
    vocabBank: [
      { word: 'sincere apologies', ru: 'искренние извинения' },
      { word: 'shipment delay', ru: 'задержка поставки' },
      { word: 'tracking number / link', ru: 'трек-номер / ссылка отслеживания' },
      { word: 'take ownership', ru: 'взять ответственность на себя' },
      { word: 'priority delivery', ru: 'приоритетная доставка' },
      { word: 'prevent recurrence', ru: 'предотвратить повторение' },
    ],
    usefulPhrases: [
      { en: 'I am really sorry for the delay and the inconvenience caused.', ru: 'Прошу меня простить за задержку и вызванные неудобства.' },
      { en: 'I completely understand why you are frustrated.', ru: 'Я полностью понимаю ваше недовольство.' },
      { en: 'Here is exactly what happened on our side.', ru: 'Вот точно что произошло с нашей стороны.' },
      { en: 'The shipment is scheduled to arrive...', ru: 'Поставка запланирована к прибытию…' },
      { en: 'I will personally update you by [time].', ru: 'Я лично сообщу вам новости к [время].' },
    ],
    structureTipRu:
      'Алгоритм CALM для конфликтного звонка: C — Calm empathy (Извини + понимаю) → A — Action now (Что делаю сейчас) → L — Lead time (Точный новый срок) → M — Measures (Как проверим и предотвратим).',
    starters: [
      "Emma, I'm really sorry about this — I can hear how frustrating this is.",
      "Here's what happened on our side:",
      "Right now I'm arranging...",
      "You can expect delivery...",
    ],
    followUps: [
      {
        en: 'Tomorrow at ten is late for us — I have a client order to ship from that stock tomorrow morning! Is there any faster option?',
        ru: 'Завтра к десяти для нас поздно — мне нужно отгрузить этот товар своему клиенту завтра утром! Есть ли вариант быстрее?',
        tags: ['faster', 'tomorrow', 'urgent', 'client'],
      },
      {
        en: 'And what about compensation? This delay is already costing my business money.',
        ru: 'А как насчёт компенсации? Эта задержка уже приносит убытки моему бизнесу.',
        tags: ['compensation', 'money', 'refund', 'discount'],
      },
      {
        en: "Alright. Can I trust that this won't happen again with our next order next week?",
        ru: 'Ладно. Могу ли я рассчитывать, что с нашим следующим заказом на следующей неделе этого не повторится?',
        tags: ['prevent', 'next', 'again', 'guarantee'],
      },
    ],
  },
  {
    id: 's06',
    num: 6,
    titleEn: 'Negotiating Price & Terms',
    titleRu: 'Переговоры о цене и условиях',
    category: 'Negotiation',
    categoryRu: 'Переговоры',
    level: 'B2',
    minutes: 3,
    roleEmmaRu: 'Закупщик сети магазинов',
    roleUserRu: 'Поставщик товаров / B2B-продажник',
    contextRu:
      'Emma закупает товары для сети. Цена $28 за единицу ей кажется высокой. Она спрашивает скидку при увеличении объёма закупки и отсрочку платежа.',
    promptEn:
      'Thanks for sending over the revised proposal. Your quality looks good, but twenty-eight dollars per unit is higher than we can approve. If we increase our order volume, what kind of discount and payment terms could you offer?',
    promptRu:
      'Спасибо за обновлённое коммерческое предложение. Качество у вас хорошее, но двадцать восемь долларов за единицу — это выше, чем мы можем согласовать. Если мы увеличим объём закупки, какую скидку и условия оплаты вы сможете нам предложить?',
    promptAudio: 'audio/lines/s06-open.mp3',
    modelAudio: 'audio/lines/s06-model.mp3',
    modelEn:
      "Thank you for your feedback, and I'm glad the quality meets your expectations. If you increase your order volume by thirty percent, we can bring the price down to twenty-five dollars per unit. On payment terms, we can extend payment from fourteen to thirty days after delivery. Would that combination work for your finance team and help us move forward with the contract?",
    modelRu:
      'Спасибо за ваш отзыв, и я рад(а), что качество соответствует вашим ожиданиям. Если вы увеличите объём заказа на тридцать процентов, мы можем снизить цену до двадцати пяти долларов за единицу. Что касается условий оплаты, мы можем увеличить срок оплаты с четырнадцати до тридцати дней после доставки. Подошла бы вам такая комбинация, чтобы ваша финансовая команда согласовала её и мы смогли двигаться к подписанию договора?',
    expectedPoints: [
      { labelRu: 'Указать скидку в % или новую цену в долларах', keywords: ['percent', '%', 'discount', 'dollars', 'price', 'reduc', 'bring down', 'off'], weight: 30 },
      { labelRu: 'Привязать скидку к объёму заказа', keywords: ['order volume', 'volume', 'order', 'units', 'commit', 'minimum', 'quantity', 'if you', 'increase'], weight: 25 },
      { labelRu: 'Упомянуть условия оплаты (сроки, отсрочка)', keywords: ['payment', 'days', 'net', 'terms', 'invoice', 'upfront', 'deposit', 'thirty', 'sixty', 'forty-five', '45', '30', '60'], weight: 25 },
      { labelRu: 'Завершить вопросом или предложением о следующем шаге', keywords: ['would that', 'how does that', 'does that work', 'shall we', 'could we', 'if we', 'deal', 'agreement'], weight: 20 },
    ],
    vocabBank: [
      { word: 'order volume', ru: 'объём заказа' },
      { word: 'bulk discount', ru: 'скидка за объём' },
      { word: 'payment terms', ru: 'условия оплаты' },
      { word: 'thirty days net', ru: 'оплата в течение 30 дней' },
      { word: 'unit price', ru: 'цена за единицу' },
      { word: 'meet halfway', ru: 'пойти навстречу / пойти на компромисс' },
    ],
    usefulPhrases: [
      { en: 'If you commit to ordering... units per quarter, we can offer...', ru: 'Если вы готовы заказывать … единиц в квартал, мы можем предложить…' },
      { en: 'That would bring the unit price down to...', ru: 'Это снизит цену за единицу до…' },
      { en: 'In terms of payment, we could offer net thirty.', ru: 'В плане оплаты мы могли бы предложить отсрочку 30 дней.' },
      { en: 'Can we meet somewhere in the middle?', ru: 'Можем ли мы встретиться посередине?' },
      { en: 'As a trade-off, could you...', ru: 'В обмен на это могли бы вы…' },
    ],
    structureTipRu:
      'В переговорах ничего не давай просто так — используй обмен («If you…, then we…»). Скидка ↔ объём; отсрочка платежа ↔ предоплата или срок контракта.',
    starters: [
      'Thanks for sharing your target, Emma.',
      'If we increase our order to...,',
      'In exchange for that volume, we could offer...',
      'Would you be open to...',
    ],
    followUps: [
      {
        en: 'The discount helps, but thirty days net is too short for our cash flow. We normally pay suppliers after sixty days. Can you do net sixty?',
        ru: 'Скидка хорошо, но тридцати дней для нашего денежного потока мало. Обычно мы платим поставщикам через шестьдесят дней. Можете сделать 60 дней?',
        tags: ['payment', 'sixty', 'terms', 'days'],
      },
      {
        en: 'What happens if our order volume drops next quarter because demand slows down? Will there be penalties?',
        ru: 'Что будет, если наш объём заказа упадёт в следующем квартале из-за снижения спроса? Будут ли штрафы?',
        tags: ['volume', 'penalty', 'flexible', 'quarter'],
      },
      {
        en: "Okay, I think we're close to a deal. Before I sign, can you summarize the terms you've just agreed to?",
        ru: 'Хорошо, я думаю, мы близки к сделке. Перед тем как я подпишу, можете кратко суммировать условия, с которыми вы только что согласились?',
        tags: ['summarize', 'deal', 'agree'],
      },
    ],
  },
  {
    id: 's07',
    num: 7,
    titleEn: 'Networking at a Conference',
    titleRu: 'Small talk на конференции',
    category: 'Networking',
    categoryRu: 'Нетворкинг',
    level: 'A2',
    minutes: 2,
    roleEmmaRu: 'Участница конференции, Business Development',
    roleUserRu: 'Участник деловой конференции',
    contextRu:
      'Ты стоишь с кофе в перерыве большой отраслевой конференции. Незнакомая женщина подходит познакомиться — начни дружелюбный деловой small talk.',
    promptEn:
      "Hi, I don't think we've met yet — I'm Emma, I work in business development for a logistics company. Is this your first time at this conference? What brought you here today?",
    promptRu:
      'Привет, кажется, мы ещё не знакомы — я Эмма, работаю в отделе развития бизнеса логистической компании. Ты в первый раз на этой конференции? Что привело тебя сюда сегодня?',
    promptAudio: 'audio/lines/s07-open.mp3',
    modelAudio: 'audio/lines/s07-model.mp3',
    modelEn:
      "Yes, this is my first time here, and I'm really enjoying the energy. I work in export sales for a food manufacturing company back home. I came to learn about new logistics solutions and, honestly, to meet people from international markets. I noticed on the agenda there's a panel about sustainable supply chains later — would you be interested in sitting together or grabbing a coffee after this session?",
    modelRu:
      'Да, я здесь в первый раз, и мне очень нравится эта атмосфера. Я работаю в отделе экспортных продаж в компании — производителе продуктов питания у себя на родине. Я пришла сюда узнать о новых логистических решениях и, честно говоря, познакомиться с людьми с международных рынков. Я заметила в программе, что позже будет панельная дискуссия об устойчивых цепочках поставок — может, посидим вместе или выпьем кофе после этой сессии?',
    expectedPoints: [
      { labelRu: 'Поздороваться и дружелюбно представиться', keywords: ['hi', 'hello', 'nice to meet', 'pleasure', 'my name', "i'm", 'i am', 'great to meet'], weight: 25 },
      { labelRu: 'Рассказать о своей работе или компании', keywords: ['work', 'company', 'team', 'job', 'business', 'manager', 'sales', 'marketing', 'industry', 'startup'], weight: 25 },
      { labelRu: 'Ответить, почему пришёл на конференцию', keywords: ['came', 'here', 'because', 'learn', 'network', 'meet', 'looking for', 'interested', 'goal', 'topic'], weight: 30 },
      { labelRu: 'Задать встречный вопрос Emma (важно для диалога!)', keywords: ['?'], weight: 20 },
    ],
    vocabBank: [
      { word: 'network with peers', ru: 'общаться с коллегами по отрасли' },
      { word: 'what brought you here?', ru: 'что привело вас сюда?' },
      { word: 'industry trends', ru: 'отраслевые тренды' },
      { word: 'panel discussion', ru: 'панельная дискуссия' },
      { word: 'keep in touch', ru: 'поддерживать связь' },
      { word: 'swap contacts', ru: 'обменяться контактами' },
    ],
    usefulPhrases: [
      { en: 'Nice to meet you, Emma! My name is...', ru: 'Приятно познакомиться, Эмма! Меня зовут…' },
      { en: 'I work for a company that...', ru: 'Я работаю в компании, которая…' },
      { en: "I'm here to learn more about...", ru: 'Я здесь, чтобы узнать больше о…' },
      { en: 'How about you — which sessions have you enjoyed so far?', ru: 'А ты как — какие сессии тебе больше всего понравились?' },
      { en: 'Would you like to connect on LinkedIn?', ru: 'Хочешь связаться в LinkedIn?' },
    ],
    structureTipRu:
      'Small talk — это пинг-понг: Ответ о себе (2 фразы) + встречный вопрос собеседнику (1 вопрос с ?). Не превращай беседу в монолог!',
    starters: [
      'Nice to meet you too, Emma! My name is...',
      'Actually, I work in...',
      "I came here because...",
      'And what about you — have you been to this event before?',
    ],
    followUps: [
      {
        en: "Interesting! So what project or challenge is keeping you busiest at work right now?",
        ru: 'Интересно! А над каким проектом или задачей ты сейчас больше всего работаешь?',
        tags: ['work', 'project', 'company'],
      },
      {
        en: "I heard the keynote speaker this morning talking about AI in logistics. Did you catch that talk, and what did you think of it?",
        ru: 'Я слышала, что спикер утренней сессии рассказывал про ИИ в логистике. Ты был на этом выступлении и что думаешь об этом?',
        tags: ['keynote', 'ai', 'session', 'think'],
      },
      {
        en: "I'd love to stay in touch and continue this conversation after the event. What's the best way to reach you?",
        ru: 'Я бы с радостью осталась на связи и продолжила разговор после мероприятия. Как лучше с тобой связаться?',
        tags: ['contact', 'linkedin', 'email', 'touch'],
      },
    ],
  },
  {
    id: 's08',
    num: 8,
    titleEn: 'Giving Constructive Feedback',
    titleRu: 'Обратная связь коллеге',
    category: 'Management',
    categoryRu: 'Управление и обратная связь',
    level: 'B2',
    minutes: 3,
    roleEmmaRu: 'Дизайнер в твоей команде',
    roleUserRu: 'Руководитель команды (Team Lead)',
    contextRu:
      'Клиентская презентация в пятницу ушла с ошибками форматирования. Emma — дизайнер, которая её верстала — признаёт, что перегружена. Твоя задача как лидера — дать конструктивную обратную связь.',
    promptEn:
      'Hi, thanks for finding time to talk. I know the client presentation went out with a couple of formatting errors last Friday. I\'ve been a bit overloaded lately — so, what did you want to discuss with me?',
    promptRu:
      'Привет, спасибо, что нашла время поговорить. Я знаю, что клиентская презентация ушла в пятницу с парой ошибок в оформлении. Последнее время я была немного перегружена — так что, что ты хотел(а) со мной обсудить?',
    promptAudio: 'audio/lines/s08-open.mp3',
    modelAudio: 'audio/lines/s08-model.mp3',
    modelEn:
      "Thanks for being open to talking about this. First, I really value your creativity — the slides you designed for the last pitch looked great. At the same time, the formatting mistakes in Friday's presentation made us look less prepared in front of the client. I know you've had a heavy workload lately, so let's look at what caused the overload. Could we agree on earlier draft deadlines and a quick quality check before client meetings?",
    modelRu:
      'Спасибо, что готова поговорить об этом. Во-первых, я очень ценю твоё творческое мышление — слайды, которые ты сделала для последней презентации, выглядели отлично. Вместе с тем ошибки в оформлении пятничной презентации заставили нас выглядеть менее подготовленными перед клиентом. Я знаю, что у тебя последнее время была большая нагрузка, поэтому давай посмотрим, из-за чего возникла перегрузка. Можем ли мы договориться о более ранних сроках первого черновика и быстрой проверке перед клиентскими встречами?',
    expectedPoints: [
      { labelRu: 'Начать с позитива или признания сильных сторон', keywords: ['value', 'appreciate', 'good job', 'strength', 'creative', 'talent', 'well', 'great', 'recognize', 'hard work'], weight: 20 },
      { labelRu: 'Конкретно назвать проблему/поведение (не личность!)', keywords: ['format', 'mistake', 'errors', 'slides', 'presentation', 'deadline', 'typos', 'friday', 'details'], weight: 30 },
      { labelRu: 'Объяснить влияние на команду/клиента', keywords: ['impact', 'client', 'look', 'professional', 'effect', 'because', 'trust', 'reputation', 'impression'], weight: 25 },
      { labelRu: 'Предложить совместное решение и спросить её мнение', keywords: ['how can we', 'could we', 'together', 'plan', 'support', 'deadlines', 'process', 'agree', 'what do you think', 'suggest'], weight: 25 },
    ],
    vocabBank: [
      { word: 'constructive feedback', ru: 'конструктивная обратная связь' },
      { word: 'room for improvement', ru: 'что можно улучшить' },
      { word: 'workload', ru: 'рабочая нагрузка' },
      { word: 'quality check', ru: 'проверка качества' },
      { word: 'earlier milestone', ru: 'более ранний промежуточный срок' },
      { word: 'my door is open', ru: 'я открыт(а) для обсуждения' },
    ],
    usefulPhrases: [
      { en: 'First of all, I really appreciate how...', ru: 'Прежде всего, я очень ценю, как ты…' },
      { en: 'One thing we could improve is...', ru: 'Одна вещь, которую мы могли бы улучшить, — это…' },
      { en: 'The impact this had was...', ru: 'Это привело к такому результату / повлияло так: …' },
      { en: 'How do you see it from your side?', ru: 'Как ты сам(а) видишь ситуацию со своей стороны?' },
      { en: 'What support would make this easier next time?', ru: 'Какая поддержка помогла бы справиться с этим в следующий раз легче?' },
    ],
    structureTipRu:
      'Модель SBI + Question: Situation (В пятничной презентации…) → Behavior (были ошибки в…) → Impact (клиент заметил, выглядело неподготовленно) → Support + Question (Как тебе помочь? Какие сроки на черновик поставим?).',
    starters: [
      "First, I really value your work on...",
      "At the same time, what happened with...",
      'For the client, this meant...',
      'What can we change in the process so that...',
    ],
    followUps: [
      {
        en: "I understand your point. Honestly, I was working on three projects at once, and I got the final numbers only two hours before the meeting. That's why I rushed.",
        ru: 'Я понимаю, что ты говоришь. Если честно, я работала сразу над тремя проектами, а финальные цифры получила только за два часа до встречи. Поэтому и торопилась.',
        tags: ['workload', 'deadline', 'three', 'time'],
      },
      {
        en: 'Yes, earlier drafts would help a lot. But how will we handle it when urgent requests come in at the very last minute?',
        ru: 'Да, более ранние черновики сильно помогли бы. Но как мы будем поступать, когда срочные запросы приходят буквально в последний момент?',
        tags: ['urgent', 'draft', 'process', 'last minute'],
      },
      {
        en: "Okay, thank you for explaining it calmly and giving me specific steps. I feel much better about fixing this.",
        ru: 'Хорошо, спасибо за спокойное объяснение и конкретные шаги. Я чувствую себя гораздо увереннее, что мы это исправим.',
        tags: ['agree', 'thanks', 'next'],
      },
    ],
  },
  {
    id: 's09',
    num: 9,
    titleEn: 'Managing a Delayed Project',
    titleRu: 'Договориться с заказчиком о сдвиге сроков',
    category: 'Project Management',
    categoryRu: 'Управление проектами',
    level: 'B2',
    minutes: 3,
    roleEmmaRu: 'Заказчик / представитель руководящего комитета',
    roleUserRu: 'Руководитель проекта (Project Manager)',
    contextRu:
      'Проект отстаёт на три недели. Завтра заседает руководящий комитет, который ждёт чёткую дату запуска. Emma звонит, чтобы узнать реальные сроки и план спасения.',
    promptEn:
      "Hi, thanks for calling back. The steering committee meets tomorrow morning and they expect a firm launch date. Right now we're three weeks behind schedule — what is the realistic timeline, and how are you going to get us back on track?",
    promptRu:
      'Привет, спасибо, что перезвонила. Руководящий комитет собирается завтра утром, и они ждут твёрдую дату запуска. Прямо сейчас мы на три недели отстаём от графика — какой реальный срок вы видите и как собираетесь вернуть нас в график?',
    promptAudio: 'audio/lines/s09-open.mp3',
    modelAudio: 'audio/lines/s09-model.mp3',
    modelEn:
      "I understand why the committee needs a firm date, and I want to be realistic with you. Based on testing this week, we can launch on October the fifteenth instead of September the twenty-fourth — that's a delay of three weeks, plus a one-week buffer. To keep that date, we're moving two developers from lower-priority tasks and doing daily checks. I'd like to give you a clear progress report every Friday until launch.",
    modelRu:
      'Я понимаю, почему комитету нужна чёткая дата, и хочу быть с вами реалистичной. Судя по тестированию этой недели, мы сможем запустить проект пятнадцатого октября вместо двадцать четвёртого сентября — это задержка на три недели плюс недельный запас. Чтобы удержать эту дату, мы переносим двух разработчиков с задач меньшего приоритета и делаем ежедневные проверки. Я хотела бы давать вам чёткий отчёт о прогрессе каждую пятницу до самого запуска.',
    expectedPoints: [
      { labelRu: 'Чёткое предложение новой даты или срока', keywords: ['launch', 'date', 'week', 'monday', 'friday', 'october', 'november', 'december', 'by ', 'weeks', 'days', 'timeline'], weight: 25 },
      { labelRu: 'Объяснение реальной причины задержки', keywords: ['because', 'delay', 'testing', 'integration', 'supplier', 'technical', 'reason', 'caused', 'hold-up', 'bottleneck'], weight: 20 },
      { labelRu: 'План действий: как вернуть проект в график', keywords: ['plan', 'extra', 'move', 'resource', 'prioritize', 'prioritise', 'daily', 'scope', 'phase', 'overtime', 'add', 'focus', 'back on track'], weight: 30 },
      { labelRu: 'Контроль рисков и регулярная коммуникация', keywords: ['risk', 'update', 'report', 'buffer', 'mitigat', 'monitor', 'every', 'milestone', 'check'], weight: 25 },
    ],
    vocabBank: [
      { word: 'steering committee', ru: 'руководящий комитет' },
      { word: 'firm launch date', ru: 'твёрдая дата запуска' },
      { word: 'three weeks behind schedule', ru: 'на три недели позади графика' },
      { word: 'mitigation plan', ru: 'план минимизации рисков' },
      { word: 'buffer time', ru: 'временной запас' },
      { word: 'reallocate resources', ru: 'перераспределить ресурсы' },
    ],
    usefulPhrases: [
      { en: 'Here is a realistic timeline based on current progress.', ru: 'Вот реалистичный срок, исходя из текущего прогресса.' },
      { en: 'To get back on track, we are going to...', ru: 'Чтобы вернуться к графику, мы собираемся…' },
      { en: 'We can recover two weeks by...', ru: 'Мы можем выиграть две недели, если…' },
      { en: 'You will get a short progress update from me every...', ru: 'Вы будете получать короткий отчёт от меня каждый…' },
      { en: 'To manage the risk, we have built in a buffer of...', ru: 'Для страховки рисков мы заложили запас в…' },
    ],
    structureTipRu:
      'Не обещай невозможного — дай реалистичную дату + план восстановления из 2–3 конкретных шагов + регулярные контрольные точки для заказчика.',
    starters: [
      "You're right to push for a clear date. Based on where we are now,",
      'The main reason we slipped by three weeks is...',
      'Here is how we recover time:',
      'To make sure this stays visible, I will...',
    ],
    followUps: [
      {
        en: 'Why didn\'t you warn us about this three weeks ago? It looks like poor risk management.',
        ru: 'Почему вы не предупредили нас об этом три недели назад? Это выглядит как плохое управление рисками.',
        tags: ['warn', 'why', 'risk', 'blame'],
      },
      {
        en: 'Okay. Is October 15 fixed, or can you shorten it to three days earlier if we cut one minor feature from this release?',
        ru: 'Хорошо. Эта дата фиксирована или вы сможете сдвинуть её на три дня раньше, если мы уберём одну небольшую функцию из этого релиза?',
        tags: ['date', 'feature', 'scope', 'earlier'],
      },
      {
        en: 'Fair enough. What do you need from me today to make sure the committee backs your recovery plan?',
        ru: 'Справедливо. Что тебе нужно от меня сегодня, чтобы убедить комитет поддержать твой план восстановления?',
        tags: ['need', 'support', 'committee'],
      },
    ],
  },
  {
    id: 's10',
    num: 10,
    titleEn: 'Pitching an Idea to Management',
    titleRu: 'Питч идеи руководству',
    category: 'Presentations',
    categoryRu: 'Презентации и продажи',
    level: 'C1',
    minutes: 3,
    roleEmmaRu: 'Коммерческий директор',
    roleUserRu: 'Руководитель направления, предлагающий проект',
    contextRu:
      'У тебя есть пять минут повестки на совещании топ-менеджмента. Нужно коротко продать идею: что это, какую проблему бизнеса решает и что требуется для старта.',
    promptEn:
      "Welcome, thanks for joining. You have five minutes on the agenda today, so let's get straight to it. What is your proposal, what problem does it solve for the business, and what do you need from us to get started?",
    promptRu:
      'Добро пожаловать, спасибо, что присоединились. У вас пять минут в повестке сегодня, поэтому перейдём сразу к делу. В чём ваше предложение, какую проблему бизнеса оно решает и что вам нужно от нас, чтобы начать?',
    promptAudio: 'audio/lines/s10-open.mp3',
    modelAudio: 'audio/lines/s10-model.mp3',
    modelEn:
      'Thanks for the opportunity. We propose building a simple client self-service portal for our support department. Right now, my team spends nearly thirty percent of our week answering the same routine status questions by email. A portal would free up about twelve hours per person each month and make customers happier. To start a three-month pilot, we need a small budget of eight thousand dollars and two developers part-time. Could we approve a pilot next month?',
    modelRu:
      'Спасибо за возможность выступить. Мы предлагаем создать простой клиентский портал самообслуживания для нашей службы поддержки. Прямо сейчас моя команда тратит почти тридцать процентов рабочей недели на ответы по электронной почте на одни и те же рутинные вопросы о статусе. Портал освободил бы примерно двенадцать часов в месяц у каждого сотрудника и повысил бы удовлетворённость клиентов. Для запуска трёхмесячного пилота нам нужен небольшой бюджет в восемь тысяч долларов и два разработчика на частичную занятость. Могли бы мы утвердить пилот в следующем месяце?',
    expectedPoints: [
      { labelRu: 'Чёткая суть предложения в 1–2 предложениях', keywords: ['propose', 'proposal', 'suggest', 'idea', 'pitch', 'introduce', 'launch', 'build', 'create', 'implement', 'we need to'], weight: 25 },
      { labelRu: 'Проблема бизнеса и её стоимость/размер', keywords: ['problem', 'currently', 'right now', 'waste', 'hours', 'cost', 'inefficien', 'customers', 'struggle', 'manual', 'lose'], weight: 30 },
      { labelRu: 'Измеримая выгода (цифры, экономия, эффект)', keywords: ['save', 'increase', 'reduce', 'percent', '%', 'benefit', 'impact', 'revenue', 'profit', 'faster', 'improve', 'return'], weight: 25 },
      { labelRu: 'Чёткий запрос ресурсов / призыв к действию (Ask)', keywords: ['need', 'budget', 'people', 'team', 'ask', 'approve', 'support', 'month', 'pilot', 'resource', 'decision', 'could we', 'can we'], weight: 20 },
    ],
    vocabBank: [
      { word: 'business case', ru: 'обоснование целесообразности проекта' },
      { word: 'pain point', ru: 'болевая точка (проблема клиента)' },
      { word: 'bottom line', ru: 'чистая прибыль / итоговый финансовый результат' },
      { word: 'proof of concept / pilot', ru: 'проверка концепции / пилотный проект' },
      { word: 'ROI within six months', ru: 'окупаемость за шесть месяцев' },
      { word: 'decision-makers', ru: 'лица, принимающие решения' },
    ],
    usefulPhrases: [
      { en: 'In one sentence, our proposal is...', ru: 'Одним предложением: наше предложение — это…' },
      { en: 'Today, our biggest bottleneck is...', ru: 'Сегодня наш главный узкий участок — это…' },
      { en: 'Solving this would translate into...', ru: 'Решение этой проблемы превратится в…' },
      { en: 'My specific ask today is...', ru: 'Моя конкретная просьба сегодня — это…' },
      { en: 'If we approve this today, we can start by...', ru: 'Если мы утвердим это сегодня, мы сможем начать с…' },
    ],
    structureTipRu:
      'Формула Executive Pitch «Problem – Solution – Impact – Ask»: 1) Проблема в цифрах → 2) Решение простыми словами → 3) Выгода для P&L (прибыль/затраты/время) → 4) Точный запрос на решение сегодня.',
    starters: [
      'My proposal in one sentence is...',
      'Right now, the business loses...',
      'The upside for us would be...',
      'To test this safely, we only need...',
    ],
    followUps: [
      {
        en: 'Give me a realistic estimate of the return on investment. How many months until this pays for itself?',
        ru: 'Дай реалистичную оценку возврата инвестиций. Через сколько месяцев это окупится?',
        tags: ['roi', 'months', 'cost', 'budget', 'revenue'],
      },
      {
        en: "What is the biggest risk if this pilot fails, and how will you make sure it doesn't hurt daily operations?",
        ru: 'Какой самый большой риск, если пилот не сработает, и как ты обеспечишь, чтобы он не помешал текущей работе?',
        tags: ['risk', 'pilot', 'fail', 'operations'],
      },
      {
        en: 'I like the plan overall. Suppose I give you half of the budget you asked for — what can you still deliver?',
        ru: 'В целом мне нравится план. Предположим, я выделю половину бюджета, который ты просил, — что ты всё равно сможешь сделать?',
        tags: ['half', 'budget', 'scope', 'option'],
      },
    ],
  },
];

export const STUDIO_SHADOWING_STARTERS: { en: string; ru: string; audio?: string }[] = [
  { en: 'What brings you here today?', ru: 'Что привело вас сюда сегодня?', audio: undefined },
  { en: 'Could you give us a quick update?', ru: 'Не могли бы вы дать короткую сводку?', audio: undefined },
  { en: 'Let me give you the background.', ru: 'Позвольте пояснить предысторию.', audio: undefined },
  { en: 'I see your point about the budget.', ru: 'Я понимаю вашу позицию относительно бюджета.', audio: undefined },
  { en: 'Would that work for your team?', ru: 'Это подошло бы вашей команде?', audio: undefined },
  { en: 'Here is a realistic timeline.', ru: 'Вот реалистичный график.', audio: undefined },
];
