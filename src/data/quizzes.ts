import type { CEFRLevel, QuizDeck, QuizQuestion } from '../types';

type Topic = NonNullable<QuizQuestion['topic']>;
type Skill = QuizQuestion['skill'];

const POOL: QuizQuestion[] = [];
let counter = 0;

function add(
  topic: Topic,
  skill: Skill,
  level: CEFRLevel,
  questionEn: string,
  options: string[],
  correct: string,
  explanationRu: string,
  passageEn?: string,
  questionRu?: string,
): QuizQuestion {
  const idx = options.indexOf(correct);
  if (idx < 0) throw new Error(`Quiz question "${questionEn}": correct answer not in options (${correct})`);
  if (new Set(options).size !== options.length) throw new Error(`Duplicate options in "${questionEn}"`);
  counter++;
  const q: QuizQuestion = {
    id: `q${String(counter).padStart(3, '0')}`,
    skill,
    topic,
    level,
    questionEn,
    questionRu,
    options,
    correctIndex: idx,
    explanationRu,
    passageEn,
  };
  POOL.push(q);
  return q;
}

// ===================== EMAILS (topic: emails) =====================
add('emails', 'communication', 'B1', 'Which email opening is the most professional?', [
  'Hey, what\'s up?',
  'Dear Ms. Johnson, I hope this email finds you well.',
  'Give me a minute of your time!',
  'Yo, urgent question!',
], 'Dear Ms. Johnson, I hope this email finds you well.', 'Деловое письмо начинается с «Dear [Фамилия/Имя]», а вежливая вводная фраза «I hope this email finds you well» — классика деловой переписки.');

add('emails', 'vocabulary', 'B1', 'What does "Please find attached the quarterly report" mean?', [
  'В отчёте найдены ошибки, ищите их',
  'Прошу ознакомиться с прикреплённым к письму квартальным отчётом',
  'Отчёт потерян, найдите его сами',
  'Скоро я найду и пришлю отчёт',
], 'Прошу ознакомиться с прикреплённым к письму квартальным отчётом', '«Please find attached…» — стандартная деловая фраза «Прилагаю… (к письму)», attached = прикреплён.');

add('emails', 'grammar', 'B1', 'Choose the correct preposition: "I am writing to you ______ the new contract."', [
  'about',
  'for to',
  'to about',
  'on about',
], 'about', 'Write to someone about something — писать кому-то о чём-то.');

add('emails', 'communication', 'B2', 'Which subject line is best for a professional email about a delayed delivery?', [
  'URGENT HELP ME NOW',
  'Order #4412 — Delivery delayed to 14 March',
  'Hello, question',
  'Meeting',
], 'Order #4412 — Delivery delayed to 14 March', 'Эффективная тема письма сразу сообщает номер заказа и суть изменения со сроком — получателю легко найти письмо позже.');

add('emails', 'communication', 'A2', 'You are replying to a colleague\'s thank-you email. What is the most natural reply?', [
  "You're welcome — happy to help!",
  'No problem, I am super busy.',
  'Don\'t thank me.',
  'Ok.',
], "You're welcome — happy to help!", '«You’re welcome — happy to help!» — теплая и профессиональная реакция на благодарность.');

add('emails', 'grammar', 'B1', 'Which sentence uses the Present Perfect correctly in an email?', [
  'I have sent the invoice yesterday.',
  'I sent the invoice three minutes ago, but now I have lost the copy.',
  'I have sent the invoice an hour ago.',
  'I have sent it last Friday.',
], 'I sent the invoice three minutes ago, but now I have lost the copy.', 'С точным указанием момента в прошлом (yesterday, last Friday, three minutes ago) используется Past Simple («I sent… yesterday»), без Present Perfect!');

add('emails', 'communication', 'B2', 'How do you politely chase (follow up on) an unpaid invoice?', [
  'You forgot to pay us! Pay now!',
  'We haven\'t received your payment yet — could you let us know when we should expect it?',
  'Pay your debt immediately or else.',
  'I am tired of reminding you about money.',
], "We haven't received your payment yet — could you let us know when we should expect it?", 'Вежливое напоминание о просроченном счёте фокусируется на факте («We haven’t received…») и вопросе о сроках, а не на обвинениях.');

add('emails', 'vocabulary', 'B1', 'What does "RSVP" in an invitation email ask you to do?', [
  'Переслать приглашение коллегам',
  'Подтвердить или сообщить о своём участии (придёте ли вы)',
  'Отменить встречу навсегда',
  'Прислать презентацию заранее',
], 'Подтвердить или сообщить о своём участии (придёте ли вы)', 'RSVP (фр. répondez s’il vous plaît) — пожалуйста, сообщите, будете ли вы присутствовать.');

add('emails', 'vocabulary', 'B2', 'What does "FYI" commonly mean at the beginning of a forwarded email?', [
  'Ответ должен быть немедленным',
  'Просто для вашей информации (отвечать не обязательно)',
  'Просьба срочно перезвонить',
  'Это конфиденциальный финансовый документ',
], 'Просто для вашей информации (отвечать не обязательно)', 'FYI = For Your Information — «для информации», часто используется при пересылке писем.');

add('emails', 'communication', 'B2', 'Which phrase is best for politely declining an invitation to an event?', [
  "I don't want to go there.",
  'Thank you for inviting me. Unfortunately, I have a prior commitment that day, so I won\'t be able to attend.',
  'No, that is boring for me.',
  'Find someone else to invite.',
], "Thank you for inviting me. Unfortunately, I have a prior commitment that day, so I won't be able to attend.", 'Благодарность за приглашение + мягкий отказ «Unfortunately…» + нейтральная причина («prior commitment» — другое дело по графику) — образцовый деловой отказ.');

add('emails', 'grammar', 'B1', 'Choose the correct closing pair for "Dear Mr. Smith," (formal British style):', [
  'Love, Mark',
  'Yours sincerely, Mark Jones',
  'Bestie, Mark',
  'Yours truly bro',
], 'Yours sincerely, Mark Jones', 'При обращении по имени/фамилии («Dear Mr. Smith») классический финал — «Yours sincerely»; «Yours faithfully» идёт к «Dear Sir or Madam».');

add('emails', 'vocabulary', 'B1', 'What is "CC" in an email client used for?', [
  'Чтобы скрыть адресата от всех остальных',
  'Чтобы отправить копию письма дополнительным получателям, которых видят все',
  'Чтобы удалить письмо у отправителя',
  'Чтобы поставить письмо в спам',
], 'Чтобы отправить копию письма дополнительным получателям, которых видят все', 'CC = Carbon Copy — открытая копия письма; BCC — скрытая копия (другие получатели не видят адрес из BCC).');

// ===================== MEETINGS (topic: meetings) =====================
add('meetings', 'communication', 'B1', 'You are chairing a meeting and two people are arguing off-topic. How do you bring the discussion back?', [
  'Both of you be quiet!',
  "Let's park this discussion for a moment and return to today's agenda.",
  'Stop wasting my time with nonsense.',
  'Meeting is over because of you.',
], "Let's park this discussion for a moment and return to today's agenda.", 'Выражение «park this discussion» (отложить этот вопрос в сторону, чтобы вернуться позже) — мягкий и принятый способ вернуть обсуждение к повестке.');

add('meetings', 'vocabulary', 'B1', 'What are "minutes" in a business meeting?', [
  'Секунды до конца встречи',
  'Краткий официальный протокол / записи о решениях, принятых на встрече',
  'Бесплатный кофе на перерыве',
  'Опоздания участников в минутах',
], 'Краткий официальный протокол / записи о решениях, принятых на встрече', 'Meeting minutes (часто «the minutes») — протокол встречи: обсуждённые пункты, решения и ответственные.');

add('meetings', 'grammar', 'B1', 'Complete the polite request to interrupt politely: "Sorry to interrupt, ______ I add something quickly?"', [
  'can to',
  'could',
  'must to',
  'would to',
], 'could', '«Could I add…?» — вежливая просьба; после could ставится голый инфинитив без to.');

add('meetings', 'communication', 'B2', 'Which phrase best summarizes action items before ending a call?', [
  'I think we all know what to do somehow.',
  'To recap, Anna will update the slides by Tuesday, and I\'ll send the contract draft on Thursday.',
  'Okay, everyone figure it out yourselves.',
  'Next meeting same time, good luck.',
], "To recap, Anna will update the slides by Tuesday, and I'll send the contract draft on Thursday.", 'Хорошее summary («To recap») называет конкретного ответственного + задачу + дедлайн.');

add('meetings', 'vocabulary', 'B2', 'What does "on the agenda" mean?', [
  'В выходной расписание',
  'В списке вопросов для обсуждения на встрече',
  'В графике отпусков',
  'В приказе об увольнении',
], 'В списке вопросов для обсуждения на встрече', 'Agenda — повестка дня встречи; item on the agenda — пункт повестки.');

add('meetings', 'communication', 'B1', 'A colleague speaks very fast and you missed one detail. How do you ask them to slow down politely?', [
  'You talk like a machine.',
  'Sorry, could you slow down a little? I missed the part about the deadline.',
  'Stop talking so fast, nobody understands.',
  'Repeat everything from the beginning, I wasn\'t listening.',
], 'Sorry, could you slow down a little? I missed the part about the deadline.', 'Указать конкретную потерянную часть («the part about the deadline») — так вам повторят только нужное, а не всё выступление.');

add('meetings', 'grammar', 'B2', 'Choose the correct verb form: "Could everyone please turn off their microphones when they ______?"', [
  'aren\'t speaking',
  'don\'t speaking',
  'not speaking',
  'no speak',
], "aren't speaking", 'В придаточном времени после when используется настоящее время (Present Continuous here): «when they aren’t speaking».');

add('meetings', 'communication', 'C1', 'Which phrase is most suitable for politely disagreeing with a senior executive?', [
  "That's completely wrong, boss.",
  'With respect, I have a slightly different perspective on the timing of this launch.',
  'You never know how to plan.',
  'I refuse to work with this plan.',
], 'With respect, I have a slightly different perspective on the timing of this launch.', '«With respect…» и «I have a slightly different perspective…» позволяют высказать несогласие с руководителем уважительно и аргументированно.');

add('meetings', 'vocabulary', 'B1', 'If someone says "Can we take this offline?", what do they mean?', [
  'Давайте выключим компьютер и разойдёмся',
  'Давайте обсудим этот вопрос отдельно, вне основной встречи (после неё или в личке)',
  'Выкинем ноутбук в мусор',
  'Запретим интернет на складе',
], 'Давайте обсудим этот вопрос отдельно, вне основной встречи (после неё или в личке)', '«Take it offline» — разговорное деловое выражение: вынести частный вопрос за рамки общей встречи и обсудить его с меньшим кругом людей.');

add('meetings', 'vocabulary', 'B2', 'What does "action items" mean in meeting notes?', [
  'Идеи для будущих фантастических фильмов',
  'Список конкретных задач, которые нужно выполнить после встречи (с ответственными)',
  'Количество поднятых рук',
  'Товары на складе',
], 'Список конкретных задач, которые нужно выполнить после встречи (с ответственными)', 'Action items — конкретные задачи к выполнению, согласованные на встрече.');

add('meetings', 'grammar', 'B1', 'Complete: "Before we start, let me introduce our guest ______ Germany."', [
  'from',
  'of',
  'since',
  'at',
], 'from', 'Происхождение человека или страна: «our guest from Germany».');

add('meetings', 'communication', 'B1', 'How do you politely close a video call that has gone 15 minutes over time?', [
  'I am leaving, this is too long.',
  'We\'re slightly over time, so let\'s wrap up now and follow up by email on the remaining points.',
  'Nobody leaves until I finish.',
  'This meeting is too boring to continue.',
], "We're slightly over time, so let's wrap up now and follow up by email on the remaining points.", 'Фразы «We’re over time» (мы вышли за время) и «wrap up» (подвести итог и завершить) — вежливый способ закончить затянувшуюся встречу.');

// ===================== NEGOTIATIONS (topic: negotiations) =====================
add('negotiations', 'grammar', 'B2', 'Choose the correct structure: "If we ordered 1,000 units, you ______ give us a better price?"', [
  'can to',
  'could',
  'should to',
  'must to',
], 'could', 'В Second Conditional модальный could употребляется без to: «you could give us…».');

add('negotiations', 'vocabulary', 'B2', 'What is a "concession" in a negotiation?', [
  'Обвинение второй стороны во лжи',
  'Уступка, которую вы делаете другой стороне в ходе торга',
  'Секретный пароль от презентации',
  'Окончательное прекращение всех переговоров',
], 'Уступка, которую вы делаете другой стороне в ходе торга', 'Concession — уступка (например, скидка или более гибкие сроки поставки).');

add('negotiations', 'communication', 'B1', 'The buyer offers a price that is far too low for you. What is the best professional response?', [
  'You must be joking, that price is offensive!',
  "I'm afraid we can't go that low, but let's see what volume would make a better price possible.",
  'Fine, we lose money just to make you happy.',
  'Never contact us again.',
], "I'm afraid we can't go that low, but let's see what volume would make a better price possible.", 'Отвергнуть невыгодную цифру без скандала и перевести разговор в конструктивное русло («let’s see what volume would make… possible»).');

add('negotiations', 'vocabulary', 'B2', 'What does "terms and conditions" refer to?', [
  'Только цвет упаковки товара',
  'Условия договора (цена, сроки оплаты, поставки, ответственность и т.д.)',
  'Погодные условия в день подписания',
  'Правила посещения офиса',
], 'Условия договора (цена, сроки оплаты, поставки, ответственность и т.д.)', 'Terms and conditions (T&Cs) — пункты и условия договора.');

add('negotiations', 'communication', 'B2', 'Which phrase best links a discount to a concrete buyer commitment?', [
  'We will give you a big discount for nothing.',
  'We could offer five percent off if you commit to a twelve-month contract.',
  'Give me your money and we will think.',
  'Discounts are impossible, but give us free orders.',
], 'We could offer five percent off if you commit to a twelve-month contract.', 'Конструкция «if you commit to…» позволяет получить взамен реальное обязательство клиента.');

add('negotiations', 'grammar', 'B1', 'Choose the correct preposition: "We need to find an agreement ______ both parties."', [
  'between',
  'under',
  'inside',
  'into',
], 'between', 'Agreement между сторонами — agreement between the parties.');

add('negotiations', 'vocabulary', 'B2', 'What does "payment terms: Net 30" mean?', [
  'Оплата 30 рублей наличными в момент звонка',
  'Счёт должен быть оплачен в течение 30 календарных дней с даты выставления счёта',
  'Скидка 30% за покупку сетевого оборудования',
  'Отказ от оплаты после 30 дней',
], 'Счёт должен быть оплачен в течение 30 календарных дней с даты выставления счёта', 'Net 30 — стандартное условие отсрочки платежа: оплатить полную сумму счёта в течение 30 дней.');

add('negotiations', 'communication', 'C1', 'How do you respond when the other side says "This is our final offer" without ending the relationship?', [
  'Okay then, take my money.',
  'If this is your best position, could we look at other areas like payment terms to make the overall package work?',
  'Threats won\'t scare me, get out!',
  'Your offer is garbage.',
], 'If this is your best position, could we look at other areas like payment terms to make the overall package work?', 'Когда по одному параметру (цене) уперлись в стену, хорошие переговорщики переключаются на другие параметры ценности (сроки оплаты, объём, сервис).');

add('negotiations', 'vocabulary', 'B2', 'What does "counteroffer" mean?', [
  'Повторный звонок секретарю',
  'Встречное предложение в ответ на предложение другой стороны, с изменёнными условиями',
  'Счёт на оплату аренды офиса',
  'Отмена любых скидок навсегда',
], 'Встречное предложение в ответ на предложение другой стороны, с изменёнными условиями', 'Counteroffer — встречное предложение в торге.');

add('negotiations', 'communication', 'B1', 'You want to check what the other side cares about most. Which open question is best?', [
  'You only care about money, right?',
  'Which matters most to you here — price, delivery speed, or long-term support?',
  'Just tell me the cheapest thing you sell.',
  'Are you lying to me about quality?',
], 'Which matters most to you here — price, delivery speed, or long-term support?', 'Открытый/альтернативный вопрос помогает узнать приоритеты второй стороны и искать зоны согласия.');

add('negotiations', 'grammar', 'B2', 'Complete: "We suggest that the supplier ______ responsible for quality checks."', [
  'be',
  'is to',
  'being',
  'are to',
], 'be', 'После глагола suggest в американском и формальном британском деловом стиле употребляется subjunctive — голая форма глагола «(that) the supplier be».');

add('negotiations', 'vocabulary', 'B1', 'What does "lead time" mean in procurement (закупках)?', [
  'Время лидера на сцене',
  'Время, которое проходит между размещением заказа и его получением (срок поставки от заказа до получения)',
  'Длительность обеденного перерыва на заводе',
  'Время работы менеджера по продажам',
], 'Время, которое проходит между размещением заказа и его получением (срок поставки от заказа до получения)', 'Lead time — производственно-логистический цикл от заказа до поставки; ключевой термин для переговоров с поставщиками.');

// ===================== FINANCE (topic: finance) =====================
add('finance', 'vocabulary', 'B2', 'What is the difference between "revenue" and "profit"?', [
  'Это абсолютно одно и то же слово',
  'Revenue — общая выручка от продаж; profit — прибыль, оставшаяся после вычета всех расходов',
  'Profit — деньги на карте, revenue — долги клиентов',
  'Revenue — зарплата CEO, profit — бюджет офиса',
], 'Revenue — общая выручка от продаж; profit — прибыль, оставшаяся после вычета всех расходов', 'Помните: Revenue (top line) идёт до вычетов; Profit (bottom line) — чистый финансовый результат.');

add('finance', 'vocabulary', 'B2', 'In business finance, what does "cash flow" describe?', [
  'Количество монет в кассе магазина',
  'Движение денежных средств на счетах компании — поступления и выплаты',
  'Только наличные деньги у кассира',
  'Поток посетителей в магазине',
], 'Движение денежных средств на счетах компании — поступления и выплаты', 'Cash flow — поток денежных средств. Положительный cash flow значит, что денег на счетах прибавляется.');

add('finance', 'grammar', 'B1', 'Choose the correct sentence about costs:', [
  'We need to cut down our expenses on marketing.',
  'We need to cut marketing expenses for to save money.',
  'We cut expenses yesterday by twenty percents.',
  'Expenses of marketing is very big.',
], 'We need to cut down our expenses on marketing.', 'Phrasal verb «cut down on expenses» (сократить расходы на…) и правильное неисчисляемое или множественное: costs/expenses (без «percents»).');

add('finance', 'vocabulary', 'B2', 'What does ROI (Return on Investment) measure?', [
  'Количество новых подписчиков в соцсетях',
  'Рентабельность / окупаемость вложений — какую прибыль принесли вложенные деньги',
  'Общее число сотрудников в отделе',
  'Процент бракованных товаров',
], 'Рентабельность / окупаемость вложений — какую прибыль принесли вложенные деньги', 'ROI показывает, насколько выгодны инвестиции по сравнению с тем, сколько вы в них вложили.');

add('finance', 'vocabulary', 'B2', 'What does "fixed costs" mean?', [
  'Расходы, которые не зависят напрямую от объёма производства (аренда, зарплаты офиса и т.п.)',
  'Исправленные бухгалтером чеки',
  'Только штрафы за нарушения',
  'Закупленные на фондовом рынке акции',
], 'Расходы, которые не зависят напрямую от объёма производства (аренда, зарплаты офиса и т.п.)', 'Fixed costs — постоянные издержки (аренда, фиксированные оклады); variable costs — переменные издержки, растущие с объёмом.');

add('finance', 'grammar', 'B1', 'Choose the correct quantifier: "How ______ budget do we have left for this quarter?"', [
  'many',
  'much',
  'few',
  'some of',
], 'much', 'Вопрос «How much» спрашивает о количестве денег (суммы/бюджета) в неисчисляемом смысле: «How much budget…?». How many / few используются только с пересчитываемыми предметами.');

add('finance', 'communication', 'B1', 'How do you ask for clarification of a number you couldn\'t read on a financial slide?', [
  'These numbers make no sense.',
  'Could you clarify the figure for Q3 operating costs on this slide?',
  'Why is this graph so ugly?',
  'Tell me all digits faster.',
], 'Could you clarify the figure for Q3 operating costs on this slide?', 'Конкретный вопрос про нужную цифру («clarify the figure for Q3 operating costs») экономит время всем участникам.');

add('finance', 'vocabulary', 'B2', 'What does "break even" mean?', [
  'Разбить кредитную карту',
  'Достичь точки, где доходы полностью покрывают расходы (работа в ноль, без убытка и прибыли)',
  'Уйти в банкротство навсегда',
  'Продать акции компании на бирже',
], 'Достичь точки, где доходы полностью покрывают расходы (работа в ноль, без убытка и прибыли)', 'Break-even point (точка безубыточности) — момент, когда выручка равна общим затратам.');

add('finance', 'vocabulary', 'B2', 'What is "overhead" (or overhead costs) in a company?', [
  'Деньги за рекламу над зданием',
  'Косвенные/накладные расходы бизнеса (аренда офиса, коммунальные услуги, административные затраты)',
  'Премия за сверхурочную работу',
  'Зарплата водителей грузовиков',
], 'Косвенные/накладные расходы бизнеса (аренда офиса, коммунальные услуги, административные затраты)', 'Overheads — накладные расходы, необходимые для работы компании, но не связанные напрямую с производством одной единицы товара.');

add('finance', 'grammar', 'B1', 'Complete the sentence about past results: "Last year our turnover ______ by 12%."', [
  'increases',
  'increased',
  'has been increasing yesterday',
  'is increasing last year',
], 'increased', '«Last year» указывает на завершённый период в прошлом — правильно Past Simple «increased». Turnover здесь значит выручку/оборот.');

add('finance', 'vocabulary', 'B2', 'What is an "invoice"?', [
  'Перевод голосового сообщения',
  'Счёт на оплату товаров или услуг (документ с перечнем и суммой к оплате)',
  'Паспорт сотрудника при найме',
  'Инструкция по сборке ноутбука',
], 'Счёт на оплату товаров или услуг (документ с перечнем и суммой к оплате)', 'Invoice — счёт на оплату. Глагол «to invoice a client» — выставить счёт клиенту.');

add('finance', 'communication', 'B2', 'Which phrase sounds most professional when presenting strong financial results?', [
  'Look how much cash we made, we are rich!',
  'Our revenue grew by eighteen percent year-on-year, mainly driven by higher subscription sales.',
  'Money goes up, amazing, that\'s all.',
  'Numbers are good, don\'t ask details.',
], 'Our revenue grew by eighteen percent year-on-year, mainly driven by higher subscription sales.', 'Фраза «year-on-year» (год к году) и точная причина («driven by…») — профессиональный язык финансовых отчётов.');

// ===================== HR / INTERVIEWS (topic: hr) =====================
add('hr', 'vocabulary', 'B1', 'What is "onboarding"?', [
  'Высадка пассажиров из самолёта у трапа',
  'Процесс адаптации и введения нового сотрудника в компанию и должность',
  'Подписание договора аренды склада',
  'Ежегодный аудит налогов',
], 'Процесс адаптации и введения нового сотрудника в компанию и должность', 'Onboarding — все этапы адаптации новичка (обучение, знакомство с командой, первые задачи).');

add('hr', 'grammar', 'B2', 'Choose the correct CV / interview phrase: "I ______ responsible ______ managing a team of eight people."', [
  'am / for',
  'am / of',
  'have been / for',
  'was being / on',
], 'am / for', 'Устойчивая конструкция «be responsible for something» (если говорим о текущей роли — am).');

add('hr', 'communication', 'B1', 'Which answer best handles "Tell me about a difficult situation at work" using the STAR method (Situation, Task, Action, Result)?', [
  'Everything is always difficult for me, I hate stress.',
  'In my last project a key supplier cancelled two weeks before launch (Situation). I had to find a replacement fast (Task). I contacted five partners and negotiated a fast-track deal (Action), so we launched on time with only a 2% extra cost (Result).',
  'I once had a problem, it was bad, anyway next question.',
  'It was my colleague\'s fault, so I complained to HR immediately.',
], 'In my last project a key supplier cancelled two weeks before launch (Situation). I had to find a replacement fast (Task). I contacted five partners and negotiated a fast-track deal (Action), so we launched on time with only a 2% extra cost (Result).', 'Метод STAR структурирует пример: ситуация → задача → конкретные ваши действия → измеримый результат.');

add('hr', 'vocabulary', 'B2', 'What does "notice period" mean when changing jobs?', [
  'Время, за которое вам должны прислать уведомление по почте',
  'Срок отработки после официального уведомления об увольнении до последнего рабочего дня',
  'Период тишины на собеседовании',
  'Срок действия договора аренды квартиры',
], 'Срок отработки после официального уведомления об увольнении до последнего рабочего дня', 'Notice period — стандартно 2 недели или 1 месяц в зависимости от страны и контракта.');

add('hr', 'vocabulary', 'B2', 'What does a "probation period" mean in a new job?', [
  'Отпуск за свой счёт после года работы',
  'Испытательный срок в начале работы, когда компания и сотрудник проверяют совместимость',
  'Штраф за первый опоздание',
  'Увольнение без предупреждения',
], 'Испытательный срок в начале работы, когда компания и сотрудник проверяют совместимость', 'Probation (period) — испытательный срок.');

add('hr', 'grammar', 'B1', 'Choose the correct modal verb for soft suggestion in a feedback talk: "Perhaps you ______ double-check the slides before sending them to clients."', [
  'could',
  'must to',
  'had to yesterday',
  'would to',
], 'could', 'После «Perhaps you…» модальный глагол could образует мягкий совет без приказа.');

add('hr', 'communication', 'B1', 'How should you answer "Where do you see yourself in five years?" on a realistic interview?', [
  'On a beach doing nothing, obviously.',
  'In your CEO chair, I will fire everyone first.',
  'I\'d like to grow into a senior role in this field, taking more responsibility for client strategy and mentoring junior colleagues.',
  'I have no plans at all, whatever happens.',
], "I'd like to grow into a senior role in this field, taking more responsibility for client strategy and mentoring junior colleagues.", 'Хороший ответ связывает ваше личное развитие (senior role, strategy, mentoring) с пользой для компании на перспективу.');

add('hr', 'vocabulary', 'B2', 'What is "employee turnover"?', [
  'Переворот стола сотрудника в офисе',
  'Текучесть кадров — процент сотрудников, покидающих компанию за определённый период',
  'Количество проданных сотрудниками товаров',
  'График смен на заводе',
], 'Текучесть кадров — процент сотрудников, покидающих компанию за определённый период', 'Employee turnover — текучесть персонала (отличается от revenue, где turnover в британском английском означает оборот!).');

add('hr', 'communication', 'B2', 'You received a job offer but want to think for two days before deciding. What do you say?', [
  'I don\'t know, leave me alone for two days.',
  'Thank you so much for this offer — I\'m genuinely excited. Could I have until Thursday to review the details and get back to you?',
  'Maybe yes, maybe no, call me next year.',
  'Offer is too small to answer fast.',
], "Thank you so much for this offer — I'm genuinely excited. Could I have until Thursday to review the details and get back to you?", 'Просить пару дней на размышление абсолютно нормально, если сделано с благодарностью и точным сроком ответа («until Thursday»).');

add('hr', 'vocabulary', 'B1', 'What does "work-life balance" mean?', [
  'Баланс на рабочей карте и в кошельке',
  'Разумное соотношение между рабочими обязанностями и личной жизнью/отдыхом',
  'Работа в две смены без выходных',
  'Оплата труда на весы',
], 'Разумное соотношение между рабочими обязанностями и личной жизнью/отдыхом', 'Work-life balance — баланс работы и личной жизни; частый вопрос о корпоративной культуре на интервью.');

add('hr', 'grammar', 'B2', 'Choose the correct phrase about past job duties:', [
  'I was in charge of to manage supplier contracts.',
  'I was in charge of managing supplier contracts.',
  'I am in charge for manage contracts last year.',
  'I was charge of to manage suppliers.',
], 'I was in charge of managing supplier contracts.', 'Конструкция «in charge of» требует после себя герундий (-ing): in charge of managing, а не to manage.');

// ===================== PRESENTATIONS (topic: presentations) =====================
add('presentations', 'communication', 'B1', 'Which opening sentence grabs the audience\'s attention professionally at the start of a pitch?', [
  'Sorry, I am not very good at presentations and I only slept three hours.',
  'Did you know that small logistics delays cost our industry billions of dollars every year?',
  'Um, okay, let\'s start because my time is short.',
  'Just look at these 40 slides quickly.',
], 'Did you know that small logistics delays cost our industry billions of dollars every year?', 'Сильное открытие презентации — вопрос или удивительный факт («Did you know that…?»), а не извинения за себя.');

add('presentations', 'vocabulary', 'B2', 'What does "key takeaway" mean at the end of a presentation?', [
  'Подарок на выходе из зала',
  'Главная мысль / ключевой вывод, который слушатели должны запомнить и унести с собой',
  'Чек за ужин участников конференции',
  'Папка с распечатанными слайдами',
], 'Главная мысль / ключевой вывод, который слушатели должны запомнить и унести с собой', 'Key takeaway — основной вывод, одна-две идеи, ради которых стоило слушать презентацию.');

add('presentations', 'grammar', 'B1', 'Complete the transition to a chart: "If you look ______ this graph, you can see a clear upward trend."', [
  'at',
  'on',
  'in to',
  'over on',
], 'at', 'Look at a graph/slide — смотреть на график/слайд; предлог at.');

add('presentations', 'communication', 'B1', 'How do you explain a complicated slide simply in business English?', [
  'This part is too hard to explain, just read it yourself.',
  'In simple terms, this slide shows that our costs go down as production volume grows.',
  'As you can see, there are bars and numbers on it, moving on.',
  'It is obvious, I won\'t explain.',
], 'In simple terms, this slide shows that our costs go down as production volume grows.', 'Фраза «In simple terms, this slide shows that…» (Проще говоря, этот слайд показывает, что…) — отличная опора спикера.');

add('presentations', 'grammar', 'B2', 'Choose the best linking phrase for contrast in a presentation:', [
  'On the other hand, client satisfaction scores dropped slightly despite faster delivery.',
  'In despite, client scores dropped.',
  'Although of that, scores dropped.',
  'Despite client scores dropped.',
], 'On the other hand, client satisfaction scores dropped slightly despite faster delivery.', 'Вариант A грамматически верен («On the other hand» + «despite» + существительное). Вспомните: «despite + noun» vs «although + subject + verb».');

add('presentations', 'vocabulary', 'B1', 'What does "upward trend" on a sales chart mean?', [
  'Постоянное снижение продаж',
  'Устойчивая тенденция к росту показателя',
  'Резкий обвал без восстановления',
  'Отсутствие каких-либо изменений',
], 'Устойчивая тенденция к росту показателя', 'Trend — тренд/тенденция; upward (вверх) / downward (вниз); flat/stable (плоский/стабильный).');

add('presentations', 'communication', 'B2', 'An audience member asks a question you can\'t answer right now. What is the most professional reaction?', [
  'Don\'t ask questions I don\'t know.',
  'Make up a random number quickly so you look smart.',
  'That\'s a great question — I don\'t have the exact figure with me right now, but I\'ll check it and email you today.',
  'Next slide please!',
], "That's a great question — I don't have the exact figure with me right now, but I'll check it and email you today.", 'Честное признание отсутствия точной цифры + обещание проверить и прислать ответ к конкретному сроку вызывает больше доверия, чем выдуманные данные.');

add('presentations', 'communication', 'B1', 'Which phrase clearly signals that your presentation is coming to an end?', [
  'That\'s it, turn off the lights.',
  'In conclusion, our pilot shows three clear benefits: lower cost, faster delivery, and happier customers.',
  'Okay, I ran out of slides.',
  'Stop looking at your phones!',
], 'In conclusion, our pilot shows three clear benefits: lower cost, faster delivery, and happier customers.', '«In conclusion» или «To wrap up» чётко сигнализируют финал и подводят слушателей к ключевому выводу.');

// ===================== EXTRA GRAMMAR MIX (skill: grammar, topic general) =====================
add('general', 'grammar', 'A2', 'Choose the correct form: "She ______ a project manager at an international company."', [
  'work as',
  'works as',
  'working as',
  'work for to',
], 'works as', 'В Present Simple с местоимением she глагол получает окончание -s (works); «works as a…» — работает в должности…');

add('general', 'grammar', 'B1', 'Choose the correct question form for an interview:', [
  'Where you have worked before?',
  'Where have you worked before?',
  'Where have worked you before?',
  'Where you did worked before?',
], 'Where have you worked before?', 'Вопрос в Present Perfect: вспомогательный have стоит перед подлежащим: Where have you worked…?');

add('general', 'grammar', 'B2', 'Choose the correct passive form: "All customer complaints ______ within 24 hours."', [
  'handle',
  'are handled',
  'is handling',
  'were handling',
], 'are handled', 'Жалобы «обрабатываются» (пассивный залог) — are handled (Present Simple Passive для регулярного процесса).');

add('general', 'grammar', 'B1', 'Choose the correct relative pronoun: "The colleague ______ handles our logistics is on leave this week."', [
  'which',
  'who',
  'where',
  'whose',
], 'who', 'Для людей в роли подлежащего употребляется who: «The colleague who handles…».');

add('general', 'grammar', 'B2', 'Complete with the correct verb form: "I look forward to ______ from you soon."', [
  'hear',
  'hearing',
  'to hear',
  'heard',
], 'hearing', 'В выражении «look forward to» предлог to требует после себя герундий (-ing): look forward to hearing from you!');

add('general', 'grammar', 'B1', 'Choose the correct comparative sentence:', [
  'This supplier is more cheaper than our previous one.',
  'This supplier is cheaper than our previous one.',
  'This supplier is cheapest than our previous one.',
  'This supplier is more cheap than our previous one.',
], 'This supplier is cheaper than our previous one.', 'Короткие прилагательные на -e образуют сравнительную степень через -er (cheap → cheaper), слово more не нужно.');

add('general', 'grammar', 'C1', 'Choose the formal phrasing with inversion after "Under no circumstances…":', [
  'Under no circumstances you should share client passwords.',
  'Under no circumstances should you share client passwords.',
  'Under no circumstances you share client passwords.',
  'Under no circumstances should you to share passwords.',
], 'Under no circumstances should you share client passwords.', 'После отрицательных наречных оборотов в начале предложения (Under no circumstances, Never, Rarely) ставится инверсия: should + подлежащее + глагол.');

add('general', 'vocabulary', 'B1', 'What does "backlog" mean when talking about tasks at work?', [
  'Бесплатная раздача подарков',
  'Накопившийся список невыполненных задач, ожидающих очереди',
  'Книга жалоб клиентов за пять лет',
  'Портфель акций на фондовой бирже',
], 'Накопившийся список невыполненных задач, ожидающих очереди', 'Backlog — накопленный объём невыполненной работы или очередь задач.');

add('general', 'vocabulary', 'B2', 'What does "to streamline a process" mean?', [
  'Сделать процесс проще, быстрее и эффективнее, убрав лишние этапы',
  'Остановить все бизнес-процессы на месяц',
  'Добавить пять новых согласований на каждый шаг',
  'Перевести процесс на бумажные письма',
], 'Сделать процесс проще, быстрее и эффективнее, убрав лишние этапы', 'Streamline — упорядочить и упростить процесс для повышения эффективности.');

add('general', 'communication', 'B1', 'How do you politely ask a client to repeat their phone number on a noisy call?', [
  'Say numbers louder and faster.',
  'Could you please repeat your phone number slowly? The connection is noisy.',
  'Numbers are not important now.',
  'Call me later yourself.',
], 'Could you please repeat your phone number slowly? The connection is noisy.', 'Вежливая просьба повторить + указание причины (The connection is noisy) — стандарт телефонной этики.');

// ===================== READING PASSAGES (skill: reading) =====================
const P1 = `BrightLeaf, a mid-sized tea producer, decided to switch from plastic packaging to compostable materials in January. The change increased packaging costs by 14 percent, and some retailers worried that higher shelf prices would reduce sales. However, BrightLeaf kept its retail price unchanged for the first six months and absorbed the extra cost through a simpler delivery schedule. After three months, repeat orders from eco-conscious cafés rose by 22 percent, helping the company recover its investment. By September, BrightLeaf's overall profit was higher than before the switch.`;

add('general', 'reading', 'B2', 'Why were some retailers worried in January?', [
  'Tea quality would fall because of compostable materials',
  'Higher costs could lead to higher shelf prices and fewer sales',
  'Cafés would stop selling tea completely',
  'Delivery trucks would be banned',
], 'Higher costs could lead to higher shelf prices and fewer sales', 'Во втором предложении сказано, что розничные сети опасались роста цен на полке и снижения продаж.', P1);

add('general', 'reading', 'B2', 'How did BrightLeaf pay for the extra packaging cost during the first six months?', [
  'It doubled prices in cafés immediately',
  'It borrowed money from a bank for ten years',
  'It simplified its delivery schedule and absorbed the cost itself',
  'It asked customers to pay a donation at the register',
], 'It simplified its delivery schedule and absorbed the cost itself', 'В тексте прямо сказано: «absorbed the extra cost through a simpler delivery schedule».', P1);

add('general', 'reading', 'B2', 'What happened three months after the change?', [
  'Repeat orders from eco-conscious cafés grew by 22%',
  'Compostable materials were banned',
  'Packaging costs fell to zero',
  'The company closed two factories',
], 'Repeat orders from eco-conscious cafés grew by 22%', '«After three months, repeat orders from eco-conscious cafés rose by 22 percent…».', P1);

add('general', 'reading', 'B2', 'What can we conclude about September?', [
  'The company lost money all year',
  'Higher profit came only from raising retail prices',
  'Overall profit became higher than before switching to compostable packaging',
  'Cafés stopped ordering the tea',
], 'Overall profit became higher than before switching to compostable packaging', 'Финальное предложение текста: «By September, BrightLeaf\'s overall profit was higher than before the switch».', P1);

const P2 = `Orbit Software introduced a four-day workweek pilot for its customer support team in April. Rather than extending daily shifts from eight to ten hours, the company shortened internal meetings and introduced a two-hour focus block every morning. Sixty-four employees joined the pilot, while another group of sixty remained on a five-day schedule to compare results. At the end of the three-month trial, response times improved by twelve percent in the four-day group, staff sick days fell sharply, and customer satisfaction stayed almost identical between the two groups. Management plans to extend the trial to the sales department next quarter.`;

add('general', 'reading', 'B2', 'How did Orbit Software make a four-day week possible without longer shifts?', [
  'By asking employees to work at night',
  'By cutting internal meetings and protecting morning focus time',
  'By hiring twice as many managers',
  'By closing customer support on Mondays',
], 'By cutting internal meetings and protecting morning focus time', 'Текст поясняет: вместо удлинения смен компания сократила внутренние совещания и ввела двухчасовой блок концентрации утром.', P2);

add('general', 'reading', 'B2', 'Why did sixty employees remain on a five-day schedule?', [
  'They refused to work four days and were punished',
  'They were fired during the trial',
  'Management wanted a comparison group to measure results against',
  'They only worked part-time anyway',
], 'Management wanted a comparison group to measure results against', 'Они составили контрольную группу «to compare results» — чтобы сравнить эффект.', P2);

add('general', 'reading', 'B2', 'Which result changed the MOST positively in the four-day group?', [
  'Office rental prices went down',
  'Staff sick days fell sharply while customer satisfaction stayed almost the same',
  'Customer complaints doubled',
  'Response times became twice slower',
], 'Staff sick days fell sharply while customer satisfaction stayed almost the same', 'В тексте сказано: «response times improved by twelve percent…, staff sick days fell sharply, and customer satisfaction stayed almost identical».', P2);

add('general', 'reading', 'B2', 'What is the company\'s next planned step?', [
  'End all experiments immediately',
  'Move everyone to six-day weeks in May',
  'Test the four-day schedule in the sales department next quarter',
  'Replace customer support with chatbots',
], 'Test the four-day schedule in the sales department next quarter', 'Последняя фраза: «Management plans to extend the trial to the sales department next quarter».', P2);

const P3 = `Before signing a major distribution deal, GreenPeak Furniture always checks a supplier's "recovery time" — how quickly the supplier can restore deliveries after a factory breakdown or transport disruption. Last year, one candidate offered a price eight percent lower than the market average but admitted that its recovery time was around four weeks. GreenPeak declined the low bid and chose a supplier with slightly higher prices that keeps backup machines in a second location and promises delivery continuity within four days. Two months after the contract was signed, a flood closed the first supplier's main warehouse, while GreenPeak's deliveries arrived on schedule.`;

add('general', 'reading', 'C1', 'What does "recovery time" mean in this passage?', [
  'Продолжительность отпуска сотрудников склада',
  'Скорость, с которой поставщик способен восстановить поставки после сбоя на производстве или в транспорте',
  'Срок ремонта сломанной мебели для покупателей',
  'Время на переговоры до подписания договора',
], 'Скорость, с которой поставщик способен восстановить поставки после сбоя на производстве или в транспорте', 'Определение дано в первом предложении: «how quickly the supplier can restore deliveries after a factory breakdown or transport disruption».', P3);

add('general', 'reading', 'C1', 'Why did GreenPeak reject the supplier with the eight percent lower price?', [
  'Its product quality was illegal',
  'It had never produced furniture before',
  'Its delivery recovery time was too slow (about four weeks) for GreenPeak\'s risk standards',
  'It demanded payment in cash only',
], "Its delivery recovery time was too slow (about four weeks) for GreenPeak's risk standards", 'У этого поставщика recovery time составлял около четырёх недель — слишком рискованно.', P3);

add('general', 'reading', 'C1', 'What practical advantage did the winning supplier offer?', [
  'It promised to deliver in four days even after a disruption thanks to backup machines',
  'It agreed to give furniture for free every quarter',
  'It moved its factory to another country every year',
  'It refused all insurance',
], 'It promised to deliver in four days even after a disruption thanks to backup machines', 'Выбранный поставщик держал резервные станки во второй локации и обещал поставки в течение 4 дней.', P3);

add('general', 'reading', 'C1', 'What real event proved GreenPeak\'s decision right two months later?', [
  'A flood shut the cheaper candidate\'s main warehouse, while GreenPeak got its orders on time',
  'All furniture prices fell by half',
  'Competitors stopped selling furniture',
  'The government closed the second location',
], 'A flood shut the cheaper candidate\'s main warehouse, while GreenPeak got its orders on time', 'Потоп закрыл главный склад первого (дешёвого) кандидата, а у GreenPeak доставки пришли вовремя.', P3);

const P4 = `When Horizon Bank surveyed its retail clients about a new mobile app, the team expected complaints about technical glitches. Instead, 78 percent of respondents said they simply did not understand three new investment terms used in push notifications. Older customers felt embarrassed to ask staff for explanations, while younger users thought the notifications were meant only for professional traders. In response, Horizon replaced jargon with plain everyday phrases, added a one-line glossary tooltip next to each term, and sent a short tutorial video. Two months later, clicks on the app\'s investment page rose by 31 percent without any increase in the marketing budget.`;

add('general', 'reading', 'B2', 'What surprised Horizon Bank most in the survey?', [
  'The app crashed on most phones',
  'People mostly complained about confusing words, not technical glitches',
  'Nobody used the mobile app at all',
  'Traders hated the new app logo',
], 'People mostly complained about confusing words, not technical glitches', 'Команда ждала жалоб на сбои, а 78% просто не поняли инвестиционные термины в пуш-уведомлениях.', P4);

add('general', 'reading', 'B2', 'How did older customers react to unfamiliar words?', [
  'They were too embarrassed to ask bank staff to explain them',
  'They called the CEO every day',
  'They enjoyed learning financial jargon',
  'They immediately hired private traders',
], 'They were too embarrassed to ask bank staff to explain them', 'Прямая цитата: «felt embarrassed to ask staff for explanations».', P4);

add('general', 'reading', 'B2', 'Which of these actions did Horizon Bank take? (Choose ONE correct option describing actions in the text)', [
  'Closed all physical branches',
  'Simplified wording, added tooltip glossaries and sent a short tutorial video',
  'Raised its marketing budget by 50 percent',
  'Removed investment notifications for everyone',
], 'Simplified wording, added tooltip glossaries and sent a short tutorial video', 'Банк заменил жаргон простыми фразами, добавил подсказки-глоссарии в одну строку и короткое обучающее видео.', P4);

add('general', 'reading', 'B2', 'What happened to user engagement after the changes?', [
  'Clicks on the investment page rose by 31 percent with no extra marketing spend',
  'Clicks fell by 31 percent',
  'Only professional traders used the page',
  'The marketing budget doubled',
], 'Clicks on the investment page rose by 31 percent with no extra marketing spend', 'Рост на 31% произошёл «without any increase in the marketing budget» — без роста рекламного бюджета.', P4);

export const QUIZ_POOL: QuizQuestion[] = POOL;

export const QUIZ_DECKS: QuizDeck[] = [
  {
    id: 'qd-mixed',
    title: 'Общий деловой английский',
    subtitle: 'Смешанный тест: грамматика, лексика, этика и чтение',
    levelLabel: 'A2–B2',
    accent: '#2357e8',
  },
  {
    id: 'qd-emails',
    title: 'Деловая переписка',
    subtitle: 'Письма, темы писем, вежливые ответы и финалы',
    levelLabel: 'B1–B2',
    accent: '#0f766e',
  },
  {
    id: 'qd-meetings',
    title: 'Встречи и коммуникация',
    subtitle: 'Повестка, несогласие, итоги и перебивания',
    levelLabel: 'B1–B2',
    accent: '#7c3aed',
  },
  {
    id: 'qd-neg-finance',
    title: 'Переговоры и цифры',
    subtitle: 'Скидки, условия, счета, выручка и маржа',
    levelLabel: 'B1–B2',
    accent: '#b45309',
  },
  {
    id: 'qd-hr',
    title: 'HR и собеседования',
    subtitle: 'Опыт, ответы STAR, адаптация и найм',
    levelLabel: 'A2–B2',
    accent: '#be123c',
  },
  {
    id: 'qd-exam',
    title: 'Мини-экзамен с чтением',
    subtitle: 'Реальный деловой текст на чтение + вопросы',
    levelLabel: 'B2–C1',
    accent: '#0f172a',
  },
];

export function drawQuizQuestions(deckId: string, count = 10): QuizQuestion[] {
  const shuffled = <T,>(arr: T[]): T[] => {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  const nonGrammar = (q: QuizQuestion) => q.skill !== 'grammar' && q.skill !== 'reading';
  const grammarPool = () => shuffled(QUIZ_POOL.filter((q) => q.skill === 'grammar'));

  if (deckId === 'qd-exam') {
    // Pick one passage (4 consecutive questions sharing same passageEn) + 6 others
    const passages = Array.from(new Set(QUIZ_POOL.filter((q) => q.skill === 'reading').map((q) => q.passageEn!)));
    const chosenPassage = shuffled(passages)[0];
    const readingSet = QUIZ_POOL.filter((q) => q.passageEn === chosenPassage).slice(0, 4);
    const others = shuffled(
      QUIZ_POOL.filter((q) => q.skill !== 'reading' && q.level !== 'A2'),
    ).slice(0, count - readingSet.length);
    // Also shuffle options on a copy? Keep original options order for predictability; shuffle order of non-reading questions:
    return [...shuffled(others).slice(0, 6), ...readingSet];
  }

  let topicPool: QuizQuestion[] = [];
  let gramCount = 3;
  if (deckId === 'qd-emails') {
    topicPool = shuffled(QUIZ_POOL.filter((q) => q.topic === 'emails' && nonGrammar(q)));
    gramCount = 2;
  } else if (deckId === 'qd-meetings') {
    topicPool = shuffled(QUIZ_POOL.filter((q) => q.topic === 'meetings' && nonGrammar(q)));
    gramCount = 3;
  } else if (deckId === 'qd-neg-finance') {
    topicPool = shuffled(QUIZ_POOL.filter((q) => q.topic === 'negotiations' || q.topic === 'finance').filter(nonGrammar));
    gramCount = 2;
  } else if (deckId === 'qd-hr') {
    topicPool = shuffled(QUIZ_POOL.filter((q) => (q.topic === 'hr' || q.topic === 'general') && nonGrammar(q) && q.level !== 'C1'));
    gramCount = 3;
  } else {
    // General mixed deck: mix topics and exclude C1-heavy surprises mostly
    topicPool = shuffled(QUIZ_POOL.filter((q) => nonGrammar(q) && q.level !== 'C1' && q.topic !== 'general'));
  }

  const picked: QuizQuestion[] = [];
  for (const q of topicPool) {
    if (picked.length >= count - gramCount) break;
    if (!picked.some((p) => p.id === q.id)) picked.push(q);
  }
  // Supplement from any non-reading business vocab/communication if a narrow deck has < needed topic items
  if (picked.length < count - gramCount) {
    const extra = shuffled(QUIZ_POOL.filter((q) => nonGrammar(q)));
    for (const q of extra) {
      if (picked.length >= count - gramCount) break;
      if (!picked.some((p) => p.id === q.id)) picked.push(q);
    }
  }

  const grams = grammarPool().slice(0, gramCount);
  const combined = [...picked];
  for (const g of grams) {
    if (combined.length >= count) break;
    if (!combined.some((p) => p.id === g.id)) combined.push(g);
  }
  // Ensure count met
  if (combined.length < count) {
    for (const q of shuffled(QUIZ_POOL.filter((x) => x.skill !== 'reading'))) {
      if (combined.length >= count) break;
      if (!combined.some((p) => p.id === q.id)) combined.push(q);
    }
  }
  // Shuffle non-final order slightly (just randomize whole list for variety)
  return shuffled(combined).slice(0, count);
}
