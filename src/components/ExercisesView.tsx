import React, { useEffect, useMemo, useState } from 'react';
import type { CEFRLevel, Exercise, ExerciseCategory, ExerciseKind, UserProgress, UserSettings } from '../types';
import { EXERCISES, EXERCISE_CATEGORY_META, KIND_LABELS } from '../data/exercises';
import { gradeExercise, type ExerciseGrade } from '../ai/exerciseGrader';
import { speakSystem, stopSystemSpeech } from '../speech/tts';
import { addPhrase, recordExerciseResult } from '../store';
import { CheckIcon, CloseIcon, StarIcon, VolumeIcon } from './icons';

interface Props {
  settings: UserSettings;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
}

function shuffle<T,>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const KIND_FILTERS: { id: ExerciseKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Все типы' },
  { id: 'mcq', label: 'Выбор фразы' },
  { id: 'fill', label: 'Вписать слово' },
  { id: 'order', label: 'Порядок слов' },
  { id: 'rewrite', label: 'Переписать фразу' },
  { id: 'email', label: 'Написать письмо' },
];

export function ExercisesView({ settings, progress, setProgress }: Props) {
  const [cat, setCat] = useState<ExerciseCategory | 'all'>('all');
  const [kind, setKind] = useState<ExerciseKind | 'all'>('all');
  const [level, setLevel] = useState<CEFRLevel | 'all'>('all');
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const filtered = useMemo(() => {
    return EXERCISES.filter((e) => {
      if (cat !== 'all' && e.category !== cat) return false;
      if (kind !== 'all' && e.kind !== kind) return false;
      if (level !== 'all' && e.level !== level) return false;
      if (onlyUnsolved && progress.exercisesDone.includes(e.id)) return false;
      return true;
    });
  }, [cat, kind, level, onlyUnsolved, progress.exercisesDone]);

  const [activeId, setActiveId] = useState<string>(EXERCISES[0].id);
  const activeIdx = Math.max(0, filtered.findIndex((e) => e.id === activeId));
  const current: Exercise | undefined = filtered[activeIdx];

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((e) => e.id === activeId)) {
      setActiveId(filtered[0].id);
    }
  }, [filtered, activeId]);

  // Per-exercise state
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [textVal, setTextVal] = useState('');
  const [built, setBuilt] = useState<{ key: number; text: string }[]>([]);
  const [pool, setPool] = useState<{ key: number; text: string }[]>([]);
  const [grade, setGrade] = useState<ExerciseGrade | null>(null);
  const [hintShown, setHintShown] = useState(false);
  const [modelShown, setModelShown] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    stopSystemSpeech();
    resetStateFor(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  function resetStateFor(ex: Exercise | undefined) {
    setChosenOpt(null);
    setTextVal('');
    setGrade(null);
    setHintShown(false);
    setModelShown(false);
    if (ex && ex.kind === 'order') {
      const items = [...(ex.chunks || []), ...(ex.distractors || [])].map((text, i) => ({ key: i + 1, text }));
      let sh = shuffle(items);
      // Avoid leaving exact sequence trivially shuffled (unlikely)
      if (sh.length > 3) sh = shuffle(sh);
      setPool(sh);
      setBuilt([]);
    } else {
      setPool([]);
      setBuilt([]);
    }
  }

  const playPhrase = (text: string) => {
    stopSystemSpeech();
    speakSystem(text, { voiceURI: settings.preferredVoiceURI || undefined, rate: settings.speechRate || 0.95 });
  };

  const applyResult = (g: ExerciseGrade, ex: Exercise) => {
    setGrade(g);
    setProgress((p) => recordExerciseResult(p, ex.id, g.passed, g.score));
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const savePhrase = (en: string, ru?: string) => {
    setProgress((p) => {
      const { next, added } = addPhrase(p, { en, ru: ru || exPhraseRu(current), source: 'Текстовые упражнения' });
      return next;
    });
    showToast('✓ Фраза сохранена в словарь «Мои фразы»');
  };

  const doneInFilter = filtered.filter((e) => progress.exercisesDone.includes(e.id)).length;
  const totalDone = progress.exercisesDone.length;
  const modelText = current ? current.modelEmail || current.answer || current.phraseEn || '' : '';

  return (
    <div className="section-page">
      <div className="section-hero">
        <div>
          <h1 className="page-title">Текстовые упражнения</h1>
          <p className="page-sub">
            Отдельный режим для спокойной работы с текстом, лексикой, вежливыми фразами и деловыми письмами — отдельно от голосового диалога с Эммой.
          </p>
        </div>
        <div className="stats-pill-box">
          <div className="stats-pill-num">{totalDone}<span>/{EXERCISES.length}</span></div>
          <div className="muted-xs">заданий решено верно</div>
        </div>
      </div>

      {toast && <div className="toast-pill">{toast}</div>}

      <div className="card-soft filters-box">
        <div className="filter-group">
          <div className="filter-label">Тема</div>
          <div className="chip-wrap">
            {EXERCISE_CATEGORY_META.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chip${cat === c.id ? ' selected' : ''}`}
                onClick={() => setCat(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row-2col">
          <div>
            <div className="filter-label">Тип задания</div>
            <select className="input" value={kind} onChange={(e) => setKind(e.target.value as ExerciseKind | 'all')}>
              {KIND_FILTERS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
          </div>
          <div>
            <div className="filter-label">Уровень</div>
            <select className="input" value={level} onChange={(e) => setLevel(e.target.value as CEFRLevel | 'all')}>
              <option value="all">Любой (A2–C1)</option>
              <option value="A2">A2 — Базовый</option>
              <option value="B1">B1 — Средний</option>
              <option value="B2">B2 — Выше среднего</option>
              <option value="C1">C1 — Продвинутый</option>
            </select>
          </div>
        </div>

        <div className="row-between mt-8">
          <label className="checkbox-inline">
            <input type="checkbox" checked={onlyUnsolved} onChange={(e) => setOnlyUnsolved(e.target.checked)} />
            <span>Только нерешённые</span>
          </label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setListOpen((v) => !v)}>
            {listOpen ? 'Скрыть список' : `Список заданий (${filtered.length})`}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box card-soft">
          <h3>В этом фильтре пока нет заданий</h3>
          <p className="muted-sm">Сбросьте фильтры или снимите галочку «Только нерешённые» — в выбранной комбинации всё уже выполнено!</p>
          <button type="button" className="btn btn-primary" onClick={() => { setCat('all'); setKind('all'); setLevel('all'); setOnlyUnsolved(false); }}>
            Показать все задания
          </button>
        </div>
      ) : (
        current && (
          <>
            <div className="ex-nav-bar">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={activeIdx <= 0}
                onClick={() => setActiveId(filtered[activeIdx - 1].id)}
              >
                ← Предыдущее
              </button>
              <div className="ex-pos">
                Задание <strong>{activeIdx + 1}</strong> из {filtered.length}
                <div className="muted-xs">в фильтре верно решено: {doneInFilter}</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={activeIdx >= filtered.length - 1}
                onClick={() => setActiveId(filtered[activeIdx + 1].id)}
              >
                Следующее →
              </button>
            </div>

            {listOpen && (
              <div className="ex-index-list card-soft">
                {filtered.map((e, idx) => {
                  const isDone = progress.exercisesDone.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      className={`ex-index-row${e.id === current.id ? ' active' : ''}`}
                      onClick={() => { setActiveId(e.id); }}
                    >
                      <span className={`idx-num${isDone ? ' done' : ''}`}>{isDone ? '✓' : idx + 1}</span>
                      <span className="ex-index-title">{e.promptRu}</span>
                      <span className="tag-soft">{KIND_LABELS[e.kind]}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="ex-card" data-testid="exercise-card">
              <div className="ex-card-tags">
                <span className="tag-navy">{KIND_LABELS[current.kind]}</span>
                <span className="chip-level">{current.level}</span>
                <span className="muted-xs">{EXERCISE_CATEGORY_META.find((c) => c.id === current.category)?.label}</span>
                {progress.exercisesDone.includes(current.id) && <span className="done-badge">✓ выполнено ранее</span>}
              </div>
              <h2 className="ex-prompt">{current.promptRu}</h2>
              {current.textEn && <div className="ex-context-en">{current.textEn}</div>}

              {/* MCQ */}
              {current.kind === 'mcq' && (
                <div className="mcq-options">
                  {(current.options || []).map((opt, i) => {
                    const isChosen = chosenOpt === i;
                    const isCorrect = current.correctIndex === i;
                    let cls = 'mcq-opt';
                    if (grade) {
                      if (isCorrect) cls += ' correct';
                      else if (isChosen) cls += ' wrong';
                    } else if (isChosen) {
                      cls += ' selected';
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        className={cls}
                        disabled={!!grade}
                        onClick={() => {
                          setChosenOpt(i);
                          applyResult(gradeExercise(current, current.options![i]), current);
                        }}
                      >
                        <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FILL */}
              {current.kind === 'fill' && (
                <div className="mt-8">
                  <input
                    type="text"
                    className="input ex-input"
                    placeholder="Впишите недостающее слово…"
                    value={textVal}
                    onChange={(e) => setTextVal(e.target.value)}
                    disabled={!!grade}
                    onKeyDown={(e) => { if (e.key === 'Enter' && textVal.trim() && !grade) applyResult(gradeExercise(current, textVal), current); }}
                    lang="en"
                    autoCapitalize="sentences"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {!grade && (
                    <div className="btn-row mt-10">
                      <button type="button" className="btn btn-primary" disabled={!textVal.trim()} onClick={() => applyResult(gradeExercise(current, textVal), current)}>
                        Проверить
                      </button>
                      {current.hintRu && (
                        <button type="button" className="btn btn-ghost" onClick={() => setHintShown((v) => !v)}>💡 Подсказка</button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ORDER */}
              {current.kind === 'order' && (
                <div className="order-area">
                  <div className="order-built">
                    {built.length === 0 && <span className="muted-sm">Нажимайте на карточки ниже, чтобы собрать фразу по порядку…</span>}
                    {built.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={`order-chip built${grade ? (grade.passed ? ' ok' : ' bad') : ''}`}
                        disabled={!!grade}
                        onClick={() => {
                          setBuilt((b) => b.filter((x) => x.key !== item.key));
                          setPool((p) => [...p, item]);
                        }}
                        title="Убрать из фразы"
                      >
                        {item.text}
                      </button>
                    ))}
                  </div>
                  <div className="order-pool">
                    {pool.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className="order-chip"
                        disabled={!!grade}
                        onClick={() => {
                          setPool((p) => p.filter((x) => x.key !== item.key));
                          setBuilt((b) => [...b, item]);
                        }}
                      >
                        {item.text}
                      </button>
                    ))}
                  </div>
                  {(current.distractors || []).length > 0 && (
                    <p className="muted-xs mt-6">Обратите внимание: среди карточек есть 1–2 лишних фрагмента-ловушки.</p>
                  )}
                  {!grade && (
                    <div className="btn-row mt-10">
                      <button type="button" className="btn btn-primary" disabled={built.length === 0} onClick={() => applyResult(gradeExercise(current, built.map((b) => b.text).join(' ')), current)}>
                        Проверить порядок
                      </button>
                      <button type="button" className="btn btn-ghost" onClick={() => resetStateFor(current)}>Собрать заново</button>
                    </div>
                  )}
                </div>
              )}

              {/* REWRITE / EMAIL */}
              {(current.kind === 'rewrite' || current.kind === 'email') && (
                <div className="mt-8">
                  {current.requirements && (
                    <div className="req-preview">
                      <div className="muted-xs mb-4"><strong>Что должно быть в вашем тексте:</strong></div>
                      <ul className="bullet-list mb-0">
                        {current.requirements.map((r, i) => <li key={i} className="muted-sm">{r.labelRu}</li>)}
                      </ul>
                    </div>
                  )}
                  <textarea
                    className="input textarea mt-8"
                    rows={current.kind === 'email' ? 10 : 4}
                    placeholder={current.kind === 'email' ? 'Dear…\n\n…\n\nBest regards,' : 'Напишите ваш вариант фразы по-английски…'}
                    value={textVal}
                    onChange={(e) => setTextVal(e.target.value)}
                    disabled={!!grade}
                    lang="en"
                    spellCheck={false}
                  />
                  {!grade && (
                    <div className="btn-row mt-10">
                      <button type="button" className="btn btn-primary" disabled={textVal.trim().length < 5} onClick={() => applyResult(gradeExercise(current, textVal), current)}>
                        Проверить текст
                      </button>
                      {current.hintRu && (
                        <button type="button" className="btn btn-ghost" onClick={() => setHintShown((v) => !v)}>💡 Подсказка</button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {hintShown && current.hintRu && !grade && (
                <div className="info-box mt-12">💡 {current.hintRu}</div>
              )}

              {grade && (
                <div className={`grade-box mt-12 ${grade.passed ? 'pass' : 'fail'}`} data-testid="exercise-grade">
                  <div className="grade-head">
                    <strong>{grade.passed ? '✓ Отлично, засчитано!' : current.kind === 'mcq' || current.kind === 'fill' || current.kind === 'order' ? 'Пока неверно — давайте разберём' : `Результат: ${grade.score}%`}</strong>
                    {grade.passed && <span className="xp-tag">+20 XP</span>}
                  </div>
                  <ul className="bullet-list">
                    {grade.feedbackRu.map((f, i) => <li key={i}>{f}</li>)}
                  </ul>

                  {(current.kind === 'rewrite' || current.kind === 'email') && current.requirements && grade.requirementResults.length === current.requirements.length && (
                    <div className="req-results">
                      {current.requirements.map((r, i) => (
                        <div key={i} className={`point-row ${grade.requirementResults[i] ? 'hit' : 'miss'}`}>
                          <span className="point-icon">{grade.requirementResults[i] ? '✓' : '○'}</span>
                          <span>{r.labelRu}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="explanation-box">{current.explanationRu}</p>

                  {current.phraseEn && current.kind !== 'mcq' && (
                    <div className="phrase-inline">
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => playPhrase(current.phraseEn!)}>
                        <VolumeIcon size={13} /> Фраза целиком: «{current.phraseEn}»
                      </button>
                    </div>
                  )}

                  {(current.kind === 'rewrite' || current.kind === 'email' || current.kind === 'mcq') && (
                    <div className="btn-row mt-10">
                      {(current.kind === 'mcq') ? (
                        <>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => playPhrase(current.options![current.correctIndex!])}>
                            <VolumeIcon size={14} /> Послушать верный вариант
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => savePhrase(current.options![current.correctIndex!])}>
                            <StarIcon size={14} /> В «Мои фразы»
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => resetStateFor(current)}>Попробовать снова</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModelShown((v) => !v)}>
                            {modelShown ? 'Скрыть образец' : '📖 Показать образцовый вариант'}
                          </button>
                          {current.kind === 'rewrite' && (
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => resetStateFor(current)}>Переписать ещё раз</button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                  {(current.kind === 'fill' || current.kind === 'order') && !grade.passed && (
                    <div className="btn-row mt-10">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => resetStateFor(current)}>Попробовать снова</button>
                    </div>
                  )}

                  {modelShown && modelText && (
                    <div className="model-email-box mt-10">
                      <div className="row-between">
                        <strong>Образец:</strong>
                        <div className="btn-row">
                          <button type="button" className="icon-btn small circle-soft" title="Прослушать образец" onClick={() => playPhrase(modelText)}>
                            <VolumeIcon size={15} />
                          </button>
                          <button type="button" className="icon-btn small circle-soft" title="Сохранить в фразы" onClick={() => savePhrase(modelText, current.phraseRu)}>
                            <StarIcon size={15} />
                          </button>
                        </div>
                      </div>
                      <pre className="model-email-pre">{modelText}</pre>
                    </div>
                  )}

                  <div className="btn-row mt-12">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={activeIdx >= filtered.length - 1}
                      onClick={() => {
                        if (activeIdx < filtered.length - 1) setActiveId(filtered[activeIdx + 1].id);
                      }}
                    >
                      {activeIdx < filtered.length - 1 ? 'Следующее задание →' : 'Вы дошли до конца фильтра 🎉'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
}

function exPhraseRu(ex: Exercise | undefined): string {
  return ex?.phraseRu || 'Полезная деловая фраза';
}
