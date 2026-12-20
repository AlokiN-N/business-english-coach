import React, { useMemo, useState } from 'react';
import type { UserProgress, UserSettings } from '../types';
import { BADGES, removePhrase, userLevel } from '../store';
import { speakSystem, stopSystemSpeech } from '../speech/tts';
import { EXERCISES } from '../data/exercises';
import { LockIcon, StarIcon, VolumeIcon } from './icons';

interface Props {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  settings: UserSettings;
  subTab: 'overview' | 'phrases';
  onSubTab: (t: 'overview' | 'phrases') => void;
  onGoDialogue: () => void;
}

export function ProgressView({ progress, setProgress, settings, subTab, onSubTab, onGoDialogue }: Props) {
  const [search, setSearch] = useState('');
  const [installTipOpen, setInstallTipOpen] = useState(false);
  const lvl = userLevel(progress.xp);

  const filteredPhrases = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return progress.phrasebook;
    return progress.phrasebook.filter((p) => p.en.toLowerCase().includes(q) || p.ru.toLowerCase().includes(q));
  }, [progress.phrasebook, search]);

  const skillAverages = useMemo(() => {
    return Object.entries(progress.skillStats || {})
      .filter(([, v]) => v.count > 0)
      .map(([k, v]) => ({ name: k, avg: Math.round(v.sum / v.count), count: v.count }))
      .sort((a, b) => a.avg - b.avg);
  }, [progress.skillStats]);

  const weakSkills = skillAverages.filter((s) => s.avg < 80).slice(0, 2);
  const strongSkills = [...skillAverages].sort((a, b) => b.avg - a.avg).slice(0, 3);

  const last14Days = useMemo(() => {
    const out: { key: string; label: string; val: number }[] = [];
    const letters = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({ key, label: letters[d.getDay()], val: progress.dailyMinutes[key] || 0 });
    }
    return out;
  }, [progress.dailyMinutes]);
  const maxDayVal = Math.max(10, ...last14Days.map((d) => d.val));

  const playPhrase = (en: string) => {
    stopSystemSpeech();
    speakSystem(en, { voiceURI: settings.preferredVoiceURI || undefined, rate: settings.speechRate || 0.95 });
  };

  const avgQuiz = progress.quizAttempts.length
    ? Math.round(progress.quizAttempts.reduce((s, q) => s + q.score, 0) / progress.quizAttempts.length)
    : null;

  return (
    <div className="section-page">
      <div className="section-hero">
        <div>
          <h1 className="page-title">Ваш прогресс</h1>
          <p className="page-sub">Опыт, серия занятий, слабые и сильные места, награды и ваша личная коллекция фраз «Мои фразы».</p>
        </div>
        <div className="seg-tabs compact inline">
          <button type="button" className={`seg-tab${subTab === 'overview' ? ' active' : ''}`} onClick={() => onSubTab('overview')}>
            📊 Обзор
          </button>
          <button type="button" className={`seg-tab${subTab === 'phrases' ? ' active' : ''}`} data-testid="tab-my-phrases" onClick={() => onSubTab('phrases')}>
            ⭐ Фразы ({progress.phrasebook.length})
          </button>
        </div>
      </div>

      {subTab === 'overview' ? (
        <>
          <div className="level-card">
            <div className="level-card-left">
              <div className="level-badge-lg">Уровень {lvl.level}</div>
              <div className="level-title">{lvl.title}</div>
              <div className="muted-sm mt-4">Всего заработано: <strong>{progress.xp} XP</strong></div>
            </div>
            <div className="level-bar-box">
              <div className="row-between muted-xs mb-4"><span>До следующего уровня</span><strong>{progress.xp % 250}/250 XP</strong></div>
              <div className="thin-progress light"><div className="thin-progress-fill gold" style={{ width: `${Math.round(lvl.progress * 100)}%` }} /></div>
            </div>
          </div>

          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-emoji">🔥</div>
              <div className="stat-val">{progress.streak}</div>
              <div className="stat-lbl">Серия дней подряд</div>
              <div className="muted-xs">Активных дней: {progress.activeDays.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-emoji">💬</div>
              <div className="stat-val">{progress.spokenAnswers}</div>
              <div className="stat-lbl">Ответов голосом</div>
              <div className="muted-xs">Слов в ответах Эмме: {progress.wordsSpoken}</div>
            </div>
            <div className="stat-card">
              <div className="stat-emoji">🏢</div>
              <div className="stat-val">{(progress.completedScenarios || []).length}<small>/10</small></div>
              <div className="stat-lbl">Ситуаций пройдено</div>
              <div className="muted-xs">Сессий завершено: {progress.studioSessionsCompleted}</div>
            </div>
            <div className="stat-card">
              <div className="stat-emoji">✏️</div>
              <div className="stat-val">{progress.exercisesDone.length}<small>/{EXERCISES.length}</small></div>
              <div className="stat-lbl">Упражнений решено</div>
              <div className="muted-xs">Повторений за Эммой: {progress.shadowingAttempts}</div>
            </div>
          </div>

          <div className="two-col-grid">
            <div className="card-soft">
              <h3 className="card-title">Карта навыков и зон роста</h3>
              {skillAverages.length === 0 ? (
                <p className="muted-sm mb-0">Пройдите 1–2 диалога с Эммой или пару упражнений — здесь появится точный разбор, какие навыки у вас уже сильные, а над какими стоит поработать.</p>
              ) : (
                <>
                  {weakSkills.length > 0 && (
                    <div className="skill-note warn">
                      <strong>Что стоит подтянуть:</strong>
                      <ul className="bullet-list mb-0 mt-4">
                        {weakSkills.map((s) => <li key={s.name}>{s.name} — в среднем {s.avg}%</li>)}
                      </ul>
                    </div>
                  )}
                  {weakSkills.length === 0 && <p className="ok-text mb-8">Пока нет слабых зон — все оценённые навыки держатся выше 80%!</p>}
                  {strongSkills.length > 0 && (
                    <div className="muted-sm mt-8">Самые сильные результаты сейчас: {strongSkills.map((s) => `${s.name} (${s.avg}%)`).join(', ')}.</div>
                  )}
                </>
              )}
              <div className="row-between mt-12 muted-sm">
                <span>Тестов сдано: <strong>{progress.quizAttempts.length}</strong></span>
                {avgQuiz !== null && <span>Средний балл тестов: <strong>{avgQuiz}%</strong></span>}
              </div>
            </div>

            <div className="card-soft">
              <h3 className="card-title">Активность за последние 14 дней</h3>
              <div className="mini-bars">
                {last14Days.map((d) => (
                  <div key={d.key} className="mini-bar-col" title={`${d.key}: ${d.val} ед.`}>
                    <div className="mini-bar-track">
                      <div className={`mini-bar-fill${d.val > 0 ? ' active' : ''}`} style={{ height: `${Math.max(6, Math.round((d.val / maxDayVal) * 100))}%` }} />
                    </div>
                    <div className="mini-bar-label">{d.label}</div>
                  </div>
                ))}
              </div>
              <p className="muted-xs mt-8">Каждый диалог, упражнение, тест или фраза в словаре добавляет активность дня — так растёт серия.</p>
            </div>
          </div>

          <div className="card-soft mt-16">
            <div className="row-between mb-8">
              <h3 className="card-title mb-0">🏆 Награды</h3>
              <span className="muted-sm">Открыто {progress.unlockedBadges.length} из {BADGES.length}</span>
            </div>
            <div className="badges-grid">
              {BADGES.map((b) => {
                const owned = progress.unlockedBadges.includes(b.id);
                return (
                  <div key={b.id} className={`badge-card${owned ? ' owned' : ' locked'}`}>
                    <div className="badge-emoji">{owned ? b.emoji : <LockIcon size={22} className="muted-icon" />}</div>
                    <div className="badge-title">{b.title}</div>
                    <div className="muted-xs">{b.description}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {progress.quizAttempts.length > 0 && (
            <div className="card-soft mt-16">
              <h3 className="card-title">История тестов</h3>
              {progress.quizAttempts.slice(0, 8).map((a, i) => (
                <div key={`${a.at}-${i}`} className="recent-quiz-row">
                  <div>
                    <div><strong>{a.deckTitle}</strong></div>
                    <div className="muted-xs">{new Date(a.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <span className={`score-pill small ${a.score >= 80 ? 'good' : a.score >= 55 ? 'ok' : 'low'}`}>{a.score}%</span>
                </div>
              ))}
            </div>
          )}

          <div className="card-soft mt-16 install-card">
            <div>
              <h3 className="card-title mb-4">📲 Как поставить на домашний экран iPhone</h3>
              <p className="muted-sm mb-8">
                После установки приложение открывается отдельно от Safari (как обычное приложение), а стартовые фразы и локальная модель речи работают без интернета.
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInstallTipOpen((v) => !v)}>
              {installTipOpen ? 'Скрыть инструкцию' : 'Показать 4 шага'}
            </button>
            {installTipOpen && (
              <ol className="install-steps">
                <li>Откройте этот сайт в браузере <strong>Safari</strong> на iPhone.</li>
                <li>Нажмите кнопку <strong>«Поделиться»</strong> — квадрат со стрелкой вверх в нижней панели Safari.</li>
                <li>В меню выберите <strong>«На экран "Домой"»</strong> (Add to Home Screen).</li>
                <li>Нажмите <strong>«Добавить»</strong> в правом верхнем углу — на домашнем экране появится иконка Emma English!</li>
              </ol>
            )}
          </div>
        </>
      ) : (
        <div className="phrases-tab-wrap" data-testid="phrasebook-tab">
          <div className="card-soft phrases-controls">
            <input
              type="search"
              className="input"
              placeholder="Найти фразу на английском или русском…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="row-between mt-8 muted-sm">
              <span>Сохранено фраз: <strong>{progress.phrasebook.length}</strong></span>
              {progress.phrasebook.length > 0 && <button type="button" className="link-btn" onClick={() => playPhrase(progress.phrasebook.slice(0, 5).map((f) => f.en).join('. '))}>🔊 Прослушать несколько подряд</button>}
            </div>
          </div>

          {filteredPhrases.length === 0 ? (
            <div className="empty-box card-soft">
              <StarIcon size={32} className="muted-icon" />
              <h3>{progress.phrasebook.length === 0 ? 'Ваша коллекция фраз пока пустая' : 'Ничего не найдено по запросу'}</h3>
              <p className="muted-sm">
                Сохраняйте полезные деловые фразы кнопкой ★ в голосовом диалоге или в текстовых упражнениях — здесь вы сможете их переслушивать в любой момент, даже офлайн.
              </p>
              <button type="button" className="btn btn-primary" onClick={onGoDialogue}>Перейти к разговору с Эммой</button>
            </div>
          ) : (
            <div className="phrasebook-list">
              {filteredPhrases.map((p) => (
                <div key={p.id} className="phrasebook-item card-soft">
                  <div className="phrase-texts">
                    <div className="phrase-en">{p.en}</div>
                    {p.ru && <div className="phrase-ru">{p.ru}</div>}
                    {p.source && <div className="muted-xs mt-4">Источник: {p.source}</div>}
                  </div>
                  <div className="phrase-btns">
                    <button type="button" className="icon-btn circle-soft" aria-label={`Прослушать: ${p.en.slice(0, 30)}`} onClick={() => playPhrase(p.en)}>
                      <VolumeIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn circle-soft danger"
                      aria-label={`Удалить фразу ${p.en.slice(0, 30)}`}
                      onClick={() => setProgress((st) => removePhrase(st, p.id))}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
