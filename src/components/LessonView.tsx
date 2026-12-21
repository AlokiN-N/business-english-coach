import React, { useEffect, useState } from 'react';
import type { Scenario, UserProgress, UserSettings } from '../types';
import { SCENARIOS } from '../data/scenarios';
import { ARTICLES, type Article } from '../data/articles';
import { CLASSIC_TOPICS, getTodayClassicTopic } from '../data/classicTopics';
import { getScenarioCopy } from '../data/enCopy';
import { addPhrase } from '../store';
import { asset, englishOnly } from '../looraShared';
import { LM } from './LooraIcons';
import type { SessionConfig } from './ConversationScreen';

interface Props {
  settings: UserSettings;
  progress: UserProgress;
  onStartSession: (config: SessionConfig) => void;
  onOpenSettings: () => void;
  onSpeakText: (text: string, audioUrl?: string) => void;
  onStopSpeak: () => void;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
}

type CatalogView = 'home' | 'roleplays' | 'articles';

export function LessonView({ settings, progress, onStartSession, onOpenSettings, onSpeakText, onStopSpeak, setProgress }: Props) {
  void settings;
  const todayTopic = getTodayClassicTopic();
  const [topicId, setTopicId] = useState<string>(() => {
    try {
      return localStorage.getItem('loora_classic_topic') || todayTopic.id;
    } catch {
      return todayTopic.id;
    }
  });
  const [view, setView] = useState<CatalogView>('home');
  const [briefScenario, setBriefScenario] = useState<Scenario | null>(null);
  const [readerArticle, setReaderArticle] = useState<Article | null>(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [articlePlaying, setArticlePlaying] = useState(false);

  const selectedTopic = CLASSIC_TOPICS.find((t) => t.id === topicId) || todayTopic;

  useEffect(() => {
    try {
      localStorage.setItem('loora_classic_topic', selectedTopic.id);
    } catch {
      // ignore
    }
  }, [selectedTopic.id]);

  useEffect(() => {
    return () => {
      onStopSpeak();
    };
  }, [onStopSpeak]);

  const toast = (m: string) => {
    setSavedToast(m);
    setTimeout(() => setSavedToast(''), 2200);
  };

  const saveVocab = (word: string, meaning: string) => {
    setProgress((prev) => addPhrase(prev, { en: word, ru: meaning, noteEn: meaning, source: 'Articles & Role-plays' }).next);
    toast('Saved to Saved vocabulary');
  };

  const saveTakeawayItem = (en: string, note: string, source: string) => {
    setProgress((prev) => {
      const list = prev.savedTakeaways || [];
      if (list.some((t) => t.en.trim().toLowerCase() === en.trim().toLowerCase())) return prev;
      return { ...prev, savedTakeaways: [{ id: `tw-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`, en, note, source, addedAt: Date.now() }, ...list] };
    });
    toast('Saved to Saved takeaways');
  };

  const closeOverlays = () => {
    onStopSpeak();
    setBriefScenario(null);
    setReaderArticle(null);
    setTopicModalOpen(false);
  };

  const startClassic = () => {
    onStopSpeak();
    onStartSession({ mode: 'classic', topicId: selectedTopic.id });
  };

  const startRoleplay = (sc: Scenario) => {
    onStopSpeak();
    setBriefScenario(null);
    onStartSession({ mode: 'roleplay', scenarioId: sc.id });
  };

  const startArticleDiscuss = (art: Article) => {
    onStopSpeak();
    setReaderArticle(null);
    onStartSession({ mode: 'article', articleId: art.id });
  };

  const savedPhraseSet = new Set(progress.phrasebook.map((p) => p.en.trim().toLowerCase()));
  const savedTakeawaySet = new Set((progress.savedTakeaways || []).map((t) => t.en.trim().toLowerCase()));

  const renderRoleCard = (sc: Scenario, variant: 'carousel' | 'grid') => {
    const c = getScenarioCopy(sc);
    return (
      <button
        type="button"
        key={sc.id}
        className={variant === 'carousel' ? 'l-role-card' : 'l-role-grid-card'}
        onClick={() => {
          onStopSpeak();
          setBriefScenario(sc);
        }}
        data-testid="roleplay-card"
      >
        <div className="l-role-img-wrap">
          <img src={asset(`cards/${sc.id}.jpg`)} alt={c.shortTitle} className="l-role-img" loading="lazy" />
          <span className="l-role-level-pill">{sc.level}</span>
        </div>
        <div className="l-role-card-title">{c.shortTitle}</div>
        <div className="l-role-card-sub">{c.roleEmma}</div>
      </button>
    );
  };

  const renderArticleCard = (art: Article, variant: 'carousel' | 'grid') => (
    <button
      type="button"
      key={art.id}
      className={variant === 'carousel' ? 'l-article-card' : 'l-article-grid-card'}
      onClick={() => {
        onStopSpeak();
        setArticlePlaying(false);
        setReaderArticle(art);
      }}
      data-testid="article-card"
    >
      <div className="l-article-img-wrap">
        <img src={asset(art.image)} alt={art.headline} className="l-article-img" loading="lazy" />
      </div>
      <div className="l-article-cat">{art.category}</div>
      <div className="l-article-card-title">{art.headline}</div>
      <div className="l-article-meta">
        {art.level} · {art.minutes} min read
      </div>
    </button>
  );

  return (
    <div className="l-tab-page" data-testid={view === 'home' ? 'lesson-home' : undefined}>
      {view === 'home' && (
        <>
          {/* Top Loora header */}
          <div className="l-page-header">
            <h1 className="l-page-title">Lesson</h1>
            <div className="l-header-right">
              <div className="l-streak-pill" title={`Current streak: ${progress.streak} days`} data-testid="streak-pill">
                <LM.Flame size={18} />
                <span>{progress.streak || 1}</span>
              </div>
              <button
                type="button"
                className="l-header-circle-btn"
                onClick={onOpenSettings}
                aria-label="Open settings"
                title="Settings"
                data-testid="lesson-settings-btn"
              >
                <LM.Settings size={21} />
              </button>
            </div>
          </div>

          {/* 1) Classic personal teacher card */}
          <div className="l-classic-card" data-testid="classic-card">
            <div className="l-classic-top">
              <div className="l-classic-text">
                <div className="l-classic-eyebrow">Classic</div>
                <div className="l-classic-headline">Practice Business English with Emma, your personal teacher.</div>
              </div>
              <button
                type="button"
                className="l-classic-avatar-btn"
                onClick={startClassic}
                aria-label="Start lesson with Emma"
              >
                <img src={asset('avatar/emma.jpg')} alt="Emma, your personal teacher" className="l-classic-avatar-img" />
                <span className="l-classic-avatar-badge">
                  <LM.Speaker size={13} color="#fff" />
                </span>
              </button>
            </div>

            <div className="l-classic-topic-row">
              <button type="button" className="l-topic-chip" onClick={() => setTopicModalOpen(true)} data-testid="choose-classic-topic">
                <span className="l-topic-chip-label">Today’s topic</span>
                <span className="l-topic-chip-name">{selectedTopic.labelShort}</span>
                <LM.ChevronDown size={14} />
              </button>
            </div>

            <button type="button" className="l-start-lesson-btn" onClick={startClassic} data-testid="start-classic-btn">
              <span>Start lesson</span>
              <LM.ChevronRight size={20} color="#fff" strokeWidth={2.6} />
            </button>
          </div>

          {/* 2) Role-play */}
          <section className="l-section">
            <div className="l-section-head">
              <h2 className="l-section-title">Role-play</h2>
              <button type="button" className="l-see-all" onClick={() => setView('roleplays')} data-testid="roleplay-see-all">
                See all <LM.ChevronRight size={15} />
              </button>
            </div>
            <div className="l-h-scroll" data-testid="roleplay-carousel">
              {SCENARIOS.map((sc) => renderRoleCard(sc, 'carousel'))}
            </div>
          </section>

          {/* 3) Read and talk */}
          <section className="l-section">
            <div className="l-section-head">
              <h2 className="l-section-title">Read and talk</h2>
              <button type="button" className="l-see-all" onClick={() => setView('articles')} data-testid="articles-see-all">
                See all <LM.ChevronRight size={15} />
              </button>
            </div>
            <div className="l-h-scroll" data-testid="articles-carousel">
              {ARTICLES.map((art) => renderArticleCard(art, 'carousel'))}
            </div>
          </section>

          <div className="l-offline-footnote">
            <LM.Sparkles size={14} />
            <span>Works offline with Emma’s built-in lessons &amp; local speech recognition.</span>
          </div>
        </>
      )}

      {view === 'roleplays' && (
        <>
          <div className="l-subpage-header">
            <button type="button" className="l-back-btn" onClick={() => setView('home')} data-testid="back-from-roleplays">
              <LM.ChevronLeft size={24} />
            </button>
            <h1 className="l-subpage-title">Role-play</h1>
          </div>
          <p className="l-subpage-desc">Practice real Business English situations with Emma. She plays your client, interviewer or boss.</p>
          <div className="l-role-grid" data-testid="roleplay-grid">
            {SCENARIOS.map((sc) => renderRoleCard(sc, 'grid'))}
          </div>
        </>
      )}

      {view === 'articles' && (
        <>
          <div className="l-subpage-header">
            <button type="button" className="l-back-btn" onClick={() => setView('home')} data-testid="back-from-articles">
              <LM.ChevronLeft size={24} />
            </button>
            <h1 className="l-subpage-title">Read and talk</h1>
          </div>
          <p className="l-subpage-desc">Read a short Business English article, learn useful vocabulary and discuss the topic with Emma.</p>
          <div className="l-article-grid" data-testid="articles-grid">
            {ARTICLES.map((art) => renderArticleCard(art, 'grid'))}
          </div>
        </>
      )}

      {/* Scenario briefing sheet */}
      {briefScenario && (
        <div className="l-sheet-backdrop" onClick={closeOverlays} role="presentation">
          <div
            className="l-sheet tall l-brief-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={getScenarioCopy(briefScenario).shortTitle}
            onClick={(e) => e.stopPropagation()}
            data-testid="scenario-briefing"
          >
            <div className="l-brief-hero">
              <img src={asset(`cards/${briefScenario.id}.jpg`)} alt={getScenarioCopy(briefScenario).shortTitle} className="l-brief-hero-img" />
              <button type="button" className="l-brief-close" onClick={closeOverlays} aria-label="Close role-play details" data-testid="close-briefing">
                <LM.Close size={20} color="#fff" />
              </button>
            </div>
            <div className="l-brief-content">
              <div className="l-brief-pills">
                <span className="l-pill-blue">Role-play</span>
                <span className="l-pill-grey">{briefScenario.level}</span>
                <span className="l-pill-grey">{briefScenario.minutes} min</span>
              </div>
              <h2 className="l-brief-title">{getScenarioCopy(briefScenario).shortTitle}</h2>
              <p className="l-brief-context">{getScenarioCopy(briefScenario).context}</p>

              <div className="l-roles-grid">
                <div className="l-role-box emma">
                  <div className="l-role-box-label">Emma plays</div>
                  <div className="l-role-box-val">{getScenarioCopy(briefScenario).roleEmma}</div>
                </div>
                <div className="l-role-box you">
                  <div className="l-role-box-label">You play</div>
                  <div className="l-role-box-val">{getScenarioCopy(briefScenario).roleUser}</div>
                </div>
              </div>

              <div className="l-brief-sec-title">What to aim for</div>
              <ul className="l-brief-points">
                {getScenarioCopy(briefScenario).pointsEn.map((pt, i) => (
                  <li key={i} className="l-brief-point">
                    <span className="l-brief-check">
                      <LM.CheckBookmark size={13} />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="l-brief-tip">
                <LM.Lightbulb size={18} />
                <span>{getScenarioCopy(briefScenario).structureTip}</span>
              </div>

              <div className="l-brief-sec-title">Useful vocabulary</div>
              <div className="l-brief-vocab">
                {briefScenario.vocabBank.map((v, i) => {
                  const meaning = englishOnly(getScenarioCopy(briefScenario).vocabMeanings[i]) || 'Business English expression';
                  const saved = savedPhraseSet.has(v.word.trim().toLowerCase());
                  return (
                    <div className="l-vocab-chip-card" key={i}>
                      <div className="l-vocab-chip-top">
                        <b>{v.word}</b>
                        <button
                          type="button"
                          className="l-mini-action-btn"
                          onClick={() => onSpeakText(v.word)}
                          aria-label={`Listen to ${v.word}`}
                        >
                          <LM.Speaker size={16} />
                        </button>
                      </div>
                      <div className="l-vocab-chip-meaning">{meaning}</div>
                      <button type="button" className="l-vocab-save-link" onClick={() => saveVocab(v.word, meaning)}>
                        {saved ? 'Saved ✓' : '+ Save word'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="l-brief-footer">
              <button
                type="button"
                className="l-btn-secondary-outline l-brief-listen-btn"
                onClick={() => onSpeakText(briefScenario.promptEn, briefScenario.promptAudio || undefined)}
                title="Listen to how Emma opens the conversation"
              >
                <LM.Speaker size={18} />
                <span>Preview</span>
              </button>
              <button type="button" className="l-btn-blue-primary flex1" onClick={() => startRoleplay(briefScenario)} data-testid="start-roleplay-btn">
                <span>Start role-play</span>
                <LM.ChevronRight size={20} color="#fff" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Article reader modal */}
      {readerArticle && (
        <div className="l-sheet-backdrop" onClick={closeOverlays} role="presentation">
          <div
            className="l-sheet tall l-reader-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={readerArticle.headline}
            onClick={(e) => e.stopPropagation()}
            data-testid="article-reader"
          >
            <div className="l-brief-hero">
              <img src={asset(readerArticle.image)} alt={readerArticle.headline} className="l-brief-hero-img" />
              <button type="button" className="l-brief-close" onClick={closeOverlays} aria-label="Close article" data-testid="close-reader">
                <LM.Close size={20} color="#fff" />
              </button>
            </div>
            <div className="l-brief-content">
              <div className="l-brief-pills">
                <span className="l-pill-blue">Read and talk</span>
                <span className="l-pill-grey">{readerArticle.category}</span>
                <span className="l-pill-grey">{readerArticle.minutes} min</span>
              </div>
              <h2 className="l-brief-title" data-testid="reader-title">{readerArticle.headline}</h2>
              <div className="l-reader-actions-row">
                <button
                  type="button"
                  className="l-btn-soft-blue"
                  onClick={() => {
                    onStopSpeak();
                    onSpeakText(readerArticle.paragraphs.join(' '));
                  }}
                  data-testid="listen-article-btn"
                >
                  <LM.Speaker size={17} />
                  <span>Listen to article</span>
                </button>
              </div>

              <div className="l-article-paragraphs" data-testid="reader-body">
                {readerArticle.paragraphs.map((p, i) => (
                  <div className="l-article-p-block" key={i}>
                    <p className="l-reader-p">{p}</p>
                    <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(p)} aria-label={`Listen to paragraph ${i + 1}`}>
                      <LM.Speaker size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="l-brief-sec-title">Words worth remembering</div>
              <div className="l-reader-vocab-list">
                {readerArticle.vocab.map((v, i) => {
                  const saved = savedPhraseSet.has(v.word.trim().toLowerCase());
                  return (
                    <div className="l-reader-vocab-item" key={i}>
                      <div className="l-reader-vocab-head">
                        <b className="l-reader-word">{v.word}</b>
                        <div className="l-reader-vocab-btns">
                          <button type="button" className="l-mini-action-btn" onClick={() => onSpeakText(v.word)} aria-label={`Listen to ${v.word}`}>
                            <LM.Speaker size={17} />
                          </button>
                          <button
                            type="button"
                            className="l-mini-action-btn"
                            onClick={() => saveVocab(v.word, v.meaning)}
                            aria-label={`Save ${v.word}`}
                            data-testid={i === 0 ? 'save-first-word' : undefined}
                          >
                            {saved ? <LM.BookmarkFilled size={17} color="#2354F5" /> : <LM.Bookmark size={17} />}
                          </button>
                        </div>
                      </div>
                      <div className="l-reader-meaning">{v.meaning}</div>
                      <button type="button" className="l-reader-ex" onClick={() => onSpeakText(v.example)} title="Listen to example sentence">
                        “{v.example}”
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="l-brief-sec-title">Useful takeaways to say</div>
              <div className="l-reader-takeaways">
                {readerArticle.takeaways.map((t, i) => {
                  const saved = savedTakeawaySet.has(t.en.trim().toLowerCase());
                  return (
                    <div className="l-reader-takeaway-card" key={i}>
                      <div className="l-reader-tk-en">{t.en}</div>
                      <div className="l-reader-tk-note">{t.note}</div>
                      <div className="l-reader-tk-actions">
                        <button type="button" className="l-link-btn" onClick={() => onSpeakText(t.en)}>
                          Listen
                        </button>
                        <button type="button" className="l-link-btn" onClick={() => saveTakeawayItem(t.en, t.note, readerArticle.category)}>
                          {saved ? 'Saved ✓' : 'Save takeaway'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="l-brief-footer">
              <button type="button" className="l-btn-blue-primary full" onClick={() => startArticleDiscuss(readerArticle)} data-testid="discuss-with-emma-btn">
                <span>Discuss with Emma</span>
                <LM.ChevronRight size={20} color="#fff" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Classic topic chooser */}
      {topicModalOpen && (
        <div className="l-sheet-backdrop" onClick={closeOverlays} role="presentation">
          <div className="l-sheet tall" role="dialog" aria-modal="true" aria-label="Choose a conversation topic" onClick={(e) => e.stopPropagation()} data-testid="classic-topic-sheet">
            <div className="l-sheet-handle" />
            <div className="l-sheet-header">
              <h3>Choose a classic topic</h3>
              <button type="button" className="l-plain-icon-btn" onClick={() => setTopicModalOpen(false)} aria-label="Close topic list">
                <LM.Close size={22} />
              </button>
            </div>
            <p className="l-sheet-sub">Chat with Emma about a real workplace topic — she asks questions and helps you sound more natural.</p>
            <div className="l-topic-list">
              {CLASSIC_TOPICS.map((t) => {
                const active = t.id === selectedTopic.id;
                return (
                  <button
                    type="button"
                    key={t.id}
                    className={`l-topic-option${active ? ' selected' : ''}`}
                    onClick={() => {
                      setTopicId(t.id);
                      setTopicModalOpen(false);
                    }}
                  >
                    <div>
                      <div className="l-topic-option-title">{t.labelShort}</div>
                      <div className="l-topic-option-desc">{t.title}</div>
                    </div>
                    {active && (
                      <span className="l-topic-check">
                        <LM.CheckBookmark size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {savedToast && (
        <div className="l-toast" role="status" data-testid="lesson-toast">
          {savedToast}
        </div>
      )}
    </div>
  );
}
