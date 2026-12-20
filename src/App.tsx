import React, { useEffect, useState } from 'react';
import type { TabId, UserProgress, UserSettings } from './types';
import { loadProgress, loadSettings, saveProgress, saveSettings, touchActivity } from './store';
import { loadCustomAvatarData, type CustomAvatarData } from './customAvatar';
import { DialogueView } from './components/DialogueView';
import { ExercisesView } from './components/ExercisesView';
import { QuizzesView } from './components/QuizzesView';
import { ProgressView } from './components/ProgressView';
import { SettingsModal } from './components/SettingsModal';
import { Modal } from './components/Modal';
import { BookIcon, ChartIcon, ChatIcon, PhoneIcon, QuizIcon, SettingsIcon } from './components/icons';

const TABS: { id: TabId; label: string; icon: (active: boolean) => React.ReactNode }[] = [
  { id: 'dialogue', label: 'Диалог', icon: (a) => <ChatIcon size={22} strokeWidth={a ? 2.4 : 1.9} /> },
  { id: 'exercises', label: 'Упражнения', icon: (a) => <BookIcon size={22} strokeWidth={a ? 2.4 : 1.9} /> },
  { id: 'quizzes', label: 'Тесты', icon: (a) => <QuizIcon size={22} strokeWidth={a ? 2.4 : 1.9} /> },
  { id: 'progress', label: 'Прогресс', icon: (a) => <ChartIcon size={22} strokeWidth={a ? 2.4 : 1.9} /> },
];

export function App() {
  const [tab, setTab] = useState<TabId>('dialogue');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => {
    const p = loadProgress();
    return touchActivity(p, 0, 0);
  });
  const [customData, setCustomData] = useState<CustomAvatarData | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);
  const [progressSub, setProgressSub] = useState<'overview' | 'phrases'>('overview');
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    loadCustomAvatarData().then((d) => {
      if (d) setCustomData(d);
    });
  }, []);

  useEffect(() => {
    const onOn = () => setOnline(true);
    const onOff = () => setOnline(false);
    window.addEventListener('online', onOn);
    window.addEventListener('offline', onOff);
    return () => {
      window.removeEventListener('online', onOn);
      window.removeEventListener('offline', onOff);
    };
  }, []);

  const patchSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const baseUrl = (import.meta.env.BASE_URL || '/').endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <button type="button" className="brand-btn" onClick={() => setTab('dialogue')} aria-label="Emma English — на главную">
            <img src={`${baseUrl}icons/icon-64.png`} alt="" className="brand-avatar" />
            <div className="brand-text">
              <div className="brand-name">Emma <span className="brand-dot">·</span> Business English</div>
              <div className="brand-tagline">Живой разговорный коуч · отдельно упражнения и тесты</div>
            </div>
          </button>
          <div className="header-actions">
            <span className={`net-pill ${online ? 'on' : 'off'}`} title={online ? 'Есть интернет. Локальные функции работают и офлайн.' : 'Интернета нет: диалоги, локальный Whisper и упражнения работают офлайн!'}>
              <span className="dot" />
              <span className="net-text">{online ? 'Онлайн' : 'Офлайн-режим'}</span>
            </span>
            <button type="button" className="header-pill-btn" onClick={() => setIosOpen(true)} title="Как установить на iPhone" aria-label="Установить на iPhone">
              <PhoneIcon size={16} />
              <span className="btn-label-hide-mobile">На iPhone</span>
            </button>
            <button type="button" className="header-icon-btn" onClick={() => setSettingsOpen(true)} aria-label="Настройки" data-testid="open-settings">
              <SettingsIcon size={22} />
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* Voice dialogue stays mounted so WebGL context & conversation history persist; hidden when in separate text tabs */}
        <div style={{ display: tab === 'dialogue' ? 'block' : 'none' }} aria-hidden={tab !== 'dialogue'}>
          <DialogueView
            settings={settings}
            onSettingsChange={patchSettings}
            customData={customData}
            progress={progress}
            setProgress={setProgress}
            openSettings={() => setSettingsOpen(true)}
            active={tab === 'dialogue'}
            onOpenPhrasebook={() => {
              setProgressSub('phrases');
              setTab('progress');
            }}
          />
        </div>

        {tab === 'exercises' && (
          <ExercisesView settings={settings} progress={progress} setProgress={setProgress} />
        )}
        {tab === 'quizzes' && (
          <QuizzesView progress={progress} setProgress={setProgress} />
        )}
        {tab === 'progress' && (
          <ProgressView
            progress={progress}
            setProgress={setProgress}
            settings={settings}
            subTab={progressSub}
            onSubTab={setProgressSub}
            onGoDialogue={() => setTab('dialogue')}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Разделы приложения">
        <div className="bottom-nav-inner">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`nav-item${active ? ' active' : ''}`}
                aria-current={active ? 'page' : undefined}
                data-testid={`tab-${t.id}`}
                onClick={() => setTab(t.id)}
              >
                {t.icon(active)}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={patchSettings}
        customData={customData}
        onCustomData={setCustomData}
      />

      <Modal open={iosOpen} title="Приложение на iPhone — за 30 секунд" onClose={() => setIosOpen(false)}>
        <div className="ios-guide">
          <p className="lead-sm">
            Добавьте сайт на домашний экран iPhone — тогда Эмма открывается как отдельное приложение без адресной строки Safari.
          </p>
          <ol className="install-steps big">
            <li>Откройте адрес этого сайта именно в <strong>Safari</strong> (иконка синего компаса).</li>
            <li>Внизу экрана нажмите кнопку <strong>«Поделиться»</strong> — квадратик со стрелкой вверх ↑.</li>
            <li>Прокрутите меню немного вниз и выберите <strong>«На экран "Домой"»</strong>.</li>
            <li>Нажмите <strong>«Добавить»</strong> в правом верхнем углу. На домашнем экране появится иконка <strong>Emma English</strong>!</li>
          </ol>
          <div className="info-box mt-12">
            <strong>Про офлайн и приватность:</strong> при первом открытии и первом использовании микрофона приложению нужно соединение (чтобы сохранить файлы и скачать локальную модель Whisper ~40 МБ). После этого начальные реплики Эммы, упражнения, тесты и локальное распознавание вашего голоса работают офлайн. Встроенный режим диалога бесплатный и не требует никаких ключей.
          </div>
        </div>
      </Modal>
    </div>
  );
}
