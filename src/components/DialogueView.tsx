import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnswerEvaluation, Scenario, UserProgress, UserSettings } from '../types';
import type { AvatarViewHandle } from '../avatar/AvatarView';
import { CoachAvatar } from './CoachAvatar';
import { Modal } from './Modal';
import { useEmmaSpeech } from '../hooks/useEmmaSpeech';
import { type CustomAvatarData } from '../customAvatar';
import { SCENARIOS, RECORDED_MODEL_IDS, STUDIO_SHADOWING_STARTERS } from '../data/scenarios';
import { evaluateScenarioAnswer, evaluateShadowing } from '../ai/evaluator';
import { generateRoleplayReply } from '../ai/roleplay';
import { generateAiRoleplayReply } from '../ai/openaiClient';
import { countWords } from '../ai/grammar';
import { hasOpenAIKey } from '../ai/openaiClient';
import { MicRecorder, type RecordingResult } from '../speech/recorder';
import { whisperClient } from '../speech/whisperClient';
import { isBrowserSpeechLikelyUsable, startLiveRecognition } from '../speech/recognition';
import { isIOSDevice } from '../speech/tts';
import { primeSpeechAndAudio } from '../speech/tts';
import { studioPlayer } from '../speech/studioAudio';
import { touchActivity, addPhrase } from '../store';
import {
  BookIcon,
  CheckIcon,
  CloseIcon,
  KeyboardIcon,
  LockIcon,
  MicIcon,
  RefreshIcon,
  SendIcon,
  SparkleIcon,
  StarIcon,
  StopIcon,
  VolumeIcon,
} from './icons';

interface ChatMsg {
  id: string;
  role: 'emma' | 'user';
  en: string;
  ru?: string;
  audioUrl?: string;
  tipRu?: string;
  evaluation?: AnswerEvaluation;
  aiFallback?: boolean;
}

interface Props {
  settings: UserSettings;
  onSettingsChange: (patch: Partial<UserSettings>) => void;
  customData: CustomAvatarData | null;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  openSettings: () => void;
  active: boolean;
  onOpenPhrasebook: () => void;
}

type VoiceInputMethod = 'mic' | 'keyboard';
type MicState = 'idle' | 'recording' | 'transcribing';
type LiveKind = 'whisper' | 'browser' | null;

const uid = () => `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function DialogueView({
  settings,
  onSettingsChange,
  customData,
  progress,
  setProgress,
  openSettings,
  active,
  onOpenPhrasebook,
}: Props) {
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const avatarRef = useRef<AvatarViewHandle | null>(null);
  const { isSpeaking, speakingTag, speak, stop: stopSpeaking } = useEmmaSpeech({ settingsRef, avatarRef });

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario: Scenario = SCENARIOS[scenarioIdx];

  const [mode, setMode] = useState<'roleplay' | 'shadow'>('roleplay');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>(() =>
    SCENARIOS[0]
      ? [
          {
            id: 'init-emma',
            role: 'emma',
            en: SCENARIOS[0].promptEn,
            ru: SCENARIOS[0].promptRu,
            audioUrl: SCENARIOS[0].promptAudio,
          },
        ]
      : [],
  );
  const [draft, setDraft] = useState('');
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const [micState, setMicState] = useState<MicState>('idle');
  const [liveKind, setLiveKind] = useState<LiveKind>(null);
  const [recSeconds, setRecSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [whisperPct, setWhisperPct] = useState<number | null>(null);
  const [whisperBusyFile, setWhisperBusyFile] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [micError, setMicError] = useState('');
  const [infoNote, setInfoNote] = useState('');
  const [lastInputMethod, setLastInputMethod] = useState<VoiceInputMethod>('mic');

  const [showModel, setShowModel] = useState(false);
  const [phrasesOpen, setPhrasesOpen] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(true);
  const [sessionDone, setSessionDone] = useState(false);
  const [savedToast, setSavedToast] = useState('');

  // Shadowing state
  const shadowPhrases = useMemo(() => {
    const fromScenario = scenario.usefulPhrases.map((p) => ({ en: p.en, ru: p.ru }));
    return [...fromScenario, ...STUDIO_SHADOWING_STARTERS.slice(0, 4)];
  }, [scenario]);
  const [shadowIdx, setShadowIdx] = useState(0);
  const currentShadow = shadowPhrases[shadowIdx % shadowPhrases.length] || STUDIO_SHADOWING_STARTERS[0];
  const [shadowResult, setShadowResult] = useState<ReturnType<typeof evaluateShadowing> | null>(null);

  // Refs for async callbacks
  const recorderRef = useRef<MicRecorder | null>(null);
  const liveHandleRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const liveAccumRef = useRef('');
  const scenarioRef = useRef(scenario);
  scenarioRef.current = scenario;
  const turnRef = useRef({ turnIndex: 0, used: [] as number[], completed: false });
  const isThinkingRef = useRef(false);
  isThinkingRef.current = isThinking;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const currentShadowRef = useRef(currentShadow);
  currentShadowRef.current = currentShadow;

  const busy = micState !== 'idle' || isThinking;

  // Whisper progress listener
  useEffect(() => {
    const unsub = whisperClient.onProgress((pct, file) => {
      if (pct === -1) {
        if (file) setWhisperBusyFile('');
        return;
      }
      setWhisperPct(pct);
      setWhisperBusyFile(file || '');
    });
    return () => {
      unsub();
    };
  }, []);

  // Recording elapsed timer
  useEffect(() => {
    if (micState !== 'recording') return;
    setRecSeconds(0);
    const start = Date.now();
    const id = setInterval(() => {
      setRecSeconds(Math.floor((Date.now() - start) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [micState]);

  const cancelRecording = useCallback(() => {
    if (recorderRef.current?.isRecording) {
      recorderRef.current.cancel().catch(() => {});
    }
    if (liveHandleRef.current) {
      try {
        liveHandleRef.current.abort();
      } catch {
        // ignore
      }
      liveHandleRef.current = null;
    }
    setMicState('idle');
    setLiveKind(null);
    setLevel(0);
  }, []);

  // Leave tab -> stop speech & mic cleanly (strict separation between voice and text modes)
  useEffect(() => {
    if (!active) {
      stopSpeaking();
      cancelRecording();
    }
  }, [active, cancelRecording, stopSpeaking]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recorderRef.current?.isRecording) recorderRef.current.cancel().catch(() => {});
      liveHandleRef.current?.abort();
    };
  }, [stopSpeaking]);

  const startWhisperRecording = useCallback(async () => {
    setMicError('');
    setInfoNote('');
    if (!recorderRef.current) recorderRef.current = new MicRecorder();
    const rec = recorderRef.current;
    if (rec.isRecording) return;

    // Prepare Whisper model in parallel while user is speaking (saves wait time!)
    whisperClient.init().catch(() => {});

    try {
      await rec.start({
        onLevel: (lv) => setLevel(lv),
        maxSeconds: 60,
        onAutoStop: (res) => {
          void handleWhisperResultRef.current(res);
        },
      });
      setLiveKind('whisper');
      setMicState('recording');
      setLastInputMethod('mic');
    } catch (e) {
      setMicState('idle');
      setLiveKind(null);
      setMicError((e as Error).message || 'Не удалось включить микрофон. Попробуйте печатать ответ с клавиатуры.');
    }
  }, []);

  const runWhisperTranscribe = useCallback(async (res: RecordingResult, fromShadow: boolean) => {
    setMicState('transcribing');
    setMicError('');
    try {
      const text = await whisperClient.transcribe(res.samples16k);
      const clean = (text || '').trim();
      if (!clean) {
        setMicError('Речь не расслышана — попробуйте говорить чуть громче и ближе к микрофону (или напишите ответ ниже).');
      } else {
        draftRef.current = clean;
        setDraft(clean);
        setLastInputMethod('mic');
        if (fromShadow || modeRef.current === 'shadow') {
          runShadowGrade(clean);
        }
      }
    } catch (e) {
      setMicError('Ошибка локального распознавания: ' + ((e as Error).message || '') + '. Можно ответить с клавиатуры.');
    } finally {
      setMicState('idle');
      setLiveKind(null);
      setWhisperPct(null);
      setWhisperBusyFile('');
      setLevel(0);
    }
  }, []);

  const handleWhisperResultRef = useRef<(res: RecordingResult) => Promise<void>>(async () => {});
  handleWhisperResultRef.current = (res) => runWhisperTranscribe(res, modeRef.current === 'shadow');

  const stopWhisperRecording = useCallback(async () => {
    const rec = recorderRef.current;
    if (!rec || !rec.isRecording) {
      setMicState('idle');
      return;
    }
    setMicState('transcribing');
    setLevel(0);
    try {
      const res = await rec.stop();
      await runWhisperTranscribe(res, modeRef.current === 'shadow');
    } catch (e) {
      setMicState('idle');
      setLiveKind(null);
      setMicError('Не удалось обработать запись. Попробуйте ещё раз или напишите ответ.');
    }
  }, [runWhisperTranscribe]);

  const startBrowserRecognition = useCallback((forShadow: boolean): boolean => {
    const startDraft = '';
    liveAccumRef.current = startDraft;
    let gotAny = false;
    const handle = startLiveRecognition({
      maxSeconds: 60,
      lang: 'en-US',
      onStart: () => {
        setMicState('recording');
        setLiveKind('browser');
      },
      onUpdate: (full) => {
        gotAny = true;
        draftRef.current = full;
        setDraft(full);
      },
      onEnd: (finalText, reason) => {
        liveHandleRef.current = null;
        setMicState('idle');
        setLiveKind(null);
        if (reason === 'start-timeout' && !gotAny) {
          // Browser speech service didn't start in time -> use local Whisper instead
          setInfoNote('Браузерный сервис речи не ответил — включаем локальный Whisper (работает прямо на устройстве).');
          startWhisperRecording();
          return;
        }
        if (finalText.trim()) {
          draftRef.current = finalText.trim();
          setDraft(finalText.trim());
          setLastInputMethod('mic');
          if (forShadow) runShadowGrade(finalText.trim());
        }
      },
      onFatalError: (msg, code) => {
        liveHandleRef.current = null;
        setMicState('idle');
        setLiveKind(null);
        if (code === 'network' && settingsRef.current.micMode === 'auto') {
          setInfoNote('Облачное распознавание браузера недоступно — переключаемся на локальный Whisper.');
          startWhisperRecording();
        } else {
          setMicError(msg);
        }
      },
    });
    liveHandleRef.current = handle;
    setMicState('recording');
    setLiveKind('browser');
    setLastInputMethod('mic');
    return true;
  }, [startWhisperRecording]);

  const handleMicPress = () => {
    if (micState === 'recording') {
      if (liveKind === 'whisper') {
        void stopWhisperRecording();
      } else {
        liveHandleRef.current?.stop();
      }
      return;
    }
    if (micState === 'transcribing' || isThinking) return;
    // Unlock audio inside the user tap (essential for iOS / PWA)
    studioPlayer.unlock();
    primeSpeechAndAudio();
    stopSpeaking();
    setMicError('');
    setInfoNote('');
    setShadowResult(null);

    if (settings.micMode === 'keyboard') {
      setInfoNote('Режим клавиатуры включён — напишите ответ в поле ниже. Сменить способ ввода можно в Настройках.');
      document.getElementById('reply-textarea')?.focus();
      return;
    }

    const useLocalWhisper = settings.micMode === 'whisper' || isIOSDevice() || !isBrowserSpeechLikelyUsable();
    if (useLocalWhisper) {
      void startWhisperRecording();
    } else {
      startBrowserRecognition(mode === 'shadow');
    }
  };

  const runShadowGrade = (spoken: string) => {
    const target = currentShadowRef.current.en;
    const res = evaluateShadowing(spoken, target);
    setShadowResult(res);
    setProgress((p) => touchActivity({ ...p, shadowingAttempts: (p.shadowingAttempts || 0) + 1 }, 3, Math.max(5, Math.round(res.score / 5))));
  };

  const resetRoleplay = useCallback(
    (idx: number, autoPlay = false) => {
      stopSpeaking();
      cancelRecording();
      const s = SCENARIOS[idx];
      setScenarioIdx(idx);
      scenarioRef.current = s;
      turnRef.current = { turnIndex: 0, used: [], completed: false };
      setMessages([
        {
          id: uid(),
          role: 'emma',
          en: s.promptEn,
          ru: s.promptRu,
          audioUrl: s.promptAudio,
        },
      ]);
      setDraft('');
      draftRef.current = '';
      setSessionDone(false);
      setShowModel(false);
      setHintsOpen(true);
      setShadowResult(null);
      setShadowIdx(0);
      setMicError('');
      setInfoNote('');
      if (autoPlay) {
        speak(s.promptEn, { audioUrl: s.promptAudio, tag: 'emma-intro' });
      }
    },
    [cancelRecording, speak, stopSpeaking],
  );

  const sendAnswer = async () => {
    const text = draft.trim();
    if (!text || isThinking || micState !== 'idle') return;
    stopSpeaking();
    cancelRecording();
    const s = scenarioRef.current;
    const sc = scenarioRef.current;

    const userMsg: ChatMsg = { id: uid(), role: 'user', en: text };
    setMessages((prev) => [...prev, { ...userMsg, evaluation: undefined }]);
    setDraft('');
    draftRef.current = '';

    const evaluation = evaluateScenarioAnswer(text, s);
    setMessages((prev) => prev.map((m) => (m.id === userMsg.id ? { ...m, evaluation } : m)));

    const viaVoice = lastInputMethod === 'mic';
    setProgress((p) => {
      const stats = { ...(p.skillStats || {}) };
      evaluation.subscores.forEach((sub) => {
        const prev = stats[sub.label] || { sum: 0, count: 0 };
        stats[sub.label] = { sum: prev.sum + (sub.value / sub.max) * 100, count: prev.count + 1 };
      });
      return touchActivity(
        {
          ...p,
          spokenAnswers: p.spokenAnswers + (viaVoice ? 1 : 0),
          wordsSpoken: p.wordsSpoken + countWords(text),
          skillStats: stats,
        },
        4,
        Math.max(10, Math.round(evaluation.total / 5)),
      );
    });

    setIsThinkingSafe(true);

    let replyEn = '';
    let replyRu = '';
    let tipRu = '';
    let usedIdx = turnRef.current.turnIndex % Math.max(1, sc.followUps.length);
    let aiFallback = false;

    const history = [...messages.map((m) => ({ role: (m.role === 'emma' ? 'assistant' : 'user') as 'assistant' | 'user', content: m.en })), { role: 'user' as const, content: text }];

    if (settingsRef.current.openaiChatEnabled && hasOpenAIKey()) {
      try {
        const ai = await generateAiRoleplayReply({
          scenario: s,
          userText: text,
          history: history.slice(-10),
          levelLabel: s.level,
          settings: settingsRef.current,
        });
        replyEn = ai.en;
        replyRu = ai.ru;
        tipRu = 'Ответ сгенерирован вашим OpenAI ключом в живом разговорном режиме.';
        turnRef.current.used.push(turnRef.current.turnIndex % Math.max(1, sc.followUps.length));
        turnRef.current.turnIndex += 1;
      } catch (err) {
        aiFallback = true;
        const local = generateRoleplayReply(text, s, turnRef.current.turnIndex, turnRef.current.used);
        replyEn = local.replyEn;
        replyRu = local.replyRu;
        tipRu = local.tipRu;
        usedIdx = local.usedFollowUpIndex;
        turnRef.current.used.push(usedIdx);
        turnRef.current.turnIndex += 1;
        setInfoNote('OpenAI сейчас не ответил — Эмма продолжила диалог на встроенном локальном движке.');
      }
    } else {
      // Small natural pause so learner sees Emma thinking, then speaks
      await new Promise((r) => setTimeout(r, 850));
      const isWrapTurn = turnRef.current.turnIndex >= sc.followUps.length;
      const local = generateRoleplayReply(text, s, turnRef.current.turnIndex, turnRef.current.used);
      replyEn = local.replyEn;
      replyRu = local.replyRu;
      tipRu = isWrapTurn ? 'Ситуация логически завершена! Вы можете начать заново или выбрать следующую бизнес-тему.' : local.tipRu;
      usedIdx = local.usedFollowUpIndex;
      if (!turnRef.current.used.includes(usedIdx)) turnRef.current.used.push(usedIdx);
      turnRef.current.turnIndex += 1;
    }

    // Make sure OpenAI reply also wraps up politely after scenario's follow-ups are covered
    const coveredAll = turnRef.current.used.length >= sc.followUps.length || turnRef.current.turnIndex > sc.followUps.length;
    const emmaMsgId = uid();
    const willComplete = turnRef.current.turnIndex > sc.followUps.length || coveredAll;

    const emmaMsg: ChatMsg = {
      id: emmaMsgId,
      role: 'emma',
      en: replyEn,
      ru: replyRu,
      tipRu: settingsRef.current.interfaceHintsEn ? tipRu : undefined,
      aiFallback,
    };
    setMessages((prev) => [...prev, emmaMsg]);
    setIsThinkingSafe(false);

    if (willComplete && !turnRef.current.completed) {
      turnRef.current.completed = true;
      setSessionDone(true);
      setProgress((p) => {
        const already = (p.completedScenarios || []).includes(s.id);
        return touchActivity(
          {
            ...p,
            studioSessionsCompleted: p.studioSessionsCompleted + (already ? 0 : 1),
            completedScenarios: already ? p.completedScenarios : [...(p.completedScenarios || []), s.id],
          },
          5,
          already ? 15 : 45,
        );
      });
    }

    speak(replyEn, { tag: emmaMsgId });
  };

  const setIsThinkingSafe = (v: boolean) => {
    isThinkingRef.current = v;
    setIsThinking(v);
  };

  const finishScenarioEarly = () => {
    stopSpeaking();
    const s = scenarioRef.current;
    const wrapEn = "That's a great place to pause today — thank you for your thoughtful answers and good energy. Let's continue next time!";
    const wrapRu = 'На этом давайте сегодня сделаем паузу — спасибо за обдуманные ответы и отличный настрой! Продолжим в следующий раз.';
    const id = uid();
    setMessages((prev) => [...prev, { id, role: 'emma', en: wrapEn, ru: wrapRu }]);
    if (!turnRef.current.completed) {
      turnRef.current.completed = true;
      setSessionDone(true);
      setProgress((p) => {
        const already = (p.completedScenarios || []).includes(s.id);
        return touchActivity(
          {
            ...p,
            studioSessionsCompleted: p.studioSessionsCompleted + (already ? 0 : 1),
            completedScenarios: already ? (p.completedScenarios || []) : [...(p.completedScenarios || []), s.id],
          },
          4,
          already ? 15 : 40,
        );
      });
    }
    speak(wrapEn, { tag: id });
  };

  const savePhrase = (en: string, ru?: string, source?: string) => {
    setProgress((p) => {
      const { next, added } = addPhrase(p, { en, ru: ru || 'Личная фраза для бизнес-разговора', source });
      return next;
    });
    setSavedToast('✓ Фраза добавлена в «Мои фразы»');
    setTimeout(() => setSavedToast(''), 2200);
  };

  const lastEmma = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'emma') return messages[i];
    }
    return messages[0];
  }, [messages]);

  const avatarMood = micState === 'recording' ? 'listening' : isThinking || micState === 'transcribing' ? 'thinking' : isSpeaking ? 'speaking' : 'idle';
  const moodLabel = avatarMood === 'listening' ? '🎙 Эмма слушает вас' : avatarMood === 'thinking' ? '💭 Эмма думает…' : avatarMood === 'speaking' ? '🔊 Эмма говорит' : '● Онлайн, готова к разговору';
  const followUpTotal = scenario.followUps.length;
  const stepsDone = Math.min(followUpTotal, turnRef.current.used.length);
  void stepsDone;
  const userTurnCount = messages.filter((m) => m.role === 'user').length;
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');

  const scenarioCompleted = (p: UserProgress, id: string) => (p.completedScenarios || []).includes(id);

  return (
    <div className="dialogue-view">
      {savedToast && <div className="toast-pill">{savedToast}</div>}

      <div className="mode-strip card-soft">
        <div className="seg-tabs compact">
          <button
            type="button"
            className={`seg-tab${mode === 'roleplay' ? ' active' : ''}`}
            onClick={() => {
              setMode('roleplay');
              setDraft('');
              setShadowResult(null);
              setMicError('');
            }}
          >
            💬 Живой диалог
          </button>
          <button
            type="button"
            className={`seg-tab${mode === 'shadow' ? ' active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setMode('shadow');
              setDraft('');
              setShadowResult(null);
              setMicError('');
            }}
          >
            🎧 Повторение за Эммой
          </button>
        </div>
      </div>

      <div className="dialogue-grid">
        {/* LEFT: Avatar stage + scenario card */}
        <div className="dialogue-left">
          <div className="emma-stage-card">
            <div className="emma-stage-top">
              <div>
                <div className="emma-name">Emma</div>
                <div className="emma-role-sub">
                  {mode === 'shadow'
                    ? 'Тренировка произношения'
                    : `Ваша собеседница: ${scenario.roleEmmaRu.toLowerCase()}`}
                </div>
              </div>
              <div className={`mood-badge ${avatarMood}`}>{moodLabel}</div>
            </div>

            <div className="emma-portrait-frame" data-testid="emma-avatar-stage">
              <CoachAvatar ref={avatarRef} settings={settings} customData={customData} mood={avatarMood} />
            </div>

            <div className="scenario-bar">
              <div className="scenario-bar-info">
                <span className="chip-level">{scenario.level}</span>
                <strong>{scenario.titleRu}</strong>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPickerOpen(true)}>
                10 ситуаций ▾
              </button>
            </div>
          </div>

          {mode === 'roleplay' && (
            <div className="card-soft context-card">
              <div className="context-meta">
                <span>Роль Эммы: <strong>{scenario.roleEmmaRu}</strong></span>
                <span>Ваша роль: <strong>{scenario.roleUserRu}</strong></span>
              </div>
              <p className="context-ru">{scenario.contextRu}</p>
              <div className="progress-inline-row">
                <span className="muted-sm">
                  Реплика {Math.min(followUpTotal + 1, userTurnCount + 1)} из {followUpTotal + 1}
                  {(progress.completedScenarios || []).includes(scenario.id) ? ' · ✓ пройдено раньше' : ''}
                </span>
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => resetRoleplay(scenarioIdx, false)}>
                  <RefreshIcon size={13} /> Сначала
                </button>
              </div>
              <div className="thin-progress">
                <div
                  className="thin-progress-fill"
                  style={{ width: `${Math.min(100, Math.round((userTurnCount / Math.max(1, followUpTotal + 1)) * 100))}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Conversation OR Shadowing + always available composer */}
        <div className="dialogue-right">
          {mode === 'roleplay' ? (
            <>
              {/* Current Emma line (always visible above composer for immediate context) */}
              {lastEmma && (
                <div className="emma-current-bubble">
                  <div className="bubble-head">
                    <span className="bubble-author">Emma говорит вам</span>
                    <div className="bubble-actions">
                      <button
                        type="button"
                        className="chip-btn"
                        onClick={() => {
                          if (speakingTag === lastEmma.id || isSpeaking) stopSpeaking();
                          else speak(lastEmma.en, { audioUrl: lastEmma.audioUrl, tag: lastEmma.id });
                        }}
                      >
                        <VolumeIcon size={14} /> {isSpeaking && speakingTag === lastEmma.id ? 'Стоп' : lastEmma.audioUrl ? 'Слушать запись' : 'Прослушать'}
                      </button>
                    </div>
                  </div>
                  {settings.hideSubtitleWhileSpeaking && isSpeaking && (speakingTag === lastEmma.id || speakingTag === 'emma-intro') ? (
                    <div className="subtitle-hidden-box">
                      <span className="sound-wave"><i /><i /><i /><i /><i /></span>
                      Слушайте Эмму — текст откроется после фразы
                    </div>
                  ) : (
                    <p className="bubble-en">{lastEmma.en}</p>
                  )}
                  {settings.showTranslations && lastEmma.ru && !(settings.hideSubtitleWhileSpeaking && isSpeaking && (speakingTag === lastEmma.id || speakingTag === 'emma-intro')) && (
                    <p className="bubble-ru">{lastEmma.ru}</p>
                  )}
                  {lastEmma.tipRu && <div className="tip-inline">💡 {lastEmma.tipRu}</div>}
                  {!lastEmma.audioUrl && settings.showTranslations === false && lastEmma.ru && (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => onSettingsChange({ showTranslations: true })}
                    >
                      Показать перевод
                    </button>
                  )}
                </div>
              )}

              {/* Hints & starters for current question */}
              <div className="hints-card card-soft">
                <button type="button" className="collapse-head" onClick={() => setHintsOpen((v) => !v)}>
                  <span>💡 Опоры для ответа (что сказать и с чего начать)</span>
                  <span className="chev">{hintsOpen ? '▲' : '▼'}</span>
                </button>
                {hintsOpen && (
                  <div className="hints-body">
                    <div className="goal-chips">
                      {scenario.expectedPoints.map((p, i) => (
                        <span key={i} className={`goal-chip${lastUserMsg?.evaluation?.coveredPoints[i] ? ' done' : ''}`}>
                          {p.labelRu}
                        </span>
                      ))}
                    </div>
                    <div className="muted-sm mb-4">Нажмите на стартер — он добавится в поле ответа, и вы сможете дополнить его своими словами:</div>
                    <div className="chip-wrap">
                      {scenario.starters.map((st) => (
                        <button
                          key={st}
                          type="button"
                          className="chip starter-chip"
                          onClick={() => {
                            const next = draft.trim() ? `${draft.trim().replace(/[.,]?$/, ',')} ${st}` : st;
                            setDraft(next);
                            document.getElementById('reply-textarea')?.focus();
                          }}
                        >
                          + {st}
                        </button>
                      ))}
                    </div>
                    <div className="structure-tip">Структура ответа: {scenario.structureTipRu}</div>
                  </div>
                )}
              </div>

              {/* Mic & input composer */}
              <div className="composer-card">
                {settings.micMode !== 'keyboard' ? (
                  <div className="mic-area">
                    <button
                      type="button"
                      className={`mic-big${micState === 'recording' ? ' recording' : ''}${micState === 'transcribing' ? ' busy' : ''}`}
                      onClick={handleMicPress}
                      disabled={isThinking}
                      aria-label={micState === 'recording' ? 'Остановить запись' : 'Говорить по-английски'}
                    >
                      {micState === 'recording' ? <StopIcon size={32} /> : micState === 'transcribing' ? <span className="spinner" /> : <MicIcon size={32} />}
                    </button>
                    <div className="mic-side">
                      {micState === 'recording' ? (
                        <>
                          <strong>Запись идёт… {recSeconds} сек</strong>
                          <div className="level-bar"><div className="level-bar-fill" style={{ width: `${Math.max(6, Math.round(level * 100))}%` }} /></div>
                          <span className="muted-sm">Говорите спокойно по-английски, затем нажмите кнопку ■</span>
                        </>
                      ) : micState === 'transcribing' ? (
                        <>
                          <strong>Распознаём вашу речь…</strong>
                          <span className="muted-sm">
                            {whisperPct !== null ? `Загрузка голосовой модели: ${whisperPct}%` : 'Локальная модель Whisper работает в вашем браузере'}
                          </span>
                        </>
                      ) : (
                        <>
                          <strong>
                            {settings.micMode === 'whisper' || isIOSDevice()
                              ? 'Нажмите микрофон и говорите'
                              : isBrowserSpeechLikelyUsable()
                                ? 'Говорите голосом или напишите текст'
                                : 'Нажмите микрофон — распознавание на вашем устройстве'}
                          </strong>
                          <span className="muted-sm">
                            {isIOSDevice()
                              ? 'Локальный Whisper (офлайн в приложении на iPhone).'
                              : settings.micMode === 'whisper'
                                ? 'Локальный Whisper — точно и без отправки аудио в облако.'
                                : isBrowserSpeechLikelyUsable()
                                  ? 'Быстрое распознавание браузера — слова появятся сразу в поле ниже.'
                                  : 'Локальная модель речи (Whisper) — голос не уходит на сервер.'}
                          </span>
                          <div className="inline-links">
                            <button type="button" className="link-btn" onClick={openSettings}>Режим микрофона и голос</button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="keyboard-mode-banner">
                    <KeyboardIcon size={18} />
                    <span>Режим клавиатуры: печатайте ответ ниже — Эмма отвечает вам вслух.</span>
                    <button type="button" className="link-btn" onClick={openSettings}>Включить микрофон</button>
                  </div>
                )}

                {whisperPct !== null && micState !== 'idle' && (
                  <div className="whisper-load-box">
                    <div className="row-between muted-sm">
                      <span>Локальная модель голоса готовится {whisperBusyFile ? `(${whisperBusyFile})` : ''}</span>
                      <strong>{whisperPct}%</strong>
                    </div>
                    <div className="thin-progress"><div className="thin-progress-fill" style={{ width: `${whisperPct}%` }} /></div>
                    <div className="muted-xs">При первом запуске скачивается около 40 МБ один раз; затем модель работает и офлайн.</div>
                  </div>
                )}

                {micError && (
                  <div className="alert-box error" role="alert">
                    <div>{micError}</div>
                    <div className="btn-row mt-6">
                      <button type="button" className="btn btn-secondary btn-xs" onClick={openSettings}>Проверить настройки микрофона</button>
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => document.getElementById('reply-textarea')?.focus()}>Написать с клавиатуры</button>
                    </div>
                  </div>
                )}
                {infoNote && !micError && <div className="alert-box info">{infoNote}</div>}

                <label htmlFor="reply-textarea" className="sr-only">Ваш ответ на английском</label>
                <textarea
                  id="reply-textarea"
                  className="input textarea reply-textarea"
                  placeholder={micState === 'recording' ? 'Говорите… или пишите прямо сейчас…' : 'Ваш ответ по-английски — сюда попадёт распознанная речь (его можно исправить) или напишите с клавиатуры…'}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (e.target.value.trim()) setLastInputMethod('keyboard');
                  }}
                  rows={3}
                  lang="en"
                  autoCapitalize="sentences"
                />
                <div className="composer-bottom">
                  <div className="composer-meta">
                    {draft.trim() ? `${countWords(draft)} сл.` : 'Подсказка: 2–4 предложения'}
                    {draft && (
                      <button type="button" className="link-btn ml-8" onClick={() => { setDraft(''); draftRef.current = ''; }}>
                        Очистить
                      </button>
                    )}
                    {micState === 'recording' && (
                      <button type="button" className="link-btn ml-8 text-danger" onClick={cancelRecording}>Отмена</button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    disabled={!draft.trim() || busy}
                    onClick={() => { void sendAnswer(); }}
                  >
                    <SendIcon size={18} /> Отправить Эмме
                  </button>
                </div>
              </div>

              {/* Last user's answer feedback summary */}
              {lastUserMsg && (
                <div className="btn-row">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowModel((v) => !v)}>
                    📖 {showModel ? 'Скрыть эталонный ответ' : 'Посмотреть и послушать эталон Эммы'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={finishScenarioEarly}>
                    🏁 Завершить ситуацию сейчас
                  </button>
                  {sessionDone && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => resetRoleplay((scenarioIdx + 1) % SCENARIOS.length, true)}>
                      Следующая ситуация →
                    </button>
                  )}
                </div>
              )}

              {sessionDone && (
                <div className="success-banner">
                  <div className="success-title">🎉 Деловая ситуация «{scenario.titleRu}» пройдена!</div>
                  <p className="mb-0">Вы прошли все ключевые вопросы и получили бонус опыта. Сравните свои ответы с эталоном ниже или выберите следующую тему.</p>
                </div>
              )}

              {showModel && (
                <div className="model-card">
                  <div className="row-between">
                    <strong>🎓 Эталонный ответ в этой ситуации</strong>
                    <button type="button" className="icon-btn small" onClick={() => setShowModel(false)} aria-label="Скрыть эталон"><CloseIcon size={16} /></button>
                  </div>
                  <p className="bubble-en mt-8">{scenario.modelEn}</p>
                  {settings.showTranslations && <p className="bubble-ru">{scenario.modelRu}</p>}
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        if (isSpeaking) stopSpeaking();
                        else if (scenario.modelAudio && RECORDED_MODEL_IDS.includes(scenario.id)) {
                          speak(scenario.modelEn, { audioUrl: scenario.modelAudio, tag: 'model-answer' });
                        } else {
                          speak(scenario.modelEn, { tag: 'model-answer' });
                        }
                      }}
                    >
                      <VolumeIcon size={15} /> Прослушать эталон
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => savePhrase(scenario.modelEn.slice(0, 120), scenario.modelRu, `Эталон: ${scenario.titleRu}`)}>
                      <StarIcon size={14} /> Сохранить в «Фразы»
                    </button>
                  </div>
                </div>
              )}

              {/* Useful phrases & vocabulary sheet */}
              <div className="card-soft phrases-sheet">
                <button type="button" className="collapse-head" onClick={() => setPhrasesOpen((v) => !v)}>
                  <span>📚 Полезные фразы и слова для «{scenario.titleRu}»</span>
                  <span className="chev">{phrasesOpen ? '▲' : '▼'}</span>
                </button>
                {phrasesOpen && (
                  <div className="phrases-body">
                    <div className="row-between mb-8">
                      <span className="muted-sm">Тапните ▶ чтобы Эмма произнесла фразу — губы и звук синхронизированы.</span>
                      <button type="button" className="link-btn" onClick={onOpenPhrasebook}>Мои фразы →</button>
                    </div>
                    {scenario.usefulPhrases.map((ph) => (
                      <div key={ph.en} className="phrase-row">
                        <div className="phrase-texts">
                          <div className="phrase-en">{ph.en}</div>
                          <div className="phrase-ru">{ph.ru}</div>
                        </div>
                        <div className="phrase-btns">
                          <button type="button" className="icon-btn circle-soft" title="Прослушать" aria-label={`Прослушать фразу ${ph.en}`} onClick={() => speak(ph.en, { tag: `ph-${ph.en.slice(0, 10)}` })}>
                            <VolumeIcon size={16} />
                          </button>
                          <button type="button" className="icon-btn circle-soft" title="Сохранить в Мои фразы" aria-label={`Сохранить фразу ${ph.en}`} onClick={() => savePhrase(ph.en, ph.ru, scenario.titleRu)}>
                            <StarIcon size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="vocab-title">Ключевая бизнес-лексика:</div>
                    <div className="vocab-grid">
                      {scenario.vocabBank.map((v) => (
                        <button
                          key={v.word}
                          type="button"
                          className="vocab-pill"
                          onClick={() => speak(v.word, { tag: `voc-${v.word}` })}
                          title="Прослушать слово/сочетание"
                        >
                          <strong>{v.word}</strong>
                          <span>{v.ru}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Full dialogue history with feedback cards */}
              <div className="history-section">
                <div className="history-head">
                  <strong>История разговора</strong>
                  <span className="muted-sm">Реплик: {messages.length}</span>
                </div>
                <div className="history-list">
                  {messages.map((m) => (
                    <div key={m.id} className={`msg-item ${m.role}`}>
                      <div className={`msg-bubble ${m.role}`}>
                        <div className="msg-who">{m.role === 'emma' ? 'Emma' : 'Вы'}</div>
                        <div className="msg-en">{m.en}</div>
                        {m.role === 'emma' && settings.showTranslations && m.ru && <div className="msg-ru">{m.ru}</div>}
                        {m.role === 'emma' && (
                          <button type="button" className="link-btn small-link" onClick={() => speak(m.en, { audioUrl: m.audioUrl, tag: m.id })}>
                            <VolumeIcon size={12} /> Прослушать
                          </button>
                        )}
                      </div>
                      {m.role === 'user' && m.evaluation && (
                        <FeedbackCard ev={m.evaluation} expected={scenario.expectedPoints} onSpeak={(t) => speak(t, { tag: `imp-${m.id}` })} onSavePhrase={(t, ru) => savePhrase(t, ru, 'Улучшенный вариант')} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* ================= SHADOWING VOICE MODE ================= */
            <div className="shadow-card card-soft">
              <div className="shadow-header">
                <span className="chip-level">Теневая тренировка</span>
                <span className="muted-sm">Фраза {shadowIdx % shadowPhrases.length + 1} из {shadowPhrases.length}</span>
              </div>
              <h3 className="shadow-title">Сначала послушайте Эмму — затем повторите вслух</h3>
              <p className="muted-sm">Наша голосовая система сравнит то, как вас услышала модель Whisper, с образцом и покажет, какие слова прозвучали чётко.</p>
              <div className="shadow-target-box">
                <p className="shadow-en">{currentShadow.en}</p>
                <p className="shadow-ru">{currentShadow.ru}</p>
              </div>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => { stopSpeaking(); speak(currentShadow.en, { tag: 'shadow-demo' }); }}>
                  <VolumeIcon size={17} /> 1. Прослушать Эмму
                </button>
                <button
                  type="button"
                  className={`btn ${micState === 'recording' ? 'btn-danger' : 'btn-secondary'}`}
                  disabled={settings.micMode === 'keyboard' || micState === 'transcribing'}
                  onClick={handleMicPress}
                >
                  {micState === 'recording' ? <StopIcon size={16} /> : <MicIcon size={17} />}
                  {micState === 'recording' ? ` Запись ${recSeconds}с — стоп` : micState === 'transcribing' ? ' Распознаём…' : ' 2. Повторить голосом'}
                </button>
              </div>
              {settings.micMode === 'keyboard' && (
                <p className="muted-sm">Сейчас включён режим клавиатуры в настройках — введите фразу в поле ниже для проверки слов или включите микрофон.</p>
              )}

              <div className="mt-12">
                <label className="muted-sm" htmlFor="shadow-input">Что было распознано (можно поправить):</label>
                <input
                  id="shadow-input"
                  className="input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Повторите фразу в микрофон или напишите её здесь…"
                  lang="en"
                />
                <div className="btn-row mt-8">
                  <button type="button" className="btn btn-secondary btn-sm" disabled={!draft.trim()} onClick={() => runShadowGrade(draft)}>
                    Проверить совпадение
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setShadowIdx((i) => i + 1); setDraft(''); setShadowResult(null); }}>
                    Следующая фраза →
                  </button>
                </div>
              </div>

              {micError && <div className="alert-box error mt-12">{micError}</div>}
              {whisperPct !== null && micState !== 'idle' && (
                <div className="whisper-load-box mt-8">
                  <div className="row-between muted-sm"><span>Модель речи: {whisperPct}%</span></div>
                  <div className="thin-progress"><div className="thin-progress-fill" style={{ width: `${whisperPct}%` }} /></div>
                </div>
              )}

              {shadowResult && (
                <div className="shadow-result" data-testid="shadow-result">
                  <div className={`score-circle ${shadowResult.score >= 85 ? 'high' : shadowResult.score >= 60 ? 'mid' : 'low'}`}>
                    <strong>{shadowResult.score}</strong>
                    <span>баллов</span>
                  </div>
                  <div className="shadow-words">
                    {shadowResult.words.map((w, idx) => (
                      <span key={`${w.word}-${idx}`} className={`word-mark ${w.status}`}>{w.word}</span>
                    ))}
                  </div>
                  <div className="legend-row muted-xs">
                    <span className="word-mark ok small">услышано точно</span>
                    <span className="word-mark close small">близко по звуку</span>
                    <span className="word-mark missed small">не расслышано</span>
                  </div>
                  <ul className="bullet-list mt-8">
                    {shadowResult.tips.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal open={pickerOpen} title="Выберите деловую ситуацию (10 тем)" onClose={() => setPickerOpen(false)} wide>
        <p className="muted-sm" style={{ marginTop: 0 }}>
          В каждой ситуации Эмма играет свою роль — клиента, интервьюера, коллегу или руководителя. Стартовая фраза каждой темы озвучена в студии!
        </p>
        <div className="scenario-grid">
          {SCENARIOS.map((s, idx) => {
            const done = scenarioCompleted(progress, s.id);
            const current = idx === scenarioIdx;
            return (
              <button
                key={s.id}
                type="button"
                className={`scenario-card${current ? ' current' : ''}`}
                onClick={() => {
                  setPickerOpen(false);
                  setMode('roleplay');
                  resetRoleplay(idx, true);
                }}
              >
                <div className="scenario-card-top">
                  <span className="scenario-num">{String(s.num).padStart(2, '0')}</span>
                  <span className="chip-level">{s.level}</span>
                  {done && <span className="done-badge">✓ пройдено</span>}
                </div>
                <div className="scenario-title">{s.titleRu}</div>
                <div className="scenario-en-sub">{s.titleEn}</div>
                <p className="scenario-ctx">{s.contextRu}</p>
                <div className="scenario-footer">
                  <span className="muted-xs">{s.categoryRu} · ~{s.minutes} мин</span>
                  <span className="go-arrow">Начать →</span>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}

function FeedbackCard({
  ev,
  expected,
  onSpeak,
  onSavePhrase,
}: {
  ev: AnswerEvaluation;
  expected: Scenario['expectedPoints'];
  onSpeak: (text: string) => void;
  onSavePhrase: (en: string, ru?: string) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`feedback-card${open ? ' open' : ''}`}>
      <button type="button" className="feedback-head" onClick={() => setOpen((v) => !v)}>
        <span className={`score-pill ${ev.total >= 80 ? 'good' : ev.total >= 55 ? 'ok' : 'low'}`}>{ev.total}/100</span>
        <span className="feedback-title">Разбор вашего ответа ({ev.wordsCount} сл.)</span>
        <span className="chev">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="feedback-body">
          <div className="subscores-grid">
            {ev.subscores.map((sub) => (
              <div key={sub.label} className="subscore-item">
                <div className="row-between muted-xs">
                  <span>{sub.label}</span>
                  <strong>{sub.value}/{sub.max}</strong>
                </div>
                <div className="thin-progress">
                  <div className="thin-progress-fill" style={{ width: `${Math.round((sub.value / sub.max) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="points-list">
            {expected.map((p, i) => (
              <div key={i} className={`point-row ${ev.coveredPoints[i] ? 'hit' : 'miss'}`}>
                <span className="point-icon">{ev.coveredPoints[i] ? '✓' : '○'}</span>
                <span>{p.labelRu}</span>
              </div>
            ))}
          </div>

          {ev.strengthsRu.length > 0 && (
            <div className="fb-block good">
              <strong>Что хорошо:</strong>
              <ul className="bullet-list mb-0">
                {ev.strengthsRu.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}

          {ev.improvementsRu.length > 0 && (
            <div className="fb-block tip">
              <strong>Как сделать ещё лучше:</strong>
              <ul className="bullet-list mb-0">
                {ev.improvementsRu.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}

          {ev.grammarIssues.length > 0 && (
            <div className="grammar-list">
              <strong>Грамматика и стиль:</strong>
              {ev.grammarIssues.map((g, i) => (
                <div key={i} className="grammar-item">
                  <div className="grammar-pair">
                    <span className="gram-old">{g.original}</span>
                    <span className="gram-arrow">→</span>
                    <span className="gram-new">{g.suggestion}</span>
                  </div>
                  <div className="muted-xs">{g.reasonRu}</div>
                </div>
              ))}
            </div>
          )}

          <div className="improved-box">
            <div className="muted-xs"><strong>Ваш ответ — чуть увереннее и грамотнее:</strong></div>
            <div className="improved-en">{ev.improvedVersionEn}</div>
            <div className="btn-row mt-6">
              <button type="button" className="btn btn-secondary btn-xs" onClick={() => onSpeak(ev.improvedVersionEn)}>
                <VolumeIcon size={13} /> Прослушать улучшенный вариант
              </button>
              <button type="button" className="btn btn-ghost btn-xs" onClick={() => onSavePhrase(ev.improvedVersionEn, 'Мой улучшенный вариант ответа')}>
                <StarIcon size={12} /> Сохранить во «Фразы»
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
