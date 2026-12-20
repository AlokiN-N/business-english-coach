import type { Exercise, ExerciseCategory, ExerciseKind, CEFRLevel } from '../types';

function mkMcq(
  id: string,
  category: ExerciseCategory,
  level: CEFRLevel,
  promptRu: string,
  textEn: string | undefined,
  options: string[],
  correct: string,
  explanationRu: string,
  phraseEn?: string,
  phraseRu?: string,
): Exercise {
  const idx = options.indexOf(correct);
  if (idx < 0) throw new Error(`Exercise ${id}: correct option "${correct}" not found in options`);
  return { id, kind: 'mcq', category, level, promptRu, textEn, options, correctIndex: idx, explanationRu, phraseEn, phraseRu };
}

function mkFill(
  id: string,
  category: ExerciseCategory,
  level: CEFRLevel,
  promptRu: string,
  textEn: string,
  answer: string,
  acceptable: string[],
  explanationRu: string,
  phraseEn: string,
  phraseRu: string,
  hintRu?: string,
): Exercise {
  return { id, kind: 'fill', category, level, promptRu, textEn, answer, acceptable, explanationRu, phraseEn, phraseRu, hintRu };
}

function mkOrder(
  id: string,
  category: ExerciseCategory,
  level: CEFRLevel,
  promptRu: string,
  chunks: string[],
  explanationRu: string,
  phraseRu: string,
  distractors: string[] = [],
  acceptable: string[] = [],
): Exercise {
  return {
    id,
    kind: 'order',
    category,
    level,
    promptRu,
    chunks,
    distractors,
    acceptable,
    explanationRu,
    phraseEn: chunks.join(' '),
    phraseRu,
  };
}

function mkRewrite(
  id: string,
  category: ExerciseCategory,
  level: CEFRLevel,
  promptRu: string,
  textEn: string,
  modelEn: string,
  requirements: { labelRu: string; checks: string[] }[],
  explanationRu: string,
  phraseRu?: string,
): Exercise {
  return {
    id,
    kind: 'rewrite',
    category,
    level,
    promptRu,
    textEn,
    answer: modelEn,
    requirements,
    explanationRu,
    phraseEn: modelEn,
    phraseRu: phraseRu || 'Вежливая деловая переформулировка',
  };
}

const MCQ_LIST: Exercise[] = [
  // Emails
  mkMcq('em1', 'emails', 'B1', 'Как вежливо начать письмо с небольшой задержкой ответа?', 'Клиент ждал ваш ответ 4 дня. Нужно начать письмо профессионально.', [
    'Sorry for the late reply — thank you for your patience.',
    'You wrote too many times, I am busy.',
    'Why are you writing me again?',
    'Hey, what do you want from me?',
  ], 'Sorry for the late reply — thank you for your patience.', 'Профессиональное извинение за задержку + признание терпения клиента звучит вежливо и спокойно.', 'Sorry for the late reply — thank you for your patience.', 'Извините за задержку с ответом — спасибо за ваше терпение.'),
  mkMcq('em2', 'emails', 'B1', 'Выберите лучшую тему письма (Subject line):', 'Тема: перенос встречи с клиентом на вторник.', [
    'Important!!!!',
    'Meeting',
    "Rescheduling Tuesday's client meeting — new proposal",
    'hello',
  ], "Rescheduling Tuesday's client meeting — new proposal", 'Хорошая тема письма конкретна и коротка: о чём письмо + ключевая деталь. Без CAPS и восклицательных знаков.', 'Subject: Rescheduling Tuesday meeting', 'Тема письма: перенос встречи во вторник'),
  mkMcq('em3', 'emails', 'B2', 'Как закончить деловое письмо ожиданием ответа от руководителя?', undefined, [
    'Give me an answer immediately.',
    'Looking forward to hearing from you.',
    'Bye-bye, see you.',
    'I am waiting!',
  ], 'Looking forward to hearing from you.', '«Looking forward to hearing from you» — классическая вежливая фраза для ожидания ответа в конце письма.', 'Looking forward to hearing from you.', 'Жду вашего ответа (с нетерпением жду ответа).'),
  mkMcq('em4', 'emails', 'B1', 'Как вежливо попросить подтвердить получение файла?', undefined, [
    'Send me yes now.',
    'Could you please confirm that you received the attachment?',
    'Check if you have my file, ok?',
    'You have to confirm my email.',
  ], 'Could you please confirm that you received the attachment?', 'Конструкция «Could you please confirm that…» — мягкая и стандартная просьба в деловой переписке.', 'Confirm receipt of the attachment', 'Подтвердите получение вложения'),
  mkMcq('em5', 'emails', 'B2', 'Как вежливо перенаправить клиента к нужному коллеге?', undefined, [
    'This is not my job, write to Anna.',
    'I am copying my colleague Anna, who handles contracts and can help you directly.',
    'Anna must answer you, not me.',
    "Don't write me about it.",
  ], 'I am copying my colleague Anna, who handles contracts and can help you directly.', '«I’m copying…» — вежливый способ включить нужного человека в копию (CC) и передать вопрос ему.', "I'm copying my colleague in.", 'Я добавлю моего коллегу в копию письма.'),
  mkMcq('em6', 'emails', 'A2', 'Какое завершение письма подходит, если вы не знаете имя адресата и начали «Dear Sir or Madam»?', undefined, [
    'Cheers mate,',
    'Yours faithfully,',
    'Love,',
    'Your best friend,',
  ], 'Yours faithfully,', 'К обращению «Dear Sir or Madam» традиционно подходит «Yours faithfully». Универсальный вариант для всех случаев — «Best regards».', 'Best regards,', 'С наилучшими пожеланиями,'),
  mkMcq('em7', 'emails', 'B1', 'Выберите самый чёткий призыв к действию (call to action) в конце письма:', 'Вы отправили коммерческое предложение и хотите получить обратную связь до пятницы.', [
    'Write to me maybe someday.',
    'Could you let me know your thoughts by Friday?',
    'I need your reaction.',
    'Feedback now.',
  ], 'Could you let me know your thoughts by Friday?', 'Конкретный запрос + понятный срок («by Friday») в мягкой форме «Could you…?» — лучший деловой стиль.', 'Could you let me know by Friday?', 'Не могли бы вы дать мне знать к пятнице?'),
  mkMcq('em8', 'emails', 'B2', 'Клиент недоволен договором и хочет скидку. Как лучше сформулировать ответ?', undefined, [
    'No, your price is bad and we cannot change it.',
    'I understand you would prefer a lower price, but our terms reflect the quality guarantees included.',
    "That's impossible, forget it.",
    'Stop asking for discounts.',
  ], 'I understand you would prefer a lower price, but our terms reflect the quality guarantees included.', 'Сначала признаём позицию клиента («I understand…»), затем аргументируем решение — вежливый и твёрдый тон.', "I understand you'd prefer…, but…", 'Я понимаю, что вы предпочли бы…, но…'),

  // Meetings
  mkMcq('mm1', 'meetings', 'B1', 'Вы ведёте встречу и хотите перейти к следующему пункту повестки:', undefined, [
    'Move, move, next!',
    "Let's move on to the next item on the agenda.",
    'Next page now, please everyone.',
    'We are finished with this, so go.',
  ], "Let's move on to the next item on the agenda.", '«Let’s move on to…» — стандартная мягкая фраза ведущего встречи для перехода к следующему вопросу.', "Let's move on to the next item.", 'Давайте перейдём к следующему пункту.'),
  mkMcq('mm2', 'meetings', 'B2', 'Как вежливо не согласиться с коллегой на совещании?', undefined, [
    'You are wrong.',
    "I see your point, but I'm not sure it would work in our timeline.",
    'No way, that is stupid.',
    'I disagree, be quiet.',
  ], "I see your point, but I'm not sure it would work in our timeline.", 'Приём «согласие с частью мысли + мягкое сомнение» (I see your point, but…) звучит уважительно и конструктивно.', 'I see your point, but…', 'Я понимаю вашу точку зрения, но…'),
  mkMcq('mm3', 'meetings', 'B1', 'Вы хотите вежливо взять слово во время спора коллег:', undefined, [
    'Stop talking, me first.',
    'Sorry to interrupt, but could I add one quick point?',
    'Hey, listen to me.',
    'Wait, I am talking here!',
  ], 'Sorry to interrupt, but could I add one quick point?', 'Культурное взятие слова: короткое извинение за перебивание + конкретный запрос добавить мысль.', 'Sorry to interrupt, could I add one point?', 'Извините, что перебиваю, можно я добавлю один момент?'),
  mkMcq('mm4', 'meetings', 'B1', 'Как в конце встречи подвести итог и договориться о следующих шагах?', undefined, [
    'To sum up, here is what we agreed and our next steps.',
    'Ok, meeting over, bye.',
    'We talked a lot, finished.',
    'Nothing decided, leave now.',
  ], 'To sum up, here is what we agreed and our next steps.', '«To sum up» — чёткий маркер резюме. Всегда полезно зафиксировать договорённости и next steps.', 'To sum up, our next steps are…', 'Подводя итог, наши следующие шаги такие…'),
  mkMcq('mm5', 'meetings', 'B2', 'Коллега говорит слишком обще. Как попросить конкретику?', undefined, [
    'Speak clearer!',
    'Could you give us a concrete example to illustrate that?',
    "You talk nonsense, give numbers.",
    "I don't get anything you say.",
  ], 'Could you give us a concrete example to illustrate that?', '«Could you give us a concrete example…?» — деликатный запрос конкретики без обесценивания собеседника.', 'Could you give a concrete example?', 'Не могли бы вы привести конкретный пример?'),
  mkMcq('mm6', 'meetings', 'B1', 'Нужно поручить задачу и уточнить срок:', undefined, [
    'Anna, do it sometime soon.',
    'Anna, could you take ownership of the slides and send a draft by Thursday?',
    'Someone should make slides.',
    'Anna, you are slow, hurry.',
  ], 'Anna, could you take ownership of the slides and send a draft by Thursday?', 'Хорошее поручение называет ответственного, конкретную задачу («take ownership of») и точный дедлайн.', 'Take ownership of a task', 'Взять ответственность за задачу'),
  mkMcq('mm7', 'meetings', 'B2', 'Вы не успели подготовиться к обсуждению отчёта. Как сказать об этом профессионально?', undefined, [
    "I didn't read your boring report.",
    "I haven't had a chance to review the latest figures yet — could I share my thoughts tomorrow?",
    'Numbers are bad, I won\'t comment.',
    'Ask someone else, I am not ready.',
  ], "I haven't had a chance to review the latest figures yet — could I share my thoughts tomorrow?", 'Конструкция «I haven’t had a chance to…» — вежливый способ сказать, что вы ещё не успели что-то сделать.', "I haven't had a chance to review it yet.", 'Я ещё не успел(а) просмотреть материалы.'),
  mkMcq('mm8', 'meetings', 'A2', 'Вы хотите убедиться, что все поняли договорённости:', undefined, [
    'Is everything clear to everyone?',
    'All understand? Yes or no.',
    'Why nobody speaks?',
    'So, you all know what to do, right?',
  ], 'Is everything clear to everyone?', 'Нейтральный вопрос «Is everything clear to everyone?» проверяет понимание без давления на конкретного человека.', 'Is everything clear so far?', 'Всё ли понятно на данный момент?'),

  // Negotiations
  mkMcq('ng1', 'negotiations', 'B2', 'Клиент просит скидку 20%. Вы готовы дать скидку только при условии большего заказа:', undefined, [
    'We never give discounts, forget it.',
    'We could consider a ten percent discount if you increase your quarterly order volume.',
    'Maybe discount, maybe no.',
    'Give us money first, then talk.',
  ], 'We could consider a ten percent discount if you increase your quarterly order volume.', 'Принцип торга: уступка только в обмен на что-то («We could consider X if you…»).', 'We could consider a discount if…', 'Мы могли бы рассмотреть скидку, если…'),
  mkMcq('ng2', 'negotiations', 'B2', 'Предложение партнёра вам не подходит. Как сказать «это невыполнимо» профессионально?', undefined, [
    "That's a joke.",
    "I'm afraid those terms are not workable for us at the moment.",
    'No, terrible idea.',
    'You are trying to cheat us.',
  ], "I'm afraid those terms are not workable for us at the moment.", '«I’m afraid…» смягчает отказ, а «workable» (реализуемый) — отличное деловое слово для переговоров.', 'These terms are not workable for us.', 'Эти условия нам не подходят / невыполнимы.'),
  mkMcq('ng3', 'negotiations', 'C1', 'Вы хотите предложить компромисс («найти общую середину»):', undefined, [
    'Meet me halfway or nothing.',
    'Perhaps we could find a middle ground on delivery timelines.',
    'Compromise is for losers.',
    'Split your price now.',
  ], 'Perhaps we could find a middle ground on delivery timelines.', '«Find a middle ground» — естественная идиома для поиска взаимовыгодного компромисса.', 'Find a middle ground', 'Найти компромисс (общую середину)'),
  mkMcq('ng4', 'negotiations', 'B1', 'Вы хотите сначала договориться о содержании услуг, а уже потом обсуждать цену:', undefined, [
    'Before talking about price, could we agree on what is included in the package?',
    "Shut up about money first.",
    "Price later, I don't care now.",
    'Tell me cost for free things.',
  ], 'Before talking about price, could we agree on what is included in the package?', 'Сначала договориться об объёме услуг (scope), потом обсуждать цену — классика переговоров.', 'What is included in the package?', 'Что входит в этот пакет?'),
  mkMcq('ng5', 'negotiations', 'B1', 'Вы хотите продлить переговоры и проверить внутренний бюджет:', undefined, [
    'Let me think until never.',
    'Could we have a couple of days to review this internally with our finance team?',
    "I need time, don't call me.",
    'We will reply when we want.',
  ], 'Could we have a couple of days to review this internally with our finance team?', 'Вежливая просьба о паузе с указанием конкретного срока («a couple of days») и причины.', 'Review it internally', 'Обсудить это внутри компании'),
  mkMcq('ng6', 'negotiations', 'C1', 'Вы хотите закрепить сделку и перейти к составлению договора:', undefined, [
    'Deal or no deal, sign now!',
    "So, we're aligned on price and delivery dates — shall we move ahead and draft the agreement?",
    'Everything ok? Just believe me.',
    'Sign the paper quickly.',
  ], "So, we're aligned on price and delivery dates — shall we move ahead and draft the agreement?", '«We’re aligned on…» = мы согласны друг с другом по пунктам; «shall we move ahead…?» — предложение действовать.', "We're aligned on the key terms.", 'Мы согласны по ключевым условиям.'),
  mkMcq('ng7', 'negotiations', 'B2', 'Клиент говорит, что у конкурентов дешевле. Как профессионально ответить?', undefined, [
    'They sell cheap bad stuff.',
    'I understand price is a factor — could you share what level of service you get from them for that rate?',
    'Then go to them!',
    'Nobody is cheaper than us, that is a lie.',
  ], 'I understand price is a factor — could you share what level of service you get from them for that rate?', 'Вместо обесценивания конкурентов задайте вопрос про полноту услуг и качество за эту цену.', 'I understand price is a factor.', 'Я понимаю, что цена — важный фактор.'),

  // Interviews / HR
  mkMcq('hr1', 'interviews', 'B1', 'Как правильно ответить на «What are your strengths?» без пустых общих слов?', undefined, [
    'I am perfect at everything.',
    'My strongest skill is organizing complex projects with tight deadlines.',
    "I don't have many strengths, honestly.",
    'Everyone says I am better than others.',
  ], 'My strongest skill is organizing complex projects with tight deadlines.', 'Сильный ответ конкретен: называет конкретный профессиональный навык («organizing complex projects»).', 'My key strength is…', 'Моя главная сильная сторона — это…'),
  mkMcq('hr2', 'interviews', 'B2', 'На вопрос о слабой стороне выберите лучшую структуру ответа:', undefined, [
    'I have no weaknesses at all.',
    'Sometimes I focus too much on small details, so I now use checklists to prioritize what really matters.',
    'I am always late and lazy.',
    'I hate working with other people.',
  ], 'Sometimes I focus too much on small details, so I now use checklists to prioritize what really matters.', 'Хорошая структура: реальная умеренная рабочая зона роста + что конкретно вы делаете для её решения.', 'What I am working on improving is…', 'Над чем я сейчас работаю, чтобы улучшить себя, — это…'),
  mkMcq('hr3', 'interviews', 'B1', 'HR спрашивает: «Why did you leave your last job?» Выберите дипломатичный ответ:', undefined, [
    'My old boss was a terrible person.',
    "I'm looking for new challenges and an opportunity to grow my project management skills.",
    'They paid me almost nothing.',
    'I hated going to the office.',
  ], "I'm looking for new challenges and an opportunity to grow my project management skills.", 'Говорите о будущем и профессиональных целях, а не о личных обидах на бывшего работодателя.', "I'm looking for new challenges.", 'Я ищу новых профессиональных вызовов.'),
  mkMcq('hr4', 'interviews', 'B2', 'Вы не поняли вопрос интервьюера во время онлайн-собеседования:', undefined, [
    'Your English is too fast.',
    'Could you rephrase the question or give me a quick example of what you mean?',
    'Say it again, please? I sleep.',
    'No, answer this yourself.',
  ], 'Could you rephrase the question or give me a quick example of what you mean?', 'Вежливая просьба перефразировать («Could you rephrase…») показывает зрелую коммуникацию.', 'Could you rephrase the question?', 'Не могли бы вы переформулировать вопрос?'),
  mkMcq('hr5', 'interviews', 'B1', 'Собеседование заканчивается, хочется тепло попрощаться:', undefined, [
    'Call me! Bye.',
    'Thank you for your time today — I really enjoyed learning about your team.',
    'Okay, job is mine, yes?',
    'Finally finished.',
  ], 'Thank you for your time today — I really enjoyed learning about your team.', 'Тёплая благодарность за время + позитивное упоминание команды оставляют приятное финальное впечатление.', 'Thank you for your time today.', 'Спасибо за ваше время сегодня.'),

  // Phone
  mkMcq('ph1', 'phone', 'A2', 'Вы звоните клиенту. Как вежливо назваться и представить цель звонка?', undefined, [
    "It's me! Listen.",
    'Hi, this is Alex calling from TechBridge regarding our proposal.',
    'Pick up phone, it\'s urgent business!',
    'Hello, give me the director.',
  ], 'Hi, this is Alex calling from TechBridge regarding our proposal.', 'Шаблон телефонного звонка: «This is [имя] calling from [компания] regarding [тема]».', 'This is Alex calling from…', 'Это Алекс, звоню из компании…'),
  mkMcq('ph2', 'phone', 'B1', 'Собеседник говорит плохо слышно / шумно на связи:', undefined, [
    'Speak louder!!',
    "I'm sorry, the line is breaking up a little — could you repeat the last part?",
    "I can't hear, call someone else.",
    'Your phone is terrible.',
  ], "I'm sorry, the line is breaking up a little — could you repeat the last part?", '«The line is breaking up» — классическая идиома про прерывистую связь. В конце — вежливая просьба повторить.', 'Sorry, the line is breaking up.', 'Извините, связь прерывается.'),
  mkMcq('ph3', 'phone', 'B1', 'Вы не можете говорить сейчас из-за встречи:', undefined, [
    'Busy. Bye.',
    "I'm currently in a meeting — could I call you back at around three o'clock?",
    'Later! Stop calling.',
    "Talk to my secretary, I don't have time.",
  ], "I'm currently in a meeting — could I call you back at around three o'clock?", 'Назвать причину нейтрально + предложить конкретное время обратного звонка («call you back at…»).', 'Could I call you back?', 'Могу ли я перезвонить вам позже?'),
  mkMcq('ph4', 'phone', 'A2', 'Принимаете звонок за коллегу, которого нет на месте:', undefined, [
    "He is not here, I don't know where.",
    "Marta isn't at her desk right now — would you like to leave a message?",
    'Wait a moment, don’t go.',
    "She doesn't want to talk.",
  ], "Marta isn't at her desk right now — would you like to leave a message?", '«Would you like to leave a message?» — вежливая стандартная фраза предложения оставить сообщение.', 'Can I take a message?', 'Могу ли я принять сообщение?'),

  // Vocabulary
  mkMcq('vc1', 'vocabulary', 'B1', 'Выберите верное значение слова revenue в бизнесе:', 'Our annual revenue grew by 20% last year.', [
    'Выручка (общий доход от продаж)',
    'Чистая прибыль после всех налогов',
    'Зарплата сотрудников',
    'Арендная плата за офис',
  ], 'Выручка (общий доход от продаж)', 'Revenue — выручка (деньги от продаж до вычета расходов), тогда как profit — прибыль после расходов.', 'Annual revenue', 'Годовая выручка'),
  mkMcq('vc2', 'vocabulary', 'B1', 'Что означает выражение meet a deadline?', undefined, [
    'Встретиться с коллегой по дедлайну в кафе',
    'Уложиться в срок (сдать работу к дедлайну)',
    'Перенести срок на месяц',
    'Попросить добавить сотрудников',
  ], 'Уложиться в срок (сдать работу к дедлайну)', 'Meet a deadline — соблюсти дедлайн. «Miss a deadline» — наоборот, не успеть к сроку.', 'Meet a deadline', 'Уложиться в срок'),
  mkMcq('vc3', 'vocabulary', 'B2', 'Выберите правильный перевод слова stakeholders:', 'We need feedback from all key stakeholders.', [
    'Только акционеры компании',
    'Заинтересованные стороны (все, на кого влияет проект: клиенты, команда, руководство)',
    'Стажёры на складе',
    'Поставщики сырья',
  ], 'Заинтересованные стороны (все, на кого влияет проект: клиенты, команда, руководство)', 'Stakeholders шире, чем shareholders (акционеры): это все заинтересованные стороны проекта или бизнеса.', 'Key stakeholders', 'Ключевые заинтересованные стороны'),
  mkMcq('vc4', 'vocabulary', 'B2', 'Какое слово подходит в фразу «the project is on ______» (идёт строго по графику)?', undefined, [
    'schedule',
    'table',
    'planning',
    'calendar',
  ], 'schedule', 'Устойчивое выражение on schedule — по графику, без отставаний.', 'On schedule', 'По графику'),
  mkMcq('vc5', 'vocabulary', 'B2', 'Что означает термин gross margin в финансах?', undefined, [
    'Валовая маржа (разница между выручкой и себестоимостью в %)',
    'Общее количество сотрудников',
    'Кредитный лимит банка',
    'Налог на добавленную стоимость',
  ], 'Валовая маржа (разница между выручкой и себестоимостью в %)', 'Gross margin — валовая маржинальность. Net margin — чистая маржа.', 'Profit margin', 'Маржа прибыли'),
  mkMcq('vc6', 'vocabulary', 'C1', 'Выберите точное значение слова bottleneck в разговоре о процессах:', undefined, [
    'Узкое место / барьер, сдерживающий процесс',
    'Прибыльный продукт',
    'Главный клиент компании',
    'Выгодный договор',
  ], 'Узкое место / барьер, сдерживающий процесс', 'Bottleneck буквально «горлышко бутылки» — этап, который ограничивает скорость всего процесса.', 'Remove a bottleneck', 'Устранить узкое место (затор в процессе)'),
  mkMcq('vc7', 'vocabulary', 'B1', 'Что значит «to follow up on an email»?', undefined, [
    'Написать встречное письмо / вежливо напомнить о письме и продолжить тему',
    'Удалить переписку',
    'Переслать письмо спамеру',
    'Отписаться от рассылки',
  ], 'Написать встречное письмо / вежливо напомнить о письме и продолжить тему', 'Follow up — вежливо напомнить, продолжить обсуждение после письма или встречи.', 'Follow up on an email', 'Напомнить о письме (отправить повторное касание)'),
  mkMcq('vc8', 'vocabulary', 'B2', 'Выберите правильное словосочетание: «to raise … in a meeting»:', undefined, [
    'a concern (озвучить опасение / поднять вопрос)',
    'a wall',
    'a street',
    'hands of clients',
  ], 'a concern (озвучить опасение / поднять вопрос)', 'Raise a concern / raise an issue — вежливо поднять вопрос или обозначить риск на встрече.', 'Raise a concern', 'Поднять вопрос (высказать беспокойство)'),

  // Grammar
  mkMcq('gr1', 'grammar', 'B1', 'Завершите фразу правильной временной формой:', 'I ______ this report yesterday morning.', [
    'have finished',
    'finished',
    'finish',
    'finishing',
  ], 'finished', 'С указателем конкретного времени в прошлом (yesterday morning) употребляется Past Simple: finished.', 'I finished the report yesterday.', 'Я закончил отчёт вчера.'),
  mkMcq('gr2', 'grammar', 'B1', 'Выберите правильный Present Perfect для статуса проекта:', 'We ______ already ______ three new clients this month.', [
    'did / sign',
    'have / signed',
    'has / signed',
    'are / sign',
  ], 'have / signed', 'С already и результатом к настоящему моменту в этом месяце используется Present Perfect: we have signed.', 'We have already signed three clients this month.', 'В этом месяце мы уже подписали трёх клиентов.'),
  mkMcq('gr3', 'grammar', 'B1', 'Условие в переговорах — какая форма после could?', 'If we order 500 units, could you ______ us a discount?', [
    'to give',
    'give',
    'giving',
    'gave',
  ], 'give', 'После модального could берётся инфинитив без частицы to: could you give us…?', 'Could you give us a discount?', 'Не могли бы вы дать нам скидку?'),
  mkMcq('gr4', 'grammar', 'B2', 'Second Conditional для гипотетического предложения в переговорах:', 'If you paid in advance, we ______ reduce the price by ten percent.', [
    'will',
    'would',
    'can',
    'are',
  ], 'would', 'Гипотетическое условие: If + Past Simple, … would + V (If you paid, we would reduce).', 'We would reduce the price.', 'Мы бы снизили цену.'),
  mkMcq('gr5', 'grammar', 'B1', 'Выберите правильный предлог: «We are responsible ______ quality control.»', undefined, [
    'for',
    'of',
    'to',
    'with',
  ], 'for', 'Be responsible for — быть ответственным за.', 'Responsible for quality control', 'Ответственный за контроль качества'),
  mkMcq('gr6', 'grammar', 'B1', 'Выберите правильный вариант с неисчисляемым существительным:', undefined, [
    'Let me give you an advice about this.',
    'Let me give you some advice about this.',
    'Let me give you advices about this.',
    'Let me give advices for you.',
  ], 'Let me give you some advice about this.', 'Advice неисчисляемо: «some advice» или «a piece of advice», но не «an advice».', 'A piece of advice', 'Совет (одна рекомендация)'),
  mkMcq('gr7', 'grammar', 'B2', 'Косвенная речь (Reported speech) в отчёте о встрече:', 'She said that the launch ______ delayed by two weeks.', [
    'will be',
    'was',
    'is',
    'to be',
  ], 'was', 'При пересказе слов в прошлом (She said…) обычно используется прошедшая форма: «was delayed».', 'The launch was delayed.', 'Запуск был отложен.'),
  mkMcq('gr8', 'grammar', 'A2', 'Вежливая просьба в деловом письме:', undefined, [
    'Can you open contract now?',
    'Could you please send me the updated contract?',
    'Send me contract now please?',
    'You send me contract, yes?',
  ], 'Could you please send me the updated contract?', '«Could you please + V» — стандартная мягкая просьба в английском бизнесе.', 'Could you please send me…?', 'Не могли бы вы прислать мне…?'),
];

const FILLS: Exercise[] = [
  mkFill('fl1', 'emails', 'B1', 'Впишите правильную форму глагола (look):', 'I ______ ______ forward to meeting you next week.', 'am looking', ["'m looking"], 'Устойчивая конструкция «I am looking forward to…» — выражает искреннее ожидание встречи.', 'I am looking forward to meeting you.', 'Я с нетерпением жду встречи с вами.'),
  mkFill('fl2', 'vocabulary', 'B1', 'Впишите слово «график/план» в устойчивое выражение «идти по графику»: ', 'Everything is on ______ and we should launch next Monday.', 'schedule', ['track'], 'Оба варианта правильные: on schedule или on track — идти по графику!', 'Everything is on schedule.', 'Всё идёт по графику.'),
  mkFill('fl3', 'vocabulary', 'B2', 'Впишите слово «крайний срок (дедлайн)»:', 'Our ______ to submit the proposal is Friday at 5 p.m.', 'deadline', ['due date'], 'Deadline — крайний срок сдачи задачи; due date часто используется для сроков оплаты.', 'The submission deadline', 'Крайний срок подачи заявки'),
  mkFill('fl4', 'negotiations', 'B2', 'Впишите вежливый модальный глагол (начинается с W):', '______ you be open to a slight adjustment in the timeline?', 'Would', ['Could'], '«Would you be open to…?» — вежливая форма вопроса о готовности рассмотреть предложение. Подходит и Could.', 'Would you be open to a discussion?', 'Были бы вы готовы обсудить это?'),
  mkFill('fl5', 'emails', 'A2', 'Впишите слово «ответ (на письмо)»:', 'Thank you for your quick ______.', 'reply', ['response'], 'Reply или response — «ответ»; оба варианта у нас принимаются как верные!', 'Thank you for your quick reply.', 'Спасибо за ваш быстрый ответ.'),
  mkFill('fl6', 'vocabulary', 'B2', 'Впишите слово «поставщики» во множественном числе:', 'We work with three reliable ______ who deliver parts on time.', 'suppliers', ['vendors', 'partners'], 'Со словом three нужно множественное число: suppliers (поставщики).', 'Reliable suppliers', 'Надёжные поставщики', 'Слово из 9 букв, окончание -s'),
  mkFill('fl7', 'meetings', 'B1', 'Впишите правильный предлог:', "Let's discuss this ______ detail.", 'in', [], 'Устойчивое выражение: in detail — подробно, детально.', 'Discuss in detail', 'Обсудить подробно', 'Предлог из 2 букв'),
  mkFill('fl8', 'interviews', 'B1', 'Впишите предлог перед «international teams»:', 'Do you have any experience ______ international teams?', 'with', ['working with'], 'Опыт работы с людьми/командами: experience with teams или experience working with teams.', 'Experience working with international teams', 'Опыт работы с международными командами'),
  mkFill('fl9', 'negotiations', 'B1', 'Впишите слово «скидка»:', 'If you order 1,000 units, we can offer you a 15% ______.', 'discount', [], 'Discount — скидка. Конструкция: a ten percent discount / a 10% discount.', 'Offer a ten percent discount', 'Предложить скидку 10%'),
  mkFill('fl10', 'emails', 'B2', 'Впишите недостающее слово во фразе «быть в курсе дела»:', 'Could you CC our finance manager so she stays in the ______?', 'loop', [], 'Устойчивая идиома: keep someone in the loop — держать кого-то в курсе дел.', 'Keep me in the loop.', 'Держите меня в курсе дел.'),
  mkFill('fl11', 'grammar', 'B1', 'Впишите вспомогательный глагол для Present Perfect:', 'I ______ finished preparing the slides for our Monday pitch.', 'have', ["'ve"], 'Present Perfect: have/has + третья форма глагола. С I — have (или сокращение I\'ve).', 'I have finished the presentation.', 'Я закончил презентацию.'),
  mkFill('fl12', 'vocabulary', 'B2', 'Впишите слово «чистая прибыль» (слово после net):', 'Our goal is to increase net ______ by reducing unnecessary costs.', 'profit', [], 'Net profit — чистая прибыль после вычета всех издержек и налогов.', 'Net profit margin', 'Чистая маржа прибыли'),
  mkFill('fl13', 'presentations', 'B2', 'Впишите частицу предлога во фразовом глаголе «объяснить по шагам» (walk through):', 'Could you walk us ______ the budget slide step by step?', 'through', [], 'Walk someone through something — подробно провести кого-то по материалу, объяснить по шагам.', 'Walk me through your plan.', 'Проведи меня по своему плану (расскажи по шагам).'),
];

const ORDERS: Exercise[] = [
  mkOrder('or1', 'emails', 'A2', 'Составьте фразу благодарности за файл:', ['Thank you for', 'sending me', 'the updated report.'], 'Начинаем с благодарности («Thank you for»), затем действие («sending me») и объект («the updated report»).', 'Спасибо за отправку обновлённого отчёта.', ['yesterday morning']), // Note chunk 'sending me' vs correct single order:
  mkOrder('or2', 'meetings', 'B1', 'Составьте вопрос для уточнения мнения коллеги на встрече:', ['Could I ask', 'your opinion', 'on the new deadline?'], 'Конструкция вопроса: Could I ask → ваше мнение → про какой вопрос (on the new deadline).', 'Могу ли я спросить твоё мнение о новом сроке?', ['for me please']),
  mkOrder('or3', 'negotiations', 'B2', 'Составьте предложение о скидке при условии объёма:', ['If you increase', 'your order volume,', 'we could offer', 'a ten percent discount.'], 'Условное предложение с If стоит в начале, за ним следует главное предложение с could.', 'Если вы увеличите объём заказа, мы могли бы предложить скидку 10%.', ['every single day']),
  mkOrder('or4', 'interviews', 'B1', 'Соберите красивую фразу о своём сильном навыке:', ['My strongest skill', 'is coordinating', 'international projects.'], 'Подлежащее («My strongest skill») → сказуемое («is coordinating») → уточнение («international projects»).', 'Мой главный навык — координировать международные проекты.', ['without any help']),
  mkOrder('or5', 'phone', 'A2', 'Постройте вежливую просьбу перезвонить позже:', ['Could I', 'call you back', 'in ten minutes?'], 'Вежливая просьба начинается с Could I, далее глагол и точное время.', 'Могу ли я перезвонить вам через десять минут?', ['never']),
  mkOrder('or6', 'emails', 'B1', 'Составьте фразу о прикреплённом файле:', ['I have attached', 'the updated proposal', 'for your review.'], 'I have attached → что прикреплено → для какой цели (for your review — для ознакомления).', 'Я прикрепил(а) обновлённое предложение для вашего рассмотрения.', ['in the trash']),
  mkOrder('or7', 'meetings', 'B1', 'Сформулируйте мягкое несогласие с коллегой:', ['I understand your point,', 'but I see it', 'slightly differently.'], 'Связка «I understand…, but I see it…» — золотой стандарт вежливого несогласия.', 'Я понимаю твою точку зрения, но смотрю на это немного иначе.', ['you are wrong']),
  mkOrder('or8', 'presentations', 'B1', 'Постройте переход к следующему слайду презентации:', ['Let me now turn to', 'our sales results', 'for the last quarter.'], 'Фраза «Let me now turn to…» — плавный способ спикера переключить аудиторию на следующую тему.', 'Теперь позвольте перейти к результатам продаж за последний квартал.', ['last year only']),
  mkOrder('or9', 'negotiations', 'B2', 'Предложите компромиссное решение (поэтапный старт):', ['We could start', 'with a three-month pilot', 'and scale it later.'], 'Логичная последовательность: сначала пилотный проект, потом масштабирование (scale it later).', 'Мы могли бы начать с трёхмесячного пилота и масштабировать его позже.', ['right now forever']),
  mkOrder('or10', 'meetings', 'B2', 'Подведите итог договорённости перед концом встречи:', ['So, just to confirm,', 'we will deliver', 'the first draft by Friday.'], '«So, just to confirm» — вежливая вводная фраза для финальной сверки договорённостей.', 'Итак, просто чтобы подтвердить: мы пришлём первый черновик к пятнице.', ['maybe']),
  mkOrder('or11', 'emails', 'A2', 'Поблагодарите клиента за вчерашнюю встречу:', ['It was great', 'meeting you', 'yesterday.'], 'Конструкция «It was great + глагол-ing» (It was great meeting you).', 'Было приятно встретиться с вами вчера.', ['tomorrow night']),
  mkOrder('or12', 'presentations', 'B2', 'Объясните выгоду инвестиций для слушателей:', ['This solution helps us', 'reduce costs', 'by twenty percent.'], 'Конструкция help somebody do something: helps us reduce costs, а на сколько — by twenty percent.', 'Это решение помогает нам сократить издержки на двадцать процентов.', ['by doubling them']),
];

const REWRITES: Exercise[] = [
  mkRewrite('rw1', 'emails', 'B1', 'Перепишите команду в вежливую деловую просьбу (введите фразу по-английски):', 'Send me the report today.', 'Could you please send me the report today?', [
    { labelRu: 'Вежливая форма просьбы (Could you / Would you / Can you please)', checks: ['\\b(could|would|can)\\s+you\\b'] },
    { labelRu: 'Указан предмет: report', checks: ['report'] },
  ], 'Прямой приказ «Send me…» звучит резко. Вопрос с «Could you please…?» вежлив и естественен для бизнеса.', 'Не могли бы вы прислать отчёт?'),
  mkRewrite('rw2', 'meetings', 'B1', 'Вы не согласны с идеей коллеги. Перепишите фразу мягко и профессионально:', 'You are wrong about the budget.', "I see your point, but I'm not sure about the budget figures.", [
    { labelRu: 'Признание позиции собеседника (I understand / I see your point)', checks: ['\\b(i understand|i see (your|the) point|i hear you)\\b'] },
    { labelRu: 'Мягкое возражение через but / however / not sure', checks: ['\\b(but|however|not sure|concern)\\b'] },
    { labelRu: 'Упомянута тема бюджета (budget)', checks: ['budget'] },
  ], 'В английской деловой культуре не критикуют человека («You are wrong»), а мягко обсуждают идею («I see your point, but…»).', 'Я понимаю вашу точку зрения, но…'),
  mkRewrite('rw3', 'emails', 'B2', 'Напишите вежливую просьбу перенести встречу с 14:00 на 16:00 и назовите причину (по-английски):', 'Причина: в 14:00 у вас внезапный клиентский звонок.', 'Would it be possible to move our meeting from 2 p.m. to 4 p.m.? I have an unexpected client call at two. Sorry for the inconvenience.', [
    { labelRu: 'Вежливый вопрос о переносе (Would it be possible / Could we)', checks: ['\\b(would it be possible|could we|would it be ok|is it possible)\\b'] },
    { labelRu: 'Указано новое время (4 / 4 p.m. / 16:00 / four)', checks: ['\\b(4|four|16)'] },
    { labelRu: 'Упомянута причина (client / call / conflict / meeting)', checks: ['\\b(client|call|conflict|meeting)\\b'] },
  ], 'При переносе встречи предлагайте конкретное новое время сразу — это экономит время обеих сторон.', 'Можно ли перенести встречу на 16:00?'),
  mkRewrite('rw4', 'phone', 'B1', 'Перепишите грубоватый отказ профессионально (по-английски):', "I can't do this today, don't ask me.", "I'm sorry, I'm not able to complete this today, but I can have it ready by tomorrow morning.", [
    { labelRu: 'Вежливое извинение или смягчение (I\'m sorry / I\'m afraid / Unfortunately)', checks: ["(i'm sorry|i am sorry|i'm afraid|i am afraid|unfortunately)"] },
    { labelRu: 'Честно сказано про невозможность сегодня (can\'t / not able)', checks: ["(can't|cannot|not able)"] },
    { labelRu: 'Предложен альтернативный срок (tomorrow / morning / Monday)', checks: ['\\b(tomorrow|morning|next week|monday|later)\\b'] },
  ], 'Отказ звучит намного профессиональнее, если сразу предложить реальную альтернативу («…but I can have it ready by…»).', 'Я не успею сегодня, но подготовлю завтра.'),
  mkRewrite('rw5', 'negotiations', 'B2', 'Клиент просит скидку 30%. Ответьте мягко, но твёрдо и предложите альтернативу:', 'We cannot give you 30% discount.', "I'm afraid we can't offer a thirty percent discount, but we could look at fifteen percent if you commit to a larger order.", [
    { labelRu: 'Вежливое введение (I\'m afraid / Unfortunately / I understand)', checks: ["(i'm afraid|i am afraid|unfortunately|i understand)"] },
    { labelRu: 'Понятно сказано «не можем» (can\'t / cannot / unable)', checks: ["(can't|cannot|not able|unable)"] },
    { labelRu: 'Предложена альтернатива (if you… / could offer / but)', checks: ['(if you|instead|could offer|but)'] },
  ], 'Не закрывайте дверь простым «No». Покажите, что возможно («…but we could look at…»).', 'Мы не можем предложить такую скидку, но…'),
  mkRewrite('rw6', 'interviews', 'B2', 'Сделайте фразу на собеседовании конкретной и профессиональной (по-английски):', 'I am a good worker and I like people.', "I work well in teams and I'm experienced in communicating with different stakeholders.", [
    { labelRu: 'Конкретный профессиональный навык (team / communicate / experience / project)', checks: ['(team|communicat|experience|project|skill)'] },
    { labelRu: 'Убрано общее выражение «good worker»', checks: ['^(?![\\s\\S]*good\\s+worker)[\\s\\S]*$'] },
  ], '«Communicating with different stakeholders» или «working well in cross-functional teams» звучит гораздо убедительнее общего «good worker».', 'Я хорошо работаю в команде и умею общаться с разными отделами.'),
  mkRewrite('rw7', 'presentations', 'B1', 'Сделайте приглашение к вопросам в конце презентации теплее и профессиональнее:', 'Do you have any questions? No? Ok.', 'Thank you for listening. What questions do you have for me about the proposal?', [
    { labelRu: 'Благодарность слушателям (Thank you)', checks: ['thank\\s+you'] },
    { labelRu: 'Открытое приглашение к вопросам (questions)', checks: ['question'] },
  ], 'Вместо закрытого «Any questions?» психологически легче людям откликнуться на «What questions do you have for me?».', 'Спасибо за внимание — какие вопросы есть по нашей идее?'),
  mkRewrite('rw8', 'meetings', 'B2', 'Превратите обвинение коллеги в конструктивный запрос действия (по-английски):', 'You forgot to send the invoice again.', "It looks like the invoice hasn't been sent yet. Could you please send it today so the client can pay on time?", [
    { labelRu: 'Упомянут счёт (invoice)', checks: ['invoice'] },
    { labelRu: 'Вежливая просьба выполнить (Could you / Please)', checks: ['(could\\s+you|please)'] },
    { labelRu: 'Указан срок или цель (today / on time / payment)', checks: ['(today|on\\s+time|payment)'] },
  ], 'Описывайте факт («the invoice hasn’t been sent yet») вместо личного обвинения («you forgot»), и добавляйте вежливую просьбу.', 'Похоже, счёт ещё не отправлен — не могли бы вы отправить его сегодня?'),
];

const EMAILS: Exercise[] = [
  {
    id: 'em-w1', kind: 'email', category: 'emails', level: 'B1',
    promptRu: 'Напишите деловое письмо клиенту: извинитесь за задержку заказа, объясните причину и назовите новую дату доставки (Wednesday).',
    textEn: 'Situation: Order #2047 was supposed to arrive on Monday. Due to a customs delay at the port, it will arrive this Wednesday morning.',
    requirements: [
      { labelRu: 'Деловое приветствие (Dear … / Hi …)', checks: ['\\b(dear|hi|hello)\\b'] },
      { labelRu: 'Извинение за задержку (sorry / apologize)', checks: ['(sorry|apologiz|apologis)'] },
      { labelRu: 'Краткая причина (customs / port / shipment / logistics)', checks: ['(customs|port|logistic|shipment|delay)'] },
      { labelRu: 'Новая дата поставки (Wednesday / среда на английском)', checks: ['\\b(wednesday|wed)'] },
      { labelRu: 'Вежливое завершение (Best regards / Kind regards / Sincerely)', checks: ['(best regards|kind regards|sincerely|warm regards)'] },
    ],
    modelEmail: 'Dear Emma,\n\nI am writing to sincerely apologize for the delay with your order #2047. Due to an unexpected customs clearance delay at the port, our courier will now deliver your order on Wednesday morning.\n\nWe understand this is inconvenient for your warehouse team, and we are monitoring the shipment closely to make sure it arrives on time.\n\nBest regards,\n[Your Name]',
    explanationRu: 'Структура письма-извинения: Dear … → цель письма и извинение в первом абзаце → причина и новый точный срок → эмпатия/контроль → Best regards. Между абзацами оставляйте пустую строку — так письмо легче читать с телефона!',
    hintRu: 'Полезные опоры: «I am writing to apologize for…», «Due to…», «We will deliver… on Wednesday», «Best regards».',
  },
  {
    id: 'em-w2', kind: 'email', category: 'emails', level: 'B1',
    promptRu: 'Напишите follow-up письмо после встречи с партнёром Alex: поблагодарите, напомните о пилотном проекте с 1 июня и позвонке в пятницу.',
    textEn: 'Situation: Yesterday you met with Alex. You agreed on a three-month pilot project starting June 1st and a follow-up call this Friday.',
    requirements: [
      { labelRu: 'Обращение по имени (Dear Alex / Hi Alex)', checks: ['\\b(dear|hi)\\s+alex\\b'] },
      { labelRu: 'Благодарность за встречу (thank you for the meeting)', checks: ['(thank\\s+you|thanks).*\\s(meeting|time)'] },
      { labelRu: 'Упомянут пилотный проект (pilot)', checks: ['pilot'] },
      { labelRu: 'Упомянуты сроки (June и/или Friday)', checks: ['(june|friday)'] },
      { labelRu: 'Конкретный следующий шаг (send proposal / confirm / call)', checks: ['(confirm|send|proposal|call)'] },
      { labelRu: 'Профессиональный финал (Best regards / Kind regards)', checks: ['(best regards|kind regards|best,|warm regards)'] },
    ],
    modelEmail: 'Dear Alex,\n\nThank you very much for the productive meeting yesterday — it was a pleasure learning more about your company.\n\nTo summarize our discussion, we agreed to prepare a three-month pilot project starting on June 1st. I will send over the draft pilot proposal by Wednesday, and we can then have our follow-up call on Friday.\n\nCould you please confirm that Friday at 11 a.m. works for you?\n\nKind regards,\n[Your Name]',
    explanationRu: 'В письме после встречи дайте короткую сводку договорённостей («To summarize our discussion, we agreed to…») и ясные следующие шаги с датами — партнёру не придётся вспоминать ваш разговор.',
    hintRu: 'Фразы: «Thank you for the great meeting yesterday», «Just to recap…», «Our next steps are…».',
  },
  {
    id: 'em-w3', kind: 'email', category: 'emails', level: 'B2',
    promptRu: 'Напишите вежливый отказ партнёру, попросившему месяц бесплатных услуг: откажите мягко и предложите скидку 10% на первый месяц.',
    textEn: 'Partner asks for one month of free consulting. You can offer a 10% discount on the first month of a three-month contract instead.',
    requirements: [
      { labelRu: 'Приветствие (Dear/Hi)', checks: ['\\b(dear|hi|hello)\\b'] },
      { labelRu: 'Позитивное начало / благодарность (Thank you / appreciate)', checks: ['thank|appreciate'] },
      { labelRu: 'Мягко сказано «мы не можем работать бесплатно» (can\'t / unable / not able)', checks: ["(can't|cannot|not able|unable|not possible)"] },
      { labelRu: 'Названа скидка 10% (10% / 10 percent / ten percent)', checks: ['(10\\s*%|10\\s*percent|ten\\s+percent)'] },
      { labelRu: 'Упомянут первый месяц (first month)', checks: ['first\\s+month'] },
      { labelRu: 'Вежливая подпись (regards / sincerely)', checks: ['(regards|sincerely)'] },
    ],
    modelEmail: "Dear Michael,\n\nThank you for reaching out — we really appreciate your interest in working with us on this project.\n\nWhile we aren't able to offer a month of completely free consulting services, we would like to offer you an alternative: a 10% discount on the first month of a three-month contract. This way, you can see how our team works on real tasks with lower initial risk.\n\nWould you be open to discussing this option?\n\nBest regards,\n[Your Name]",
    explanationRu: 'Сильный коммерческий отказ строится по формуле «Благодарность → Уважительное «нет» → Альтернатива («While we can’t…, we would like to offer…») → Вопрос об интересе».',
    hintRu: 'Обратите внимание на конструкцию «While we aren\'t able to…, we would like to offer…» — она звучит гибко, а не грубо.',
  },
  {
    id: 'em-w4', kind: 'email', category: 'emails', level: 'A2',
    promptRu: 'Напишите короткое приглашение команде на планёрку: понедельник, 10:00, комната Room B, темы — budget (бюджет) и deadlines (сроки).',
    textEn: 'Include: Monday at 10 a.m. | Room B | Topics: budget and deadlines.',
    requirements: [
      { labelRu: 'Приветствие команде (Hi team / Dear team / Hello everyone)', checks: ['\\b(hi|dear|hello)\\s+(team|everyone|all)\\b'] },
      { labelRu: 'День недели — Monday', checks: ['monday'] },
      { labelRu: 'Время — 10', checks: ['\\b10\\b|\\bten\\b'] },
      { labelRu: 'Место — Room B', checks: ['room\\s+b'] },
      { labelRu: 'Тема «бюджет» (budget)', checks: ['budget'] },
      { labelRu: 'Тема «сроки» (deadlines / timelines)', checks: ['(deadline|timeline|schedule)'] },
    ],
    modelEmail: 'Hi team,\n\nPlease join our short planning meeting on Monday at 10 a.m. in Room B.\n\nWe will cover two topics: the quarterly budget and our project deadlines. Please bring your latest update notes so we can keep the meeting focused.\n\nSee you there!\nBest regards,\n[Your Name]',
    explanationRu: 'Письмо-инвайт ценится за чёткость: дата, время, место и два пункта повестки считываются за пять секунд.',
    hintRu: 'Простой шаблон: Hi team → Please join our meeting on … at … in … → Topics: …',
  },
  {
    id: 'em-w5', kind: 'email', category: 'interviews', level: 'C1',
    promptRu: 'Напишите сопроводительное письмо (cover letter) на позицию Account Manager (около 70–100 слов).',
    textEn: 'Use your profile or this sample data: 5 years of B2B sales experience, grew repeat sales by 25% in your last company, strong negotiation and client retention skills.',
    requirements: [
      { labelRu: 'Обращение (Dear Hiring Manager / Dear …)', checks: ['\\b(dear|hello)\\b'] },
      { labelRu: 'Название должности Account Manager', checks: ['account\\s+manager'] },
      { labelRu: 'Указан опыт работы (5 years / five years / sales experience)', checks: ['(5\\s+years|five\\s+years|experience)'] },
      { labelRu: 'Конкретное достижение или цифры (25% / 25 percent / retention / revenue)', checks: ['(25\\s*%|25\\s*percent|twenty-?five|retention|revenue)'] },
      { labelRu: 'Готовность к собеседованию (interview / discuss / meet)', checks: ['(interview|discuss|opportunity\\s+to\\s+meet|chance\\s+to\\s+speak)'] },
      { labelRu: 'Профессиональная подпись (regards / sincerely)', checks: ['(regards|sincerely)'] },
    ],
    modelEmail: "Dear Hiring Manager,\n\nI am writing to express my strong interest in the Account Manager position at your company. With five years of experience in B2B sales and client relationship management, I enjoy building long-term partnerships and solving practical business problems.\n\nIn my current role, I increased repeat sales from existing accounts by twenty-five percent through regular client reviews and tailored proposals. I am particularly drawn to this opportunity because your company values proactive client service.\n\nI would welcome the chance to discuss how my skills could contribute to your team.\n\nKind regards,\n[Your Name]",
    explanationRu: 'Классическая структура cover letter: 1) Какую роль вы хотите и кто вы → 2) Доказательство (опыт + сильная цифра) → 3) Интерес к компании и приглашение к интервью.',
    hintRu: 'Готовые связки: «I am writing to express my interest in…», «In my current role, I…», «I would welcome the opportunity to…»',
  },
];

export const EXERCISES: Exercise[] = [
  ...MCQ_LIST,
  ...FILLS,
  ...ORDERS,
  ...REWRITES,
  ...EMAILS,
];

export const EXERCISE_CATEGORY_META: { id: ExerciseCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Все темы' },
  { id: 'emails', label: 'Письма' },
  { id: 'meetings', label: 'Встречи' },
  { id: 'negotiations', label: 'Переговоры' },
  { id: 'interviews', label: 'HR и собеседования' },
  { id: 'vocabulary', label: 'Бизнес-лексика' },
  { id: 'grammar', label: 'Грамматика' },
  { id: 'phone', label: 'Телефонные звонки' },
  { id: 'presentations', label: 'Презентации' },
];

export const KIND_LABELS: Record<ExerciseKind, string> = {
  mcq: 'Выбор фразы',
  fill: 'Впиши слово',
  order: 'Собери фразу',
  rewrite: 'Перепиши вежливо',
  email: 'Написать письмо',
};

export function validateExercise(ex: Exercise): string[] {
  const errors: string[] = [];
  if (!ex.id || !ex.promptRu) errors.push('Missing id or promptRu');
  if (ex.kind === 'mcq') {
    if (!ex.options || ex.options.length < 2) errors.push('mcq needs at least 2 options');
    if (ex.correctIndex === undefined || ex.correctIndex < 0 || (ex.options && ex.correctIndex >= ex.options.length)) {
      errors.push('invalid correctIndex');
    }
    if (ex.options && new Set(ex.options).size !== ex.options.length) errors.push('duplicate options');
  }
  if (ex.kind === 'fill' && !ex.answer) errors.push('fill needs answer');
  if (ex.kind === 'order' && (!ex.chunks || ex.chunks.length < 2)) errors.push('order needs at least 2 chunks');
  if ((ex.kind === 'rewrite' || ex.kind === 'email') && (!ex.requirements || ex.requirements.length === 0)) {
    errors.push('rewrite/email needs requirements');
  }
  return errors;
}
