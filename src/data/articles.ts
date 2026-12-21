import type { CEFRLevel } from '../types';

export interface DiscussionItem {
  /** Question Emma asks about this point */
  q: string;
  /** Topic tags/keywords that connect user answers to this point */
  tags: string[];
  /** Natural English reactions acknowledging what user might have said */
  acks: string[];
}

export interface Article {
  id: string; // a1..a8 (cover: public/articles/aX.jpg)
  headline: string;
  category: string;
  level: CEFRLevel;
  minutes: number;
  image: string; // public-relative path
  excerpt: string;
  paragraphs: string[];
  vocab: { word: string; meaning: string; example: string }[];
  takeaways: { en: string; note: string }[];
  /** Emma's friendly intro line before the first discussion question */
  openerEn: string;
  /** Core discussion sequence (6 points with questions & reaction templates) */
  questions: DiscussionItem[];
  /** Extra questions so discussion can continue naturally after the core ones */
  extraQuestions: string[];
}

export const ARTICLES: Article[] = [
  {
    id: 'a1',
    headline: 'The Four-Day Workweek: Can Less Time Lead to Better Work?',
    category: 'Future of Work',
    level: 'B2',
    minutes: 3,
    image: 'articles/a1.jpg',
    excerpt: 'Some companies are shrinking the workweek without cutting pay. Here is what happens when hours drop and focus time goes up.',
    paragraphs: [
      'Over the last few years, dozens of companies have tested a four-day workweek with full pay. Many use the "100-80-100" model: employees keep one hundred percent of their salary for working eighty percent of the hours, as long as they maintain one hundred percent of their productivity.',
      'The secret rarely comes from working faster at stressful deadlines. Instead, teams cut long meetings, batch routine messages into specific times of the day, and protect quiet blocks for deep work. People also book fewer sick days and report lower burnout.',
      'Still, the model is not perfect for every industry. Retail chains and hospitals cannot simply close on Fridays without disrupting service. For office-based businesses, though, the trials suggest one clear lesson: measuring results rather than hours at a desk often improves both output and loyalty.',
    ],
    vocab: [
      { word: 'workweek', meaning: 'The total number of working hours or days in one week', example: 'A shorter workweek can help people recharge on weekends.' },
      { word: 'productivity', meaning: 'How much useful work is produced for the effort and time spent', example: 'Our productivity rose when we reduced meetings.' },
      { word: 'deep work', meaning: 'Focused work on demanding tasks without interruptions', example: 'I block two mornings a week for deep work.' },
      { word: 'burnout', meaning: 'Extreme tiredness and stress caused by working too hard for too long', example: 'Flexible hours can reduce burnout in teams.' },
    ],
    takeaways: [
      { en: 'We should measure results rather than hours at a desk.', note: 'A strong opinion phrase for workplace debates.' },
      { en: 'Teams can protect quiet blocks for deep work.', note: 'Natural way to talk about focus time at work.' },
      { en: 'The model is not perfect for every industry.', note: 'Polite, balanced way to point out limitations.' },
    ],
    openerEn: 'I really enjoyed this piece on the four-day workweek — it makes you think about how we measure productivity.',
    questions: [
      {
        q: 'After reading this, what is your first impression of the 100-80-100 model — does it sound realistic or too optimistic?',
        tags: ['100-80-100', 'salary', 'hours', 'pay', 'model', 'realistic', 'optimistic'],
        acks: ['I think that is a fair reaction — keeping the full salary sounds great, though maintaining the output is the hard part.', 'Interesting perspective! Some managers do worry that fewer hours might hurt results.', 'Yes, the balance between hours and pay is exactly what makes this model so bold.'],
      },
      {
        q: 'The article says teams cut meetings and protect quiet blocks for deep work. What takes up the most time in your typical working day?',
        tags: ['meeting', 'meetings', 'messages', 'time', 'day', 'emails', 'interruptions', 'calls'],
        acks: ['That is so true — calendars can easily fill up with meetings before real work even starts.', 'That sounds like a packed schedule! Constant interruptions are a big hidden cost.', 'It is interesting how small daily habits take up much more time than big projects.'],
      },
      {
        q: 'Where do you stand on measuring results rather than hours at a desk? Does that fit how people are managed where you work?',
        tags: ['results', 'hours', 'desk', 'managers', 'management', 'trust', 'kpi', 'outcome'],
        acks: ['That makes a lot of sense — trusting people with outcomes usually brings out more ownership.', 'You raise a practical point: measuring results is easy in theory, but harder in roles with routine tasks.', 'I agree that measuring output changes the conversation completely.'],
      },
      {
        q: 'The article notes that hospitals and retail shops cannot just close on Fridays. How would you adapt a shorter week for an industry like that?',
        tags: ['hospital', 'retail', 'shops', 'shift', 'shifts', 'adapt', 'schedule', 'customers', 'stagger'],
        acks: ['Rotating schedules or staggered days off is a clever way around that problem.', 'Yes, customer coverage is the biggest practical hurdle outside office jobs.', 'That is a creative solution — it keeps service running without a single long closing day.'],
      },
      {
        q: 'Would a four-day week make you stay longer at a company, or are other benefits more important to you?',
        tags: ['salary', 'benefits', 'stay', 'loyalty', 'money', 'remote', 'flexible', 'career', 'promotion'],
        acks: ['That really shows what matters most to you professionally.', 'Fair enough — flexibility matters a lot, but good pay and meaningful work still count!', 'I like how you weighed that trade-off.'],
      },
      {
        q: 'What is one habit — like checking email constantly — that you think teams should change to get more done in fewer hours?',
        tags: ['email', 'habit', 'messages', 'phone', 'notifications', 'change', 'habits', 'focus'],
        acks: ['That is such a common trap — constant notifications break concentration all day.', 'Great suggestion! Small habits like that add up to hours every single week.', 'Yes, protecting attention is half the battle in modern offices.'],
      },
    ],
    extraQuestions: [
      'If you had every Friday off starting tomorrow, how would you spend your extra day?',
      'How do you personally stay focused when working from home?',
      'Do you think technology helps us work less, or does it make work follow us everywhere?',
      'What is the best piece of career advice you have ever received?',
    ],
  },
  {
    id: 'a2',
    headline: 'The Quiet Power of Small Talk at Work',
    category: 'Communication',
    level: 'B1',
    minutes: 3,
    image: 'articles/a2.jpg',
    excerpt: 'A two-minute chat by the coffee machine might do more for your career than another hour in a meeting room.',
    paragraphs: [
      'Many professionals treat small talk as empty conversation — just talk about the weather until the real meeting starts. Yet research from business schools suggests those casual two-minute chats build trust faster than formal presentations ever can.',
      'When you share a small story about a weekend trip or laugh together over a long queue for coffee, you stop being just a job title. Colleagues remember how comfortable you made them feel, and that warmth often comes back later when you need a favor or a recommendation.',
      'Good small talk does not mean talking non-stop. The best networkers ask simple, open questions like "What brought you to this event?" and listen with real curiosity. They follow up with one detail from the answer instead of jumping straight back to their own work.',
    ],
    vocab: [
      { word: 'small talk', meaning: 'Friendly, casual conversation about light topics', example: 'She made small talk about her flight before the meeting.' },
      { word: 'networker', meaning: 'Someone skilled at meeting new professional contacts', example: 'Good networkers listen more than they speak.' },
      { word: 'trust', meaning: 'Belief that someone is honest, reliable and sincere', example: 'Trust grows through many small daily interactions.' },
      { word: 'open question', meaning: 'A question that needs more than just "yes" or "no"', example: 'An open question keeps a conversation going.' },
    ],
    takeaways: [
      { en: 'What brought you to this event today?', note: 'Natural icebreaker at conferences and business events.' },
      { en: 'It’s great to put a face to the name.', note: 'Warm phrase when meeting someone you have emailed.' },
      { en: 'That sounds interesting — tell me a bit more about it.', note: 'Keeps a conversation flowing without talking about yourself.' },
    ],
    openerEn: 'This article about workplace small talk feels very relevant — tiny chats often change big business relationships.',
    questions: [
      {
        q: 'Do you enjoy small talk before business meetings, or would you rather get straight to the point?',
        tags: ['small talk', 'weather', 'point', 'direct', 'meeting', 'enjoy', 'hate', 'prefer'],
        acks: ['That is completely natural — some cultures jump straight into business, while others value warming up first.', 'Fair enough! Short and useful beats awkward for many people.', 'I can see both sides — a minute of warmth goes a long way, but nobody wants half an hour of weather talk.'],
      },
      {
        q: 'The article says casual chats make people feel comfortable rather than just a job title. Can you remember a work contact you clicked with quickly?',
        tags: ['colleague', 'friend', 'met', 'click', 'conversation', 'remember', 'person'],
        acks: ['Hearing how real friendships form at work is always inspiring.', 'It is amazing how one relaxed chat can change how you see someone at work.', 'Those spontaneous connections often turn into great working partnerships.'],
      },
      {
        q: 'Why do you think many smart, senior managers are also good at chatting about everyday things?',
        tags: ['managers', 'boss', 'senior', 'leadership', 'people', 'connect', 'empathy'],
        acks: ['Exactly — leaders who connect as people first tend to build more loyal teams.', 'True! Good communication at the top is often about listening, not grand speeches.', 'That connects back to trust: people follow people they feel comfortable talking to.'],
      },
      {
        q: 'What is your go-to topic when you meet someone new from another country or company?',
        tags: ['food', 'travel', 'city', 'work', 'country', 'topic', 'trip', 'hobby', 'movie'],
        acks: ['That is a lovely, safe topic — it is easy to relate to and never too personal.', 'Nice choice! Shared interests open doors naturally.', 'Food, travel and city life almost always get a warm response in international small talk.'],
      },
      {
        q: 'What do you do when a conversation goes quiet and awkward with someone new?',
        tags: ['silence', 'awkward', 'quiet', 'pause', 'topic', 'question', 'joke'],
        acks: ['Pauses feel longer than they are! Asking one curious follow-up is usually all it takes.', 'That is a very human response — even confident networkers feel awkward silences sometimes.', 'A friendly smile and a fresh question rescue almost any conversation.'],
      },
      {
        q: 'Have you ever followed up after an event by messaging someone on LinkedIn or by email? How did it go?',
        tags: ['linkedin', 'email', 'follow up', 'message', 'event', 'conference', 'contact'],
        acks: ['That is where casual chats turn into real professional networks!', 'Sending a short personal message after meeting works so much better than a generic invite.', 'Nice — mentioning something specific from your chat makes the follow-up memorable.'],
      },
    ],
    extraQuestions: [
      'Which is harder for you: starting a conversation or ending it politely?',
      'How do you politely end a coffee-break chat when you have to go back to work?',
      'What do you usually talk about with colleagues during lunch?',
      'If you attended a big business conference tomorrow, what would you want to get out of it?',
    ],
  },
  {
    id: 'a3',
    headline: 'Why Meetings Fail — and How to Run Ones People Don’t Hate',
    category: 'Meetings',
    level: 'B1',
    minutes: 3,
    image: 'articles/a3.jpg',
    excerpt: 'Nobody wakes up excited for their tenth status update. Good meetings do three simple things differently.',
    paragraphs: [
      'The average office worker spends nearly half their week in meetings, and many say at least a third of that time is wasted. The biggest reason is simple: meetings are used to share information that could easily have been a three-line message.',
      'Teams that run great meetings follow three habits. First, they send a short agenda with clear decisions to make — not just vague topics. Second, they assign roles: someone chairs, someone takes notes on decisions and deadlines, and someone keeps an eye on the clock. Third, they finish with action items, naming who will do what and by when.',
      'Just as important is what never gets a meeting. Routine progress numbers belong in a shared document people read before the call. That way, precious live time goes to solving problems, brainstorming new ideas and making decisions together.',
    ],
    vocab: [
      { word: 'agenda', meaning: 'The list of topics to discuss in a meeting', example: 'Let’s share the agenda the day before the meeting.' },
      { word: 'chair', meaning: 'The person who leads and guides a meeting', example: 'She chaired the meeting calmly and on time.' },
      { word: 'action items', meaning: 'Specific tasks agreed during a meeting to do afterwards', example: 'We listed five action items with owners and deadlines.' },
      { word: 'time-box', meaning: 'Limiting a topic to a fixed amount of time', example: 'We time-boxed each topic to ten minutes.' },
    ],
    takeaways: [
      { en: 'Let’s stick to the agenda so we finish on time.', note: 'Polite way for a meeting chair to keep focus.' },
      { en: 'Just to recap, Anna will send the slides by Friday.', note: 'Clear summary naming an owner and deadline.' },
      { en: 'Could we take this offline and discuss it after the call?', note: 'Tactful way to park side topics.' },
    ],
    openerEn: 'This piece on meetings really resonated with me — almost everyone has sat through a meeting that could have been an email!',
    questions: [
      {
        q: 'What is the most frustrating thing about meetings in your experience — too many people, no agenda, or running over time?',
        tags: ['time', 'long', 'late', 'agenda', 'boring', 'longer', 'many', 'people', 'frustrating'],
        acks: ['Yes, meetings that drift without an end time test everyone’s patience.', 'Too many voices without a clear purpose can make decisions feel impossible.', 'It’s a classic complaint — and fixing it usually takes one brave chair.'],
      },
      {
        q: 'The article suggests sharing updates in a document instead of live calls. What updates would work best as a message, and which truly need a live discussion?',
        tags: ['email', 'document', 'message', 'status', 'brainstorm', 'decision', 'update', 'async'],
        acks: ['That is a very smart distinction — information goes async, decisions go live.', 'Exactly! Reading numbers together on a call is rarely a good use of fifteen brains.', 'I like that approach — save live time for things where hearing each other actually matters.'],
      },
      {
        q: 'Think about the best meeting you ever attended. What made it good?',
        tags: ['clear', 'short', 'decision', 'best', 'good', 'productive', 'engaging'],
        acks: ['That is such a useful example to model from.', 'Love that — clarity and energy make people feel their time mattered.', 'It sounds like everyone in the room knew why they were there.'],
      },
      {
        q: 'If two people start debating a small detail for twenty minutes in a team meeting, how would you step in politely as the chair?',
        tags: ['interrupt', 'park', 'offline', 'chair', 'step in', 'politely', 'detail'],
        acks: ['Summarizing what they agreed on so far and offering a follow-up chat works brilliantly.', 'Exactly — "Let’s park this and take it offline" saves the whole agenda.', 'It’s polite and firm without embarrassing anyone.'],
      },
      {
        q: 'Who do you think is responsible for the success of a meeting — only the chair, or every person in the room?',
        tags: ['chair', 'everyone', 'responsibility', 'responsible', 'host', 'leader'],
        acks: ['I like that balance — the chair sets the frame, but participants create the discussion.', 'Good point — strong chairs also encourage quieter people to speak up.', 'That is true: even great leadership falls flat if nobody else engages.'],
      },
      {
        q: 'After your meetings, do you usually have clear action items with names and deadlines, or things stay vague?',
        tags: ['action', 'deadline', 'follow up', 'notes', 'minutes', 'vague', 'owners'],
        acks: ['A short written recap right after the call solves that vagueness in five minutes.', 'Without named owners and dates, next steps usually slip through the cracks.', 'Nice — clear next steps turn a chat into actual progress.'],
      },
    ],
    extraQuestions: [
      'Would you prefer meetings with cameras on or off, and why?',
      'What is the ideal length for a regular team meeting — 15, 30 or 60 minutes?',
      'How do you make sure quieter teammates speak in meetings?',
      'Have you ever joined an online meeting where technology went wrong? What happened?',
    ],
  },
  {
    id: 'a4',
    headline: 'Negotiating Without Burning Bridges',
    category: 'Negotiation',
    level: 'B2',
    minutes: 3,
    image: 'articles/a4.jpg',
    excerpt: 'Winning a lower price today is easy to celebrate — until your supplier never prioritizes you again.',
    paragraphs: [
      'Some negotiators treat every deal like a battle to squeeze the other side. They may get a small discount today, but in long-term business that victory often costs far more later. Suppliers give priority delivery and better service to partners they respect, not to buyers who humiliate them.',
      'Skilled negotiators separate positions from interests. A position is what someone says they want: "Your price is too high." An interest is what lies underneath: "Our customers are price-sensitive" or "We need predictable margins this quarter." Once you understand the real interest, you can trade things that cost you little and matter a lot to them.',
      'The strongest habit is making concessions conditional. Instead of saying "Fine, we’ll cut the price by ten percent," say "If you commit to a two-year contract and order in larger batches, we could reduce the price by eight percent." That tiny shift turns a tug-of-war into joint problem-solving.',
    ],
    vocab: [
      { word: 'concession', meaning: 'Something you agree to give or allow in a negotiation to reach an agreement', example: 'We offered faster delivery as a concession.' },
      { word: 'leverage', meaning: 'Advantage or power to influence a deal or decision', example: 'A long-term partnership can give you more leverage.' },
      { word: 'win-win', meaning: 'A situation or agreement where both sides benefit', example: 'We are aiming for a win-win solution here.' },
      { word: 'walk away', meaning: 'Decide to leave a negotiation without making a deal', example: 'Always know your limit before you are ready to walk away.' },
    ],
    takeaways: [
      { en: 'We could consider a better price if you commit to higher volume.', note: 'Conditional concession — never give without getting something back.' },
      { en: 'What is most important to you in this agreement?', note: 'Uncovers interests instead of arguing positions.' },
      { en: 'Let’s look for a solution that works for both sides.', note: 'Shifts tone from battle to cooperation.' },
    ],
    openerEn: 'I liked how this article challenges the idea that a "tough" negotiator is always the one who wins most.',
    questions: [
      {
        q: 'Do you agree that getting the lowest possible price can hurt business relationships in the long run? Why or why not?',
        tags: ['price', 'relationship', 'long', 'trust', 'discount', 'win', 'hurt'],
        acks: ['That is a sharp observation — squeezing someone today can close doors for tomorrow.', 'I see your point: some buyers do care mainly about short-term numbers, though trust still matters.', 'True — how you win often shapes how people treat you next time.'],
      },
      {
        q: 'In your own work or shopping, have you ever negotiated a price or terms? What happened?',
        tags: ['negotiated', 'discount', 'bought', 'car', 'salary', 'haggle', 'market', 'experience'],
        acks: ['Real-life bargaining stories like that are great practice for interviews and deals too.', 'It sounds like you learned something valuable from that experience.', 'Having been on one side of the table makes it much easier to read people next time.'],
      },
      {
        q: 'The article explains positions versus interests. In a salary negotiation, what might be an employee’s real interest behind asking for more money?',
        tags: ['salary', 'recognition', 'growth', 'value', 'motivation', 'fair', 'interest', 'security'],
        acks: ['Recognition and feeling valued matter to many people just as much as the number itself!', 'Very thoughtful — market rate and career growth are common interests hidden under a salary ask.', 'Yes, sometimes flexibility or development budget solves it when base salary is capped.'],
      },
      {
        q: 'Give me an example of how you could use a conditional "if you… we could…" offer in your business.',
        tags: ['if', 'volume', 'order', 'contract', 'budget', 'years', 'payment', 'commit'],
        acks: ['That conditional phrasing sounds natural and strong.', 'Exactly — linking what you give to what you receive protects your margins.', 'Great example! That turns a giveaway into a genuine exchange.'],
      },
      {
        q: 'When you disagree firmly with someone at work, how do you keep the conversation calm?',
        tags: ['calm', 'breathe', 'respect', 'calmly', 'tone', 'listen', 'break', 'agree'],
        acks: ['Staying calm while holding your ground is one of the most respected skills at work.', 'Pausing and focusing on facts rather than feelings helps enormously.', 'That takes real self-awareness — well put.'],
      },
      {
        q: 'Is it ever a good idea to simply walk away from a deal? What would make you do it?',
        tags: ['walk', 'bad', 'unfair', 'values', 'impossible', 'losing', 'exit', 'bottom line'],
        acks: ['Knowing your walk-away point before negotiating gives you real confidence and leverage.', 'That is a wise boundary — a bad contract can cost much more than losing a client.', 'Agreed, never be so desperate to close that you sign something you will regret.'],
      },
    ],
    extraQuestions: [
      'Are you naturally a cautious or an assertive negotiator, and why?',
      'What is the hardest thing to say "no" to in a negotiation?',
      'Do you think body language matters in negotiations, even on video calls?',
      'Describe a time you compromised at work and were happy with the result.',
    ],
  },
  {
    id: 'a5',
    headline: 'Turning Angry Customers into Loyal Fans',
    category: 'Customer Care',
    level: 'B1',
    minutes: 3,
    image: 'articles/a5.jpg',
    excerpt: 'A complaint is not always bad news. Sometimes it is a customer’s last attempt to stay with you.',
    paragraphs: [
      'Most unhappy customers do not write angry emails — they simply leave quietly and tell friends about their bad experience. That is why a customer who takes the time to complain is giving your company a second chance. How you handle that moment decides everything.',
      'The first step is emotional, not logistical. Before you explain shipping delays or company policies, let the customer feel heard. Simple phrases like "I can see why this is frustrating" or "Thank you for telling me about this" lower the temperature immediately. Arguing about whose fault it is only makes things hotter.',
      'After empathy comes ownership. Take responsibility for solving the problem, give one concrete solution with a realistic deadline, and do exactly what you promised. Surprisingly, studies show that customers whose problems are solved well can become more loyal than customers who never had a problem at all.',
    ],
    vocab: [
      { word: 'complaint', meaning: 'A statement expressing dissatisfaction about a product or service', example: 'Customer service logged the complaint immediately.' },
      { word: 'empathy', meaning: 'Understanding and sharing the feelings of another person', example: 'Showing empathy comes before explaining the policy.' },
      { word: 'loyalty', meaning: 'A customer’s commitment to keep buying from one brand', example: 'Fast problem-solving builds customer loyalty.' },
      { word: 'follow through', meaning: 'To complete or carry out what you promised to do', example: 'It is vital to follow through on what you promise.' },
    ],
    takeaways: [
      { en: 'I completely understand why that is frustrating.', note: 'Calms an upset client without admitting fault clumsily.' },
      { en: 'Here is exactly what I am going to do for you right now.', note: 'Moves from apologizing to concrete action.' },
      { en: 'You can count on me to follow up by 4 p.m. today.', note: 'Reassures the customer with a specific time commitment.' },
    ],
    openerEn: 'I loved the line in this article that a complaint is sometimes a customer’s last attempt to stay.',
    questions: [
      {
        q: 'Has an angry customer or client ever called you at work? How did you feel and what did you say?',
        tags: ['angry', 'customer', 'client', 'called', 'nervous', 'complaint', 'calm', 'work'],
        acks: ['Being on the receiving end of anger can make anyone’s heart beat faster at first.', 'Handling a tense call takes courage, and reflecting on it helps you grow.', 'Those moments are tough in the moment but build real professional resilience.'],
      },
      {
        q: 'Why is it usually a bad idea to start an apology with explanations like "Well, our courier company was late"?',
        tags: ['excuse', 'explanation', 'courier', 'blame', 'excuses', 'fault'],
        acks: ['Exactly — excuses sound like dodging responsibility to someone who is already frustrated.', 'So true! Customers hear "here is why it’s not my fault" instead of "I care that this happened to you".', 'Apologizing first and explaining briefly later lands completely differently.'],
      },
      {
        q: 'What is the difference between saying "I am sorry you feel that way" and "I am sorry we didn’t deliver on time"?',
        tags: ['sorry', 'feel', 'apology', 'difference', 'responsibility', 'fault'],
        acks: ['You spotted the classic trap — the first sounds fake because it apologizes for their feelings, not your action.', 'Spot on! The second takes real ownership of the service failure.', 'That tiny wording change changes the whole meaning.'],
      },
      {
        q: 'When you receive bad customer service in a shop or restaurant yourself, what makes you walk away forever?',
        tags: ['rude', 'ignore', 'ignored', 'walk', 'bad', 'indifferent', 'rude staff'],
        acks: ['Indifference hurts more than an honest mistake — people hate feeling ignored.', 'That is so true: most people forgive a mistake, but they rarely forgive rudeness.', 'Being dismissed instead of helped is the fastest way to lose trust.'],
      },
      {
        q: 'Is compensation — like a discount or a free item — always better than simply fixing the problem fast?',
        tags: ['discount', 'compensation', 'free', 'fix', 'refund', 'fast', 'money'],
        acks: ['Often people just want what they paid for, on time — money is second.', 'Good point — a discount without a fix feels like hush money.', 'Speed and clarity can be more satisfying than a small voucher.'],
      },
      {
        q: 'How do you keep your own stress down when a customer is shouting at you on the phone?',
        tags: ['shouting', 'stress', 'breathe', 'calm', 'personal', 'voice', 'slow'],
        acks: ['Lowering your own voice slightly and breathing slowly works wonders.', 'Not taking their anger personally is the hardest — and most professional — habit.', 'Short sentences and pauses give you time to think too.'],
      },
    ],
    extraQuestions: [
      'Would you prefer handling an angry customer by phone, by email, or in person? Why?',
      'What should a company do after it has fixed a customer’s problem?',
      'Have you ever become a loyal customer after a company solved a mistake well?',
      'What makes an apology email sound sincere rather than robotic?',
    ],
  },
  {
    id: 'a6',
    headline: 'The First Three Minutes: Acing the Modern Job Interview',
    category: 'Careers',
    level: 'B1',
    minutes: 3,
    image: 'articles/a6.jpg',
    excerpt: 'Hiring managers decide quickly whether someone feels like a strong fit. Structure and specific stories make all the difference.',
    paragraphs: [
      'First impressions in interviews are formed remarkably fast. Confidence helps, but confidence does not mean talking non-stop. It means sitting or standing comfortably, looking at the interviewer warmly, and giving a short, structured answer to "Tell me about yourself."',
      'Many candidates give a life story starting from school. Strong candidates give a business pitch of about sixty seconds: who they are professionally, one or two achievements with numbers, and why this specific role is their logical next step.',
      'When questions get behavioral — "Tell me about a time you handled conflict" — the STAR method keeps you on track: describe the Situation and your Task briefly, spend most of your time on the Action you personally took, and finish with the measurable Result. Finally, always prepare two thoughtful questions to ask at the end. It shows you are choosing them too.',
    ],
    vocab: [
      { word: 'interviewer', meaning: 'The person asking questions in a job interview', example: 'The interviewer asked about her leadership experience.' },
      { word: 'strength', meaning: 'A good quality or skill that someone has', example: 'His main strength is solving problems under pressure.' },
      { word: 'achievement', meaning: 'Something important you have successfully done', example: 'She mentioned a clear sales achievement in her answer.' },
      { word: 'candidate', meaning: 'A person applying for a job or position', example: 'Three candidates reached the final interview.' },
    ],
    takeaways: [
      { en: 'One example from my current role would be…', note: 'Moves smoothly from general claims into a real story.' },
      { en: 'As a result of that change, we reduced costs by fifteen percent.', note: 'Powerful way to close a STAR story with a number.' },
      { en: 'What does success look like in this role after six months?', note: 'Impressive question to ask an interviewer at the end.' },
    ],
    openerEn: 'If you have ever sat through a job interview in English, this article on the first few minutes will sound familiar.',
    questions: [
      {
        q: 'How do you usually feel during the first three minutes of an interview — calm and focused, or nervous?',
        tags: ['nervous', 'calm', 'stress', 'anxious', 'confident', 'feel', 'interview'],
        acks: ['A little adrenaline in the first minutes is normal — even experienced candidates feel it!', 'Feeling calm usually comes from knowing your own stories well, and that is something you can practice.', 'Confidence is often just preparation showing up on time.'],
      },
      {
        q: 'The article warns against starting "Tell me about yourself" back in school. What is the right balance between being personal and professional?',
        tags: ['personal', 'professional', 'school', 'university', 'career', 'background', 'story'],
        acks: ['Exactly — keep it professional and relevant, with one human touch so you sound like yourself.', 'Yes! A sixty-second pitch about your work highlights plus motivation lands much better than a biography.', 'Interviewers want to picture you doing the job, not hear a whole autobiography.'],
      },
      {
        q: 'Using the STAR idea, can you tell me about one real achievement from your work or studies in two or three sentences?',
        tags: ['work', 'project', 'team', 'client', 'improved', 'led', 'result', 'achievement'],
        acks: ['That is a great foundation — adding one number to the result would make it even stronger.', 'Nice! Stories like that are convincing because they show actions, not adjectives.', 'Well told — clear situation, clear action, real outcome.'],
      },
      {
        q: 'What weakness do candidates often mention badly in interviews, and how would you talk about a weakness honestly?',
        tags: ['perfectionist', 'weakness', 'weaknesses', 'mistakes', 'honest', 'improving'],
        acks: ['"I am a perfectionist" has been overused for twenty years! Naming a real, small habit and how you manage it is much fresher.', 'Yes — being genuine beats clichés every time when the interviewer can tell it is scripted.', 'Showing how you fixed it turns a weakness answer into proof that you learn.'],
      },
      {
        q: 'If a company offered you the job tomorrow, what would make you accept or turn it down besides salary?',
        tags: ['team', 'culture', 'growth', 'salary', 'remote', 'flexibility', 'boss', 'values'],
        acks: ['Company culture and the people you work with every day matter hugely for long-term happiness.', 'Growth opportunities and a manager you trust can be worth more than a slightly bigger paycheck.', 'Good career choices come from weighing more than just the number on the contract.'],
      },
      {
        q: 'At the very end of an interview, what question would you ask the interviewer to leave a strong impression?',
        tags: ['question', 'ask', 'team', 'expect', 'role', 'success', 'challenge'],
        acks: ['Asking about expectations and challenges makes you sound like someone already thinking like an insider.', 'Great question — it shows curiosity about real impact, not just getting hired.', 'Ending on a thoughtful question is a strong closing note.'],
      },
    ],
    extraQuestions: [
      'What three words would your best friend or colleague use to describe your working style?',
      'Why do people change jobs these days? What reasons sound good and honest in an interview?',
      'How important is it to research a company before an interview, and where do you look?',
      'Tell me about a time you had to learn something new very quickly.',
    ],
  },
  {
    id: 'a7',
    headline: 'Giving Honest Feedback Without Hurting Feelings',
    category: 'Leadership',
    level: 'B2',
    minutes: 3,
    image: 'articles/a7.jpg',
    excerpt: 'Honest feedback should never be cruel, and kind feedback should never be vague. Strong teams find both.',
    paragraphs: [
      'Avoiding a hard conversation rarely makes it go away — small frustrations usually grow into bigger ones. Yet many managers swing between two extremes: staying silent to be "nice," or criticizing someone’s personality and calling it "honesty."',
      'Effective feedback is specific about behavior, not identity. Compare "You are careless" with "Three slides in yesterday’s client deck had old budget figures, and we had to apologize after the call." The second version describes facts that can be changed. A popular framework is Situation, Behavior, Impact: say when it happened, what the person did, and how it affected the team or client.',
      'The conversation should not end with the criticism. Ask for the other person’s view — "How did it feel from your side?" — and agree on one or two concrete changes together. Teams with regular, short one-on-ones tend to handle problems earlier, before anyone needs a tense formal review.',
    ],
    vocab: [
      { word: 'constructive', meaning: 'Intended to be helpful and useful, not just negative', example: 'She gave constructive feedback on the design.' },
      { word: 'behavior', meaning: 'The way someone acts in a particular situation', example: 'Focus on behavior rather than personality.' },
      { word: 'one-on-one', meaning: 'A private meeting between two people, like a manager and an employee', example: 'We have a weekly one-on-one on Tuesdays.' },
      { word: 'feedback', meaning: 'Information about how well someone is doing something', example: 'He asked his team for honest feedback.' },
    ],
    takeaways: [
      { en: 'Can I share some observations from yesterday’s call?', note: 'Asking permission before feedback lowers defensiveness.' },
      { en: 'Next time, could we check the numbers together before sending?', note: 'Turns criticism into a concrete shared action.' },
      { en: 'How did the project look from your side?', note: 'Invites their perspective without blame.' },
    ],
    openerEn: 'This piece on feedback really struck me — being kind and being honest are not opposites at all.',
    questions: [
      {
        q: 'Do you find it easier to give feedback or to receive it? Why?',
        tags: ['give', 'receive', 'harder', 'easier', 'nervous', 'criticism', 'hear'],
        acks: ['Receiving feedback can sting our ego even when it is well meant — honesty with ourselves helps.', 'Giving it well takes real empathy — you want to help without hurting the person.', 'That is a very self-aware answer.'],
      },
      {
        q: 'Think of the sentence "You are careless" versus "Three slides had old budget figures." Why is the second one so much better to say to a colleague?',
        tags: ['behavior', 'facts', 'personality', 'specific', 'examples', 'blame', 'slight'],
        acks: ['Exactly — one attacks who someone is, the other describes what happened so it can be fixed.', 'It is less personal and gives them something concrete to change.', 'Facts are much easier to discuss calmly than labels.'],
      },
      {
        q: 'If a close colleague missed an important deadline that affected your work, what exact words would you use to start the conversation?',
        tags: ['deadline', 'missed', 'late', 'talk', 'say', 'colleague', 'affected'],
        acks: ['Starting with the shared goal — delivering well for the client — sets a cooperative tone right away.', 'Using "How" or "What" questions before stating judgments is a smart move.', 'Those are calm, clear words that protect the relationship.'],
      },
      {
        q: 'What do you do when someone gives YOU critical feedback that feels unfair?',
        tags: ['unfair', 'defensive', 'defend', 'listen', 'disagree', 'react', 'emotion'],
        acks: ['Asking for one specific example before reacting is a great way to buy time and check facts.', 'Letting yourself cool down first and responding later is far better than arguing in the heat of the moment.', 'You can hear feedback respectfully and still disagree thoughtfully — both are professional.'],
      },
      {
        q: 'Why do short, regular one-on-ones between managers and team members prevent bigger problems?',
        tags: ['one-on-one', '1:1', 'regular', 'trust', 'small', 'early', 'habit', 'meet'],
        acks: ['Talking regularly turns feedback into a normal habit rather than an scary surprise once a year.', 'Trust is built in small conversations long before the difficult moment arrives.', 'Early signals are so much cheaper to fix than crises.'],
      },
      {
        q: 'Should praise be given as specifically as criticism? Why does "good job" not always motivate people?',
        tags: ['praise', 'good job', 'specific', 'motivate', 'recognition', 'thanks'],
        acks: ['"Thank you for the clear data analysis in slide four — it won the client over" means ten times more than "nice work".', 'Specific praise shows you actually noticed their effort and skill!', 'Everyone likes recognition they believe is genuine.'],
      },
    ],
    extraQuestions: [
      'Is it better to give critical feedback in person or in writing? Why?',
      'How can introverted managers become better at honest feedback?',
      'Tell me about a piece of feedback that changed how you work.',
      'What role does cultural background play in how directly people speak at work?',
    ],
  },
  {
    id: 'a8',
    headline: 'Speaking the Language of Budgets, Revenue and Profit',
    category: 'Finance',
    level: 'B2',
    minutes: 3,
    image: 'articles/a8.jpg',
    excerpt: 'You do not need to be a financial analyst to speak clearly about money at work — just stop mixing up four words.',
    paragraphs: [
      'In business meetings, people mix up money words all the time — and those mix-ups lead to bad decisions. Revenue is all the money coming in from sales. Profit is what is left after you subtract your costs. A company can have huge revenue and still lose money every month.',
      'Cash flow is different again: it tracks when money actually moves in and out of your bank account. A profitable business can still run out of cash if clients pay invoices sixty days late while salaries must be paid tomorrow.',
      'Once those basics are clear, business conversations get sharper. Instead of vaguely saying "this project is expensive," try explaining its cost, expected return and timeline: "The tool costs twenty thousand dollars upfront, saves four hours per person a week, and should pay for itself within nine months." Finance teams love clarity — and so do executives who have to sign off the budget.',
    ],
    vocab: [
      { word: 'revenue', meaning: 'Total income from sales before any costs are taken away', example: 'Annual revenue grew by twelve percent.' },
      { word: 'profit', meaning: 'Money left after all costs and expenses have been paid', example: 'Higher revenue did not mean higher profit.' },
      { word: 'cash flow', meaning: 'Movement of money into and out of a business bank account', example: 'Late payments created a cash flow problem.' },
      { word: 'budget', meaning: 'A plan for how much money to spend over a set period', example: 'We stayed within our marketing budget.' },
    ],
    takeaways: [
      { en: 'Revenue is growing, but margins are under pressure.', note: 'Natural executive shorthand for financial health.' },
      { en: 'This investment should pay for itself within a year.', note: 'Clear, simple way to state return on investment.' },
      { en: 'Are we within budget, or do we need to reallocate funds?', note: 'Practical phrasing for budget reviews.' },
    ],
    openerEn: 'Numbers scare some people at work, which is why I liked how simply this article separates revenue, profit and cash flow.',
    questions: [
      {
        q: 'Before reading this, did you feel confident using finance words like revenue and cash flow at work? How about now?',
        tags: ['confident', 'confusing', 'confused', 'numbers', 'finance', 'understand', 'scared'],
        acks: ['Even experienced managers mix those words up sometimes — definitions really clear the fog.', 'That is completely relatable — English adds one extra layer on top of financial terms!', 'Knowing the difference is half the battle in business meetings.'],
      },
      {
        q: 'How would you explain the difference between revenue and profit to a new colleague in plain English?',
        tags: ['revenue', 'profit', 'costs', 'sales', 'expenses', 'explain'],
        acks: ['That is spot on — money coming in at the top, and what actually stays at the bottom.', 'Clear and simple! In finance people literally call them top line and bottom line.', 'You explained that so plainly anyone at the company could understand it.'],
      },
      {
        q: 'The article mentions a profitable business running out of cash. How could late payments from clients cause a problem like that?',
        tags: ['late', 'pay', 'payment', 'cash', 'salaries', 'invoices', 'terms', 'bank'],
        acks: ['Exactly — salaries and rent do not wait for customers to pay their invoices!', 'Cash timing is everything: bills come due on fixed dates, while customer payments slip.', 'That is why Net 30 or Net 60 payment terms matter so much.'],
      },
      {
        q: 'If you had to defend your team’s budget to a skeptical manager, what three things would you highlight?',
        tags: ['roi', 'benefit', 'value', 'savings', 'results', 'spend', 'defend'],
        acks: ['Focusing on expected return and measurable savings is much stronger than just saying the team needs it.', 'Showing what happens if you DON’T invest is another persuasive angle.', 'Putting budget asks into business impact language gets more buy-in.'],
      },
      {
        q: 'Where is money easiest to waste inside a company, in your opinion — software, travel, meetings or something else?',
        tags: ['software', 'travel', 'meetings', 'waste', 'tools', 'subscriptions', 'marketing'],
        acks: ['Unused software subscriptions quietly drain thousands of dollars every year!', 'Travel and events can add up fast if nobody sets clear limits.', 'Waste is sneaky because individually each cost looks small.'],
      },
      {
        q: 'When you hear numbers like "a 15 percent increase" or "down by 2.5 million" in English, is it easy for you to repeat them aloud? Want to try saying one?',
        tags: ['percent', 'million', 'number', 'hard', 'difficult', 'practise', 'practice', 'easy'],
        acks: ['Reading numbers smoothly takes practice — grouping digits into thousands and millions makes it easier.', 'Numbers in a second language always feel trickier under pressure, and that is totally normal.', 'Let’s hear it — speaking figures out loud is great muscle memory!'],
      },
    ],
    extraQuestions: [
      'How comfortable are you talking about money in general — do you like negotiating prices or discussing costs?',
      'What financial mistake do startups often make when they grow too quickly?',
      'If your department budget was cut by 10%, what would you cut first and why?',
      'Is profit the most important goal for a business? What else matters?',
    ],
  },
];

export const ARTICLE_BODY_FOR_AI = (a: Article): string =>
  `${a.headline}\n\n${a.paragraphs.join('\n\n')}\n\nKey phrases: ${a.takeaways.map((t) => t.en).join(' | ')}`;
