import React, { useMemo, useState } from 'react';
import type { Exercise, ExerciseCategory, ExerciseKind, UserProgress } from '../types';
import { EXERCISES } from '../data/exercises';
import { getExerciseCopy, getMcqOptionsEn, CATEGORY_LABELS_EN, KIND_LABELS_EN } from '../data/enCopy';
import { gradeExercise } from '../ai/exerciseGrader';
import { analyzeTurn } from '../ai/feedback';
import { recordExerciseResult } from '../store';
import { LM } from './LooraIcons';

interface Props {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onBack: () => void;
  onSpeakText: (text: string) => void;
}

function normText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.,!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function deterministicShuffle(items: string[], seed: string): string[] {
  const arr = [...items];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0);
  for (let i = arr.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join(' ') === items.join(' ') && arr.length > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

interface ExResult {
  score: number;
  passed: boolean;
  requirementResults?: boolean[];
}

const KIND_FILTERS: { id: ExerciseKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All types' },
  { id: 'mcq', label: 'Choose a phrase' },
  { id: 'fill', label: 'Fill the gap' },
  { id: 'order', label: 'Word order' },
  { id: 'rewrite', label: 'Rewrite politely' },
  { id: 'email', label: 'Write an email' },
];

export function ExercisesRunner({ progress, setProgress, onBack, onSpeakText }: Props) {
  const [catFilter, setCatFilter] = useState<ExerciseCategory | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<ExerciseKind | 'all'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [listPage, setListPage] = useState(1);

  const filtered = useMemo(
    () =>
      EXERCISES.filter((e) => (catFilter === 'all' || e.category === catFilter) && (kindFilter === 'all' || e.kind === kindFilter)),
    [catFilter, kindFilter],
  );

  const doneCount = progress.exercisesDone.filter((id) => EXERCISES.some((e) => e.id === id)).length;

  if (activeId) {
    const ex = EXERCISES.find((e) => e.id === activeId) || EXERCISES[0];
    const idx = EXERCISES.findIndex((e) => e.id === ex.id);
    const nextEx = EXERCISES[(idx + 1) % EXERCISES.length];
    return (
      <ExerciseDetail
        key={ex.id}
        exercise={ex}
        position={idx + 1}
        total={EXERCISES.length}
        isDone={progress.exercisesDone.includes(ex.id)}
        onBackToList={() => setActiveId(null)}
        onExitAll={onBack}
        onNext={() => setActiveId(nextEx.id)}
        onSpeakText={onSpeakText}
        onRecord={(passed, score) => {
          setProgress((prev) => recordExerciseResult(prev, ex.id, passed, score));
        }}
      />
    );
  }

  return (
    <div className="l-practice-subpage" data-testid="exercises-list-screen">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBack} aria-label="Back to Practice" data-testid="back-from-exercises-list">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Exercises</h1>
          <div className="l-subpage-subtitle">
            {doneCount} of {EXERCISES.length} completed
          </div>
        </div>
      </div>

      <p className="l-subpage-desc">86 practical Business English tasks across emails, meetings, interviews, negotiations and grammar.</p>

      <div className="l-filter-scroll" aria-label="Filter by topic">
        {(Object.keys(CATEGORY_LABELS_EN) as (keyof typeof CATEGORY_LABELS_EN)[]).map((cat) => (
          <button
            type="button"
            key={cat}
            className={`l-filter-chip${catFilter === cat ? ' active' : ''}`}
            onClick={() => {
              setCatFilter(cat);
              setListPage(1);
            }}
            data-testid={`ex-cat-${cat}`}
          >
            {CATEGORY_LABELS_EN[cat]}
          </button>
        ))}
      </div>

      <div className="l-filter-select-row">
        <label htmlFor="ex-kind-select" className="l-filter-label">
          Task type
        </label>
        <select
          id="ex-kind-select"
          className="l-select-input"
          value={kindFilter}
          onChange={(e) => {
            setKindFilter(e.target.value as ExerciseKind | 'all');
            setListPage(1);
          }}
          data-testid="ex-kind-select"
        >
          {KIND_FILTERS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </div>

      <div className="l-ex-list" data-testid="exercises-items">
        {filtered.slice(0, listPage * 12).map((ex) => {
          const c = getExerciseCopy(ex);
          const done = progress.exercisesDone.includes(ex.id);
          return (
            <button type="button" key={ex.id} className="l-ex-list-card" onClick={() => setActiveId(ex.id)} data-testid="exercise-list-item">
              <div className="l-ex-list-top">
                <span className={`l-kind-badge kind-${ex.kind}`}>{KIND_LABELS_EN[ex.kind]}</span>
                <span className="l-level-pill">{ex.level}</span>
                {done && (
                  <span className="l-done-badge" title="Completed">
                    ✓ Done
                  </span>
                )}
              </div>
              <div className="l-ex-list-prompt">{c.promptEn}</div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && <div className="l-empty-box">No exercises match these filters yet. Try another topic.</div>}
      {listPage * 12 < filtered.length && (
        <button type="button" className="l-btn-outline full-btn" onClick={() => setListPage((p) => p + 1)} data-testid="load-more-ex">
          Show more ({filtered.length - listPage * 12} left)
        </button>
      )}
    </div>
  );
}

interface DetailProps {
  exercise: Exercise;
  position: number;
  total: number;
  isDone: boolean;
  onBackToList: () => void;
  onExitAll: () => void;
  onNext: () => void;
  onSpeakText: (text: string) => void;
  onRecord: (passed: boolean, score: number) => void;
}

function ExerciseDetail({ exercise: ex, position, total, isDone, onBackToList, onNext, onSpeakText, onRecord }: DetailProps) {
  const copy = useMemo(() => getExerciseCopy(ex), [ex]);
  const mcqOptions = useMemo(() => getMcqOptionsEn(ex), [ex]);
  const orderChoices = useMemo(() => (ex.kind === 'order' ? deterministicShuffle(ex.chunks || [], ex.id) : []), [ex]);

  const [textInput, setTextInput] = useState('');
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<ExResult | null>(null);

  // Remaining pool chips for order tasks (track indices so duplicates work)
  const remainingOrderIdx = useMemo(() => {
    const usedIdx: number[] = [];
    pickedOrder.forEach((val) => {
      const idx = orderChoices.findIndex((c, i) => c === val && !usedIdx.includes(i));
      if (idx >= 0) usedIdx.push(idx);
    });
    return orderChoices.map((_, i) => i).filter((i) => !usedIdx.includes(i));
  }, [orderChoices, pickedOrder]);

  const runCheck = () => {
    if (ex.kind === 'mcq') {
      if (mcqChoice === null) return;
      const passed = mcqChoice === ex.correctIndex;
      const r: ExResult = { score: passed ? 100 : 0, passed };
      setResult(r);
      onRecord(passed, r.score);
      return;
    }
    if (ex.kind === 'fill') {
      const answerToCheck = textInput;
      const cands = [ex.answer || '', ...(ex.acceptable || [])].filter(Boolean).map(normText);
      const passed = cands.includes(normText(answerToCheck));
      const r: ExResult = { score: passed ? 100 : 0, passed };
      setResult(r);
      onRecord(passed, r.score);
      return;
    }
    if (ex.kind === 'order') {
      const built = pickedOrder.join(' ');
      const target = (ex.chunks || []).join(' ');
      const passed = normText(built) === normText(target) || (ex.acceptable || []).some((a) => normText(a) === normText(built));
      const r: ExResult = { score: passed ? 100 : 0, passed };
      setResult(r);
      onRecord(passed, r.score);
      return;
    }
    // rewrite or email
    if (!textInput.trim()) return;
    const graded = gradeExercise(ex, textInput);
    const r: ExResult = { score: graded.score, passed: graded.passed, requirementResults: graded.requirementResults };
    setResult(r);
    onRecord(r.passed, r.score);
  };

  const resetTry = () => {
    setTextInput('');
    setPickedOrder([]);
    setMcqChoice(null);
    setResult(null);
  };

  const modelAnswer =
    ex.kind === 'mcq'
      ? mcqOptions[ex.correctIndex ?? 0]
      : ex.kind === 'order'
        ? (ex.chunks || []).join(' ')
        : ex.modelEmail || ex.phraseEn || ex.answer || '';

  const grammarAfter = result && (ex.kind === 'rewrite' || ex.kind === 'email') ? analyzeTurn(textInput) : null;
  const labels = copy.labelsEn || (ex.requirements || []).map((_, i) => `Covers point ${i + 1} of the task`);

  // Fill preview split into before & after blank(s)
  const fillParts = ex.kind === 'fill' && copy.contextEn ? copy.contextEn.split(/(?:_{2,}\s*)+/) : null;

  const canCheck =
    ex.kind === 'mcq'
      ? mcqChoice !== null
      : ex.kind === 'order'
        ? pickedOrder.length > 0
        : textInput.trim().length > 0;

  return (
    <div className="l-ex-detail" data-testid="exercise-detail">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBackToList} aria-label="Back to exercises list" data-testid="back-ex-detail">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Exercise {position} of {total}</h1>
          <div className="l-subpage-subtitle">
            {CATEGORY_LABELS_EN[ex.category]} · {KIND_LABELS_EN[ex.kind]}
          </div>
        </div>
        <span className="l-level-pill sm">{ex.level}</span>
      </div>

      <div className="l-ex-detail-card">
        <div className="l-ex-kind-row">
          <span className={`l-kind-badge kind-${ex.kind}`}>{KIND_LABELS_EN[ex.kind]}</span>
          {isDone && <span className="l-done-badge">Completed ✓</span>}
        </div>
        <div className="l-ex-prompt" data-testid="ex-prompt">{copy.promptEn}</div>

        {/* Context: show only once! */}
        {copy.contextEn && ex.kind !== 'fill' && (
          <div className={`l-ex-context-box${ex.kind === 'email' ? ' situation' : ''}`} data-testid="ex-context">
            {copy.contextEn}
          </div>
        )}

        {ex.kind === 'fill' && fillParts && (
          <div className="l-ex-context-box l-fill-sentence-preview" data-testid="ex-fill-preview">
            {fillParts[0]}
            <span className={`l-fill-inline-blank${textInput.trim() ? ' filled' : ''}`}>{textInput.replace(/[А-Яа-яЁё]+/g, ' ').replace(/\s+/g, ' ').trim() || '………'}</span>
            {fillParts[1] || ''}
          </div>
        )}

        {/* Inputs */}
        {!result && ex.kind === 'mcq' && (
          <div className="l-mcq-options" role="radiogroup" aria-label="Answer options">
            {mcqOptions.map((opt, i) => (
              <button
                type="button"
                key={i}
                className={`l-mcq-opt${mcqChoice === i ? ' selected' : ''}`}
                onClick={() => setMcqChoice(i)}
                data-testid="mcq-option"
              >
                <span className="l-mcq-letter">{['A', 'B', 'C', 'D'][i] || String(i + 1)}</span>
                <span className="l-mcq-text">{opt}</span>
              </button>
            ))}
          </div>
        )}

        {(ex.kind === 'fill' || ex.kind === 'rewrite') && !result && (
          <input
            type="text"
            className="l-ex-input"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && textInput.trim()) runCheck();
            }}
            placeholder={ex.kind === 'fill' ? 'Type the missing word or phrase…' : 'Write your improved version in English…'}
            data-testid="ex-text-input"
          />
        )}

        {ex.kind === 'email' && !result && (
          <textarea
            className="l-ex-textarea"
            rows={7}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Dear …,&#10;&#10;Write your email here…&#10;&#10;Best regards,"
            data-testid="ex-textarea"
          />
        )}

        {ex.kind === 'order' && !result && (
          <div className="l-order-builder">
            <div className="l-order-output" data-testid="order-built-phrase">
              {pickedOrder.length === 0 ? (
                <span className="l-muted">Tap phrases below to build the sentence</span>
              ) : (
                pickedOrder.map((ch, i) => (
                  <button
                    type="button"
                    key={`p-${i}`}
                    className="l-order-picked-chip"
                    onClick={() => setPickedOrder((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    {ch}
                  </button>
                ))
              )}
            </div>
            <div className="l-order-pool">
              {remainingOrderIdx.map((idx) => (
                <button
                  type="button"
                  key={`pool-${idx}`}
                  className="l-order-pool-chip"
                  onClick={() => setPickedOrder((prev) => [...prev, orderChoices[idx]])}
                  data-testid="order-chunk"
                >
                  {orderChoices[idx]}
                </button>
              ))}
            </div>
            {pickedOrder.length > 0 && (
              <button type="button" className="l-link-btn" onClick={() => setPickedOrder([])}>
                Clear phrase
              </button>
            )}
          </div>
        )}

        {/* Pre-check hints for writing tasks */}
        {(ex.kind === 'rewrite' || ex.kind === 'email') && !result && (
          <div className="l-checklist-box">
            <div className="l-checklist-title">What to include</div>
            <ul className="l-checklist">
              {labels.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        )}

        {copy.hintEn && !result && (
          <div className="l-hint-area">
            <button type="button" className="l-hint-toggle" onClick={() => setShowHint((s) => !s)}>
              <LM.Lightbulb size={16} />
              <span>{showHint ? 'Hide hint' : 'Show a hint'}</span>
            </button>
            {showHint && <div className="l-hint-text">{copy.hintEn}</div>}
          </div>
        )}

        {!result ? (
          <button type="button" className="l-btn-blue-primary full" onClick={runCheck} disabled={!canCheck} data-testid="ex-check-btn">
            Check answer
          </button>
        ) : (
          <div className={`l-ex-result ${result.passed ? 'pass' : 'retry'}`} data-testid="ex-result">
            <div className="l-ex-result-head">
              <span className="l-ex-result-title">{result.passed ? 'Great job!' : 'Almost there — let’s improve it'}</span>
              <span className="l-ex-score-badge">{result.score}%</span>
            </div>

            {ex.kind !== 'rewrite' && ex.kind !== 'email' && !result.passed && (
              <div className="l-ex-correct-line">
                <span>Correct answer: </span>
                <b>{modelAnswer}</b>
              </div>
            )}

            {(ex.kind === 'rewrite' || ex.kind === 'email') && result.requirementResults && (
              <ul className="l-req-results" data-testid="ex-requirement-results">
                {labels.map((lbl, i) => {
                  const ok = result.requirementResults![i];
                  return (
                    <li key={i} className={`l-req-row${ok ? ' ok' : ' missing'}`}>
                      <span className={`l-req-mark${ok ? ' ok' : ''}`}>{ok ? '✓' : '○'}</span>
                      <span>{ok ? lbl : `Still missing: ${lbl}`}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            {grammarAfter && grammarAfter.issues.length > 0 && (
              <div className="l-grammar-mini-box">
                <div className="l-checklist-title">Grammar tip</div>
                {grammarAfter.issues.slice(0, 3).map((g, i) => (
                  <div key={i} className="l-grammar-mini-line">
                    <b>{g.original}</b> → <b className="l-ok-text">{g.suggestion}</b>
                    <div className="l-muted-sm">{g.reasonEn}</div>
                  </div>
                ))}
              </div>
            )}
            {grammarAfter && !/[А-Яа-яЁё]/.test(textInput) && grammarAfter.issues.length === 0 && (
              <div className="l-ok-note">No grammar mistakes found in your text.</div>
            )}

            {/[А-Яа-яЁё]/.test(textInput) && (
              <div className="l-hint-text" style={{ marginBottom: 10 }}>Please write your answer in English so Emma can check your grammar.</div>
            )}

            <div className="l-ex-explain-box">
              <div className="l-checklist-title">Why it works</div>
              <p>{copy.explEn}</p>
            </div>

            {modelAnswer && (
              <div className="l-model-answer-card" data-testid="ex-model-answer">
                <div className="l-model-card-top">
                  <span className="l-checklist-title">
                    {ex.kind === 'email' ? 'Sample email' : ex.kind === 'rewrite' ? 'One natural way to say it' : 'Model phrase'}
                  </span>
                  <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(modelAnswer)} aria-label="Listen to model answer" data-testid="listen-model-answer">
                    <LM.Speaker size={17} />
                  </button>
                </div>
                <div className="l-model-text">{modelAnswer}</div>
              </div>
            )}

            <div className="l-fb-btn-row">
              <button type="button" className="l-btn-outline flex1" onClick={resetTry}>
                Try again
              </button>
              <button type="button" className="l-btn-blue-primary flex1" onClick={onNext} data-testid="ex-next-btn">
                Next exercise ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
