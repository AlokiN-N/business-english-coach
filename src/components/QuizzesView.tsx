import React, { useEffect, useMemo, useState } from 'react';
import type { QuizAttempt, QuizDeck, QuizQuestion, UserProgress } from '../types';
import { QUIZ_DECKS, QUIZ_POOL, drawQuizQuestions } from '../data/quizzes';
import { recordQuizAttempt } from '../store';
import { QuizIcon, RefreshIcon } from './icons';

interface Props {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
}

interface ActiveQuiz {
  deck: QuizDeck;
  questions: QuizQuestion[];
}

const SKILL_META: Record<QuizQuestion['skill'], string> = {
  grammar: 'Грамматика',
  vocabulary: 'Бизнес-лексика',
  communication: 'Коммуникация и этикет',
  reading: 'Чтение деловых текстов',
};

function shuffle<T,>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizzesView({ progress, setProgress }: Props) {
  const [quiz, setQuiz] = useState<ActiveQuiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [cur, setCur] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (!quiz || finished) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [quiz, finished]);

  const startDeck = (deck: QuizDeck) => {
    const qs = drawQuizQuestions(deck.id, 10);
    setQuiz({ deck, questions: qs });
    setAnswers(new Array(qs.length).fill(-1));
    setCur(0);
    setSeconds(0);
    setFinished(false);
    setResult(null);
  };

  const startSkill = (skill: QuizQuestion['skill']) => {
    const pool = QUIZ_POOL.filter((q) => q.skill === skill);
    const qs = shuffle(pool).slice(0, Math.min(10, pool.length));
    const deck: QuizDeck = {
      id: `skill-${skill}`,
      title: SKILL_META[skill],
      subtitle: 'Тренировка по отдельному навыку',
      levelLabel: 'A2–C1',
      accent: '#2357e8',
    };
    setQuiz({ deck, questions: qs });
    setAnswers(new Array(qs.length).fill(-1));
    setCur(0);
    setSeconds(0);
    setFinished(false);
    setResult(null);
  };

  const restartSame = () => {
    if (!quiz) return;
    if (QUIZ_DECKS.some((d) => d.id === quiz.deck.id)) {
      startDeck(quiz.deck);
    } else {
      const skill = quiz.deck.id.replace('skill-', '') as QuizQuestion['skill'];
      startSkill(skill);
    }
  };

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const submitQuiz = (allAnswers?: number[]) => {
    if (!quiz) return;
    const ans = allAnswers || answers;
    const correct = quiz.questions.reduce((acc, q, i) => acc + (ans[i] === q.correctIndex ? 1 : 0), 0);
    const score = Math.round((correct / quiz.questions.length) * 100);
    const att: QuizAttempt = {
      deckId: quiz.deck.id,
      deckTitle: quiz.deck.title,
      score,
      correct,
      total: quiz.questions.length,
      durationSec: seconds,
      at: Date.now(),
    };
    setResult(att);
    setAnswers(ans);
    setFinished(true);
    setProgress((p) => recordQuizAttempt(p, att));
  };

  const q = quiz?.questions[cur];

  return (
    <div className="section-page">
      <div className="section-hero">
        <div>
          <h1 className="page-title">Тесты и проверка себя</h1>
          <p className="page-sub">
            Отдельный раздел для тестов по бизнес-английскому: лексика, грамматика, деловой этикет и чтение реальных деловых историй. Все объяснения — на русском.
          </p>
        </div>
        <div className="stats-pill-box">
          <div className="stats-pill-num">{progress.quizAttempts.length}</div>
          <div className="muted-xs">тестов пройдено</div>
        </div>
      </div>

      {!quiz && (
        <>
          <h2 className="block-subtitle">Готовые тематические тесты</h2>
          <div className="deck-grid">
            {QUIZ_DECKS.map((d) => (
              <div key={d.id} className="deck-card" style={{ borderTopColor: d.accent }}>
                <div className="deck-top">
                  <span className="chip-level">{d.levelLabel}</span>
                  <QuizIcon size={20} className="muted-icon" />
                </div>
                <div className="deck-title" style={{ color: '#172B4D' }}>{d.title}</div>
                <p className="deck-sub">{d.subtitle}</p>
                <button type="button" className="btn btn-primary btn-block" onClick={() => startDeck(d)}>
                  Начать тест · 10 вопросов
                </button>
              </div>
            ))}
          </div>

          <h2 className="block-subtitle mt-24">Тренировка по навыкам</h2>
          <div className="skill-quiz-row">
            {(['grammar', 'vocabulary', 'communication', 'reading'] as const).map((s) => (
              <button key={s} type="button" className="skill-quiz-btn" onClick={() => startSkill(s)}>
                <strong>{SKILL_META[s]}</strong>
                <span className="muted-xs">Случайные 10 вопросов →</span>
              </button>
            ))}
          </div>

          {progress.quizAttempts.length > 0 && (
            <div className="card-soft recent-quiz-box">
              <h3 className="recent-quiz-title">Последние результаты</h3>
              {progress.quizAttempts.slice(0, 5).map((a, i) => (
                <div key={`${a.at}-${i}`} className="recent-quiz-row">
                  <span>{a.deckTitle}</span>
                  <span className={`score-pill small ${a.score >= 80 ? 'good' : a.score >= 55 ? 'ok' : 'low'}`}>{a.score}% ({a.correct}/{a.total})</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {quiz && !finished && q && (
        <div className="quiz-runner card-soft" data-testid="quiz-runner">
          <div className="quiz-run-top">
            <button type="button" className="link-btn" onClick={() => { setQuiz(null); setResult(null); }}>← К списку тестов</button>
            <span className="muted-sm">⏱ {fmtTime(seconds)}</span>
          </div>
          <div className="row-between mt-8">
            <strong>{quiz.deck.title}</strong>
            <span className="muted-sm">Вопрос {cur + 1} из {quiz.questions.length}</span>
          </div>
          <div className="thin-progress mt-6">
            <div className="thin-progress-fill" style={{ width: `${Math.round(((cur + 1) / quiz.questions.length) * 100)}%` }} />
          </div>

          <div className="q-tags mt-12">
            <span className="tag-soft">{SKILL_META[q.skill]}</span>
            <span className="chip-level">{q.level}</span>
          </div>

          {q.passageEn && (
            <div className="passage-box">
              <div className="muted-xs mb-4"><strong>Текст для чтения (прочитайте внимательно):</strong></div>
              <p className="passage-text">{q.passageEn}</p>
            </div>
          )}

          <h2 className="quiz-question">{q.questionEn}</h2>
          {q.questionRu && <p className="muted-sm">{q.questionRu}</p>}

          <div className="mcq-options mt-12">
            {q.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                className={`mcq-opt${answers[cur] === i ? ' selected' : ''}`}
                onClick={() => setAnswers((prev) => prev.map((v, idx) => (idx === cur ? i : v)))}
              >
                <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          <div className="quiz-run-btns mt-16">
            <button type="button" className="btn btn-secondary" disabled={cur === 0} onClick={() => setCur((c) => Math.max(0, c - 1))}>
              ← Назад
            </button>
            {cur < quiz.questions.length - 1 ? (
              <button type="button" className="btn btn-primary" disabled={answers[cur] < 0} onClick={() => setCur((c) => Math.min(quiz.questions.length - 1, c + 1))}>
                Следующий вопрос →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => submitQuiz()}>
                Завершить тест
              </button>
            )}
          </div>
          {cur === quiz.questions.length - 1 && answers.filter((a) => a < 0).length > 0 && (
            <p className="muted-xs mt-8">Вы можете завершить тест сейчас (неотвеченные вопросы получат 0 баллов) или вернуться «← Назад» и ответить на оставшиеся.</p>
          )}
        </div>
      )}

      {quiz && finished && result && (
        <div className="quiz-results" data-testid="quiz-results">
          <div className="result-hero card-soft">
            <div className={`score-circle lg ${result.score >= 80 ? 'high' : result.score >= 55 ? 'mid' : 'low'}`}>
              <strong>{result.score}</strong>
              <span>%</span>
            </div>
            <div>
              <h2 className="result-title">{result.deckTitle}</h2>
              <p className="page-sub mb-4">
                Правильных ответов: <strong>{result.correct} из {result.total}</strong> · время: {fmtTime(result.durationSec)}
              </p>
              <p className="muted-sm mb-0">
                {result.score >= 90 ? 'Потрясающий результат — вы владеете материалом!' : result.score >= 70 ? 'Очень достойно! Посмотрите объяснения ниже, чтобы закрыть пробелы.' : 'Полезный разбор ниже поможет разобраться, почему правильный вариант именно такой.'}
              </p>
              <div className="btn-row mt-10">
                <button type="button" className="btn btn-primary" onClick={restartSame}><RefreshIcon size={16} /> Пройти новый вариант</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setQuiz(null); setResult(null); }}>Выбрать другой тест</button>
              </div>
            </div>
          </div>

          <h3 className="block-subtitle">Разбор каждого вопроса</h3>
          {quiz.questions.map((item, idx) => {
            const userAns = answers[idx];
            const ok = userAns === item.correctIndex;
            return (
              <div key={item.id} className={`review-item card-soft ${ok ? 'ok' : 'wrong'}`}>
                <div className="review-head">
                  <span className="review-num">{ok ? '✓' : '✕'} Вопрос {idx + 1}</span>
                  <span className="muted-xs">{SKILL_META[item.skill]}</span>
                </div>
                {item.passageEn && (
                  <div className="passage-box compact">
                    <p className="passage-text">{item.passageEn}</p>
                  </div>
                )}
                <p className="review-q">{item.questionEn}</p>
                <div className="review-answers">
                  <div className="ra-line correct">Правильно: {item.options[item.correctIndex]}</div>
                  {userAns !== item.correctIndex && (
                    <div className="ra-line wrong">Ваш ответ: {userAns >= 0 ? item.options[userAns] : 'без ответа'}</div>
                  )}
                </div>
                <p className="explanation-box mt-8">💡 {item.explanationRu}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
