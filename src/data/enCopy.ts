import type { Exercise, ExerciseCategory, ExerciseKind, Scenario } from '../types';

export interface ExerciseCopy {
  promptEn: string;
  contextEn?: string; // situation/context shown above task (or English sentence from textEn)
  explEn: string;
  labelsEn?: string[];
  hintEn?: string;
}

export const EX_EN: Record<string, ExerciseCopy> = {
  // Emails (em1..em8)
  em1: { promptEn: 'How would you politely start an email when your reply is a little late?', contextEn: 'The client has been waiting 4 days for your reply. Start the email professionally.', explEn: 'A professional apology for the delay plus acknowledging the client’s patience sounds polite and calm.' },
  em2: { promptEn: 'Choose the best subject line:', contextEn: 'Topic: rescheduling a meeting with a client to Tuesday.', explEn: 'A good subject line is specific and short: what the email is about plus the key detail. Avoid ALL CAPS and exclamation marks.' },
  em3: { promptEn: 'How do you politely close a business email expecting a reply from a manager?', explEn: '"Looking forward to hearing from you" is the classic, polite closing phrase when expecting a reply.' },
  em4: { promptEn: 'How do you politely ask someone to confirm receipt of a file?', explEn: '"Could you please confirm that…" is a soft, standard request in business correspondence.' },
  em5: { promptEn: 'How do you politely redirect a client to the right colleague?', explEn: '"I’m copying…" is a polite way to include the right person on CC and hand the question over to them.' },
  em6: { promptEn: 'Which sign-off fits if you don’t know the recipient’s name and started with "Dear Sir or Madam"?', explEn: 'Traditionally, "Dear Sir or Madam" pairs with "Yours faithfully". "Best regards" is a safe choice for almost any situation.' },
  em7: { promptEn: 'Choose the clearest call to action at the end of the email:', contextEn: 'You sent a commercial proposal and want feedback by Friday.', explEn: 'A specific request plus a clear deadline ("by Friday") phrased gently ("Could you…?") is best business style.' },
  em8: { promptEn: 'A client is unhappy with the contract and wants a discount. What is the best reply?', explEn: 'First acknowledge the client’s position ("I understand…"), then explain your position — polite and firm.' },
  // Meetings (mm1..mm8)
  mm1: { promptEn: 'You are chairing a meeting and want to move to the next agenda item:', explEn: '"Let’s move on to…" is the standard, gentle phrase a meeting leader uses to move to the next topic.' },
  mm2: { promptEn: 'How do you politely disagree with a colleague in a meeting?', explEn: 'The "partial agreement + gentle doubt" technique ("I see your point, but…") sounds respectful and constructive.' },
  mm3: { promptEn: 'You want to politely take the floor while colleagues are debating:', explEn: 'Polite turn-taking: a brief apology for interrupting plus a clear request to add one point.' },
  mm4: { promptEn: 'How do you summarize the meeting and agree on next steps at the end?', explEn: '"To sum up" is a clear summary signal. It always helps to confirm agreements and next steps.' },
  mm5: { promptEn: 'A colleague is speaking too vaguely. How do you ask for specifics?', explEn: '"Could you give us a concrete example…?" asks for specifics tactfully without putting the speaker down.' },
  mm6: { promptEn: 'You need to assign a task and clarify the deadline:', explEn: 'A good task assignment names the owner, the concrete task ("take ownership of") and a specific deadline.' },
  mm7: { promptEn: 'You didn’t have time to prepare for the report discussion. How do you say so professionally?', explEn: '"I haven’t had a chance to…" is a polite way to say you haven’t had time to do something yet.' },
  mm8: { promptEn: 'You want to make sure everyone understood the agreements:', explEn: 'The neutral question "Is everything clear to everyone?" checks understanding without putting pressure on one person.' },
  // Negotiations (ng1..ng7)
  ng1: { promptEn: 'A client asks for a 20% discount. You can only give a discount on a larger order:', explEn: 'Core negotiation principle: make a concession only in exchange for something ("We could consider X if you…").' },
  ng2: { promptEn: 'A partner’s offer doesn’t work for you. How do you professionally say "that’s not feasible"?', explEn: '"I’m afraid…" softens a refusal, and "workable" is an excellent negotiation word meaning practical/possible.' },
  ng3: { promptEn: 'You want to propose a compromise ("meet in the middle"):', explEn: '"Find a middle ground" is a natural idiom for reaching a compromise that works for both sides.' },
  ng4: { promptEn: 'You want to agree on the scope of services first before discussing price:', explEn: 'Agree on the scope first, then discuss price — a classic, smart order in negotiations.' },
  ng5: { promptEn: 'You want to pause negotiations and check your internal budget:', explEn: 'A polite request for a pause with a specific timeframe ("a couple of days") and a reason.' },
  ng6: { promptEn: 'You want to close the deal and move on to drafting the contract:', explEn: '"We’re aligned on…" means we agree on the points; "shall we move ahead…?" proposes action.' },
  ng7: { promptEn: 'A client says competitors are cheaper. How do you respond professionally?', explEn: 'Instead of criticizing competitors, ask about scope and quality included at that price.' },
  // HR & interviews (hr1..hr5)
  hr1: { promptEn: 'How do you answer "What are your strengths?" without empty clichés?', explEn: 'A strong answer is specific: it names a concrete professional skill ("organizing complex projects").' },
  hr2: { promptEn: 'Choose the best structure for answering about a weakness:', explEn: 'Strong structure: a real, moderate area for growth plus what you are concretely doing to improve it.' },
  hr3: { promptEn: 'HR asks: "Why did you leave your last job?" Choose the diplomatic answer:', explEn: 'Talk about the future and professional goals, not personal grievances with a former employer.' },
  hr4: { promptEn: 'You didn’t understand the interviewer’s question during an online interview:', explEn: 'Politely asking them to rephrase ("Could you rephrase…") shows confident, mature communication.' },
  hr5: { promptEn: 'The interview is ending and you want to say a warm goodbye:', explEn: 'Warm thanks for their time plus a positive mention of the team leaves a great final impression.' },
  // Phone (ph1..ph4)
  ph1: { promptEn: 'You are calling a client. How do you politely state your name and the purpose of the call?', explEn: 'Phone formula: "This is [Name] calling from [Company] regarding [topic]."' },
  ph2: { promptEn: 'The other person’s voice is faint / the line is noisy:', explEn: '"The line is breaking up" is the classic idiom for a bad connection. Follow with a polite request to repeat.' },
  ph3: { promptEn: 'You can’t talk right now because you are in a meeting:', explEn: 'Give a neutral reason and propose a specific time to call back ("call you back at…").' },
  ph4: { promptEn: 'You answer a call for a colleague who is away from their desk:', explEn: '"Would you like to leave a message?" is the standard polite offer.' },
  // Vocabulary (vc1..vc8)
  vc1: { promptEn: 'Choose the correct business meaning of the word "revenue":', explEn: 'Revenue is total income from sales before expenses; profit is what remains after expenses.' },
  vc2: { promptEn: 'What does "meet a deadline" mean?', explEn: 'To "meet a deadline" is to finish by the required time. "Miss a deadline" is the opposite — failing to finish on time.' },
  vc3: { promptEn: 'Choose the correct meaning of the word "stakeholders":', explEn: 'Stakeholders are broader than shareholders: everyone with an interest in a project or business.' },
  vc4: { promptEn: 'Which word fits "the project is on ______" (proceeding strictly on time)?', explEn: 'The fixed expression is "on schedule" — progressing according to plan, with no delays.' },
  vc5: { promptEn: 'What does the finance term "gross margin" mean?', explEn: 'Gross margin is revenue minus direct cost of goods/services; net margin accounts for all expenses and taxes.' },
  vc6: { promptEn: 'Choose the precise meaning of "bottleneck" in a process discussion:', explEn: 'A bottleneck literally means the narrow neck of a bottle — the stage that limits the speed of the whole process.' },
  vc7: { promptEn: 'What does "to follow up on an email" mean?', explEn: 'To follow up is to politely remind or continue the discussion after an email or meeting.' },
  vc8: { promptEn: 'Choose the natural collocation: "to raise … in a meeting":', explEn: '"Raise a concern" or "raise an issue" means to politely bring up a question or risk in a meeting.' },
  // Grammar (gr1..gr8)
  gr1: { promptEn: 'Complete the phrase with the correct verb tense:', explEn: 'With a finished past time marker (yesterday morning), use Past Simple: "finished".' },
  gr2: { promptEn: 'Choose the correct Present Perfect form for a project status update:', explEn: 'With "already" and a result that exists now in this period, use Present Perfect: "we have signed".' },
  gr3: { promptEn: 'A conditional offer in negotiations — which verb form follows "could"?', explEn: 'After modal verbs like "could", use the bare infinitive without "to": "could you give us…".' },
  gr4: { promptEn: 'Second Conditional for a hypothetical offer in negotiations:', explEn: 'Hypothetical condition: If + Past Simple, … would + base verb ("If you paid, we would reduce").' },
  gr5: { promptEn: 'Choose the correct preposition: "We are responsible ______ quality control."', explEn: 'The fixed phrase is "be responsible for" — use the preposition "for".' },
  gr6: { promptEn: 'Choose the correct option with an uncountable noun:', explEn: '"Advice" is uncountable: say "some advice" or "a piece of advice", never "an advice".' },
  gr7: { promptEn: 'Reported speech in a meeting report:', explEn: 'When reporting words in the past ("She said…"), shift to a past form: "was delayed".' },
  gr8: { promptEn: 'A polite request in a business email:', explEn: '"Could you please + base verb" is the standard gentle request formula in business English.' },
  // Fill in the blank (fl1..fl13)
  fl1: { promptEn: 'Fill in the two missing words (verb "look"):', explEn: 'The fixed phrase is "I am looking forward to…" — expressing genuine anticipation for a meeting.' },
  fl2: { promptEn: 'Fill in the missing word meaning "timetable / schedule":', explEn: 'Both "on schedule" and "on track" work here — both mean progressing according to plan!' },
  fl3: { promptEn: 'Fill in the missing word meaning "final date by which something must be done":', explEn: '"Deadline" is the final date to complete a task; "due date" is often used for payment dates too.' },
  fl4: { promptEn: 'Fill in a polite modal verb starting with "W" (or "C"):', explEn: '"Would you be open to…?" politely asks whether someone is willing to consider an idea. "Could" also works.' },
  fl5: { promptEn: 'Fill in a noun meaning "an answer to a message":', explEn: 'Both "reply" and "response" mean an answer — both are accepted here!' },
  fl6: { promptEn: 'Fill in a plural noun meaning "companies that supply goods":', explEn: 'After "three" we need a plural noun: "suppliers".', hintEn: 'A 9-letter word ending in -s.' },
  fl7: { promptEn: 'Fill in the correct preposition:', explEn: 'The fixed phrase is "in detail" — thoroughly, with details.', hintEn: 'A 2-letter preposition.' },
  fl8: { promptEn: 'Fill in the preposition before "international teams":', explEn: 'For experience with people or teams: "experience with teams" or "experience working with teams".' },
  fl9: { promptEn: 'Fill in the missing word meaning "a reduction in price":', explEn: 'A discount is a reduction in price: "a ten percent discount" or "a 10% discount".' },
  fl10: { promptEn: 'Fill in the missing word in the idiom "keep someone in the …" (keep informed):', explEn: 'The business idiom is "keep someone in the loop" — keep them informed about developments.' },
  fl11: { promptEn: 'Fill in the auxiliary verb for Present Perfect:', explEn: 'Present Perfect is "have/has + past participle". With "I" use "have" (or the contraction "I\'ve").' },
  fl12: { promptEn: 'Fill in the word after "net" meaning "profit left after all costs and taxes":', explEn: '"Net profit" is profit after deducting all expenses and taxes.' },
  fl13: { promptEn: 'Fill in the particle in the phrasal verb "walk … through" (explain step by step):', explEn: '"Walk someone through something" means to guide someone through material step by step.' },
  // Word order (or1..or12)
  or1: { promptEn: 'Build a polite phrase thanking someone for a file:', explEn: 'Start with thanks ("Thank you for"), then the action ("sending me") and the object ("the updated report").' },
  or2: { promptEn: 'Build a question asking a colleague’s opinion in a meeting:', explEn: 'Question order: "Could I ask" → whose opinion ("your opinion") → about what ("on the new deadline?").' },
  or3: { promptEn: 'Build an offer of a discount in exchange for larger volume:', explEn: 'An "if" condition goes first, followed by the main clause with "could".' },
  or4: { promptEn: 'Build a strong sentence about your best skill:', explEn: 'Subject ("My strongest skill") → verb ("is coordinating") → detail ("international projects").' },
  or5: { promptEn: 'Build a polite request to call someone back later:', explEn: 'A polite request starts with "Could I", then the verb and the specific time.' },
  or6: { promptEn: 'Build a sentence about an attached file:', explEn: '"I have attached" → what is attached → the purpose ("for your review").' },
  or7: { promptEn: 'Build a gentle disagreement with a colleague:', explEn: '"I understand…, but I see it…" is a gold-standard pattern for polite disagreement.' },
  or8: { promptEn: 'Build a smooth transition to the next presentation slide:', explEn: '"Let me now turn to…" smoothly moves your audience to the next topic.' },
  or9: { promptEn: 'Propose a compromise solution (starting small and scaling later):', explEn: 'Logical sequence: pilot project first, scale later ("scale it later").' },
  or10: { promptEn: 'Summarize what was agreed before the meeting ends:', explEn: '"So, just to confirm" is a polite opener for a final check of agreements.' },
  or11: { promptEn: 'Thank a client for yesterday’s meeting:', explEn: 'The structure is "It was great + verb-ing" ("It was great meeting you").' },
  or12: { promptEn: 'Explain the benefit of the investment to your audience:', explEn: 'Pattern "help somebody do something": "helps us reduce costs", and by how much — "by twenty percent".' },
  // Rewrite (rw1..rw8)
  rw1: { promptEn: 'Rewrite this blunt command as a polite business request (in English):', explEn: 'A direct command like "Send me…" sounds harsh. A question with "Could you please…?" is polite and natural in business.', labelsEn: ['Polite request form (Could you / Would you / Can you please)', 'Mentions the report'] },
  rw2: { promptEn: 'You disagree with a colleague’s idea. Rewrite the phrase gently and professionally:', explEn: 'In business culture you criticize the idea, not the person. Softly frame disagreement ("I see your point, but…").', labelsEn: ['Acknowledges the other person’s view (I understand / I see your point)', 'Gentle disagreement with but / however / not sure', 'Mentions the budget'] },
  rw3: { promptEn: 'Write a polite request to move a meeting from 14:00 to 16:00 and give a reason:', contextEn: 'Situation: you need to move a meeting from 2:00 p.m. to 4:00 p.m. Reason: you have an unexpected client call at 14:00.', explEn: 'When rescheduling, suggest a specific new time right away — it saves time for both sides.', labelsEn: ['Polite question about moving it (Would it be possible / Could we)', 'States the new time (4 p.m. / 16:00 / four)', 'Mentions the reason (client / call / conflict / meeting)'] },
  rw4: { promptEn: 'Rewrite this rough refusal so it sounds professional:', explEn: 'A refusal sounds much more professional when you offer a realistic alternative ("…but I can have it ready by…").', labelsEn: ['Polite apology or softener (I\'m sorry / I\'m afraid / Unfortunately)', 'Honest that today isn\'t possible (can\'t / not able)', 'Offers an alternative time (tomorrow / morning / Monday)'] },
  rw5: { promptEn: 'A client asks for a 30% discount. Reply softly but firmly and offer an alternative:', explEn: 'Don’t shut the door with a plain "No". Show what IS possible ("…but we could look at…").', labelsEn: ['Polite opener (I\'m afraid / Unfortunately / I understand)', 'Clearly says you can\'t (can\'t / cannot / unable)', 'Offers an alternative (if you… / could offer / but)'] },
  rw6: { promptEn: 'Make this interview answer specific and professional (in English):', explEn: '"Communicating with different stakeholders" or "working well in cross-functional teams" sounds far more convincing than a generic "good worker".', labelsEn: ['Names a concrete professional skill (team / communicate / experience / project)', 'Avoids the generic phrase "good worker"'] },
  rw7: { promptEn: 'Make the question invitation at the end of a presentation warmer and more professional:', explEn: 'People feel much more comfortable responding to "What questions do you have for me?" than a closed "Any questions?".', labelsEn: ['Thanks the audience (Thank you)', 'Warm, open invitation for questions'] },
  rw8: { promptEn: 'Turn this accusation into a constructive request for action:', explEn: 'Describe the fact ("the invoice hasn’t been sent yet") instead of blaming the person ("you forgot"), and add a polite request.', labelsEn: ['Mentions the invoice', 'Polite request to do it (Could you / Please)', 'Gives a deadline or reason (today / on time / payment)'] },
  // Email writing (em-w1..em-w5)
  'em-w1': {
    promptEn: 'Write a short business email to a client: apologize for a delayed order, explain the reason and give the new delivery date (Wednesday).',
    explEn: 'Apology email structure: Dear … → purpose & apology in the first paragraph → brief reason and exact new deadline → reassurance/control → Best regards. Leave a blank line between paragraphs so it’s easy to read on a phone!',
    labelsEn: ['Business greeting (Dear … / Hi …)', 'Apology for the delay (sorry / apologize)', 'Brief reason (customs / port / shipment / logistics)', 'New delivery day — Wednesday', 'Polite sign-off (Best regards / Kind regards / Sincerely)'],
    hintEn: 'Useful starters: "I am writing to apologize for…", "Due to…", "We will deliver… on Wednesday", "Best regards".',
  },
  'em-w2': {
    promptEn: 'Write a follow-up email after meeting a partner named Alex: thank them, recap a pilot project starting June 1 and a Friday call.',
    explEn: 'In a follow-up email give a short recap of agreements ("To summarize our discussion, we agreed to…") and clear next steps with dates — your partner won’t have to reconstruct the conversation.',
    labelsEn: ['Greeting by name (Dear Alex / Hi Alex)', 'Thanks for the meeting (thank you for the meeting)', 'Mentions the pilot project (pilot)', 'Mentions dates (June and/or Friday)', 'Concrete next step (send proposal / confirm / call)', 'Professional closing (Best regards / Kind regards)'],
    hintEn: 'Phrases: "Thank you for the great meeting yesterday", "Just to recap…", "Our next steps are…".',
  },
  'em-w3': {
    promptEn: 'Write a polite refusal to a partner who asked for a month of free services: decline gently and offer 10% off the first month.',
    explEn: 'A strong commercial "no" follows this formula: thanks → respectful refusal → alternative ("While we can’t…, we would like to offer…") → checking interest.',
    labelsEn: ['Greeting (Dear/Hi)', 'Positive opening / thanks (Thank you / appreciate)', 'Softly declines working for free (can\'t / unable / not able)', 'Mentions 10% discount (10% / 10 percent / ten percent)', 'Mentions the first month', 'Polite sign-off (regards / sincerely)'],
    hintEn: 'Notice "While we aren\'t able to…, we would like to offer…" — it sounds flexible, not harsh.',
  },
  'em-w4': {
    promptEn: 'Write a short team meeting invitation: Monday at 10:00, Room B, agenda topics: budget and deadlines.',
    explEn: 'Meeting invitations are valued for clarity: day, time, place and two agenda points are absorbed in five seconds.',
    labelsEn: ['Team greeting (Hi team / Dear team / Hello everyone)', 'Day of the week — Monday', 'Time — 10', 'Room — Room B', 'Budget topic (budget)', 'Deadlines topic (deadlines / timelines)'],
    hintEn: 'Simple template: Hi team → Please join our meeting on … at … in … → Topics: …',
  },
  'em-w5': {
    promptEn: 'Write a cover letter for an Account Manager position (about 70–100 words).',
    explEn: 'Classic cover letter structure: 1) Role you want and who you are → 2) Proof (experience + a strong number) → 3) Interest in the company and invitation to interview.',
    labelsEn: ['Greeting (Dear Hiring Manager / Dear …)', 'Job title Account Manager mentioned', 'Work experience stated (5 years / sales experience)', 'Specific achievement or number (25% / retention / revenue)', 'Openness to an interview (interview / discuss / meet)', 'Professional sign-off (regards / sincerely)'],
    hintEn: 'Ready-made phrases: "I am writing to express my interest in…", "In my current role, I…", "I would welcome the opportunity to…".',
  },
};

const EX_CONTEXTS_OK = new Set(['em1', 'em2', 'em7', 'rw3']);

export function getExerciseCopy(ex: Exercise): ExerciseCopy & { textEn?: string } {
  const base = EX_EN[ex.id];
  let contextEn: string | undefined;
  if (base?.contextEn) {
    contextEn = base.contextEn;
  } else if (ex.textEn && !/[А-Яа-яЁё]/.test(ex.textEn)) {
    // For mcq/fill/rewrite, textEn is the English sentence or context prompt
    contextEn = ex.textEn;
  } else if (EX_CONTEXTS_OK.has(ex.id)) {
    contextEn = base?.contextEn;
  }
  const isBlankSentence = ex.kind === 'mcq' || ex.kind === 'fill' || ex.kind === 'rewrite';
  return {
    promptEn: base?.promptEn || 'Complete the business English task below.',
    contextEn,
    textEn: isBlankSentence ? contextEn : undefined,
    explEn: base?.explEn || 'Review the model answer and the useful phrases in it.',
    labelsEn: base?.labelsEn,
    hintEn: base?.hintEn || (ex.hintRu && !/[А-Яа-яЁё]/.test(ex.hintRu) ? ex.hintRu : undefined),
  };
}

export const QZ_EN: Record<string, string> = {
  q001: 'A business email opens with "Dear [Name]" and a polite opener like "I hope this email finds you well" — a classic professional opening.',
  q002: '"Please find attached…" is the standard business phrase for "Attached is…"; attached means "joined to the email".',
  q003: 'We write to someone about something — "write to you about the new contract".',
  q004: 'An effective subject line immediately gives the order number, what changed and the new timeframe, so the recipient can find it later.',
  q005: '"You’re welcome — happy to help!" is a warm, professional response to a thank-you email.',
  q006: 'With a finished point in time in the past (yesterday, last Friday, three minutes ago), use Past Simple ("I sent… yesterday"), not Present Perfect.',
  q007: 'A polite reminder about an overdue invoice focuses on the fact ("We haven’t received…") and asks about timing rather than blaming.',
  q008: 'RSVP comes from French "répondez s’il vous plaît" — please let the host know whether you will attend.',
  q009: 'FYI means "For Your Information" — often added when forwarding an email for awareness only.',
  q010: 'Thanks for the invitation + soft refusal "Unfortunately…" + neutral reason ("prior commitment" — another engagement in the diary) = textbook business refusal.',
  q011: 'When addressing someone by name ("Dear Mr. Smith"), the classic sign-off is "Yours sincerely"; "Yours faithfully" pairs with "Dear Sir or Madam".',
  q012: 'CC = Carbon Copy, a visible copy of the email; BCC = Blind Carbon Copy, hidden from other recipients.',
  q013: 'To "park this discussion" (set it aside for now and return to it later) is a tactful, accepted way to get back to the agenda.',
  q014: 'Meeting minutes (often just "the minutes") are the written record of topics discussed, decisions made and who is responsible.',
  q015: '"Could I add…?" is a polite request — after "could" use the bare infinitive without "to".',
  q016: 'A good summary ("To recap") names a specific owner, the concrete task and the deadline.',
  q017: 'An agenda is the plan of topics for a meeting; an "item on the agenda" is one topic on that list.',
  q018: 'Naming the exact part you missed ("the part about the deadline") means they repeat only what you need, not the whole talk.',
  q019: 'After "when" in a future time clause we use a present tense (Present Continuous here): "when they aren’t speaking".',
  q020: '"With respect…" and "I have a slightly different perspective…" let you disagree with a manager respectfully and with reasoning.',
  q021: 'To "take it offline" means to move a side topic out of the main meeting and discuss it later with fewer people.',
  q022: 'Action items are the concrete tasks agreed at a meeting that people need to complete.',
  q023: 'For someone’s origin or country, use "from": "our guest from Germany".',
  q024: '"We’re over time" (we’ve gone past the scheduled end) and "wrap up" (summarize and finish) politely close a meeting that is running long.',
  q025: 'In the Second Conditional, modal verbs like "could" are used without "to": "you could give us…".',
  q026: 'A concession is something you give up or offer in a negotiation — like a discount or more flexible delivery dates.',
  q027: 'Politely push back on an unfavorable number without conflict and steer toward solutions ("let’s see what volume would make… possible").',
  q028: 'Terms and conditions (T&Cs) are the clauses and conditions of a contract.',
  q029: 'The structure "if you commit to…" lets you secure a real commitment from the client in return for your offer.',
  q030: 'An agreement between two sides is "agreement between the parties" (or an agreement between us).',
  q031: 'Net 30 is a standard payment term: pay the full invoice within 30 days of the invoice date.',
  q032: 'When you hit a wall on one parameter (price), skilled negotiators shift to other levers of value — payment terms, volume or service.',
  q033: 'A counteroffer is a proposal made in response to an offer during bargaining.',
  q034: 'An open or alternative question helps uncover the other side’s priorities and find areas of agreement.',
  q035: 'After "suggest" in formal business English, English uses the subjunctive — the base form of the verb: "(that) the supplier be".',
  q036: 'Lead time is the total time from placing an order to receiving it — a key term when negotiating with suppliers.',
  q037: 'Revenue (the top line) comes before deductions; profit (the bottom line) is the financial result after costs.',
  q038: 'Cash flow is the movement of money in and out of a business. Positive cash flow means more money coming in than going out.',
  q039: 'Phrasal verb "cut down on expenses" and correct plural/uncountable noun: costs/expenses (never "percents").',
  q040: 'ROI (return on investment) measures how profitable an investment is compared with how much you put into it.',
  q041: 'Fixed costs (rent, fixed salaries) stay the same; variable costs grow with production or sales volume.',
  q042: '"How much" asks about an uncountable amount such as money or budget: "How much budget…?". "How many" is for countable items.',
  q043: 'Asking about the specific number you need ("clarify the figure for Q3 operating costs") saves everyone’s time.',
  q044: 'The break-even point is when revenue equals total costs — the business makes neither profit nor loss.',
  q045: 'Overheads are ongoing running costs of a business (rent, utilities, admin) not tied to producing one specific unit.',
  q046: '"Last year" refers to a finished past period, so use Past Simple "increased". Here turnover means revenue/sales.',
  q047: 'An invoice is a bill requesting payment. "To invoice a client" means to send them a bill.',
  q048: '"Year-on-year" (comparing with the same period a year ago) plus a clear driver ("driven by…") is professional financial reporting language.',
  q049: 'Onboarding covers all stages of settling a new hire into a role — training, meeting the team and first tasks.',
  q050: 'Use "be responsible for something"; for your current role say "I am responsible for…".',
  q051: 'The STAR method structures examples clearly: Situation → Task → Action you took → measurable Result.',
  q052: 'A notice period is typically two weeks or one month, depending on the country and contract.',
  q053: 'A probation (period) is the trial period at the start of a new job.',
  q054: 'After "Perhaps you…", the modal "could" creates a gentle suggestion instead of an order.',
  q055: 'A strong career-goals answer connects your own growth (senior role, strategy, mentoring) with value for the company long term.',
  q056: 'Employee turnover is staff churn — different from revenue, which British English often calls turnover!',
  q057: 'Asking for a couple of days to think is completely normal when you thank them and give a clear answer date ("by Thursday").',
  q058: 'Work-life balance is balance between work and personal life — a frequent interview topic about company culture.',
  q059: 'The phrase "in charge of" is followed by a gerund (-ing): "in charge of managing", not "to manage".',
  q060: 'A strong presentation opening hooks attention with a question or surprising fact ("Did you know that…?"), not apologies.',
  q061: 'A key takeaway is the main message — the one or two ideas the audience should remember from your talk.',
  q062: 'We "look at a graph / look at a slide" — the preposition is "at".',
  q063: '"In simple terms, this slide shows that…" is a great presenter’s bridge to explain complex data clearly.',
  q064: 'The correct option is grammatically right ("On the other hand" + "despite" + noun). Remember: "despite + noun" vs "although + subject + verb".',
  q065: 'A trend is a direction of change: upward, downward, or flat/stable.',
  q066: 'Honestly admitting you don’t have the exact figure and promising to check and send it by a specific time builds more trust than guessing numbers.',
  q067: '"In conclusion" or "To wrap up" clearly signal the ending and guide listeners to the key message.',
  q068: 'In Present Simple with "she", the verb takes -s ("works"); "works as a…" describes a job role.',
  q069: 'In Present Perfect questions, the auxiliary "have" comes before the subject: "Where have you worked…?".',
  q070: 'Complaints "are handled" (passive voice) — Present Simple Passive for a regular process.',
  q071: 'Use "who" for people in the subject position: "The colleague who handles…".',
  q072: 'In "look forward to", "to" is a preposition, so it is followed by a gerund (-ing): "look forward to hearing from you".',
  q073: 'Short adjectives ending in -e form the comparative with -er (cheap → cheaper) without "more".',
  q074: 'After negative adverbials at the start of a sentence (Under no circumstances, Never, Rarely), use inversion: should + subject + verb.',
  q075: 'A backlog is accumulated unfinished work or a queue of tasks waiting to be done.',
  q076: 'To streamline means to simplify and organize a process so it works more efficiently.',
  q077: 'Politely asking someone to repeat plus briefly explaining why (the connection is noisy) is standard phone etiquette.',
  q078: 'The second sentence says retail chains worried about higher shelf prices and falling sales.',
  q079: 'The text states explicitly that they "absorbed the extra cost through a simpler delivery schedule".',
  q080: 'The text says: "After three months, repeat orders from eco-conscious cafés rose by 22 percent…".',
  q081: 'The final sentence states: "By September, BrightLeaf\'s overall profit was higher than before the switch".',
  q082: 'The text explains that instead of lengthening shifts, the company cut internal meetings and added a two-hour morning focus block.',
  q083: 'They formed a comparison group "to compare results" — so they could measure the effect.',
  q084: 'The text says: "response times improved by twelve percent…, staff sick days fell sharply, and customer satisfaction stayed almost identical".',
  q085: 'The last sentence says: "Management plans to extend the trial to the sales department next quarter".',
  q086: 'The definition is in the first sentence: "how quickly the supplier can restore deliveries after a factory breakdown or transport disruption".',
  q087: 'That supplier’s recovery time was about four weeks — too risky for the client.',
  q088: 'The chosen supplier kept backup machines at a second site and promised deliveries within four days.',
  q089: 'A flood shut the first (cheaper) candidate’s main warehouse, while GreenPeak’s deliveries still arrived on time.',
  q090: 'The team expected complaints about app outages, yet 78% simply didn’t understand investment terms in push notifications.',
  q091: 'Direct quote from the text: customers "felt embarrassed to ask staff for explanations".',
  q092: 'The bank replaced jargon with plain language, added one-line glossary tooltips and a short explainer video.',
  q093: 'The 31% rise happened "without any increase in the marketing budget".',
};

export function getQuizQuestionEn(q: { id: string; questionEn: string }): string {
  if (q.id === 'q036') return 'What does "lead time" mean in procurement?';
  return q.questionEn;
}

export function getQuizExplanationEn(q: { id: string }): string {
  return QZ_EN[q.id] || 'Compare the options and review the grammar rule or phrase in context.';
}

export const QUIZ_DECK_EN: Record<string, { title: string; subtitle: string }> = {
  'qd-mixed': { title: 'General Business English', subtitle: 'Mixed quiz: grammar, vocabulary, business etiquette and reading' },
  'qd-emails': { title: 'Business Emails', subtitle: 'Openings, subject lines, polite replies and closings' },
  'qd-meetings': { title: 'Meetings & Communication', subtitle: 'Agenda, polite disagreement, summaries and interruptions' },
  'qd-neg-finance': { title: 'Negotiations & Numbers', subtitle: 'Discounts, terms, invoices, revenue and margins' },
  'qd-hr': { title: 'HR & Job Interviews', subtitle: 'Experience, STAR answers, onboarding and hiring' },
  'qd-exam': { title: 'Mini Exam with Reading', subtitle: 'A real business passage plus grammar and vocabulary questions' },
};

export const CATEGORY_LABELS_EN: Record<ExerciseCategory | 'all', string> = {
  all: 'All topics',
  emails: 'Emails',
  meetings: 'Meetings',
  negotiations: 'Negotiations',
  interviews: 'Interviews',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  phone: 'Phone calls',
  presentations: 'Presentations',
};

export const KIND_LABELS_EN: Record<ExerciseKind, string> = {
  mcq: 'Choose the phrase',
  fill: 'Complete the word',
  order: 'Build the phrase',
  rewrite: 'Make it polite',
  email: 'Write an email',
};

export interface ScenarioCopy {
  shortTitle: string; // e.g. "Job interview" for Role-play cards
  roleEmma: string;
  roleUser: string;
  context: string;
  structureTip: string;
  pointsEn: string[];
  vocabMeanings: string[];
}

export const SCEN_EN: Record<string, ScenarioCopy> = {
  s01: {
    shortTitle: 'Job interview',
    roleEmma: 'Hiring manager',
    roleUser: 'Candidate for Project Coordinator',
    context: 'You are at a final interview for a Project Coordinator position at an international company. Emma is one of the hiring managers.',
    structureTip: 'Briefly give a bit of background, explain why this role excites you and back it up with one concrete result.',
    pointsEn: ['Briefly share your experience', 'Explain why you want this specific role', 'Give a concrete skill or result', 'Use a linking phrase or mention the future'],
    vocabMeanings: ['In charge of or accountable for something', 'A team made up of people from different departments', 'Finish work by the agreed deadline', 'Very good ability to plan and organize work', 'Your most important results and successes', 'People or groups affected by a project'],
  },
  s02: {
    shortTitle: 'Salary negotiation',
    roleEmma: 'HR Director',
    roleUser: 'Candidate with a job offer',
    context: 'You have been offered the position, but the compensation package is still open for discussion. Emma asks about your salary expectations and priorities.',
    structureTip: 'Name a realistic range or number, justify it with experience and market data, and show flexibility on other benefits.',
    pointsEn: ['Thank them warmly and stay positive', 'Give a specific salary number or range', 'Justify the figure with experience or market data', 'Show openness to discussing other benefits'],
    vocabMeanings: ['Fixed pay before bonuses and extras', 'The pay level you hope to receive', 'Benefits like insurance, vacation and bonuses', 'Yearly performance-related payment', 'Typical salary band on the market', 'Total pay and benefits package'],
  },
  s03: {
    shortTitle: 'Team update',
    roleEmma: 'Meeting chair',
    roleUser: 'Team member giving a progress report',
    context: 'It is a weekly project meeting. Before moving to the budget slides, Emma asks you for a short update on your part of the work.',
    structureTip: 'Cover three things: what is done, what is blocked, and what happens next (with dates).',
    pointsEn: ['Your area of responsibility', 'What is finished or going well', 'A problem or blocker holding things up', 'A plan of action or next step'],
    vocabMeanings: ['Briefly report on current progress', 'Going according to plan', 'Later than planned', 'Main problem blocking progress', 'Draw attention to a problem early', 'Actions planned after this'],
  },
  s04: {
    shortTitle: 'Price pushback',
    roleEmma: 'Skeptical client',
    roleUser: 'Company representative after a pitch',
    context: 'You have just presented your solution to a potential client. They like the idea, but the price feels too high to them.',
    structureTip: 'Acknowledge their budget concern without arguing, show concrete ROI or savings, and offer a flexible next step.',
    pointsEn: ['Acknowledge the objection respectfully without arguing', 'Show value or benefit (ROI, savings, impact)', 'Give an example, figure or fact', 'Suggest a compromise or next step'],
    vocabMeanings: ['Profit or value gained relative to money spent', 'Justifies the money spent on it', 'Money saved over months or years', 'Launch in stages rather than all at once', 'Giving good value relative to cost', 'How much benefit you get for the price'],
  },
  s05: {
    shortTitle: 'Angry client',
    roleEmma: 'Frustrated client at BrightStone Retail',
    roleUser: 'Customer support manager',
    context: 'The client is calling directly: their order should have arrived yesterday and their warehouse team is idle and losing money. You are responsible for fixing the situation.',
    structureTip: 'Apologize sincerely, explain briefly without excuses, give an exact delivery time and take ownership of the fix.',
    pointsEn: ['Apologize sincerely and acknowledge their frustration', 'Give a concrete explanation without excuses', 'State an exact time or delivery date', 'Take ownership and name next steps or compensation'],
    vocabMeanings: ['Heartfelt, genuine apologies', 'Late delivery of goods', 'Code to track a parcel online', 'Accept personal responsibility for solving it', 'Faster, priority shipping service', 'Make sure the problem doesn\'t happen again'],
  },
  s06: {
    shortTitle: 'Price & terms',
    roleEmma: 'Procurement buyer for a retail chain',
    roleUser: 'Supplier / B2B sales manager',
    context: 'Emma buys goods for a retail chain. She thinks $28 per unit is too high and is asking for a volume discount and longer payment terms.',
    structureTip: 'Never give a discount for free — link it to volume, and also address payment terms clearly.',
    pointsEn: ['State a discount in % or a new unit price', 'Tie the discount to order volume', 'Mention payment terms (payment days, deferral)', 'Close with a question or next-step proposal'],
    vocabMeanings: ['How many units a customer orders', 'Lower price for bigger orders', 'Conditions for paying invoices', 'Full payment due within 30 days', 'Price of one item', 'Compromise so both sides benefit'],
  },
  s07: {
    shortTitle: 'Networking',
    roleEmma: 'Business development professional at a conference',
    roleUser: 'Conference attendee',
    context: 'You are standing with coffee during a break at a large industry conference. A friendly stranger comes over to meet you — start a natural business small talk.',
    structureTip: 'Smile with your words, introduce yourself simply, answer why you came and ask her a question back.',
    pointsEn: ['Greet warmly and introduce yourself', 'Say something about your job or company', 'Explain why you are attending the conference', 'Ask Emma a question back'],
    vocabMeanings: ['Meet and talk with industry colleagues', 'Why someone is attending an event', 'Current directions and changes in an industry', 'Group discussion on stage with experts', 'Stay in contact after meeting', 'Exchange contact details or LinkedIn'],
  },
  s08: {
    shortTitle: 'Giving feedback',
    roleEmma: 'Designer on your team',
    roleUser: 'Team Lead',
    context: 'A client presentation went out on Friday with formatting errors. Emma is the designer who prepared it and admits she has been overloaded. As her team lead, give constructive feedback.',
    structureTip: 'Start with genuine recognition, be specific about behavior (not personality), explain impact and agree on support.',
    pointsEn: ['Start positively or acknowledge strengths', 'Name the specific behavior or issue, not the person', 'Explain impact on team or client', 'Propose a joint solution and ask her view'],
    vocabMeanings: ['Feedback meant to help improve, not criticize', 'Aspects where work could be better', 'Amount of work someone has to do', 'Review to catch mistakes before delivery', 'An interim deadline set earlier', 'I am available and open to talk'],
  },
  s09: {
    shortTitle: 'Project delay',
    roleEmma: 'Client / Steering committee representative',
    roleUser: 'Project Manager',
    context: 'The project is three weeks behind schedule. The steering committee meets tomorrow morning and expects a firm launch date. Emma calls to find out real timelines and the recovery plan.',
    structureTip: 'Give a realistic new date confidently, explain why the delay happened briefly and lay out your recovery and risk plan.',
    pointsEn: ['Clear proposal for a new date or timeline', 'Honest explanation of the real cause of delay', 'Action plan: how to get back on schedule', 'Risk control and regular communication'],
    vocabMeanings: ['Senior group overseeing a project', 'A firm, committed date for release', 'Three weeks later than planned', 'Plan to reduce or fix problems', 'Extra time kept for unexpected delays', 'Shift people, budget or time to where needed'],
  },
  s10: {
    shortTitle: 'Pitch an idea',
    roleEmma: 'Commercial Director',
    roleUser: 'Department head pitching a project',
    context: 'You have five minutes on the executive agenda. Sell the idea briefly: what it is, what business problem it solves and what you need to start.',
    structureTip: 'State the idea in one or two crisp sentences, quantify the problem, show measurable benefit and finish with a clear ask.',
    pointsEn: ['Clear summary of proposal in 1–2 sentences', 'Business problem and its scale or cost', 'Measurable benefit (numbers, savings, impact)', 'Clear request for resources or next step (the ask)'],
    vocabMeanings: ['Reasoned argument showing why a project is worth doing', 'A specific problem customers or the business struggle with', 'Net profit or bottom-line financial result', 'Small trial testing if an idea works in practice', 'Money earned back within half a year', 'People who have authority to approve decisions'],
  },
};

export function getScenarioCopy(s: Scenario): ScenarioCopy {
  return (
    SCEN_EN[s.id] || {
      shortTitle: s.titleEn,
      roleEmma: 'Business partner',
      roleUser: 'Business professional',
      context: 'A business conversation scenario.',
      structureTip: 'Speak clearly, give concrete details and finish with a question.',
      pointsEn: s.expectedPoints.map((p) => 'Key point in your answer'),
      vocabMeanings: s.vocabBank.map(() => 'Key business phrase'),
    }
  );
}

/** English MCQ options for exercises (preserves original index order). */
const MCQ_OPTIONS_EN: Record<string, string[]> = {
  vc1: ['Total income from sales before any expenses', 'Net profit left after all taxes and costs', 'Salaries paid to employees', 'Office rent and utility bills'],
  vc2: ['Meet a colleague at a cafe to chat about the deadline', 'Finish the work on time, by the agreed deadline', 'Move the deadline back by a month', 'Ask for extra team members to join'],
  vc3: ['Only the shareholders of the company', 'All people or groups affected by a project: clients, team, managers', 'Warehouse interns only', 'Raw material suppliers only'],
  vc5: ['Revenue minus direct cost of goods sold, shown as a percentage', 'The total number of employees in the company', 'A bank credit limit', 'Value added tax'],
  vc6: ['A bottleneck or constraint that slows down the whole process', 'A best-selling profitable product', 'The company’s largest client', 'A contract with favourable terms'],
  vc7: ['Write a reply or politely remind someone about an email to continue the topic', 'Delete the email thread', 'Forward the email to a spammer', 'Unsubscribe from a mailing list'],
  vc8: ['a concern', 'a wall', 'a street', 'hands of clients'],
};

export function getMcqOptionsEn(ex: Exercise): string[] {
  return MCQ_OPTIONS_EN[ex.id] || (ex.options || []);
}

/** English quiz options (index-aligned with QuizQuestion.options / correctIndex). */
const QZ_OPTIONS_EN: Record<string, string[]> = {
  q002: ['Errors were found in the report — please look for them', 'Please review the quarterly report attached to this email', 'The report is lost — go find it yourself', 'Soon I will find the report and send it to you'],
  q008: ['Forward the invitation to colleagues', 'Confirm or let the organizer know whether you will attend', 'Cancel the meeting permanently', 'Send the presentation ahead of time'],
  q009: ['Pass the message on to other teams', 'Just for your information (you don’t need to reply)', 'Please call back urgently', 'This is confidential financial information'],
  q012: ['To hide the recipient from everyone else', 'To send a visible copy of the email to extra recipients', 'To delete the email from the sender’s inbox', 'To move the email straight to spam'],
  q014: ['Seconds left until the meeting ends', 'A brief official record of the meeting and the decisions made', 'Free coffee during the break', 'How many minutes participants were late'],
  q017: ['A schedule for the weekend', 'On the list of topics to discuss at the meeting', 'In the vacation calendar', 'In the dismissal order'],
  q021: ['Let’s turn off our computers and go home', 'Let’s discuss this topic separately from the main meeting', 'Let’s throw the laptop in the bin', 'Let’s block internet access in the warehouse'],
  q022: ['Ideas for future sci-fi movies', 'A list of concrete tasks to do after the meeting (with owners)', 'The number of raised hands', 'Products in the warehouse'],
  q026: ['Accusing the other side of lying', 'Something you give up or offer in a bargain with the other side', 'A secret password to a presentation', 'The permanent end of all negotiations'],
  q028: ['Only the color of product packaging', 'Contract conditions (price, payment terms, delivery, liability, etc.)', 'The weather on the day of signing', 'Office visitor rules'],
  q031: ['Pay $30 cash right during the phone call', 'The invoice must be paid within 30 calendar days of its issue date', 'A 30% discount on networking equipment', 'Refusing to pay after 30 days'],
  q033: ['A follow-up call to the secretary', 'An offer made in response to another side’s offer, with changed terms', 'An invoice for office rent', 'Cancelling all discounts forever'],
  q036: ['A leader’s time on stage', 'The time between placing an order and receiving it', 'The length of lunch break at a factory', 'The working hours of a sales manager'],
  q037: ['They are exactly the same thing', 'Revenue is total sales income; profit is what remains after all costs', 'Profit is money on a bank card; revenue is customer debts', 'Revenue is the CEO’s salary; profit is the office budget'],
  q038: ['The number of coins in a shop’s cash register', 'The movement of money into and out of a company’s accounts', 'Only cash held by the cashier', 'The flow of customers in a shop'],
  q040: ['The number of new social media followers', 'The return or profit earned on the money invested', 'The total headcount of a department', 'The percentage of defective products'],
  q041: ['Costs that do not depend directly on production volume (like office rent)', 'Receipts corrected by an accountant', 'Only fines for breaking rules', 'Stocks bought on the stock exchange'],
  q044: ['To pay off a credit card', 'To reach the point where revenue covers all costs (zero loss, zero profit)', 'To go bankrupt forever', 'To sell company shares on the stock market'],
  q045: ['Money spent on billboards above a building', 'Indirect or ongoing business costs (office rent, utilities, admin costs)', 'Bonuses for overtime work', 'Salaries for truck drivers'],
  q047: ['A voice message transcript', 'A bill asking for payment for goods or services (with item list and total)', 'An employee’s passport from onboarding', 'Instructions for assembling a laptop'],
  q049: ['Passengers getting off a plane onto the stairs', 'The process of integrating and introducing a new hire to the company and role', 'Signing a warehouse lease agreement', 'An annual tax audit'],
  q052: ['How long you must wait for postal notifications', 'The working time after formally resigning before your last working day', 'A silence period during a job interview', 'How long an apartment lease lasts'],
  q053: ['Unpaid leave after a year of work', 'An initial trial period when company and employee test mutual fit', 'A fine for the first late arrival', 'Dismissal without any warning'],
  q056: ['Flipping an employee’s desk in the office', 'Staff turnover — the share of employees leaving a company over a period', 'How many goods employees sold', 'The warehouse shift schedule'],
  q058: ['The balance on your work card and in your wallet', 'A healthy balance between work duties and personal life/rest', 'Working two shifts every weekend', 'Weighing your work salary'],
  q061: ['A gift at the exit of the hall', 'The main takeaway or conclusion listeners should remember', 'The bill for dinner with conference guests', 'A folder of printed slides'],
  q065: ['Constantly falling sales', 'A steady upward trend in performance', 'A sudden crash with no recovery', 'No change at all'],
  q075: ['Free giveaway of gifts', 'A growing list of unfinished tasks waiting to be done', 'A five-year-old book of customer complaints', 'A portfolio of stocks on the stock exchange'],
  q076: ['Make a process simpler, faster and more efficient by removing unnecessary steps', 'Stop all business processes for a month', 'Add five new approval steps to every task', 'Move the process to paper letters'],
  q086: ['How long warehouse employees’ vacation lasts', 'How quickly a supplier can restore deliveries after a production or transport disruption', 'How long it takes to repair broken furniture for buyers', 'Time for negotiations before signing a contract'],
};

export function getQuizOptionsEn(q: { id: string; options: string[] }): string[] {
  return QZ_OPTIONS_EN[q.id] || q.options;
}
