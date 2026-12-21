import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { UserProgress, UserSettings } from '../types';
import { SCENARIOS } from '../data/scenarios';
import { ARTICLES } from '../data/articles';
import { getScenarioCopy } from '../data/enCopy';
import { addPhrase, removePhrase } from '../store';
import { englishGloss, englishOnly } from '../looraShared';
import { LM } from './LooraIcons';
import { PronunciationPanel } from './PronunciationPanel';
import { ExercisesRunner } from './ExercisesRunner';
import { QuizzesRunner } from './QuizzesRunner';
import type { SessionConfig } from './ConversationScreen';

type PracticeSubview = 'home' | 'pron' | 'vocab' | 'takeaways' | 'exercises' | 'quizzes';

interface Props {
  settings: UserSettings;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onStartSession: (config: SessionConfig) => void;
  onSpeakText: (text: string) => void;
  onStopSpeak: () => void;
  onOpenSettings: () => void;
  resetToken?: number;
}

interface PronItem {
  word: string;
  meaning: string;
  example: string;
  source: 'articles' | 'roleplays';
  tag: string;
}

function buildPronDeck(): PronItem[] {
  const items: PronItem[] = [];
  const seen = new Set<string>();
  for (const art of ARTICLES) {
    for (const v of art.vocab) {
      const k = v.word.trim().toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      items.push({ word: v.word, meaning: v.meaning, example: v.example, source: 'articles', tag: art.category });
    }
  }
  for (const sc of SCENARIOS) {
    const c = getScenarioCopy(sc);
    sc.vocabBank.forEach((v, i) => {
      const word = v.word.trim();
      const k = word.toLowerCase();
      if (seen.has(k) || word.split(/\s+/).length > 6) return;
      const meaning = englishOnly(c.vocabMeanings[i]) || '';
      if (!meaning) return;
      seen.add(k);
      const firstToken = (word.split(/\s+/).find((w) => w.replace(/[^a-zA-Z]/g, '').length >= 3) || word).replace(/[^a-zA-Z’'-]/g, '').toLowerCase();
      const haystack = [sc.modelEn, sc.promptEn, ...sc.usefulPhrases.map((u) => u.en)];
      const sentences = haystack.flatMap((p) => p.split(/(?<=[.!?])\s+/));
      const found = firstToken ? sentences.find((s) => s.toLowerCase().includes(firstToken)) : undefined;
      items.push({ word, meaning, example: found || '', source: 'roleplays', tag: c.shortTitle });
    });
  }
  return items;
}

export function PracticeView({ settings, progress, setProgress, onStartSession, onSpeakText, onStopSpeak, onOpenSettings, resetToken = 0 }: Props) {
  const [view, setView] = useState<PracticeSubview>('home');

  useEffect(() => {
    if (resetToken > 0) {
      onStopSpeak();
      setView('home');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  const go = (next: PracticeSubview) => {
    onStopSpeak();
    setView(next);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    return () => {
      onStopSpeak();
    };
  }, [onStopSpeak]);

  const mistakesCount = (progress.mistakes || []).length;
  const takeawaysCount = (progress.savedTakeaways || []).length;

  if (view === 'exercises') {
    return <ExercisesRunner progress={progress} setProgress={setProgress} onBack={() => go('home')} onSpeakText={onSpeakText} />;
  }
  if (view === 'quizzes') {
    return <QuizzesRunner progress={progress} setProgress={setProgress} onBack={() => go('home')} />;
  }
  if (view === 'pron') {
    return (
      <PronunciationTrainer
        settings={settings}
        progress={progress}
        setProgress={setProgress}
        onBack={() => go('home')}
        onSpeakText={onSpeakText}
        onStopSpeak={onStopSpeak}
      />
    );
  }
  if (view === 'vocab') {
    return (
      <SavedVocabularyView
        settings={settings}
        progress={progress}
        setProgress={setProgress}
        onBack={() => go('home')}
        onSpeakText={onSpeakText}
        onStopSpeak={onStopSpeak}
      />
    );
  }
  if (view === 'takeaways') {
    return (
      <SavedTakeawaysView
        settings={settings}
        progress={progress}
        setProgress={setProgress}
        onBack={() => go('home')}
        onSpeakText={onSpeakText}
        onStopSpeak={onStopSpeak}
      />
    );
  }

  return (
    <div className="l-tab-page" data-testid="practice-home">
      <div className="l-page-header">
        <h1 className="l-page-title">Practice</h1>
        <div className="l-header-right">
          <button type="button" className="l-header-circle-btn" onClick={onOpenSettings} aria-label="Open settings" title="Settings">
            <LM.Settings size={21} />
          </button>
        </div>
      </div>

      {/* The exact 4 Loora Practice cards */}
      <div className="l-practice-cards" data-testid="practice-four-cards">
        <button
          type="button"
          className="l-p-card"
          onClick={() => onStartSession({ mode: 'unlimited' })}
          data-testid="practice-card-unlimited"
        >
          <span className="l-p-icon" style={{ background: '#2354F5' }}>
            <LM.InfinityLoop size={26} color="#fff" strokeWidth={2.2} />
          </span>
          <span className="l-p-body">
            <span className="l-p-title">Unlimited talk</span>
            <span className="l-p-desc">Talk freely with Emma, change topics whenever you like, and practise without a session timer.</span>
          </span>
          <span className="l-p-chevron">
            <LM.ChevronRight size={20} />
          </span>
        </button>

        <button type="button" className="l-p-card" onClick={() => go('pron')} data-testid="practice-card-pronunciation">
          <span className="l-p-icon" style={{ background: '#F28C28' }}>
            <LM.Speaker size={26} color="#fff" strokeWidth={2} />
          </span>
          <span className="l-p-body">
            <span className="l-p-title">Practice pronunciation</span>
            <span className="l-p-desc">Learn the meaning and practice pronunciation of words.</span>
          </span>
          <span className="l-p-chevron">
            <LM.ChevronRight size={20} />
          </span>
        </button>

        <button type="button" className="l-p-card" onClick={() => go('vocab')} data-testid="practice-card-vocabulary">
          <span className="l-p-icon" style={{ background: '#9B51E0' }}>
            <LM.Bookmark size={24} color="#fff" strokeWidth={2.2} />
          </span>
          <span className="l-p-body">
            <span className="l-p-title">Saved vocabulary</span>
            <span className="l-p-desc">
              {progress.phrasebook.length > 0 ? `${progress.phrasebook.length} saved words and phrases` : 'Start saving words to study them here.'}
            </span>
          </span>
          <span className="l-p-chevron">
            <LM.ChevronRight size={20} />
          </span>
        </button>

        <button type="button" className="l-p-card" onClick={() => go('takeaways')} data-testid="practice-card-takeaways">
          <span className="l-p-icon" style={{ background: '#1FA97A' }}>
            <LM.Lightbulb size={25} color="#fff" strokeWidth={2.1} />
          </span>
          <span className="l-p-body">
            <span className="l-p-title">Saved takeaways</span>
            <span className="l-p-desc">
              {takeawaysCount + mistakesCount > 0
                ? `${takeawaysCount} saved takeaways · ${mistakesCount} past mistakes to review`
                : 'Start saving takeaways to see them here.'}
            </span>
          </span>
          <span className="l-p-chevron">
            <LM.ChevronRight size={20} />
          </span>
        </button>
      </div>

      {/* Keep 86 exercises and 93 quiz questions accessible inside Practice */}
      <div className="l-more-practice" data-testid="more-practice-section">
        <h2 className="l-more-title">More practice</h2>
        <p className="l-more-sub">Sharpen your Business English grammar and workplace vocabulary.</p>

        <div className="l-more-grid">
          <button type="button" className="l-more-card" onClick={() => go('exercises')} data-testid="open-exercises-btn">
            <div className="l-more-top-row">
              <span className="l-more-icon blue">
                <LM.Pencil size={22} color="#2354F5" />
              </span>
              <LM.ChevronRight size={20} color="#8B95A5" />
            </div>
            <div className="l-more-card-title">Exercises</div>
            <div className="l-more-card-desc">86 Business English exercises: emails, meetings, grammar and polite phrases.</div>
            <div className="l-more-count-pill">{EX_COUNT_LABEL} tasks</div>
          </button>

          <button type="button" className="l-more-card" onClick={() => go('quizzes')} data-testid="open-quizzes-btn">
            <div className="l-more-top-row">
              <span className="l-more-icon green">
                <LM.Quiz size={22} color="#1FA97A" />
              </span>
              <LM.ChevronRight size={20} color="#8B95A5" />
            </div>
            <div className="l-more-card-title">Quizzes</div>
            <div className="l-more-card-desc">6 quiz decks and all 93 quiz questions with instant feedback.</div>
            <div className="l-more-count-pill">93 questions</div>
          </button>
        </div>
      </div>
    </div>
  );
}

const EX_COUNT_LABEL = '86';

// ---------- Pronunciation trainer ----------
interface SubProps {
  settings: UserSettings;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onBack: () => void;
  onSpeakText: (text: string) => void;
  onStopSpeak: () => void;
}

function PronunciationTrainer({ settings, progress, setProgress, onBack, onSpeakText, onStopSpeak }: SubProps) {
  const deck = useMemo(() => buildPronDeck(), []);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'articles' | 'roleplays'>('all');
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState('');

  const filtered = useMemo(() => {
    return deck.filter((d) => (sourceFilter === 'all' || d.source === sourceFilter) && (!query.trim() || d.word.toLowerCase().includes(query.trim().toLowerCase())));
  }, [deck, sourceFilter, query]);

  useEffect(() => {
    setIndex(0);
  }, [sourceFilter, query]);

  const cur = filtered[Math.min(index, Math.max(0, filtered.length - 1))];
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const savedSet = new Set(progress.phrasebook.map((p) => p.en.trim().toLowerCase()));

  const saveWord = (word: string, meaning: string) => {
    setProgress((prev) => addPhrase(prev, { en: word, ru: meaning, noteEn: meaning, source: 'Pronunciation practice' }).next);
    setToast('Saved to Saved vocabulary');
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <div className="l-practice-subpage l-pron-trainer" data-testid="pronunciation-trainer">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBack} aria-label="Back to Practice" data-testid="back-from-pron">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Practice pronunciation</h1>
          <div className="l-subpage-subtitle">Learn the meaning and say it clearly</div>
        </div>
      </div>

      <div className="l-filter-scroll">
        <button type="button" className={`l-filter-chip${sourceFilter === 'all' ? ' active' : ''}`} onClick={() => setSourceFilter('all')}>
          All words ({deck.length})
        </button>
        <button type="button" className={`l-filter-chip${sourceFilter === 'articles' ? ' active' : ''}`} onClick={() => setSourceFilter('articles')}>
          Article vocabulary
        </button>
        <button type="button" className={`l-filter-chip${sourceFilter === 'roleplays' ? ' active' : ''}`} onClick={() => setSourceFilter('roleplays')}>
          Role-play phrases
        </button>
      </div>

      <input
        type="text"
        className="l-ex-input search"
        placeholder="Search a word…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search words"
      />

      {cur ? (
        <>
          <div className="l-pron-word-card">
            <div className="l-pron-word-top">
              <span className="l-pill-grey">{cur.tag}</span>
              <span className="l-pron-counter">
                Word {Math.min(index + 1, filtered.length)} of {filtered.length}
              </span>
            </div>
            <div className="l-pron-big-word" data-testid="pron-word">{cur.word}</div>
            <div className="l-pron-ipa-line">{getPhonemePreview(cur.word)}</div>
            <div className="l-pron-meaning-box">
              <div className="l-checklist-title">Meaning</div>
              <div className="l-pron-meaning">{cur.meaning}</div>
            </div>
            {cur.example && (
              <div className="l-pron-example-box">
                <div className="l-checklist-title">In a sentence</div>
                <div className="l-pron-example">“{cur.example}”</div>
                <button type="button" className="l-link-btn" onClick={() => onSpeakText(cur.example)} data-testid="listen-example">
                  Listen to sentence
                </button>
              </div>
            )}
            <div className="l-fb-btn-row">
              <button type="button" className="l-btn-soft-blue flex1" onClick={() => onSpeakText(cur.word)} data-testid="listen-word-btn">
                <LM.Speaker size={17} />
                <span>Listen to word</span>
              </button>
              <button
                type="button"
                className="l-btn-outline flex1"
                onClick={() => saveWord(cur.word, cur.meaning)}
              >
                {savedSet.has(cur.word.trim().toLowerCase()) ? 'Saved ✓' : 'Save word'}
              </button>
            </div>
          </div>

          <div className="l-pron-panel-wrap">
            <PronunciationPanel
              key={cur.word}
              target={cur.word}
              settingsRef={settingsRef}
              onSpeak={(txt, done) => onSpeakText(txt)}
              onStopSpeak={onStopSpeak}
            />
            <div className="l-native-tip-bar" style={{ marginTop: 10 }}>
              <LM.Lightbulb size={18} />
              <span>Say it like a native speaker</span>
            </div>
          </div>

          <div className="l-pron-nav-row">
            <button
              type="button"
              className="l-btn-outline flex1"
              onClick={() => {
                onStopSpeak();
                setIndex((i) => (i - 1 + filtered.length) % filtered.length);
              }}
            >
              ‹ Previous word
            </button>
            <button
              type="button"
              className="l-btn-blue-primary flex1"
              onClick={() => {
                onStopSpeak();
                setIndex((i) => (i + 1) % filtered.length);
              }}
              data-testid="pron-next-word"
            >
              Next word ›
            </button>
          </div>
          <p className="l-muted-sm center-note">Speech scores use approximate matching against words recognized on your device.</p>
        </>
      ) : (
        <div className="l-empty-box">No words match “{query}”. Clear the search box to see all words.</div>
      )}
      {toast && <div className="l-toast">{toast}</div>}
    </div>
  );
}

function getPhonemePreview(w: string): string {
  // Simple readable phonetic guide for common business words via phonemeForWord
  const map: Record<string, string> = {
    revenue: '/ˈrev.ən.juː/',
    deadline: '/ˈded.laɪn/',
    stakeholders: '/ˈsteɪk.həʊl.dərz/',
  };
  const clean = w.toLowerCase();
  return map[clean] || `Pronounce: ${syllableHint(clean)}`;
}

function syllableHint(w: string): string {
  const parts = w.replace(/[^a-z\s-]/gi, '').split(/[-\s]+/);
  return parts.join(' · ');
}

// ---------- Saved vocabulary ----------
function SavedVocabularyView({ settings, progress, setProgress, onBack, onSpeakText, onStopSpeak }: SubProps) {
  const [practiceId, setPracticeId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const list = progress.phrasebook.filter((p) => !query.trim() || p.en.toLowerCase().includes(query.toLowerCase()));
  const activePractice = progress.phrasebook.find((p) => p.id === practiceId);

  return (
    <div className="l-practice-subpage" data-testid="saved-vocab-screen">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBack} aria-label="Back to Practice" data-testid="back-from-vocab">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Saved vocabulary</h1>
          <div className="l-subpage-subtitle">{progress.phrasebook.length} saved items</div>
        </div>
      </div>

      {progress.phrasebook.length > 0 && (
        <input
          type="text"
          className="l-ex-input search"
          placeholder="Find a saved word or phrase…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search saved vocabulary"
        />
      )}

      {progress.phrasebook.length === 0 ? (
        <div className="l-empty-state-card">
          <span className="l-empty-icon" style={{ background: '#F2EAFD' }}>
            <LM.Bookmark size={30} color="#9B51E0" />
          </span>
          <div className="l-empty-title">Start saving words to study them here.</div>
          <div className="l-empty-sub">Tap the bookmark icon on words in articles, briefings or Emma’s replies to build your personal vocabulary.</div>
        </div>
      ) : (
        <div className="l-vocab-list" data-testid="saved-vocab-list">
          {list.map((item) => {
            const gloss = englishGloss(item);
            return (
              <div className="l-vocab-item" key={item.id}>
                <div className="l-vocab-item-main">
                  <div className="l-vocab-item-en">{item.en}</div>
                  {gloss && <div className="l-vocab-item-gloss">{gloss}</div>}
                </div>
                <div className="l-vocab-item-actions">
                  <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(item.en)} aria-label={`Listen to ${item.en}`}>
                    <LM.Speaker size={19} />
                  </button>
                  <button
                    type="button"
                    className={`l-mini-action-btn${practiceId === item.id ? ' active' : ''}`}
                    onClick={() => {
                      onStopSpeak();
                      setPracticeId((cur) => (cur === item.id ? null : item.id));
                    }}
                    aria-label={`Practice pronunciation of ${item.en}`}
                    title="Practice pronunciation"
                  >
                    <LM.Mic size={19} />
                  </button>
                  <button
                    type="button"
                    className="l-mini-action-btn"
                    onClick={() => setProgress((prev) => removePhrase(prev, item.id))}
                    aria-label={`Remove ${item.en}`}
                  >
                    <LM.Close size={17} />
                  </button>
                </div>
                {practiceId === item.id && item.en.split(/\s+/).length <= 6 && (
                  <div className="l-vocab-inline-pron">
                    <PronunciationPanel target={item.en} settingsRef={settingsRef} onSpeak={(t) => onSpeakText(t)} onStopSpeak={onStopSpeak} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {activePractice && activePractice.en.split(/\s+/).length > 6 && null}
    </div>
  );
}

// ---------- Saved takeaways & past mistakes ----------
function SavedTakeawaysView({ settings, progress, setProgress, onBack, onSpeakText, onStopSpeak }: SubProps) {
  const [tab, setTab] = useState<'takeaways' | 'mistakes'>('takeaways');
  const [practiceId, setPracticeId] = useState<string | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const takeaways = progress.savedTakeaways || [];
  const mistakes = progress.mistakes || [];

  return (
    <div className="l-practice-subpage" data-testid="saved-takeaways-screen">
      <div className="l-subpage-header">
        <button type="button" className="l-back-btn" onClick={onBack} aria-label="Back to Practice" data-testid="back-from-takeaways">
          <LM.ChevronLeft size={24} />
        </button>
        <div className="l-subpage-title-wrap">
          <h1 className="l-subpage-title">Saved takeaways</h1>
          <div className="l-subpage-subtitle">Review useful phrases and past mistakes</div>
        </div>
      </div>

      <div className="l-seg compact" role="tablist" aria-label="Takeaways sections">
        <button type="button" role="tab" aria-selected={tab === 'takeaways'} className={`l-seg-btn${tab === 'takeaways' ? ' active' : ''}`} onClick={() => setTab('takeaways')}>
          Takeaways ({takeaways.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'mistakes'} className={`l-seg-btn${tab === 'mistakes' ? ' active' : ''}`} onClick={() => setTab('mistakes')} data-testid="review-mistakes-tab">
          Past mistakes ({mistakes.length})
        </button>
      </div>

      {tab === 'takeaways' ? (
        takeaways.length === 0 ? (
          <div className="l-empty-state-card">
            <span className="l-empty-icon" style={{ background: '#E4F7EF' }}>
              <LM.Lightbulb size={30} color="#1FA97A" />
            </span>
            <div className="l-empty-title">Start saving takeaways to see them here.</div>
            <div className="l-empty-sub">Save better versions of your sentences in lessons and handy takeaways from articles, or switch to Past mistakes to review corrections automatically saved for you.</div>
            <button type="button" className="l-btn-soft-blue" onClick={() => setTab('mistakes')}>
              Review my past mistakes ({mistakes.length})
            </button>
          </div>
        ) : (
          <div className="l-takeaways-list" data-testid="takeaways-list">
            {takeaways.map((t) => (
              <div className="l-takeaway-card" key={t.id}>
                <div className="l-takeaway-en">{t.en}</div>
                {englishOnly(t.note) && <div className="l-takeaway-note">{englishOnly(t.note)}</div>}
                <div className="l-takeaway-footer">
                  {englishOnly(t.source) && <span className="l-takeaway-src">{englishOnly(t.source)}</span>}
                  <div className="l-takeaway-btns">
                    <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(t.en)} aria-label="Listen to takeaway">
                      <LM.Speaker size={17} />
                    </button>
                    <button
                      type="button"
                      className="l-mini-action-btn"
                      onClick={() => {
                        onStopSpeak();
                        setPracticeId((p) => (p === t.id ? null : t.id));
                      }}
                      aria-label="Practice saying takeaway"
                    >
                      <LM.Mic size={17} />
                    </button>
                    <button
                      type="button"
                      className="l-mini-action-btn"
                      onClick={() => setProgress((prev) => ({ ...prev, savedTakeaways: (prev.savedTakeaways || []).filter((x) => x.id !== t.id) }))}
                      aria-label="Delete takeaway"
                    >
                      <LM.Close size={16} />
                    </button>
                  </div>
                </div>
                {practiceId === t.id && (
                  <div className="l-vocab-inline-pron">
                    <PronunciationPanel target={t.en} settingsRef={settingsRef} onSpeak={(s) => onSpeakText(s)} onStopSpeak={onStopSpeak} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : mistakes.length === 0 ? (
        <div className="l-empty-state-card">
          <span className="l-empty-icon" style={{ background: '#E8EEFF' }}>
            <LM.CheckBookmark size={28} color="#2354F5" />
          </span>
          <div className="l-empty-title">No past mistakes saved yet</div>
          <div className="l-empty-sub">When you make a grammar mistake in a conversation, Emma saves a corrected version here so you can review and practise it later.</div>
        </div>
      ) : (
        <div className="l-takeaways-list" data-testid="mistakes-review-list">
          {mistakes.map((m) => (
            <div className="l-takeaway-card mistake-card" key={m.id}>
              <div className="l-mistake-label">You said</div>
              <div className="l-mistake-orig">{m.original}</div>
              <div className="l-mistake-label better">Better to say</div>
              <div className="l-takeaway-en">{m.better}</div>
              {englishOnly(m.reason) && <div className="l-takeaway-note">{englishOnly(m.reason)}</div>}
              <div className="l-takeaway-footer">
                <div className="l-takeaway-btns">
                  <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(m.better)} aria-label="Listen to corrected version">
                    <LM.Speaker size={17} />
                  </button>
                  <button
                    type="button"
                    className="l-mini-action-btn"
                    onClick={() => {
                      onStopSpeak();
                      setPracticeId((p) => (p === m.id ? null : m.id));
                    }}
                    aria-label="Practice corrected sentence"
                  >
                    <LM.Mic size={17} />
                  </button>
                  <button
                    type="button"
                    className="l-btn-mini-done"
                    onClick={() => setProgress((prev) => ({ ...prev, mistakes: (prev.mistakes || []).filter((x) => x.id !== m.id) }))}
                  >
                    Got it
                  </button>
                </div>
              </div>
              {practiceId === m.id && (
                <div className="l-vocab-inline-pron">
                  <PronunciationPanel target={m.better} settingsRef={settingsRef} onSpeak={(s) => onSpeakText(s)} onStopSpeak={onStopSpeak} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
