export interface ClassicTopic {
  id: string;
  title: string;
  labelShort: string;
  opener: string; // Emma's opening message in a Classic lesson
  questions: string[]; // Guided follow-up questions in logical flow
  hooks: { tags: string[]; reactions: string[] }[]; // Topic-aware reactions for offline mode
}

export const CLASSIC_TOPICS: ClassicTopic[] = [
  {
    id: 'ct-workday',
    title: 'Your Workday & Priorities',
    labelShort: 'Your workday',
    opener: 'Hi, it’s great to talk with you today! Let’s warm up with something close to home: what does a typical workday look like for you from morning to evening?',
    questions: [
      'What time does your working day usually start, and what is the first thing you do?',
      'Which part of your day is the busiest, and what makes it so busy?',
      'How do you decide which tasks are most important when you have several urgent things at once?',
      'Do you prefer starting with a difficult task first or clearing smaller easy tasks?',
      'What is one part of your job that you genuinely enjoy doing?',
      'How do you usually finish your working day — with a plan for tomorrow or straight after a meeting?',
      'If you could change one thing about your daily routine at work, what would it be?',
      'Do you take proper breaks during the day, or do you eat lunch at your desk?',
    ],
    hooks: [
      { tags: ['morning', 'early', '9', '8', 'start', 'wake', 'coffee'], reactions: ['Starting the day early with a clear ritual helps a lot of people ease into focused work.', 'I love hearing about morning routines — the first hour often sets the tone for everything else.', 'That sounds like a familiar morning rhythm for many professionals.'] },
      { tags: ['meeting', 'meetings', 'calls', 'zoom', 'teams'], reactions: ['Back-to-back calls can really eat up the day before you know it.', 'Meetings are such a big part of modern office life — energy after lunch matters too.', 'It sounds like collaboration takes a big slice of your calendar.'] },
      { tags: ['emails', 'email', 'messages', 'inbox'], reactions: ['Managing email is like an invisible second job for many people.', 'Clearing messages gives a nice sense of control — unless they keep coming in all afternoon!', 'Emails have a way of expanding to fill whatever time you give them.'] },
      { tags: ['manager', 'boss', 'team', 'colleagues', 'deadlines'], reactions: ['Working well with your team and manager makes busy days so much smoother.', 'Balancing requests from different people is a real professional skill.', 'That sounds like a role where communication really matters.'] },
    ],
  },
  {
    id: 'ct-smalltalk',
    title: 'Small Talk Before Meetings',
    labelShort: 'Business small talk',
    opener: 'Before our meeting starts, let’s practice a relaxed business warm-up — just like chatting in a meeting room two minutes before everyone sits down. How has your week been going so far?',
    questions: [
      'What is the best thing that happened to you at work or outside work this week?',
      'If you are meeting an international client for the first time, how do you usually start the conversation?',
      'Do you prefer talking about travel, food, sports or weekend plans with new business contacts?',
      'Have you traveled anywhere interesting for work recently, or had a memorable business trip?',
      'What kind of food do you enjoy when you take a client out to lunch or dinner?',
      'What is a polite way to change the subject in a business chat when you do not want to answer a personal question?',
      'How do you end small talk politely so you can move on to the agenda?',
      'Have you ever had a funny or awkward moment during business small talk?',
    ],
    hooks: [
      { tags: ['good', 'busy', 'great', 'tired', 'fine', 'okay', 'not bad'], reactions: ['Thanks for sharing — it sounds like a real week with its ups and downs!', 'Nice to hear where your week is at right now.', 'Appreciate the honest answer — that is exactly how real warm-ups start.'] },
      { tags: ['travel', 'trip', 'flight', 'city', 'country'], reactions: ['Travel stories are one of the best bridges in international business small talk.', 'Moving around for work can be tiring, but seeing new cities is exciting too.', 'Everyone has a travel story, so that topic almost always works well.'] },
      { tags: ['food', 'dinner', 'lunch', 'restaurant', 'coffee', 'cuisine'], reactions: ['Food is probably the safest and warmest topic in international business.', 'Talking over lunch makes business conversations feel much more natural.', 'Shared meals really help people relax with each other.'] },
      { tags: ['weekend', 'family', 'friends', 'movies', 'sport'], reactions: ['Weekend plans keep conversations light without being too personal.', 'That is a lovely topic — personal but still comfortable in a professional setting.', 'Interests outside work help people connect on a human level.'] },
    ],
  },
  {
    id: 'ct-hybrid',
    title: 'Remote Work & Hybrid Teams',
    labelShort: 'Remote work',
    opener: 'Today’s theme is remote and hybrid work. Some people love working from home and others miss the office buzz — what is your own experience with working remotely?',
    questions: [
      'Do you find you concentrate better at home or in the office? Why?',
      'What does your home workspace look like when you work from there?',
      'How do you separate your personal life from work when your office is also your home?',
      'What tools does your team use to stay connected — Slack, Teams, Zoom or something else?',
      'Do video calls feel more tiring to you than in-person meetings? Why do you think that is?',
      'How can a manager make sure remote team members still feel included and motivated?',
      'What is one disadvantage of remote work that people do not talk about enough?',
      'If you could design the perfect hybrid schedule for your team, how many days a week would you meet in person?',
    ],
    hooks: [
      { tags: ['home', 'remote', 'laptop', 'bed', 'desk', 'kitchen'], reactions: ['Working from home gives amazing flexibility, though distractions can be sneaky.', 'A dedicated workspace really changes how your brain switches into work mode.', 'I can imagine your home setup — comfort matters a lot when you sit for eight hours.'] },
      { tags: ['office', 'colleagues', 'commute', 'traffic', 'face'], reactions: ['The social side of the office is what many people miss most on remote days.', 'Skipping the commute saves hours every week — commuting is precious time.', 'In-person energy is hard to copy on a screen sometimes.'] },
      { tags: ['zoom', 'calls', 'camera', 'video', 'fatigue'], reactions: ['Video-call fatigue is real — staring at faces in boxes all day drains energy.', 'Turning cameras off for audio-only brainstorming can feel like a relief.', 'Too many video calls make quick decisions slower instead of faster.'] },
    ],
  },
  {
    id: 'ct-career',
    title: 'Your Career Journey',
    labelShort: 'Career journey',
    opener: 'I’d love to hear a bit about your professional story! To start us off, how did you end up doing the work you do today?',
    questions: [
      'What did you study, and does it relate to what you do now?',
      'What was your very first job, and what did it teach you?',
      'What is the biggest professional change you have made so far?',
      'Which skill have you learned at work that you are most proud of?',
      'Have you ever had a manager or mentor who really inspired you?',
      'What skills are most valuable in your industry right now?',
      'Where would you like your career to be in five years from now?',
      'Is it better to become a deep specialist or to develop a wide range of skills?',
    ],
    hooks: [
      { tags: ['studied', 'university', 'school', 'degree', 'graduate'], reactions: ['Education gives a foundation, but so many careers take unexpected turns after graduating.', 'That link between studying and working is interesting — many people end up somewhere slightly different.', 'Studying teaches discipline even when the daily tasks change later.'] },
      { tags: ['first', 'started', 'years', 'company', 'worked'], reactions: ['Every career chapter builds skills you carry into the next one.', 'First roles teach lessons about people and responsibility that stay with you forever.', 'Staying in one field for years gives you real depth and perspective.'] },
      { tags: ['learn', 'skill', 'english', 'language', 'present', 'lead'], reactions: ['Continuous learning is probably the best investment any professional can make.', 'That is a strong skill to build — it will open doors for years.', 'Learning on the job through real challenges sticks much better than theory alone.'] },
    ],
  },
  {
    id: 'ct-goals',
    title: 'Goals, Plans & New Projects',
    labelShort: 'Goals & plans',
    opener: 'Let’s talk about goals and planning for a bit — personally, I love hearing how people turn big ideas into real steps. What are you working towards right now?',
    questions: [
      'What is the most important professional goal you have set for yourself this year?',
      'How do you break a big goal down into smaller, manageable steps?',
      'When you set a deadline for yourself, do you usually meet it or push it back?',
      'Tell me about a project you started from zero — what was the hardest part at the beginning?',
      'How do you react when plans change suddenly at the last minute?',
      'What helps you stay motivated when progress is slow?',
      'Who do you share your goals with so they keep you accountable?',
      'Is it better to set ambitious stretch goals or small realistic ones? Why?',
    ],
    hooks: [
      { tags: ['goal', 'plan', 'achieve', 'learn', 'improve', 'grow'], reactions: ['Clear goals make day-to-day effort feel much more meaningful.', 'I like that direction — turning ambition into small weekly habits is the real secret.', 'That goal sounds very achievable when you break it into concrete steps.'] },
      { tags: ['difficult', 'hard', 'problem', 'challenge', 'delay', 'change'], reactions: ['Unexpected obstacles are part of almost every good project story.', 'How we adapt when things shift is often more important than the original plan.', 'Challenges like that also build a lot of resilience.'] },
      { tags: ['motivation', 'motivated', 'lazy', 'procrastinate', 'energy'], reactions: ['Motivation comes and goes — routines and small wins carry you on low-energy days.', 'Being honest about energy levels is smarter than forcing yourself blindly.', 'Sometimes celebrating one tiny finished step restarts momentum.'] },
    ],
  },
  {
    id: 'ct-presentations',
    title: 'Speaking in Public & Presentations',
    labelShort: 'Presentations',
    opener: 'Today I want to talk about presentations and speaking in front of an audience. How comfortable do you feel standing up to present in English?',
    questions: [
      'Do you get nervous before presenting, or does adrenaline help you perform better?',
      'Think of a memorable presentation you saw — what made the speaker so good?',
      'Do you prefer slides with lots of visuals, or very simple slides with just keywords?',
      'How do you handle it when someone in the audience asks a question you cannot answer?',
      'Is it better to memorize your script word for word or speak from short bullet points?',
      'How important is body language compared to the words you use?',
      'What helps you slow down when you are speaking too fast because you are excited?',
      'If you had to pitch one idea about your company in thirty seconds, what would you say?',
    ],
    hooks: [
      { tags: ['nervous', 'scared', 'afraid', 'anxious', 'hands', 'shake'], reactions: ['Almost every great speaker gets nervous beforehand — the trick is using nerves as energy.', 'Feeling nervous usually means you care about doing a good job.', 'Deep breaths and a slow first sentence help settle your voice right away.'] },
      { tags: ['slides', 'powerpoint', 'visuals', 'charts', 'images', 'design'], reactions: ['Clean slides with one clear visual beat a wall of text every time.', 'Slides should support you, not read your speech for you.', 'Simple visuals let the audience focus on your voice instead of reading paragraphs.'] },
      { tags: ['question', 'questions', 'answer', 'don\'t know', 'audience'], reactions: ['Honest answers plus a promise to follow up always sound more credible than bluffing.', 'Handling questions calmly is where credibility really shines.', 'Inviting questions makes a talk feel like a conversation rather than a lecture.'] },
    ],
  },
  {
    id: 'ct-clients',
    title: 'Building Strong Client Relationships',
    labelShort: 'Client relationships',
    opener: 'Good client relationships can last for years and survive tough times. In your experience, what makes clients trust a company or a person?',
    questions: [
      'How do you build rapport with a client you have just started working with?',
      'Is face-to-face meeting or a phone call better for solving a misunderstanding with a client?',
      'How often do you think you should contact a client when there is nothing urgent to report?',
      'Tell me about a client you really enjoyed working with — what were they like?',
      'What should you never do when a client makes a mistake on their side?',
      'How do you say "no" to a client’s unrealistic request without losing them?',
      'Have you ever turned a dissatisfied client into a happy one?',
      'What is more important in client work: being friendly, being fast, or being accurate?',
    ],
    hooks: [
      { tags: ['trust', 'honest', 'honesty', 'reliable', 'promise'], reactions: ['Reliability is the foundation of trust — doing what you said you would, every time.', 'Clients forgive delays more easily than broken promises.', 'Honesty even when news is bad protects long-term relationships.'] },
      { tags: ['call', 'phone', 'email', 'meeting', 'face', 'video'], reactions: ['Rich channels like calls or video clear up tone much better than text alone.', 'Emails leave a paper trail, while calls build warmth — combining both works well.', 'A quick five-minute call can solve something an email thread made worse.'] },
      { tags: ['no', 'refuse', 'demand', 'unrealistic', 'expectation'], reactions: ['Saying no with an alternative option keeps respect on both sides.', 'Managing expectations early prevents disappointment later.', 'Clients usually respect honesty backed by a realistic counter-proposal.'] },
    ],
  },
  {
    id: 'ct-ai',
    title: 'Technology, AI & Work Tools',
    labelShort: 'AI & tech',
    opener: 'Technology changes how we work so fast — let’s chat about it! How much do you use digital tools or AI in your work right now?',
    questions: [
      'Which app or software tool could you least live without at work, and why?',
      'How do you think AI is changing jobs in your industry?',
      'Are you excited about automation, or does it make you worried for people’s jobs?',
      'Have you ever had an online presentation ruined by bad internet or microphone problems?',
      'Do you prefer reading documents on a screen or on paper when you need to focus?',
      'How do you keep learning new tools without feeling overwhelmed?',
      'What is one repetitive task at work that you wish technology could do for you automatically?',
      'Do you check work messages on your phone in the evening, and should that be avoided?',
    ],
    hooks: [
      { tags: ['ai', 'chatgpt', 'artificial', 'automation', 'robot'], reactions: ['AI tools can save huge amounts of time on drafts and summaries when used thoughtfully.', 'That is one of the hottest topics in business right now — how humans and AI share tasks.', 'Using AI for routine work can free people for more creative parts of their jobs.'] },
      { tags: ['laptop', 'phone', 'internet', 'wifi', 'app', 'software', 'excel'], reactions: ['We rely on our digital tools so much that a tiny glitch can pause an entire team!', 'Good tools disappear into the background, while clunky ones waste half an hour a day.', 'Technology works best when it is simple and reliable.'] },
      { tags: ['evening', 'weekend', 'notifications', 'phone', 'rest'], reactions: ['Switching off notifications outside work hours is harder than it sounds, but so healthy.', 'Always being reachable slowly blurs the line between work and rest.', 'Protecting rest time actually makes you sharper the next morning.'] },
    ],
  },
  {
    id: 'ct-travel',
    title: 'Business Trips & International Teams',
    labelShort: 'Business travel',
    opener: 'Let’s switch gears a little — I’d love to hear about travel and working with people from different places. Do you enjoy traveling for business?',
    questions: [
      'What is your favorite airport or travel ritual — or is airport time stressful for you?',
      'How do you prepare before traveling to meet a partner or client in another country?',
      'Have you ever experienced a funny or surprising cultural difference in business etiquette?',
      'Is business class or train travel better for long work trips? Why?',
      'When working across time zones, how do you schedule meetings fairly for everyone?',
      'What do you like to do if you have one free evening in a city on a business trip?',
      'Do you prefer packing light or bringing everything "just in case"?',
      'How do you stay productive on travel days with delays and waiting times?',
    ],
    hooks: [
      { tags: ['airport', 'flight', 'plane', 'train', 'luggage', 'suitcase'], reactions: ['Airports are full of stories — long queues can test anyone’s patience.', 'Packing smart makes business trips so much less stressful.', 'Travel logistics can eat a whole day if you do not plan buffer time.'] },
      { tags: ['culture', 'cultural', 'germany', 'japan', 'china', 'etiquette', 'custom'], reactions: ['Cultural awareness is a real superpower in international business.', 'Small customs — like greetings, gifts or business card manners — leave a big impression.', 'Adapting to local etiquette shows respect and opens doors.'] },
      { tags: ['time zone', 'time difference', 'timezone', 'late', 'morning', 'early'], reactions: ['Time zones are one of the trickiest puzzles for global teams to solve.', 'Rotating meeting times so one region is not always sacrificed is fair leadership.', 'Async updates plus one overlapping window often works best for global teams.'] },
    ],
  },
  {
    id: 'ct-leadership',
    title: 'Good Leaders & Strong Teams',
    labelShort: 'Leadership & teams',
    opener: 'Last topic for today’s rotation — people and leadership! Think about a great team you have been part of. What made that team work so well together?',
    questions: [
      'What qualities do you think a good team leader must have?',
      'Would you describe yourself more as a team player or as someone who likes working independently?',
      'What do you do when there is a conflict between two colleagues on your team?',
      'How important is it for a team to celebrate small wins together?',
      'Why do talented people sometimes fail to work well as a group?',
      'If you could hire one new colleague tomorrow for any role, what kind of person would you look for?',
      'How should a leader handle mistakes made by someone in their team?',
      'What motivates you more at work: money, recognition, interesting projects or flexibility?',
    ],
    hooks: [
      { tags: ['trust', 'respect', 'honest', 'communication', 'listen'], reactions: ['Teams with trust can disagree openly without falling apart.', 'Listening is probably the most underrated leadership skill.', 'When people feel respected, their work quality jumps naturally.'] },
      { tags: ['motivation', 'money', 'salary', 'bonus', 'recognition', 'growth'], reactions: ['What drives us changes over our careers — different seasons need different things.', 'Feeling that your work matters often pushes people further than a small bonus.', 'Recognition and growth keep good people engaged for the long run.'] },
      { tags: ['mistake', 'conflict', 'argue', 'problem', 'blame'], reactions: ['Blame kills honesty — learning from mistakes builds strong teams.', 'Addressing conflict early is uncomfortable but much healthier than letting it simmer.', 'Great leaders take the blame with grace and share credit generously.'] },
    ],
  },
];

export function getTodayClassicTopic(): ClassicTopic {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return CLASSIC_TOPICS[dayOfYear % CLASSIC_TOPICS.length];
}
