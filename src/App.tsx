import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { UserProgress, UserSettings } from './types';
import { loadProgress, loadSettings, saveProgress, saveSettings, touchActivity } from './store';
import { loadCustomAvatarData, type CustomAvatarData } from './customAvatar';
import type { AvatarViewHandle } from './avatar/AvatarView';
import { useEmmaSpeech } from './hooks/useEmmaSpeech';
import { LessonView } from './components/LessonView';
import { PracticeView } from './components/PracticeView';
import { ConversationScreen, type SessionConfig } from './components/ConversationScreen';
import { LooraSettingsModal } from './components/LooraSettingsModal';
import { LM } from './components/LooraIcons';
import './components/loora/loora.css';

export function App() {
  const [tab, setTab] = useState<'lesson' | 'practice'>('lesson');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => touchActivity(loadProgress(), 0, 0));
  const [customData, setCustomData] = useState<CustomAvatarData | null>(null);
  const [session, setSession] = useState<SessionConfig | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [practiceResetToken, setPracticeResetToken] = useState(0);

  const avatarRef = useRef<AvatarViewHandle | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const { speak, stop: stopSpeech, isSpeaking, speakingTag } = useEmmaSpeech({ settingsRef, avatarRef });
  const speechBundle = { speak, stop: stopSpeech, isSpeaking, speakingTag };

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    loadCustomAvatarData()
      .then((d) => {
        if (d) setCustomData(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.lang = 'en';
    document.body.style.backgroundColor = session ? '#EDF1F5' : '#F2F4F7';
  }, [session]);

  const handleSpeakText = useCallback(
    (text: string, extra?: string | (() => void)) => {
      if (typeof extra === 'function') speak(text, { onDone: extra });
      else if (typeof extra === 'string' && extra) speak(text, { audioUrl: extra });
      else speak(text);
    },
    [speak],
  );

  const handleStopSpeak = useCallback(() => {
    stopSpeech();
  }, [stopSpeech]);

  const startSession = useCallback(
    (cfg: SessionConfig) => {
      stopSpeech();
      setSettingsOpen(false);
      setSession(cfg);
      setSessionKey((k) => k + 1);
      window.scrollTo(0, 0);
    },
    [stopSpeech],
  );

  const switchTab = (next: 'lesson' | 'practice') => {
    stopSpeech();
    if (next === 'practice' && tab === 'practice') {
      setPracticeResetToken((t) => t + 1);
    }
    setTab(next);
    window.scrollTo(0, 0);
  };

  return (
    <div className={`l-loora-root ${session ? 'in-session' : ''}`}>
      {session ? (
        <ConversationScreen
          key={sessionKey}
          config={session}
          settings={settings}
          progress={progress}
          setProgress={setProgress}
          customData={customData}
          avatarRef={avatarRef}
          speech={speechBundle}
          onClose={() => {
            stopSpeech();
            setSession(null);
            window.scrollTo(0, 0);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : (
        <>
          <main className="l-main-scroll" data-tab={tab}>
            {tab === 'lesson' ? (
              <LessonView
                settings={settings}
                progress={progress}
                onStartSession={startSession}
                onOpenSettings={() => setSettingsOpen(true)}
                onSpeakText={handleSpeakText}
                onStopSpeak={handleStopSpeak}
                setProgress={setProgress}
              />
            ) : (
              <PracticeView
                settings={settings}
                progress={progress}
                setProgress={setProgress}
                onStartSession={startSession}
                onSpeakText={handleSpeakText}
                onStopSpeak={handleStopSpeak}
                onOpenSettings={() => setSettingsOpen(true)}
                resetToken={practiceResetToken}
              />
            )}
          </main>

          <nav className="l-bottom-tabbar" aria-label="Main tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'lesson'}
              className={`l-tab-btn${tab === 'lesson' ? ' active' : ''}`}
              onClick={() => switchTab('lesson')}
              data-testid="tab-lesson"
            >
              <LM.Book size={24} strokeWidth={tab === 'lesson' ? 2.4 : 1.9} />
              <span>Lesson</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'practice'}
              className={`l-tab-btn${tab === 'practice' ? ' active' : ''}`}
              onClick={() => switchTab('practice')}
              data-testid="tab-practice"
            >
              <LM.Wave size={24} strokeWidth={tab === 'practice' ? 2.4 : 1.9} />
              <span>Practice</span>
            </button>
          </nav>
        </>
      )}

      {settingsOpen && (
        <LooraSettingsModal
          settings={settings}
          setSettings={setSettings}
          progress={progress}
          setProgress={setProgress}
          onClose={() => setSettingsOpen(false)}
          onSpeakText={handleSpeakText}
          onStopSpeak={handleStopSpeak}
        />
      )}
    </div>
  );
}
