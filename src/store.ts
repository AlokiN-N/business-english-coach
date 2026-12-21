import type { PhrasebookItem, QuizAttempt, UserProgress, UserSettings } from './types';
import { DEFAULT_CALIBRATION } from './avatar/geometry';

const SETTINGS_KEY = 'emma_settings_v1';
const PROGRESS_KEY = 'emma_progress_v1';

export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_SETTINGS: UserSettings = {
  preferredVoiceURI: '',
  speechRate: 0.96,
  hideSubtitleWhileSpeaking: false,
  micMode: 'auto',
  showTranslations: true,
  avatarMode: 'default',
  calibration: { ...DEFAULT_CALIBRATION },
  openaiModel: 'gpt-6-luna',
  openaiTtsEnabled: false,
  openaiChatEnabled: false,
  openaiTtsVoice: 'coral',
  persistKeys: false,
  interfaceHintsEn: false,
};

export function defaultProgress(): UserProgress {
  const today = todayStr();
  return {
    xp: 0,
    streak: 1,
    lastActiveDay: today,
    activeDays: [today],
    spokenAnswers: 0,
    wordsSpoken: 0,
    studioSessionsCompleted: 0,
    shadowingAttempts: 0,
    exercisesDone: [],
    exercisesAttempted: 0,
    quizAttempts: [],
    dailyMinutes: { [today]: 1 },
    phrasebook: [],
    unlockedBadges: [],
    skillStats: {},
    completedScenarios: [],
    mistakes: [],
    savedTakeaways: [],
  };
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, calibration: { ...DEFAULT_CALIBRATION } };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      openaiModel: parsed.openaiModel || 'gpt-6-luna',
      calibration: { ...DEFAULT_CALIBRATION, ...(parsed.calibration || {}) },
    };
  } catch {
    return { ...DEFAULT_SETTINGS, calibration: { ...DEFAULT_CALIBRATION } };
  }
}

export function saveSettings(s: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore quota errors
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = defaultProgress();
    return {
      ...base,
      ...parsed,
      phrasebook: Array.isArray(parsed.phrasebook) ? parsed.phrasebook : [],
      exercisesDone: Array.isArray(parsed.exercisesDone) ? parsed.exercisesDone : [],
      activeDays: Array.isArray(parsed.activeDays) ? parsed.activeDays : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      dailyMinutes: parsed.dailyMinutes || base.dailyMinutes,
      skillStats: parsed.skillStats || {},
      completedScenarios: parsed.completedScenarios || [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      savedTakeaways: Array.isArray(parsed.savedTakeaways) ? parsed.savedTakeaways : [],
    };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(p: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

export function touchActivity(p: UserProgress, activityUnits = 2, xpAdd = 0): UserProgress {
  const today = todayStr();
  const prevDay = p.lastActiveDay || today;
  const setDays = new Set(p.activeDays || []);
  setDays.add(today);
  const yesterday = todayStr(new Date(Date.now() - 86400000));
  const streak = prevDay === today || prevDay === yesterday ? Math.max(1, p.streak || 1) : 1;
  const next: UserProgress = {
    ...p,
    lastActiveDay: today,
    activeDays: Array.from(setDays).slice(-120),
    streak,
    xp: Math.max(0, (p.xp || 0) + xpAdd),
    dailyMinutes: { ...(p.dailyMinutes || {}), [today]: ((p.dailyMinutes || {})[today] || 0) + activityUnits },
  };
  return awardBadges(next);
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const BADGES: BadgeDef[] = [
  { id: 'first-talk', title: 'Первое слово', description: 'Отправьте свой первый ответ Эмме', emoji: '🎙️' },
  { id: 'ten-answers', title: 'Болтун на переговорах', description: '10 ответов в голосовых диалогах', emoji: '💬' },
  { id: 'fifty-answers', title: 'Мастер переговоров', description: '50 ответов в голосовых диалогах', emoji: '👑' },
  { id: 'words-500', title: 'Лексикон растёт', description: 'Сказать суммарно 500 слов', emoji: '📚' },
  { id: 'ex-10', title: 'Уверенная грамматика', description: 'Выполнить 10 текстовых упражнений', emoji: '✏️' },
  { id: 'ex-40', title: 'Грамматический атлет', description: 'Выполнить 40 текстовых упражнений', emoji: '🏅' },
  { id: 'quiz-first', title: 'Тест пройден', description: 'Сдать первый тест', emoji: '📋' },
  { id: 'quiz-top', title: 'Эксперт на 90+', description: 'Набрать 90% или выше в любом тесте', emoji: '🏆' },
  { id: 'streak-3', title: 'Серия 3 дня', description: 'Заниматься 3 дня подряд', emoji: '🔥' },
  { id: 'streak-7', title: 'Серия 7 дней', description: 'Заниматься 7 дней подряд', emoji: '⚡' },
  { id: 'phrases-15', title: 'Коллекция фраз', description: 'Собрать 15 фраз в личном словаре', emoji: '🌟' },
  { id: 'scenarios-3', title: 'Бизнес-путешественник', description: 'Завершить 3 деловые ситуации', emoji: '🌍' },
];

export function checkBadge(p: UserProgress, b: BadgeDef): boolean {
  switch (b.id) {
    case 'first-talk': return p.spokenAnswers >= 1;
    case 'ten-answers': return p.spokenAnswers >= 10;
    case 'fifty-answers': return p.spokenAnswers >= 50;
    case 'words-500': return p.wordsSpoken >= 500;
    case 'ex-10': return p.exercisesDone.length >= 10;
    case 'ex-40': return p.exercisesDone.length >= 40;
    case 'quiz-first': return p.quizAttempts.length >= 1;
    case 'quiz-top': return p.quizAttempts.some((q) => q.score >= 90);
    case 'streak-3': return p.streak >= 3;
    case 'streak-7': return p.streak >= 7;
    case 'phrases-15': return p.phrasebook.length >= 15;
    case 'scenarios-3': return (p.completedScenarios || []).length >= 3;
    default: return false;
  }
}

export function awardBadges(p: UserProgress): UserProgress {
  const owned = new Set(p.unlockedBadges || []);
  for (const b of BADGES) {
    if (checkBadge(p, b)) owned.add(b.id);
  }
  return { ...p, unlockedBadges: Array.from(owned) };
}

export function addPhrase(p: UserProgress, item: Omit<PhrasebookItem, 'id' | 'addedAt'>): { next: UserProgress; added: boolean } {
  const norm = item.en.trim().toLowerCase();
  if (!norm) return { next: p, added: false };
  if (p.phrasebook.some((f) => f.en.trim().toLowerCase() === norm)) return { next: p, added: false };
  const entry: PhrasebookItem = {
    ...item,
    en: item.en.trim(),
    id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    addedAt: Date.now(),
  };
  const next = touchActivity({ ...p, phrasebook: [entry, ...p.phrasebook] }, 1, 5);
  return { next, added: true };
}

export function removePhrase(p: UserProgress, id: string): UserProgress {
  return { ...p, phrasebook: p.phrasebook.filter((f) => f.id !== id) };
}

export function recordExerciseResult(p: UserProgress, exId: string, passed: boolean, skillScore?: number): UserProgress {
  const done = passed && !p.exercisesDone.includes(exId) ? [...p.exercisesDone, exId] : p.exercisesDone;
  const skillStats = { ...(p.skillStats || {}) };
  if (skillScore !== undefined) {
    const key = 'Упражнения (текст)';
    const prev = skillStats[key] || { sum: 0, count: 0 };
    skillStats[key] = { sum: prev.sum + skillScore, count: prev.count + 1 };
  }
  const next: UserProgress = {
    ...p,
    exercisesDone: done,
    exercisesAttempted: p.exercisesAttempted + 1,
    skillStats,
  };
  return touchActivity(next, 3, passed ? 20 : 5);
}

export function recordQuizAttempt(p: UserProgress, att: QuizAttempt): UserProgress {
  const skillStats = { ...(p.skillStats || {}) };
  const key = `Тест «${att.deckTitle}»`;
  const prev = skillStats[key] || { sum: 0, count: 0 };
  skillStats[key] = { sum: prev.sum + att.score, count: prev.count + 1 };
  return touchActivity({ ...p, quizAttempts: [att, ...p.quizAttempts].slice(0, 100), skillStats }, 8, att.correct * 10);
}

export function userLevel(xp: number): { level: number; title: string; progress: number } {
  const level = Math.floor(xp / 250) + 1;
  const titles = ['Новичок Business English', 'Уверенный старт', 'Деловой собеседник', 'Переговорщик', 'Оратор', 'Профессионал международного уровня'];
  const title = titles[Math.min(titles.length - 1, level - 1)];
  return { level, title, progress: (xp % 250) / 250 };
}
