import type { Scenario } from '../types';
import { generateRoleplayReply } from './roleplay';
import { countWords } from './grammar';
import type { ClassicTopic } from '../data/classicTopics';
import type { Article } from '../data/articles';

export interface OfflineReplyInput {
  mode: 'classic' | 'roleplay' | 'article' | 'unlimited';
  userText: string;
  turnIndex: number; // 0-based user turn index (after opener)
  history: { role: 'assistant' | 'user'; content: string }[];
  usedIndices: number[];
  scenario?: Scenario;
  topic?: ClassicTopic;
  article?: Article;
}

export interface OfflineReplyResult {
  replyEn: string;
  usedIndex?: number;
}

const CYRILLIC_RE = /[А-Яа-яЁё]/;

function countCyrillic(s: string): number {
  const m = s.match(/[А-Яа-яЁё]/g);
  return m ? m.length : 0;
}

function hasRealEnglishWords(s: string): boolean {
  const m = s.match(/[A-Za-z]{2,}/g);
  return !!m && m.length >= 2;
}

function shouldNudgeToEnglish(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  const cyr = countCyrillic(t);
  if (cyr === 0) return false;
  // Pure Cyrillic or mostly Cyrillic with tiny English bits
  return cyr >= 4 && !hasRealEnglishWords(t.replace(/[А-Яа-яЁё\s,.!?]/g, '')) && (cyr >= t.length * 0.5 || CYRILLIC_RE.test(t) && t.length < 25 && countWords(t.replace(/[А-Яа-яЁё]/g, '')) < 3);
}

interface IntentPack {
  tags: string[];
  acks: string[];
  questions: string[];
}

const UNLIMITED_INTENTS: IntentPack[] = [
  {
    tags: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
    acks: ['Hey, lovely to hear from you! Always happy to chat with you.', 'Hi there! Great to see you here for a chat.', 'Hello! I am right here and ready to talk about whatever you like.'],
    questions: ['How is your day going so far?', 'What is on your mind today — work, or something from everyday life?', 'What kind of conversation would you enjoy practicing today?'],
  },
  {
    tags: ['how are you', 'how are you doing', 'how is it going', "how's it going", 'and you', 'how about you'],
    acks: ['I am doing great, thank you for asking! Talking with you is one of the best parts of my day.', 'Doing really well, thanks for asking! I feel energized every time we practice together.', 'I am good, thanks! I enjoy this relaxed moment to just talk.'],
    questions: ['And how are you feeling today, honestly?', 'What has made you smile today?', 'Did anything interesting happen to you today?'],
  },
  {
    tags: ['weekend', 'saturday', 'sunday', 'friday', 'days off'],
    acks: ['Weekends are precious — whether you go out exploring or just switch off at home.', 'That sounds like a nice way to recharge after a busy week!', 'Good weekends make coming back to work on Monday so much easier.'],
    questions: ['Do you usually prefer busy weekends with plans or quiet ones at home?', 'What did you do last weekend that you really enjoyed?', 'Is there somewhere nearby you would love to visit next weekend?'],
  },
  {
    tags: ['holiday', 'vacation', 'travel', 'trip', 'beach', 'sea', 'mountains', 'flight', 'plane', 'abroad', 'italy', 'spain', 'turkey'],
    acks: ['Travel is such a wonderful topic — discovering new places gives you fresh energy.', 'Going away from your usual routine changes how you think about things.', 'That sounds like a lovely place to unwind and explore.'],
    questions: ['If money and time were no problem, where would you travel next and why?', 'Do you like planning trips in detail, or going with the flow when you arrive?', 'Are you more of a beach person or a city-and-museums traveler?'],
  },
  {
    tags: ['food', 'cook', 'cooking', 'dinner', 'lunch', 'breakfast', 'restaurant', 'pizza', 'sushi', 'coffee', 'tea', 'hungry', 'eat', 'recipe'],
    acks: ['Talking about good food always makes me hungry! Flavors bring people together.', 'That sounds delicious — food is one of life’s simplest pleasures.', 'Good food with good company is hard to beat.'],
    questions: ['What is your favorite dish that you could eat any day of the week?', 'Do you enjoy cooking at home yourself, and do you have a signature dish?', 'If a friend visited your city for one day, which restaurant or café would you take them to?'],
  },
  {
    tags: ['movie', 'movies', 'film', 'series', 'netflix', 'watch', 'watched', 'actor', 'cinema', 'music', 'song', 'songs', 'concert'],
    acks: ['That is a fun topic — stories and music stick with us long after they end.', 'I love hearing what people enjoy watching or listening to; it says a lot about personality.', 'Nice choice — entertainment is the best way to switch your brain off sometimes.'],
    questions: ['What is the best film or series you have seen recently?', 'Do you prefer watching movies in English with subtitles, or dubbed?', 'If you could recommend just one song or artist to someone today, what would you pick?'],
  },
  {
    tags: ['sport', 'gym', 'run', 'running', 'football', 'tennis', 'yoga', 'swim', 'swimming', 'exercise', 'fitness', 'workout', 'hobby', 'hobbies'],
    acks: ['Moving your body really clears your head and boosts your mood.', 'Having a hobby you are passionate about makes life much richer.', 'Staying active takes discipline, and it always pays off.'],
    questions: ['How do you like to spend your free time when you have a completely free afternoon?', 'Do you prefer exercising alone or doing sports with friends?', 'Is there a new hobby you would love to try one day?'],
  },
  {
    tags: ['family', 'parents', 'mother', 'father', 'mom', 'dad', 'sister', 'brother', 'kids', 'children', 'son', 'daughter', 'friend', 'friends'],
    acks: ['The people close to us shape our lives so much.', 'That sounds like a warm connection with people you care about.', 'Relationships with family and friends give life a lot of meaning.'],
    questions: ['Do you have a favorite tradition you share with family or close friends?', 'What do you and your friends usually enjoy doing together?', 'Who is the funniest person you know, and what makes them funny?'],
  },
  {
    tags: ['weather', 'rain', 'snow', 'cold', 'hot', 'sunny', 'cloud', 'wind', 'summer', 'winter', 'autumn', 'spring'],
    acks: ['Weather changes our mood more than we like to admit — sunshine helps a lot!', 'That kind of weather definitely calls for cozy plans.', 'Yes, every season has its charm once you get used to it.'],
    questions: ['Which season is your favorite, and what do you love most about it?', 'Do you like snowy winters, or would you rather live somewhere warm all year?', 'What do you like to do at home on a rainy day?'],
  },
  {
    tags: ['dog', 'cat', 'pet', 'puppy', 'kitten', 'animals'],
    acks: ['Pets bring so much warmth and character into a home!', 'Animals are wonderful companions — they always cheer you up.', 'How sweet — animal lovers have such big hearts.'],
    questions: ['Are you more of a dog person or a cat person?', 'What are pets like in your neighborhood — do many people have them?', 'If you could have any animal as a pet, big or small, what would you choose?'],
  },
  {
    tags: ['tired', 'exhausted', 'stress', 'stressed', 'busy', 'overwhelmed', 'burnout', 'sleep', 'insomnia', 'lazy', 'bored'],
    acks: ['Thank you for being honest about how you feel — it is completely okay not to be full of energy every day.', 'That sounds like a lot to carry; be kind to yourself and give yourself room to rest.', 'I hear you — everyone goes through weeks that feel heavy like that.'],
    questions: ['What is one small thing that always helps you relax when you feel worn out?', 'Would taking a proper weekend break help, or is it more about daily work habits?', 'What usually makes you feel recharged after a tough week?'],
  },
  {
    tags: ['happy', 'excited', 'great news', 'proud', 'glad', 'thrilled', 'celebrate'],
    acks: ['That is wonderful to hear — I am really happy for you!', 'Love the positive energy! Moments like that deserve to be celebrated.', 'That must feel so rewarding after putting in effort.'],
    questions: ['What was the highlight of that for you?', 'How are you going to celebrate or remember this moment?', 'Who was the first person you wanted to share the good news with?'],
  },
  {
    tags: ['ai', 'technology', 'tech', 'robot', 'computer', 'internet', 'phone', 'smartphone', 'software', 'coding', 'programming'],
    acks: ['Technology is moving so fast right now that it touches almost every part of life.', 'That is such a relevant topic — tech keeps surprising us every month.', 'Yes, digital tools can be amazing helpers when we use them intentionally.'],
    questions: ['How has technology changed your daily life most compared to five years ago?', 'Do you think smartphones make people more connected or more distracted?', 'If you could invent one gadget to make life easier, what would it do?'],
  },
  {
    tags: ['business', 'company', 'startup', 'entrepreneur', 'customers', 'marketing', 'sales', 'strategy', 'brand', 'market'],
    acks: ['That is a classic business question — there are so many angles to consider.', 'Running or growing a business is always about balancing people, value and numbers.', 'I love thinking through business challenges like that with you.'],
    questions: ['If you could start your own small business tomorrow, what kind of business would you build?', 'What do you think makes customers choose one company over a competitor?', 'Do you think it is harder to find new customers or to keep existing ones happy?'],
  },
  {
    tags: ['work', 'job', 'office', 'colleague', 'colleagues', 'boss', 'manager', 'salary', 'meeting', 'meetings', 'project', 'team', 'client', 'deadline', 'promotion'],
    acks: ['Work takes up a big slice of life, so having good experiences there matters a lot.', 'That sounds like a very real workplace situation — many people face the same thing.', 'Thanks for sharing that — workplace topics are great to discuss in English!'],
    questions: ['What do you think is the most important quality for a good colleague?', 'Is it better to work in a big international company or a small close-knit team? Why?', 'What part of your work gives you the biggest sense of achievement?'],
  },
  {
    tags: ['english', 'learn english', 'learning english', 'grammar', 'vocabulary', 'fluency', 'pronunciation', 'language', 'study english'],
    acks: ['Practicing out loud like this is honestly the best way to build fluency — you are already doing the hard part!', 'Great goal — improving English opens up so many opportunities in work and life.', 'I am glad you mentioned that — little by little, words become automatic.'],
    questions: ['What part of English feels hardest to you right now: grammar, vocabulary or speaking fast?', 'How do you like to practice outside our chats — podcasts, videos, reading or journaling?', 'When do you feel most confident speaking English?'],
  },
  {
    tags: ['future', 'dream', 'wish', 'five years', 'next year', 'life', 'goals', 'plans', 'motivation'],
    acks: ['Dreams and long-term plans give us direction and hope.', 'That is a meaningful ambition — imagining it clearly is the first step.', 'I like the way you think about the future!'],
    questions: ['What is one dream you would love to make come true in the next couple of years?', 'What small step could you take this month to get a little closer to it?', 'What does a happy, successful life look like to you personally?'],
  },
  {
    tags: ['book', 'books', 'read', 'reading', 'novel', 'author'],
    acks: ['Reading is such a rewarding habit — a good book can change how you see the world.', 'Books are a great escape and a great teacher at the same time.', 'Nice — readers usually have so many interesting ideas to share.'],
    questions: ['Do you prefer fiction or non-fiction books?', 'Can you tell me about a book you think everyone should read?', 'Do you read mostly in English or in your native language?'],
  },
  {
    tags: ['money', 'expensive', 'cheap', 'shopping', 'buy', 'save', 'saving', 'salary', 'invest', 'budget'],
    acks: ['Money topics touch everyday decisions all the time.', 'Being thoughtful about spending and saving brings real peace of mind.', 'That is an honest and practical take on money.'],
    questions: ['Are you naturally more of a saver or a spender?', 'Do you enjoy hunting for bargains, or do you prefer convenience even if it costs more?', 'What is something worth spending good money on?'],
  },
];

const GENERAL_ACKS = [
  'That’s a really interesting point — I like the way you explained it.',
  'I see what you mean! Thanks for sharing your thoughts with me.',
  'That makes sense to me, especially when you think about real life.',
  'Interesting! I hadn’t looked at it from that angle before.',
  'Yes, there’s definitely truth in what you say.',
  'That’s a good way to put it — very clear.',
  'I like that perspective — it’s honest and thoughtful.',
  'Ah, now I understand better what you’re getting at.',
  'That’s a nice way to look at things!',
  'Good point — you put that clearly and naturally.',
  'I totally get why you see it that way.',
  'Thanks for explaining — that adds a lot of context.',
];

const GENERAL_QUESTIONS = [
  'Can you tell me a little more about that?',
  'What do you enjoy most about it?',
  'How did you first get into that?',
  'What do you think is the most challenging part of that?',
  'Why do you think people feel so differently about it?',
  'Has your opinion on that changed over the years?',
  'If you could change one thing about it, what would it be?',
  'Can you give me a concrete example from your own experience?',
  'What would you recommend to someone trying it for the first time?',
  'Do your friends or colleagues usually see it the same way as you?',
];

const EMMA_OPINIONS = [
  'Personally, I think simple and honest communication beats trying to sound overly formal — people connect with warmth and clarity.',
  'My view is that small consistent steps beat big bursts of motivation — regular short chats make the biggest difference.',
  'From what I see talking with learners, real-world practice matters much more than memorizing endless rules.',
  'I think good relationships at work often come down to listening well and doing what you promise.',
  'In my opinion, kindness and clarity go together — you can disagree and still sound friendly and respectful.',
];

const ENGLISH_NUDGES = [
  'Let’s switch to English so you get the practice you came for! Even a short sentence is great — try telling me in English, and I’ll help if you get stuck.',
  'Try saying that in English now — simple words are completely fine! You can start with something like "In my opinion…" or "I think…".',
];

function pickIndex(arrLen: number, seed: number): number {
  if (arrLen <= 0) return 0;
  return ((seed % arrLen) + arrLen) % arrLen;
}

function matchIntent(lower: string, intents: IntentPack[]): { pack: IntentPack; bestLen: number } | null {
  let best: { pack: IntentPack; bestLen: number } | null = null;
  for (const pack of intents) {
    for (const tag of pack.tags) {
      const t = tag.toLowerCase();
      const re = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (re.test(lower)) {
        // Prefer longer phrase matches (more specific topic)
        if (!best || t.length > best.bestLen) best = { pack, bestLen: t.length };
      }
    }
  }
  return best ? { pack: best.pack, bestLen: best.bestLen } : null;
}

function askedEmmaAboutHer(text: string): boolean {
  return /\b(how about you|what about you|and you\?|do you like|do you think|what do you think|how are you|what is your favorite|what's your favorite)\b/i.test(text);
}

function pickUnused(list: string[], used: number[], seed: number, keyOffset = 0): { text: string; idx: number } {
  // used stores question indices into list (or into `used` global counter space via offset)
  const candidates = list.map((text, idx) => ({ text, idx })).filter((c) => !used.includes(c.idx));
  if (candidates.length > 0) {
    const chosen = candidates[pickIndex(candidates.length, seed + keyOffset)];
    return chosen;
  }
  // Cycle through list if all used so we never repeat exact index weirdly
  return { text: list[pickIndex(list.length, seed)], idx: used.length % Math.max(1, list.length) };
}

export function generateOfflineReply(input: OfflineReplyInput): OfflineReplyResult {
  const text = (input.userText || '').trim();
  const lower = text.toLowerCase();

  if (shouldNudgeToEnglish(text)) {
    return {
      replyEn: ENGLISH_NUDGES[input.turnIndex % ENGLISH_NUDGES.length],
    };
  }

  const words = countWords(text);

  // ---------- ROLE-PLAY (scenario-specific, uses recorded follow-ups + business intents) ----------
  if (input.mode === 'roleplay' && input.scenario) {
    const s = input.scenario;
    const r = generateRoleplayReply(text, s, input.turnIndex, input.usedIndices);
    let replyEn = r.replyEn;
    // If user only asked a greeting in first turn, skip awkward small generic bridge and follow up naturally
    if (words <= 3 && input.turnIndex === 0 && !/\?/.test(text)) {
      replyEn = s.followUps[0]?.en || s.promptEn;
    }
    // Never leak Russian
    replyEn = replyEn.replace(/[А-Яа-яЁё]+/g, '').replace(/\s+/g, ' ').trim();
    return { replyEn, usedIndex: r.usedFollowUpIndex };
  }

  // ---------- READ & TALK (article discussion) ----------
  if (input.mode === 'article' && input.article) {
    const a = input.article;
    const matched = matchIntent(lower, a.questions.map((q) => ({ tags: [...q.tags, ...q.q.toLowerCase().split(' ').filter((w) => w.length > 5).slice(0, 2)], acks: q.acks, questions: [q.q] })));

    // Choose which discussion question to ask next
    let chosenQ = '';
    let articleUsedIndex: number | undefined;
    const qs = a.questions.map((it, idx) => ({ it, idx }));
    let bestIdx = -1;
    if (matched) {
      const found = qs.find((x) => x.it.q === matched.pack.questions[0] && !input.usedIndices.includes(x.idx));
      if (found) bestIdx = found.idx;
    }
    if (bestIdx < 0) {
      // First unasked from core list, else from extraQuestions
      const unaskedCore = qs.filter((x) => !input.usedIndices.includes(x.idx));
      if (unaskedCore.length > 0) {
        // Prefer questions not asked yet in natural order (keeps discussion cohesive)
        bestIdx = unaskedCore[0].idx;
      }
    }

    // Bridge: acknowledge what user said
    const ackPool: string[] = [];
    if (matched) ackPool.push(...matched.pack.acks);
    for (const item of a.questions) {
      if (item.tags.some((t) => lower.includes(t.toLowerCase()))) ackPool.push(...item.acks);
    }
    const cleanAcks = ackPool.filter(Boolean);
    let bridge = cleanAcks[pickIndex(cleanAcks.length || GENERAL_ACKS.length, input.turnIndex)];
    if (!bridge) bridge = GENERAL_ACKS[pickIndex(GENERAL_ACKS.length, input.turnIndex)];

    if (askedEmmaAboutHer(text)) {
      const opinion = EMMA_OPINIONS[pickIndex(EMMA_OPINIONS.length, input.turnIndex)];
      const takeaway = a.takeaways[input.turnIndex % a.takeaways.length];
      bridge = `That's a thoughtful question! In my view, ${takeaway.en.charAt(0).toLowerCase() + takeaway.en.slice(1)} — and here's why: ${opinion}`;
    } else if (words < 6) {
      bridge = 'Short and sweet — thanks! Let’s dig a little deeper into this topic.';
    }

    if (bestIdx >= 0) {
      articleUsedIndex = bestIdx;
      chosenQ = a.questions[bestIdx].q;
    } else {
      const extras = a.extraQuestions;
      const picked = pickUnused(extras, input.usedIndices.map((u) => u - 100), input.turnIndex, 7);
      chosenQ = picked.text;
      articleUsedIndex = 100 + picked.idx;
    }

    return { replyEn: `${bridge} ${chosenQ}`.replace(/\s+/g, ' ').trim(), usedIndex: articleUsedIndex };
  }

  // ---------- CLASSIC (guided personal-teacher lesson on today's business theme) ----------
  if (input.mode === 'classic' && input.topic) {
    const topic = input.topic;
    const hookMatch = matchIntent(lower, topic.hooks.map((h) => ({ tags: h.tags, acks: h.reactions, questions: [] })));
    let bridge = hookMatch
      ? hookMatch.pack.acks[pickIndex(hookMatch.pack.acks.length, input.turnIndex + 1)]
      : GENERAL_ACKS[pickIndex(GENERAL_ACKS.length, input.turnIndex + topic.labelShort.length)];

    if (askedEmmaAboutHer(text)) {
      bridge = `Great question! ${EMMA_OPINIONS[pickIndex(EMMA_OPINIONS.length, input.turnIndex + 2)]}`;
    } else if (words < 6) {
      bridge = 'Nice — thank you for starting us off! A slightly longer sentence makes your speaking flow even better.';
    }

    const picked = pickUnused(topic.questions, input.usedIndices, input.turnIndex * 3 + 1, 5);
    return { replyEn: `${bridge} ${picked.text}`, usedIndex: picked.idx };
  }

  // ---------- UNLIMITED TALK (any topic user brings up) ----------
  const intent = matchIntent(lower, UNLIMITED_INTENTS);
  let ack: string;
  if (intent) {
    ack = intent.pack.acks[pickIndex(intent.pack.acks.length, input.turnIndex + 2)];
  } else if (words < 5) {
    ack = 'Thanks for starting us off — I’m happy to talk about whatever is on your mind!';
  } else {
    ack = GENERAL_ACKS[pickIndex(GENERAL_ACKS.length, input.turnIndex * 5 + 3)];
  }

  if (askedEmmaAboutHer(text) && !/\b(english|grammar|learn)\b/i.test(lower)) {
    const op = EMMA_OPINIONS[pickIndex(EMMA_OPINIONS.length, input.turnIndex)];
    ack = `Thanks for asking! ${op}`;
  }

  let question: string;
  let usedIndex: number | undefined;
  if (intent) {
    // Offset intent questions in usedIndices with a hash so we can track them across turns via turnIndex rotation
    const pool = intent.pack.questions;
    const q = pool[pickIndex(pool.length, input.turnIndex + (intent.bestLen % 3))];
    // If user already got same question last turn, pick next one
    const lastEmma = [...input.history].reverse().find((h) => h.role === 'assistant');
    if (lastEmma && lastEmma.content.includes(q) && pool.length > 1) {
      question = pool[(pool.indexOf(q) + 1) % pool.length];
    } else {
      question = q;
    }
    usedIndex = -1;
  } else {
    question = GENERAL_QUESTIONS[pickIndex(GENERAL_QUESTIONS.length, input.turnIndex * 7 + 2)];
    // Avoid repeating exact same question as Emma's last message
    const lastEmma = [...input.history].reverse().find((h) => h.role === 'assistant');
    if (lastEmma && lastEmma.content.includes(question)) {
      question = GENERAL_QUESTIONS[(GENERAL_QUESTIONS.indexOf(question) + 1) % GENERAL_QUESTIONS.length];
    }
    usedIndex = -1;
  }

  // If user explicitly steered topic in words ("let's talk about ..."), acknowledge naturally on fallback
  if (!intent) {
    const m = /\b(?:let's talk about|talk about|i want to talk about|can we talk about)\s+([a-z\s]{3,30})/i.exec(text);
    if (m && m[1]) {
      const cleanTopic = m[1].split(/[.!?]/)[0].trim();
      if (cleanTopic && !CYRILLIC_RE.test(cleanTopic)) {
        ack = `Of course — talking about ${cleanTopic} sounds great! I’d love to hear your take on it.`;
      }
    }
  }

  return { replyEn: `${ack} ${question}`.replace(/\s+/g, ' ').trim(), usedIndex };
}

export function unlimitedOpeners(): string[] {
  return [
    'Hi, it’s Emma! I’m all yours — business ideas, career plans, travel, food, or just how your week is going. What would you like to talk about today?',
    'Welcome to Unlimited talk! There’s no timer and no fixed script here — what’s on your mind that you’d love to chat about?',
  ];
}
