export type CEFRLevel = 'A2' | 'B1' | 'B2' | 'C1';
export type TabId = 'dialogue' | 'exercises' | 'quizzes' | 'progress';

export interface UsefulPhrase {
  en: string;
  ru: string;
}

export interface FollowUpTurn {
  /** English follow-up question Emma asks next */
  en: string;
  /** Russian translation */
  ru: string;
  /** Topic keywords this follow-up reacts to */
  tags?: string[];
}

export interface Scenario {
  id: string; // s01..s10
  num: number;
  titleEn: string;
  titleRu: string;
  category: string;
  categoryRu: string;
  level: CEFRLevel;
  minutes: number;
  roleEmmaRu: string; // who Emma plays
  roleUserRu: string; // who the user plays
  contextRu: string;
  promptEn: string; // EXACT transcript of recorded MP3 audio/lines/sXX-open.mp3
  promptRu: string;
  promptAudio: string; // public-relative path
  modelAudio?: string; // optional studio model answer MP3
  modelEn: string;
  modelRu: string;
  expectedPoints: { labelRu: string; keywords: string[]; weight: number }[];
  vocabBank: { word: string; ru: string }[];
  usefulPhrases: UsefulPhrase[];
  structureTipRu: string;
  followUps: FollowUpTurn[];
  /** Starter sentences shown as chips for A2/B1 support (insertable into answer or spoken) */
  starters: string[];
}

export type ExerciseKind = 'mcq' | 'fill' | 'order' | 'rewrite' | 'email';

export type ExerciseCategory =
  | 'emails'
  | 'meetings'
  | 'negotiations'
  | 'interviews'
  | 'vocabulary'
  | 'grammar'
  | 'phone'
  | 'presentations';

export interface RewriteRule {
  /** Lowercase strings or regex source strings; acceptable if user text matches */
  patterns: string[];
  /** Required keywords/regexes all (or minRequired) of which must appear */
  requiredAny?: string[];
}

export interface Exercise {
  id: string;
  kind: ExerciseKind;
  category: ExerciseCategory;
  level: CEFRLevel;
  promptRu: string;
  /** English context/sentence with ______ or instruction in English */
  textEn?: string;
  /** For mcq/fill */
  options?: string[];
  correctIndex?: number;
  /** For fill / rewrite */
  answer?: string;
  acceptable?: string[];
  /** For word-order exercises */
  chunks?: string[]; // correct order of chunks
  distractors?: string[];
  explanationRu: string;
  phraseEn?: string;
  phraseRu?: string;
  /** For email writing tasks */
  requirements?: { labelRu: string; checks: string[]; required?: boolean }[];
  modelEmail?: string;
  hintRu?: string;
}

export interface QuizQuestion {
  id: string;
  skill: 'grammar' | 'vocabulary' | 'communication' | 'reading';
  topic?: 'emails' | 'meetings' | 'negotiations' | 'finance' | 'hr' | 'general' | 'presentations';
  level: CEFRLevel;
  passageEn?: string;
  questionEn: string;
  questionRu?: string;
  options: string[];
  correctIndex: number;
  explanationRu: string;
}

export interface QuizDeck {
  id: string;
  title: string;
  subtitle: string;
  levelLabel: string;
  questionIds?: string[];
  skillFilter?: QuizQuestion['skill'][];
  levelFilter?: CEFRLevel[];
  accent: string;
}

export interface PhrasebookItem {
  id: string;
  en: string;
  ru: string;
  noteEn?: string;
  source?: string;
  addedAt: number;
}

export interface MistakeRecord {
  id: string;
  original: string;
  better: string;
  reason: string;
  at: number;
}

export interface TakeawayRecord {
  id: string;
  en: string;
  note: string;
  source?: string;
  addedAt: number;
}

export interface QuizAttempt {
  deckId: string;
  deckTitle: string;
  score: number; // 0..100
  correct: number;
  total: number;
  durationSec: number;
  at: number;
}

export interface UserProgress {
  xp: number;
  streak: number;
  lastActiveDay: string; // YYYY-MM-DD local
  activeDays: string[];
  spokenAnswers: number;
  wordsSpoken: number;
  studioSessionsCompleted: number;
  shadowingAttempts: number;
  exercisesDone: string[]; // IDs answered correctly at least once
  exercisesAttempted: number;
  quizAttempts: QuizAttempt[];
  dailyMinutes: Record<string, number>; // YYYY-MM-DD -> minutes-equivalent activity units
  phrasebook: PhrasebookItem[];
  unlockedBadges: string[];
  skillStats?: Record<string, { sum: number; count: number }>;
  completedScenarios?: string[];
  mistakes?: MistakeRecord[];
  savedTakeaways?: TakeawayRecord[];
}

export type MicEngineMode = 'auto' | 'whisper' | 'keyboard';

export interface UserSettings {
  preferredVoiceURI: string;
  speechRate: number; // 0.75..1.1
  hideSubtitleWhileSpeaking: boolean;
  micMode: MicEngineMode;
  showTranslations: boolean;
  avatarMode: 'default' | 'custom';
  calibration: {
    scale: number;
    offsetY: number;
    eyeOffsetY: number;
    motion: number;
  };
  openaiModel: string;
  openaiTtsEnabled: boolean;
  openaiChatEnabled?: boolean;
  openaiTtsVoice: string;
  persistKeys: boolean; // false = sessionStorage only
  interfaceHintsEn: boolean;
}

export interface GrammarIssue {
  original: string;
  suggestion: string;
  reasonRu: string;
  reasonEn?: string;
}

export interface AnswerEvaluation {
  total: number; // 0..100
  subscores: { label: string; value: number; max: number }[];
  hits: string[];
  strengthsRu: string[];
  improvementsRu: string[];
  grammarIssues: GrammarIssue[];
  improvedVersionEn: string;
  coveredPoints: boolean[];
  wordsCount: number;
}
