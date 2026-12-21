import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Scenario, UserProgress, UserSettings } from '../types';
import type { CustomAvatarData } from '../customAvatar';
import type { AvatarViewHandle } from '../avatar/AvatarView';
import type { AvatarMood } from '../avatar/TalkingAvatar';
import { CoachAvatar } from './CoachAvatar';
import { SCENARIOS, RECORDED_MODEL_IDS } from '../data/scenarios';
import { ARTICLES, ARTICLE_BODY_FOR_AI, type Article } from '../data/articles';
import { CLASSIC_TOPICS, getTodayClassicTopic, type ClassicTopic } from '../data/classicTopics';
import { getScenarioCopy } from '../data/enCopy';
import { analyzeTurn, type TurnFeedback } from '../ai/feedback';
import { generateOfflineReply, unlimitedOpeners } from '../ai/offlineChat';
import { countWords } from '../ai/grammar';
import { hasOpenAIKey, generateCoachTurn } from '../ai/openaiClient';
import { useEmmaSpeech } from '../hooks/useEmmaSpeech';
import { useMicInput } from '../hooks/useMicInput';
import { touchActivity, addPhrase } from '../store';
import { LM } from './LooraIcons';
import { LessonFeedbackCard } from './LessonFeedbackCard';

export interface SessionConfig {
  mode: 'classic' | 'roleplay' | 'article' | 'unlimited';
  scenarioId?: string;
  articleId?: string;
  topicId?: string;
}

interface UserTurnData {
  id: string;
  role: 'user';
  en: string;
  fb: TurnFeedback;
  aiNotes?: string[];
}

interface EmmaTurnData {
  id: string;
  role: 'emma';
  en: string;
  audioUrl?: string;
}

type Msg = UserTurnData | EmmaTurnData;

interface Props {
  config: SessionConfig;
  settings: UserSettings;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  customData: CustomAvatarData | null;
  avatarRef: React.RefObject<AvatarViewHandle | null>;
  speech: ReturnType<typeof useEmmaSpeech>;
  onClose: () => void;
  onOpenSettings: () => void;
}

function highlightText(text: string, spans: { start: number; end: number }[]) {
  if (!spans.length) return text;
  const out: React.ReactNode[] = [];
  let cursor = 0;
  spans.forEach((sp, i) => {
    if (sp.start > cursor) out.push(text.slice(cursor, sp.start));
    out.push(
      <mark className="l-pink-mark" key={`m-${i}`}>
        {text.slice(sp.start, sp.end)}
      </mark>,
    );
    cursor = sp.end;
  });
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

const CL_OTHER_STARTERS = [
  'In my opinion, …',
  'From my experience, …',
  'For example, …',
  'I think it depends on …',
];

const UNLIMITED_TOPICS = [
  'Anything you like', 'Work and career', 'Travel and culture', 'Food and cooking',
  'Movies and books', 'Technology and AI', 'Health and hobbies', 'News and society',
  'Friends and family', 'Goals and the future',
];

export function ConversationScreen({ config, settings, progress, setProgress, customData, avatarRef, speech, onClose, onOpenSettings }: Props) {
  const scenario: Scenario | undefined = useMemo(
    () => (config.mode === 'roleplay' ? SCENARIOS.find((s) => s.id === config.scenarioId) || SCENARIOS[0] : undefined),
    [config],
  );
  const scCopy = scenario ? getScenarioCopy(scenario) : null;
  const article: Article | undefined = useMemo(
    () => (config.mode === 'article' ? ARTICLES.find((a) => a.id === config.articleId) || ARTICLES[0] : undefined),
    [config],
  );
  const topic: ClassicTopic = useMemo(
    () => CLASSIC_TOPICS.find((t) => t.id === config.topicId) || getTodayClassicTopic(),
    [config.topicId],
  );

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const chatRef = useRef<HTMLDivElement | null>(null);

  const { isSpeaking, speak, stop: stopSpeech } = speech;

  const [soundOn, setSoundOn] = useState(true);
  const soundOnRef = useRef(true);
  soundOnRef.current = soundOn;

  const [isThinking, setIsThinking] = useState(false);
  const [draft, setDraft] = useState('');
  const [showText, setShowText] = useState<boolean>(() => settings.micMode === 'keyboard');
  const [showLiveText, setShowLiveText] = useState(true);
  const [aiNote, setAiNote] = useState('');
  const [helperOpen, setHelperOpen] = useState(false);
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [nudge, setNudge] = useState('');
  const [unlimitedTopic, setUnlimitedTopic] = useState('Anything you like');

  const onSpeak = useCallback(
    (text: string, onDone?: () => void) => {
      if (!soundOnRef.current) {
        onDone?.();
        return;
      }
      speak(text, { onDone });
    },
    [speak],
  );

  const speakEmma = useCallback(
    (text: string, audioUrl?: string) => {
      if (!soundOnRef.current) return;
      if (audioUrl) speak(text, { audioUrl, tag: 'emma-intro' });
      else speak(text, { tag: text.slice(0, 24) });
    },
    [speak],
  );

  const openerData = useMemo(() => {
    if (config.mode === 'roleplay' && scenario) {
      return { text: scenario.promptEn, audio: scenario.promptAudio || undefined };
    }
    if (config.mode === 'article' && article) {
      return { text: `${article.openerEn} ${article.questions[0].q}`, audio: undefined };
    }
    if (config.mode === 'classic') {
      return { text: topic.opener, audio: undefined };
    }
    return { text: unlimitedOpeners()[new Date().getDate() % 2], audio: undefined };
  }, [config.mode, scenario, article, topic]);

  const [messages, setMessages] = useState<Msg[]>([
    { id: 'emma-opener', role: 'emma', en: openerData.text, audioUrl: openerData.audio },
  ]);

  const usedIndicesRef = useRef<number[]>(config.mode === 'article' ? [0] : []);
  const userTurnCountRef = useRef(0);
  const [userTurnsCount, setUserTurnsCount] = useState(0);
  const processingRef = useRef(false);
  const mountedRef = useRef(true);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const savedSet = useMemo(() => new Set(progress.phrasebook.map((p) => p.en.trim().toLowerCase())), [progress.phrasebook]);
  const savedTakeawaySet = useMemo(
    () => new Set((progress.savedTakeaways || []).map((t) => t.en.trim().toLowerCase())),
    [progress.savedTakeaways],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  }, []);

  const changeUnlimitedTopic = useCallback((nextTopic: string) => {
    if (!nextTopic || nextTopic === unlimitedTopic) return;
    setUnlimitedTopic(nextTopic);
    if (nextTopic === 'Anything you like') {
      showToast('Topic changed — take the conversation anywhere.');
      return;
    }
    const prompt = `Let’s switch to ${nextTopic.toLowerCase()}. What’s your own experience with it?`;
    setMessages((prev) => [...prev, { id: `e-topic-${Date.now()}`, role: 'emma', en: prompt }]);
    setIsThinking(false);
    speakEmma(prompt);
  }, [unlimitedTopic, speakEmma, showToast]);

  const savePhrase = useCallback(
    (en: string, note?: string) => {
      setProgress((prev) => {
        const cleanNote = note && !/[А-Яа-яЁё]/.test(note) ? note : '';
        const res = addPhrase(prev, { en, ru: cleanNote, noteEn: cleanNote, source: 'Conversation' });
        return res.next;
      });
      showToast('Saved to vocabulary');
    },
    [setProgress, showToast],
  );

  const saveTakeaway = useCallback(
    (en: string, note?: string) => {
      const clean = (note && !/[А-Яа-яЁё]/.test(note) ? note : '') || 'Great business English phrase';
      setProgress((prev) => {
        const list = prev.savedTakeaways || [];
        if (list.some((t) => t.en.trim().toLowerCase() === en.trim().toLowerCase())) return prev;
        return {
          ...prev,
          savedTakeaways: [
            { id: `tw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, en: en.trim(), note: clean, source: sessionLabelRef.current, addedAt: Date.now() },
            ...list,
          ].slice(0, 200),
        };
      });
      showToast('Saved to takeaways');
    },
    [setProgress, showToast],
  );

  // Core turn submission (works offline immediately; upgraded with OpenAI gpt-6-luna when enabled & key present)
  const submitUserText = useCallback(
    async (rawText: string, meta: { recorded: boolean; method?: 'browser' | 'whisper' }) => {
      const text = (rawText || '').trim();
      if (!text || processingRef.current) return;
      if (/[А-Яа-яЁё]/.test(text)) {
        setNudge('Emma teaches Business English in English — try speaking or typing in English! Here is a phrase you can try:');
        setDraft('I think this is a great opportunity for our team.');
        setShowText(true);
        return;
      }
      setNudge('');
      processingRef.current = true;

      stopSpeech();
      setDraft('');

      const fb = analyzeTurn(text);
      const userMsgId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setMessages((prev) => [...prev, { id: userMsgId, role: 'user', en: text, fb }]);
      userTurnCountRef.current += 1;
      const turnCount = userTurnCountRef.current;
      setUserTurnsCount(turnCount);

      // Track progress and collect mistakes for review in Saved takeaways
      setProgress((prev) => {
        let next = touchActivity(prev, meta.recorded ? 3 : 1, meta.recorded ? 8 : 3);
        if (meta.recorded) {
          next = { ...next, spokenAnswers: next.spokenAnswers + 1, wordsSpoken: next.wordsSpoken + countWords(text) };
        }
        if (fb.hasCorrections) {
          const reason = fb.issues[0]?.reasonEn || '';
          const already = (prev.mistakes || []).some(
            (m) => m.original.toLowerCase() === text.toLowerCase() || (m.better.toLowerCase() === fb.better.toLowerCase()),
          );
          if (!already) {
            next = {
              ...next,
              mistakes: [
                { id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`, original: text, better: fb.better, reason, at: Date.now() },
                ...(prev.mistakes || []),
              ].slice(0, 100),
            };
          }
        }
        return next;
      });

      setIsThinking(true);

      const currentMsgs = [...messages];
      const history = currentMsgs.slice(-10).map((m) => ({ role: (m.role === 'emma' ? 'assistant' : 'user') as 'assistant' | 'user', content: m.en }));

      let replyEn = '';
      let aiBetter = '';
      let aiNotes: string[] = [];

      const useAi = !!(settingsRef.current.openaiChatEnabled && hasOpenAIKey());

      if (useAi) {
        const ctrl = new AbortController();
        const timeoutId = setTimeout(() => ctrl.abort(), 28000);
        try {
          const r = await generateCoachTurn({
            mode: config.mode,
            userText: text,
            history,
            settings: settingsRef.current,
            scenarioTitle: scenario?.titleEn,
            scenarioRoleEmma: scCopy?.roleEmma,
            scenarioRoleUser: scCopy?.roleUser,
            scenarioContext: scCopy?.context,
            articleTitle: article?.headline,
            articleBody: article ? ARTICLE_BODY_FOR_AI(article) : undefined,
            topicTitle: config.mode === 'unlimited' ? unlimitedTopic : topic.title,
            signal: ctrl.signal,
          });
          clearTimeout(timeoutId);
          replyEn = r.reply;
          aiBetter = r.better;
          aiNotes = r.notes;
        } catch {
          clearTimeout(timeoutId);
          setAiNote('OpenAI is unavailable right now — Emma is continuing with her built-in coach script.');
        }
      } else {
        // Natural conversational beat for offline script replies
        await new Promise((res) => setTimeout(res, 450));
      }

      if (!mountedRef.current) return;

      if (!replyEn) {
        const off = generateOfflineReply({
          mode: config.mode,
          userText: text,
          turnIndex: turnCount - 1,
          history,
          usedIndices: usedIndicesRef.current,
          scenario,
          topic,
          article,
        });
        replyEn = off.replyEn;
        if (typeof off.usedIndex === 'number' && off.usedIndex >= 0 && !usedIndicesRef.current.includes(off.usedIndex)) {
          usedIndicesRef.current = [...usedIndicesRef.current, off.usedIndex];
        }
      }

      if (aiBetter && aiBetter.toLowerCase().replace(/[.!?]/g, '').trim() !== text.toLowerCase().replace(/[.!?]/g, '').trim()) {
        // Merge AI better version into this user's feedback entry
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMsgId && m.role === 'user'
              ? {
                  ...m,
                  fb: {
                    ...m.fb,
                    better: aiBetter,
                    hasCorrections: true,
                    grammarScore: Math.min(m.fb.grammarScore, 80),
                    summaryLine: m.fb.spans.length ? m.fb.summaryLine : 'Here’s a more natural way to say that.',
                  },
                  aiNotes,
                }
              : m,
          ),
        );
      }

      const emmaMsgId = `e-${Date.now()}`;
      setMessages((prev) => [...prev, { id: emmaMsgId, role: 'emma', en: replyEn }]);
      setIsThinking(false);
      processingRef.current = false;
      speakEmma(replyEn);
    },
    [messages, scenario, scCopy, article, topic, stopSpeech, setProgress, speakEmma, config.mode, unlimitedTopic],
  );

  const submitRef = useRef(submitUserText);
  submitRef.current = submitUserText;

  const mic = useMicInput({
    settingsRef,
    unlimited: config.mode === 'unlimited',
    onResult: (text, meta) => {
      void submitRef.current(text, { recorded: true, method: meta.method });
    },
  });
  const micRef = useRef(mic);
  micRef.current = mic;

  // Start opener speech on mount (audio unlocked in start button click in App)
  useEffect(() => {
    mountedRef.current = true;
    const t = setTimeout(() => {
      speakEmma(openerData.text, openerData.audio);
    }, 350);
    timersRef.current.push(t);
    return () => {
      mountedRef.current = false;
      timersRef.current.forEach((id) => clearTimeout(id));
      micRef.current.cancel();
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll chat to bottom as messages/thinking arrive
  useEffect(() => {
    const el = chatRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      });
    }
  }, [messages, isThinking]);

  // Close sheet Escape handling
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (articleModalOpen) setArticleModalOpen(false);
        else if (helperOpen) setHelperOpen(false);
        else handleCloseLesson();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [helperOpen, articleModalOpen, messages]);

  const handleCloseLesson = () => {
    if (userTurnCountRef.current >= 2) {
      setProgress((prev) => {
        const done = scenario && !prev.completedScenarios?.includes(scenario.id)
          ? [...(prev.completedScenarios || []), scenario.id]
          : prev.completedScenarios || [];
        return touchActivity({ ...prev, studioSessionsCompleted: prev.studioSessionsCompleted + 1, completedScenarios: done }, 5, 30);
      });
    }
    mic.cancel();
    stopSpeech();
    onClose();
  };

  const toggleMic = () => {
    setNudge('');
    if (mic.status === 'transcribing') return;
    if (mic.status === 'idle') {
      stopSpeech();
    }
    if (mic.status === 'recording') mic.stop();
    else mic.start();
  };

  const sendDraft = () => {
    const t = draft.trim();
    if (!t) return;
    void submitUserText(t, { recorded: false });
  };

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      if (!next) stopSpeech();
      return next;
    });
  };

  const avatarMood: AvatarMood = mic.status === 'recording' ? 'listening' : isSpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle';

  const sessionTitle =
    config.mode === 'roleplay' && scCopy
      ? scCopy.shortTitle
      : config.mode === 'article' && article
        ? 'Read and talk'
        : config.mode === 'classic'
          ? `Classic · ${topic.labelShort}`
          : 'Unlimited talk';

  const sessionLabelRef = useRef('Lesson');
  sessionLabelRef.current = sessionTitle;

  // Canonical feedback card = last user turn that has corrections
  const feedbackUserIds = messages.filter((m) => m.role === 'user' && (m.fb.hasCorrections || (m.aiNotes && m.aiNotes.length > 0))).map((m) => m.id);
  const canonicalFbId = feedbackUserIds[feedbackUserIds.length - 1] || '';
  const lastEmmaMsg = [...messages].reverse().find((m) => m.role === 'emma');

  const starters = scenario ? scenario.starters : config.mode === 'article' && article ? article.takeaways.map((t) => t.en) : CL_OTHER_STARTERS;
  const progressPct = Math.min(100, 14 + userTurnsCount * 18);
  const showTextBar = showText || settings.micMode === 'keyboard';

  return (
    <div className="l-convo-screen" data-testid="conversation-screen" data-mode={config.mode}>
      {/* Top talking Emma video area (~32-38% screen) */}
      <div className="l-video-header">
        <CoachAvatar
          ref={avatarRef}
          settings={settings}
          customData={customData}
          mood={avatarMood}
          videoFraming
          className="l-avatar-stage"
        />
        {/* Subtle top gradient for button contrast */}
        <div className="l-video-top-shade" aria-hidden="true" />

        {/* Top-left mode badge */}
        <div className="l-video-mode-pill" data-testid="convo-mode-pill">
          {sessionTitle}
        </div>

        {config.mode === 'unlimited' && (
          <label className="l-unlimited-topic-control" data-testid="unlimited-topic-control">
            <span>Talk about</span>
            <select
              value={unlimitedTopic}
              onChange={(e) => changeUnlimitedTopic(e.target.value)}
              aria-label="Change conversation topic"
              data-testid="unlimited-topic-select"
            >
              {UNLIMITED_TOPICS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        )}

        {/* Top-right round buttons — like Loora */}
        <div className="l-video-controls">
          <button
            type="button"
            className={`l-video-ctrl-btn${soundOn ? '' : ' muted'}`}
            onClick={toggleSound}
            aria-label={soundOn ? 'Mute Emma' : 'Unmute Emma'}
            title={soundOn ? 'Mute sound' : 'Turn sound on'}
            data-testid="toggle-sound"
          >
            {soundOn ? <LM.Speaker size={19} color="#fff" /> : <LM.SpeakerOff size={19} color="#fff" />}
          </button>
          <button
            type="button"
            className="l-video-ctrl-btn close"
            onClick={handleCloseLesson}
            aria-label="Close lesson"
            title="Close lesson"
            data-testid="close-conversation"
          >
            <LM.Close size={20} color="#fff" strokeWidth={2.2} />
          </button>
        </div>

        {/* Right-edge helper circle (like link button in Loora) */}
        <button
          type="button"
          className="l-video-helper-circle"
          onClick={() => setHelperOpen(true)}
          aria-label="Helpful phrases and ideas"
          title="Helpful phrases"
          data-testid="open-helper"
        >
          <LM.LinkIcon size={19} color="#fff" />
        </button>

        {/* Yellow progress bar at bottom of video */}
        <div className="l-video-progress-track" aria-hidden="true">
          <div className="l-video-progress-fill" style={{ width: `${progressPct}%` }} data-testid="lesson-progress-bar" />
        </div>
      </div>

      {/* Chat scroll area on cool off-white */}
      <div className="l-chat-area" ref={chatRef} data-testid="chat-area">
        {/* Subtle context strip */}
        {scenario && scCopy && (
          <div className="l-context-card">
            <div>
              <b>You:</b> {scCopy.roleUser}
            </div>
            <div>
              <b>Emma plays:</b> {scCopy.roleEmma}
            </div>
          </div>
        )}
        {article && (
          <div className="l-context-card l-article-context">
            <div className="l-article-context-title">{article.headline}</div>
            <button type="button" className="l-link-btn" onClick={() => setArticleModalOpen(true)} data-testid="reopen-article">
              Read the article again
            </button>
          </div>
        )}
        {config.mode === 'classic' && (
          <div className="l-classic-theme-chip">Today’s topic: {topic.title}</div>
        )}

        {messages.map((m) => {
          if (m.role === 'emma') {
            return (
              <div className="l-bubble-row emma" key={m.id} data-testid="emma-bubble">
                <div className="l-bubble emma">
                  <div className="l-bubble-text">{m.en}</div>
                </div>
                <div className="l-bubble-meta emma">
                  <button
                    type="button"
                    className="l-mini-action-btn"
                    onClick={() => speakEmma(m.en, m.audioUrl)}
                    aria-label="Listen to Emma"
                    title="Listen"
                    data-testid="listen-emma"
                  >
                    <LM.Speaker size={16} />
                  </button>
                  <button
                    type="button"
                    className="l-mini-action-btn"
                    onClick={() => savePhrase(m.en.length > 85 ? m.en.split(/(?<=[.!?])\s/)[0] : m.en, 'From Emma’s reply')}
                    aria-label="Save this phrase to vocabulary"
                    title="Save phrase"
                  >
                    <LM.Bookmark size={15} />
                  </button>
                </div>
              </div>
            );
          }

          const isCanonical = m.id === canonicalFbId;
          const hasFeedbackCard = m.fb.hasCorrections || (m.aiNotes && m.aiNotes.length > 0);

          return (
            <div className="l-user-block" key={m.id} data-testid="user-turn">
              <div className="l-bubble-row user">
                <div className="l-bubble user" data-testid="user-bubble">
                  <div className="l-bubble-text">{highlightText(m.en, m.fb.spans)}</div>
                </div>
              </div>

              {m.fb.hasCorrections && (
                <div className="l-bubble-row correction">
                  <button
                    type="button"
                    className="l-correction-bubble"
                    onClick={() => {
                      const el = document.getElementById(`fb-card-${m.id}`);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    data-testid="correction-bubble"
                  >
                    <div className="l-corr-intro">{"It's better to say:"}</div>
                    <div className="l-corr-main">{m.fb.better}</div>
                    <div className="l-corr-icons" onClick={(e) => e.stopPropagation()}>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={() => onSpeak(m.fb.better)}
                        aria-label="Listen to correction"
                        title="Listen to correction"
                      >
                        <LM.Speaker size={16} color="rgba(255,255,255,0.92)" />
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={() => saveTakeaway(m.fb.better, m.fb.summaryLine)}
                        aria-label="Save takeaway"
                        title="Save to takeaways"
                      >
                        {savedTakeawaySet.has(m.fb.better.trim().toLowerCase()) ? (
                          <LM.BookmarkFilled size={16} color="#ffffff" />
                        ) : (
                          <LM.Bookmark size={16} color="rgba(255,255,255,0.92)" />
                        )}
                      </span>
                    </div>
                  </button>
                </div>
              )}

              {hasFeedbackCard && (
                <div className="l-inline-feedback-wrap" id={`fb-card-${m.id}`}>
                  <LessonFeedbackCard
                    feedback={m.fb}
                    extraNotes={m.aiNotes}
                    settingsRef={settingsRef}
                    onSpeak={onSpeak}
                    onStopSpeak={stopSpeech}
                    onUseBetter={(txt) => void submitUserText(txt, { recorded: false })}
                    onSavePhrase={(en, note) => savePhrase(en, note)}
                    savedSet={savedSet}
                    canonical={isCanonical}
                  />
                </div>
              )}
            </div>
          );
        })}

        {isThinking && (
          <div className="l-bubble-row emma" data-testid="emma-thinking">
            <div className="l-bubble emma l-thinking-bubble" aria-label="Emma is thinking">
              <span className="l-dot" />
              <span className="l-dot" />
              <span className="l-dot" />
            </div>
          </div>
        )}
        <div style={{ height: 8 }} />
      </div>

      {/* Bottom mic dock — Loora style */}
      <div className="l-bottom-dock">
        {aiNote && (
          <div className="l-dock-note" role="status">
            <span>{aiNote}</span>
            <button type="button" className="l-link-btn" onClick={onOpenSettings}>
              Check key
            </button>
            <button type="button" className="l-plain-icon-btn sm" onClick={() => setAiNote('')} aria-label="Dismiss message">
              <LM.Close size={14} />
            </button>
          </div>
        )}

        {(showLiveText && (mic.status === 'recording' || isSpeaking || mic.interim)) && (
          <div className="l-live-pill-row" data-testid="wave-pill-row">
            <div className={`l-blue-wave-pill${mic.status === 'recording' ? ' listening' : ''}`} data-testid="blue-wave-pill">
              <span className="l-wbar w1" />
              <span className="l-wbar w2" />
              <span className="l-wbar w3" />
              <span className="l-wbar w4" />
            </div>
            <div className="l-live-status-text">
              {mic.status === 'recording'
                ? mic.interim || 'Listening… tap the blue mic to finish'
                : isSpeaking
                  ? 'Emma is speaking…'
                  : 'Getting ready…'}
            </div>
          </div>
        )}

        {mic.error && (
          <div className="l-dock-err" role="alert" data-testid="mic-error">
            {mic.error}
          </div>
        )}
        {mic.info && !mic.error && <div className="l-dock-info">{mic.info}</div>}
        {nudge && <div className="l-dock-info" role="status" data-testid="english-nudge">{nudge}</div>}
        {mic.status === 'transcribing' && (
          <div className="l-dock-status">Transcribing your voice locally{mic.whisperPct !== null ? ` · model ${mic.whisperPct}%` : '…'}</div>
        )}

        {showTextBar && (
          <div className="l-text-composer" data-testid="text-composer">
            {starters && starters.length > 0 && !draft && (
              <div className="l-starter-chips">
                {starters.slice(0, 3).map((s, i) => (
                  <button key={i} type="button" className="l-starter-chip" onClick={() => setDraft(s)} data-testid="starter-chip">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="l-text-input-row">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sendDraft();
                }}
                placeholder="Type in English or tap the mic…"
                className="l-text-input"
                data-testid="chat-input"
                aria-label="Type your reply in English"
              />
              <button
                type="button"
                className="l-send-btn"
                onClick={sendDraft}
                disabled={!draft.trim() || isThinking}
                aria-label="Send message"
                data-testid="chat-send"
              >
                <LM.Send size={20} color="#fff" />
              </button>
            </div>
          </div>
        )}

        <div className="l-mic-dock-row">
          <button
            type="button"
            className={`l-blue-bubble-btn${showLiveText ? ' on' : ''}`}
            onClick={() => setShowLiveText((v) => !v)}
            aria-label="Toggle live speech bars"
            title="Toggle live speech bars"
            data-testid="toggle-wave-button"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 5.5C3 4.1 4.1 3 5.5 3h13C19.9 3 21 4.1 21 5.5v9c0 1.4-1.1 2.5-2.5 2.5H8l-5 4V5.5Z" fill="#2354F5" />
              <rect x="7" y="8" width="2.4" height="5.5" rx="1.2" fill="#fff" />
              <rect x="10.8" y="6.5" width="2.4" height="8.5" rx="1.2" fill="#fff" />
              <rect x="14.6" y="8.5" width="2.4" height="4.5" rx="1.2" fill="#fff" />
            </svg>
          </button>

          <button
            type="button"
            className={`l-side-dock-btn${showTextBar ? ' active' : ''}`}
            onClick={() => {
              setShowText((v) => !v);
            }}
            aria-label="Type instead of speaking"
            title="Type instead"
            data-testid="toggle-keyboard"
          >
            <LM.Keyboard size={22} />
          </button>

          {/* Big round white mic button — center of Loora dock */}
          <button
            type="button"
            className={`l-big-mic${mic.status === 'recording' ? ' recording' : ''}${mic.status === 'transcribing' ? ' busy' : ''}`}
            onClick={toggleMic}
            disabled={mic.status === 'transcribing'}
            aria-label={mic.status === 'recording' ? 'Stop recording' : 'Start speaking'}
            title={mic.status === 'recording' ? 'Tap to finish speaking' : 'Tap and speak English'}
            data-testid="mic-button"
          >
            {mic.status === 'transcribing' ? (
              <span className="l-spinner" aria-hidden="true" />
            ) : mic.status === 'recording' ? (
              <LM.Stop size={26} color="#ffffff" />
            ) : (
              <LM.Mic size={29} color="#14181F" strokeWidth={2} />
            )}
          </button>

          <button
            type="button"
            className="l-side-dock-btn"
            onClick={() => {
              if (lastEmmaMsg) speakEmma(lastEmmaMsg.en, lastEmmaMsg.audioUrl);
            }}
            disabled={!lastEmmaMsg}
            aria-label="Repeat Emma's last reply"
            title="Repeat last reply"
            data-testid="replay-emma"
          >
            <LM.Repeat size={21} />
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="l-toast" role="status" data-testid="toast">
          {toast}
        </div>
      )}

      {/* Helpful phrases sheet */}
      {helperOpen && (
        <div className="l-sheet-backdrop" onClick={() => setHelperOpen(false)} role="presentation">
          <div className="l-sheet" role="dialog" aria-modal="true" aria-label="Helpful phrases" onClick={(e) => e.stopPropagation()} data-testid="helper-sheet">
            <div className="l-sheet-handle" />
            <div className="l-sheet-header">
              <h3>Helpful phrases</h3>
              <button type="button" className="l-plain-icon-btn" onClick={() => setHelperOpen(false)} aria-label="Close helper">
                <LM.Close size={22} />
              </button>
            </div>
            <p className="l-sheet-sub">
              Tap <b>Use</b> to add a phrase to your answer, or tap the speaker to hear Emma say it.
            </p>

            {scenario && (
              <>
                {scenario.starters.length > 0 && (
                  <div className="l-helper-section">
                    <div className="l-helper-sec-title">Starters for your next reply</div>
                    {scenario.starters.map((st, i) => (
                      <div className="l-helper-item" key={`st-${i}`}>
                        <div className="l-helper-text">{st}</div>
                        <div className="l-helper-actions">
                          <button type="button" className="l-mini-action-btn" onClick={() => onSpeak(st)} aria-label={`Listen to ${st}`}>
                            <LM.Speaker size={18} />
                          </button>
                          <button
                            type="button"
                            className="l-pill-mini"
                            onClick={() => {
                              setDraft(st);
                              setShowText(true);
                              setHelperOpen(false);
                            }}
                          >
                            Use
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="l-helper-section">
                  <div className="l-helper-sec-title">Business phrases for this scene</div>
                  {scenario.usefulPhrases.map((p, i) => (
                    <div className="l-helper-item" key={`up-${i}`}>
                      <div className="l-helper-text">{p.en}</div>
                      <div className="l-helper-actions">
                        <button type="button" className="l-mini-action-btn" onClick={() => onSpeak(p.en)} aria-label={`Listen to phrase ${i + 1}`}>
                          <LM.Speaker size={18} />
                        </button>
                        <button
                          type="button"
                          className="l-mini-action-btn"
                          onClick={() => savePhrase(p.en, `${scCopy?.shortTitle || 'Business'} phrase`)}
                          aria-label="Save phrase"
                        >
                          <LM.Bookmark size={17} />
                        </button>
                        <button
                          type="button"
                          className="l-pill-mini"
                          onClick={() => {
                            setDraft(p.en);
                            setShowText(true);
                            setHelperOpen(false);
                          }}
                        >
                          Use
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {scenario.modelAudio && RECORDED_MODEL_IDS.includes(scenario.id) && (
                  <div className="l-helper-section">
                    <div className="l-helper-sec-title">Model answer from Emma</div>
                    <div className="l-model-answer-box">
                      <div className="l-model-text">{scenario.modelEn}</div>
                      <div className="l-fb-btn-row">
                        <button
                          type="button"
                          className="l-btn-soft-blue"
                          onClick={() => {
                            if (soundOnRef.current) speak(scenario.modelEn, { audioUrl: scenario.modelAudio, tag: 'model-answer' });
                          }}
                          data-testid="play-model-answer"
                        >
                          <LM.Speaker size={17} /> Listen to model
                        </button>
                        <button
                          type="button"
                          className="l-btn-outline"
                          onClick={() => {
                            setDraft(scenario.modelEn);
                            setShowText(true);
                            setHelperOpen(false);
                          }}
                        >
                          Use as my answer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {article && (
              <>
                <div className="l-helper-section">
                  <div className="l-helper-sec-title">Key takeaways from the article</div>
                  {article.takeaways.map((t, i) => (
                    <div className="l-helper-item" key={`at-${i}`}>
                      <div className="l-helper-text">
                        {t.en}
                        <div className="l-helper-note">{t.note}</div>
                      </div>
                      <div className="l-helper-actions">
                        <button type="button" className="l-mini-action-btn" onClick={() => onSpeak(t.en)} aria-label={`Listen ${i}`}>
                          <LM.Speaker size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="l-helper-section">
                  <div className="l-helper-sec-title">Vocabulary from the article</div>
                  {article.vocab.map((v, i) => (
                    <div className="l-helper-item" key={`av-${i}`}>
                      <div className="l-helper-text">
                        <b>{v.word}</b> — {v.meaning}
                      </div>
                      <div className="l-helper-actions">
                        <button type="button" className="l-mini-action-btn" onClick={() => onSpeak(v.word)} aria-label={`Listen to ${v.word}`}>
                          <LM.Speaker size={18} />
                        </button>
                        <button
                          type="button"
                          className="l-mini-action-btn"
                          onClick={() => savePhrase(v.word, v.meaning)}
                          aria-label={`Save ${v.word}`}
                        >
                          <LM.Bookmark size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {!scenario && !article && (
              <div className="l-helper-section">
                <div className="l-helper-sec-title">Easy conversation builders</div>
                {['In my experience, …', 'What I like about it is …', 'On the other hand, …', 'Let me give you an example: …', 'What do you think about that?'].map((st, i) => (
                  <div className="l-helper-item" key={i}>
                    <div className="l-helper-text">{st}</div>
                    <div className="l-helper-actions">
                      <button type="button" className="l-mini-action-btn" onClick={() => onSpeak(st)} aria-label={`Listen builder ${i}`}>
                        <LM.Speaker size={18} />
                      </button>
                      <button
                        type="button"
                        className="l-pill-mini"
                        onClick={() => {
                          setDraft(st);
                          setShowText(true);
                          setHelperOpen(false);
                        }}
                      >
                        Use
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Article re-read modal */}
      {articleModalOpen && article && (
        <div className="l-sheet-backdrop" onClick={() => setArticleModalOpen(false)} role="presentation">
          <div className="l-sheet tall" role="dialog" aria-modal="true" aria-label={article.headline} onClick={(e) => e.stopPropagation()}>
            <div className="l-sheet-handle" />
            <div className="l-sheet-header">
              <h3 style={{ fontSize: 18 }}>{article.headline}</h3>
              <button type="button" className="l-plain-icon-btn" onClick={() => setArticleModalOpen(false)} aria-label="Close article">
                <LM.Close size={22} />
              </button>
            </div>
            <div className="l-article-body-scroll">
              {article.paragraphs.map((p, i) => (
                <p key={i} className="l-article-p">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
