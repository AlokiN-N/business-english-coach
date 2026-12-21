import React, { useMemo, useRef, useState } from 'react';
import type { QuizQuestion, UserProgress } from '../types';
import { QUIZ_DECKS, QUIZ_POOL, drawQuizQuestions } from '../data/quizzes';
import { QUIZ_DECK_EN, getQuizQuestionEn, getQuizOptionsEn, getQuizExplanationEn } from '../data/enCopy';
import { recordQuizAttempt } from '../store';
import { LM } from './LooraIcons';

interface Props {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onBack: () => void;
}

const SKILL_LABELS: Record<QuizQuestion['skill'], string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  communication: 'Communication',
  reading: 'Reading',
};

type ScreenState =
  | { view: 'decks' }
  | { view: 'bank'; skill: QuizQuestion['skill'] | 'all' }
  | { view: 'session'; deckId: string; deckTitle: string; questions: QuizQuestion[] };

export function QuizzesRunner({ progress, setProgress, onBack }: Props) {
  const [screen, setScreen] = useState<ScreenState>({ view: 'decks' });

  if (screen.view === 'session') {
    return (
      <QuizSessionRunner
        deckId={screen.deckId}
        deckTitle={screen.deckTitle}
        questions={screen.questions}
        onExit={() => setScreen({ view: 'decks' })}
        onRestart={(qs) => setScreen({ view: 'session', deckId: screen.deckId, deckTitle: screen.deckTitle, questions: qs })}
        onRecord={(att) => {
          setProgress((prev) => recordQuizAttempt(prev, att));
        }}
      />
    );
  }

  if (screen.view === 'bank') {
    const skill = screen.skill;
    const list = skill === 'all' ? QUIZ_POOL : QUIZ_POOL.filter((q) => q.skill === skill);
    const startWithQuestion = (q: QuizQuestion) => {
      const others = QUIZ_POOL.filter((x) => x.id !== q.id).sort(() => Math.random() - 0.5).slice(0, 9);
      setScreen({
        view: 'session',
        deckId: 'qd-bank',
        deckTitle: 'Question bank practice',
        questions: [q, ...others],
      });
    };

    return (
      <div className="l-practice-subpage" data-testid="quiz-bank-screen">
        <div className="l-subpage-header">
          <button type="button" className="l-back-btn" onClick={() => setScreen({ view: 'decks' })} aria-label="Back to quizzes" data-testid="back-quiz-bank">
            <LM.ChevronLeft size={24} />
          </button>
          <div className="l-subpage-title-wrap">
            <h1 className="l-subpage-title">All 93 questions</h1>
            <div className="l-subpage-subtitle">Tap any question to practice it in a 10-question round</div>
          </div>
        </div>

        <div className="l-filter-scroll" aria-label="Filter quiz questions by skill">
          <button
            type="button"
            className={`l-filter-chip${skill === 'all' ? ' active' : ''}`}
            onClick={() => setScreen({ view: 'bank', skill: 'all' })}
            data-testid="qb-skill-all"
          >
            All ({QUIZ_POOL.length})
          </button>
          {(['grammar', 'vocabulary', 'communication', 'reading'] as QuizQuestion['skill'][]).map((s) => {
            const count = QUIZ_POOL.filter((q) => q.skill === s).length;
            return (
              <button
                type="button"
                key={s}
                className={`l-filter-chip${skill === s ? ' active' : ''}`}
                onClick={() => setScreen({ view: 'bank', skill: s })}
              >
                {SKILL_LABELS[s]} ({count})
              </button>
            );
          })}
        </div>

        <div className="l-qb-list" data-testid="quiz-bank-list">
          {list.map((q) => {
            const idx = QUIZ_POOL.findIndex((x) => x.id === q.id) + 1;
            return (
              <button type="button" key={q.id} className="l-qb-item" onClick={() => startWithQuestion(q)} data-testid="quiz-bank-item">
                <div className="l-qb-item-top">
                  <span className="l-qb-num">#{idx}</span>
                  <span className="l-kind-badge kind-mcq">{SKILL_LABELS[q.skill]}</span>
                  <span className="l-level-pill">{q.level}</span>
                </div>
                <div className="l-qb-question">{getQuizQuestionEn(q)}</div>
                <div className="l-qb-cta">Practice this question ›</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="l-practice-subpage" data-testid="quizzes-screen">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBack} aria-label="Back to Practice" data-testid="back-from-quizzes">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Quizzes</h1>
          <div className="l-subpage-subtitle">6 themed decks · {QUIZ_POOL.length} questions in total</div>
        </div>
      </div>
      <p className="l-subpage-desc">Test your Business English grammar, vocabulary and communication skills. Every question includes an English explanation.</p>

      <div className="l-quiz-deck-list">
        {QUIZ_DECKS.map((deck) => {
          const copy = QUIZ_DECK_EN[deck.id] || { title: 'Business English Quiz', subtitle: 'Grammar and vocabulary practice' };
          const attempts = (progress.quizAttempts || []).filter((a) => a.deckId === deck.id);
          const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
          return (
            <div className="l-quiz-deck-card" key={deck.id} data-testid="quiz-deck-card" data-deck-id={deck.id}>
              <div className="l-quiz-deck-accent" style={{ background: deck.accent || '#2354F5' }} />
              <div className="l-quiz-deck-body">
                <div className="l-quiz-deck-top">
                  <span className="l-level-pill">{deck.levelLabel}</span>
                  <span className="l-quiz-count-tag">10 questions</span>
                  {best !== null && <span className="l-done-badge">Best: {best}%</span>}
                </div>
                <div className="l-quiz-deck-title">{copy.title}</div>
                <div className="l-quiz-deck-sub">{copy.subtitle}</div>
                <button
                  type="button"
                  className="l-btn-blue-primary l-quiz-start-btn"
                  onClick={() => {
                    const qs = drawQuizQuestions(deck.id, 10);
                    setScreen({ view: 'session', deckId: deck.id, deckTitle: copy.title, questions: qs });
                  }}
                  data-testid={`start-quiz-${deck.id}`}
                >
                  Start quiz
                </button>
              </div>
            </div>
          );
        })}

        <div className="l-quiz-deck-card bank-card">
          <div className="l-quiz-deck-accent" style={{ background: '#111827' }} />
          <div className="l-quiz-deck-body">
            <div className="l-quiz-deck-top">
              <span className="l-level-pill">A2–C1</span>
              <span className="l-quiz-count-tag">{QUIZ_POOL.length} questions</span>
            </div>
            <div className="l-quiz-deck-title">Complete question bank</div>
            <div className="l-quiz-deck-sub">Browse all {QUIZ_POOL.length} questions by skill and practice any of them</div>
            <button
              type="button"
              className="l-btn-outline l-quiz-start-btn"
              onClick={() => setScreen({ view: 'bank', skill: 'all' })}
              data-testid="open-quiz-bank"
            >
              Browse all {QUIZ_POOL.length} questions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SessionProps {
  deckId: string;
  deckTitle: string;
  questions: QuizQuestion[];
  onExit: () => void;
  onRestart: (qs: QuizQuestion[]) => void;
  onRecord: (att: { deckId: string; deckTitle: string; score: number; correct: number; total: number; durationSec: number; at: number }) => void;
}

function QuizSessionRunner({ deckId, deckTitle, questions, onExit, onRestart, onRecord }: SessionProps) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);
  const startedAtRef = useRef(Date.now());

  const q = questions[idx];
  const opts = useMemo(() => getQuizOptionsEn(q), [q]);

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((prev) => [...prev, i === q.correctIndex]);
  };

  const nextQ = () => {
    if (idx + 1 >= questions.length) {
      const correct = answers.length;
      const score = Math.round((correct / Math.max(1, questions.length)) * 100);
      setFinished(true);
      onRecord({
        deckId,
        deckTitle: deckTitle || QUIZ_DECK_EN[deckId]?.title || 'Business English Quiz',
        score,
        correct,
        total: questions.length,
        durationSec: Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)),
        at: Date.now(),
      });
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  if (finished) {
    const correctCount = answers.filter(Boolean).length;
    const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    return (
      <div className="l-practice-subpage" data-testid="quiz-result-screen">
        <div className="l-subpage-header">
          <button type="button" className="l-back-btn" onClick={onExit} aria-label="Back to quizzes" data-testid="quiz-finish-exit">
            <LM.ChevronLeft size={24} />
          </button>
          <div className="l-subpage-title-wrap">
            <h1 className="l-subpage-title">Quiz results</h1>
            <div className="l-subpage-subtitle">{deckTitle}</div>
          </div>
        </div>

        <div className="l-quiz-result-hero">
          <div className="l-quiz-result-score">{pct}%</div>
          <div className="l-quiz-result-sub">
            {correctCount} of {questions.length} correct
          </div>
          <div className="l-quiz-result-msg">
            {pct >= 90 ? 'Excellent command of Business English!' : pct >= 70 ? 'Solid work — review the answers below to master the rest.' : 'Good effort! Review the explanations and try another round.'}
          </div>
        </div>

        <div className="l-quiz-review-list">
          {questions.map((rq, i) => {
            const ok = answers[i];
            const rOpts = getQuizOptionsEn(rq);
            return (
              <div className="l-quiz-review-item" key={`${rq.id}-${i}`}>
                <div className="l-quiz-review-top">
                  <span className={`l-req-mark${ok ? ' ok' : ' bad'}`}>{ok ? '✓' : '!'}</span>
                  <span className="l-quiz-review-q">{getQuizQuestionEn(rq)}</span>
                </div>
                {!ok && (
                  <div className="l-quiz-review-corr">
                    Correct answer: <b>{rOpts[rq.correctIndex]}</b>
                  </div>
                )}
                <div className="l-muted-sm">{getQuizExplanationEn(rq)}</div>
              </div>
            );
          })}
        </div>

        <div className="l-fb-btn-row" style={{ marginBottom: 24 }}>
          <button
            type="button"
            className="l-btn-blue-primary flex1"
            onClick={() => {
              startedAtRef.current = Date.now();
              onRestart(deckId.startsWith('qd-') && deckId !== 'qd-bank' ? drawQuizQuestions(deckId, questions.length || 10) : [...questions].sort(() => Math.random() - 0.5));
            }}
          >
            Try again
          </button>
          <button type="button" className="l-btn-outline flex1" onClick={onExit}>
            All quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="l-practice-subpage" data-testid="quiz-session-screen">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onExit} aria-label="Quit quiz" data-testid="quit-quiz">
          <LM.Close size={22} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title" style={{ fontSize: 17 }}>{deckTitle}</h1>
          <div className="l-subpage-subtitle">
            Question {idx + 1} of {questions.length}
          </div>
        </div>
        <span className="l-level-pill">{q.level}</span>
      </div>

      <div className="l-thin-progress">
        <div className="l-thin-progress-fill" style={{ width: `${((idx + (picked !== null ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <div className="l-ex-detail-card">
        <span className="l-kind-badge kind-mcq">{SKILL_LABELS[q.skill]}</span>

        {q.passageEn && (
          <div className="l-passage-box" data-testid="quiz-passage">
            <div className="l-checklist-title">Read the text</div>
            <p>{q.passageEn}</p>
          </div>
        )}

        <div className="l-ex-prompt" data-testid="quiz-question">{getQuizQuestionEn(q)}</div>

        <div className="l-mcq-options">
          {opts.map((opt, i) => {
            let cls = 'l-mcq-opt';
            if (picked !== null) {
              if (i === q.correctIndex) cls += ' correct';
              else if (i === picked) cls += ' wrong';
            }
            return (
              <button type="button" key={i} className={cls} onClick={() => choose(i)} disabled={picked !== null} data-testid="quiz-option">
                <span className="l-mcq-letter">{['A', 'B', 'C', 'D'][i] || String(i + 1)}</span>
                <span className="l-mcq-text">{opt}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={`l-quiz-explain ${picked === q.correctIndex ? 'ok' : 'no'}`} data-testid="quiz-explanation">
            <div className="l-quiz-explain-title">{picked === q.correctIndex ? 'Correct!' : 'Not quite — here’s why'}</div>
            <div>{getQuizExplanationEn(q)}</div>
          </div>
        )}

        {picked !== null && (
          <button type="button" className="l-btn-blue-primary full" onClick={nextQ} data-testid="quiz-next-btn">
            {idx + 1 >= questions.length ? 'See results' : 'Next question ›'}
          </button>
        )}
      </div>
    </div>
  );
}
