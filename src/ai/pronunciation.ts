import { evaluateShadowing } from './evaluator';

export interface PronWord {
  word: string; // original display token (without surrounding punctuation, or clean word)
  token: string; // raw token from target
  status: 'ok' | 'close' | 'missed';
  label: string; // "Excellent!", "Good", "Practice" etc.
  phonemes: string;
  tip: string;
}

export interface PronScore {
  attempted: boolean;
  score: number; // 0..100
  words: PronWord[];
  heard: string;
  tip: string;
}

const IPA_MAP: Record<string, string> = {
  the: 'ðə', a: 'ə', an: 'æn', and: 'ænd', to: 'tuː', of: 'əv', in: 'ɪn', on: 'ɒn', for: 'fɔː', with: 'wɪð',
  is: 'ɪz', are: 'ɑː', am: 'æm', be: 'biː', been: 'biːn', was: 'wɒz', were: 'wɜː',
  i: 'aɪ', you: 'juː', we: 'wiː', they: 'ðeɪ', he: 'hiː', she: 'ʃiː', it: 'ɪt', our: 'ɑː', your: 'jɔː',
  my: 'maɪ', this: 'ðɪs', that: 'ðæt', these: 'ðiːz', those: 'ðəʊz', there: 'ðeə', here: 'hɪə',
  can: 'kæn', could: 'kʊd', would: 'wʊd', will: 'wɪl', should: 'ʃʊd', may: 'meɪ', might: 'maɪt', must: 'mʌst',
  not: 'nɒt', no: 'nəʊ', yes: 'jes', very: 'ˈveri', more: 'mɔː', much: 'mʌtʃ', some: 'sʌm', all: 'ɔːl',
  have: 'hæv', has: 'hæz', had: 'hæd', do: 'duː', does: 'dʌz', did: 'dɪd', done: 'dʌn', make: 'meɪk', made: 'meɪd',
  say: 'seɪ', said: 'sed', get: 'ɡet', got: 'ɡɒt', go: 'ɡəʊ', going: 'ˈɡəʊɪŋ', want: 'wɒnt', need: 'niːd',
  think: 'θɪŋk', know: 'nəʊ', see: 'siː', look: 'lʊk', like: 'laɪk', love: 'lʌv', work: 'wɜːk', working: 'ˈwɜːkɪŋ',
  budget: 'ˈbʌdʒɪt', budgets: 'ˈbʌdʒɪts', deadline: 'ˈdedlaɪn', deadlines: 'ˈdedlaɪnz', schedule: 'ˈʃedjuːl',
  project: 'ˈprɒdʒekt', projects: 'ˈprɒdʒekts', team: 'tiːm', teams: 'tiːmz', client: 'ˈklaɪənt', clients: 'ˈklaɪənts',
  meeting: 'ˈmiːtɪŋ', meetings: 'ˈmiːtɪŋz', price: 'praɪs', prices: 'ˈpraɪsɪz', cost: 'kɒst', costs: 'kɒsts',
  offer: 'ˈɒfə', offers: 'ˈɒfəz', discount: 'ˈdɪskaʊnt', discounts: 'ˈdɪskaʊnts', contract: 'ˈkɒntrækt',
  revenue: 'ˈrevənjuː', profit: 'ˈprɒfɪt', margin: 'ˈmɑːdʒɪn', invoice: 'ˈɪnvɔɪs', money: 'ˈmʌni',
  salary: 'ˈsæləri', bonus: 'ˈbəʊnəs', compensation: 'ˌkɒmpenˈseɪʃən', interview: 'ˈɪntəvjuː',
  experience: 'ɪkˈspɪəriəns', skills: 'skɪlz', skill: 'skɪl', role: 'rəʊl', position: 'pəˈzɪʃən',
  company: 'ˈkʌmpəni', market: 'ˈmɑːkɪt', sales: 'seɪlz', growth: 'ɡrəʊθ', increase: 'ˈɪnkriːs', reduce: 'rɪˈdjuːs',
  feedback: 'ˈfiːdbæk', presentation: 'ˌprezənˈteɪʃən', manager: 'ˈmænɪdʒə', department: 'dɪˈpɑːtɪmənt',
  proposal: 'prəˈpəʊzəl', agreement: 'əˈɡriːmənt', deliver: 'dɪˈlɪvə', delivery: 'dɪˈlɪvəri', quality: 'ˈkwɒləti',
  customer: 'ˈkʌstəmə', customers: 'ˈkʌstəməz', service: 'ˈsɜːvɪs', support: 'səˈpɔːt', problem: 'ˈprɒbləm',
  solution: 'səˈluːʃən', thank: 'θæŋk', thanks: 'θæŋks', please: 'pliːz', sorry: 'ˈsɒri', agree: 'əˈɡriː',
  better: 'ˈbetə', business: 'ˈbɪznəs', important: 'ɪmˈpɔːtənt', because: 'bɪˈkɒz', about: 'əˈbaʊt',
  through: 'θruː', wrap: 'ræp', up: 'ʌp', relax: 'rɪˈlæks', before: 'bɪˈfɔː', after: 'ˈɑːftə',
  speak: 'spiːk', speaking: 'ˈspiːkɪŋ', english: 'ˈɪŋɡlɪʃ', talk: 'tɔːk', today: 'təˈdeɪ', tomorrow: 'təˈmɒrəʊ',
  monday: 'ˈmʌndeɪ', friday: 'ˈfraɪdeɪ', wednesday: 'ˈwenzdeɪ', tuesday: 'ˈtjuːzdeɪ', thursday: 'ˈθɜːzdeɪ',
  offering: 'ˈɒfərɪŋ', offerings: 'ˈɒfərɪŋz', discuss: 'dɪˈskʌs', idea: 'aɪˈdɪə', ideas: 'aɪˈdɪəz', good: 'ɡʊd', great: 'ɡreɪt',
  stakeholder: 'ˈsteɪkhəʊldə', stakeholders: 'ˈsteɪkhəʊldəz', responsible: 'rɪˈspɒnsəbl', objective: 'əbˈdʒektɪv',
  opportunity: 'ˌɒpəˈtjuːnɪti', negotiate: 'nəˈɡəʊʃieɪt', negotiation: 'nəˌɡəʊʃiˈeɪʃən', investment: 'ɪnˈvestmənt',
};

const DIGRAPHS: [string, string][] = [
  ['tion', 'ʃən'], ['sion', 'ʒən'], ['ough', 'əʊ'], ['ight', 'aɪt'], ['tch', 'tʃ'], ['sh', 'ʃ'], ['ch', 'tʃ'],
  ['th', 'θ'], ['ph', 'f'], ['ck', 'k'], ['ng', 'ŋ'], ['qu', 'kw'],
  ['ai', 'eɪ'], ['ay', 'eɪ'], ['ea', 'iː'], ['ee', 'iː'], ['oa', 'əʊ'], ['oo', 'uː'], ['ou', 'aʊ'], ['ow', 'əʊ'],
  ['ie', 'iː'], ['ue', 'uː'], ['oi', 'ɔɪ'], ['oy', 'ɔɪ'], ['au', 'ɔː'], ['aw', 'ɔː'],
  ['a', 'æ'], ['e', 'e'], ['i', 'ɪ'], ['o', 'ɒ'], ['u', 'ʌ'], ['y', 'i'],
  ['c', 'k'], ['g', 'ɡ'], ['j', 'dʒ'], ['r', 'r'], ['x', 'ks'],
];

function stemToPhonemes(raw: string): string {
  let s = raw.toLowerCase().replace(/[^a-z]/g, '');
  let out = '';
  let guard = 0;
  while (s.length > 0 && guard++ < 60) {
    const match = DIGRAPHS.find(([pat]) => s.startsWith(pat));
    if (match) {
      out += match[1];
      s = s.slice(match[0].length);
    } else {
      out += s[0];
      s = s.slice(1);
    }
  }
  return out;
}

export function phonemeForWord(word: string): string {
  const clean = word.toLowerCase().replace(/[^a-z']/g, '').replace(/'/g, '');
  if (!clean) return '/…/';
  if (IPA_MAP[clean]) return `/${IPA_MAP[clean]}/`;
  if (clean.endsWith('ing') && clean.length > 4) {
    const stem = clean.slice(0, -3);
    const stPhon = IPA_MAP[stem] || stemToPhonemes(stem);
    return `/${stPhon}ɪŋ/`;
  }
  const p = stemToPhonemes(clean);
  return p ? `/${p}/` : '/…/';
}

function simpleWordTip(wRaw: PronWord): string {
  const w = { ...wRaw, word: wRaw.word.replace(/[^A-Za-z'\- ]/g, '').trim() || 'this word' };
  if (w.status === 'ok') return 'Clear and easy to understand.';
  if (w.status === 'close') return `Close! Say "${w.word}" a little more clearly and link it to the next word.`;
  return `Try saying "${w.word}" slowly first, then at normal speed.`;
}

export function getBaselineWords(target: string): PronWord[] {
  const tokens = (target || '').split(/\s+/).filter(Boolean);
  return tokens.map((token) => {
    const w = token.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '') || token;
    return {
      word: w,
      token,
      status: 'close',
      label: 'Tap to practice',
      phonemes: phonemeForWord(w),
      tip: `Tap to hear "${w}" and practice it.`,
    };
  });
}

export function scorePronunciation(target: string, spoken: string | null): PronScore {
  const base = getBaselineWords(target);
  const cleanSpoken = (spoken || '').trim();
  if (!cleanSpoken) {
    return {
      attempted: false,
      score: 0,
      words: base,
      heard: '',
      tip: 'Tap the microphone and say the sentence out loud.',
    };
  }

  const spokenClean = cleanSpoken.replace(/[А-Яа-яЁё]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!spokenClean) {
    return {
      attempted: true,
      score: 0,
      words: base.map((b) => ({ ...b, status: 'missed' as const, label: 'Try again', phonemes: phonemeForWord(b.word) })),
      heard: '',
      tip: 'Emma practises pronunciation in English — tap the mic and try saying the words in English.',
    };
  }
  const res = evaluateShadowing(spokenClean, target);
  const words: PronWord[] = base.map((b, i) => {
    const mk = res.words[i];
    const status: PronWord['status'] = mk ? mk.status : 'missed';
    const label = status === 'ok' ? 'Excellent!' : status === 'close' ? 'Good' : 'Try again';
    const wp: PronWord = { ...b, status, label, phonemes: phonemeForWord(b.word), tip: '' };
    wp.tip = simpleWordTip(wp);
    return wp;
  });

  let tip = 'Try listening to Emma first, then repeat in short chunks of 3–4 words.';
  if (res.score >= 88) {
    tip = 'Clear pronunciation! Now try saying it at a natural, confident speed with smooth links between words.';
  } else if (res.score >= 68) {
    tip = 'Good job — most words came through clearly! Focus on the words marked in peach and stress key nouns and verbs.';
  }

  return { attempted: true, score: res.score, words, heard: spokenClean, tip };
}
