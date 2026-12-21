import React, { useEffect, useState } from 'react';
import type { UserProgress, UserSettings } from '../types';
import { defaultProgress } from '../store';
import { loadVoices, getEnglishVoices } from '../speech/tts';
import { getOpenAIKey, setOpenAIKey, hasOpenAIKey } from '../ai/openaiClient';
import { LM } from './LooraIcons';

interface Props {
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onClose: () => void;
  onSpeakText: (text: string) => void;
  onStopSpeak: () => void;
}

export function LooraSettingsModal({ settings, setSettings, progress, setProgress, onClose, onSpeakText, onStopSpeak }: Props) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getEnglishVoices());
  const [keyInput, setKeyInput] = useState(() => getOpenAIKey());
  const [keyStatus, setKeyStatus] = useState(() => (hasOpenAIKey() ? 'An OpenAI key is saved on this browser.' : ''));
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    loadVoices(1500).then((v) => setVoices(getEnglishVoices(v))).catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const patch = (p: Partial<UserSettings>) => setSettings((prev) => ({ ...prev, ...p }));

  const saveKey = () => {
    const trimmed = keyInput.trim();
    setOpenAIKey(trimmed, settings.persistKeys);
    setKeyStatus(trimmed ? 'Saved! Turn on AI conversation below to chat freely with gpt-6-luna.' : 'Key removed. Emma now works 100% offline.');
  };

  const micMode = settings.micMode || 'auto';
  const micHelp =
    micMode === 'whisper'
      ? 'Offline Whisper runs right on your phone or computer. It works without internet and never sends audio to a server.'
      : micMode === 'keyboard'
        ? 'Lessons open with the text box visible so you can type your answers. You can still tap the mic at any time.'
        : 'Uses fast live browser speech recognition when available and automatically switches to offline Whisper on iPhone or when offline.';

  return (
    <div className="l-sheet-backdrop l-settings-backdrop" onClick={() => { onStopSpeak(); onClose(); }} role="presentation">
      <div
        className="l-sheet tall l-settings-sheet l-loora-root"
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        data-testid="settings-modal"
      >
        <div className="l-sheet-handle" />
        <div className="l-sheet-header">
          <h3>Settings</h3>
          <button type="button" className="l-plain-icon-btn" onClick={() => { onStopSpeak(); onClose(); }} aria-label="Close settings" data-testid="close-settings">
            <LM.Close size={22} />
          </button>
        </div>

        <div className="l-settings-body">
          <div className="l-settings-sec-title">Voice &amp; microphone</div>
          <div className="l-settings-card">
            <div className="l-settings-label">Microphone mode</div>
            <div className="l-mic-mode-grid">
              {(
                [
                  { id: 'auto', label: 'Auto' },
                  { id: 'whisper', label: 'Offline Whisper' },
                  { id: 'keyboard', label: 'Keyboard' },
                ] as const
              ).map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  className={`l-mic-mode-btn${micMode === opt.id ? ' selected' : ''}`}
                  onClick={() => patch({ micMode: opt.id })}
                  data-testid={`mic-mode-${opt.id}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="l-settings-hint">{micHelp}</p>

            <div className="l-settings-divider" />

            <div className="l-settings-label-row">
              <span className="l-settings-label">Emma’s speaking speed</span>
              <span className="l-rate-value">{(settings.speechRate || 0.96).toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.1}
              step={0.02}
              value={settings.speechRate || 0.96}
              onChange={(e) => patch({ speechRate: Number(e.target.value) })}
              className="l-range-input"
              aria-label="Emma speaking speed"
            />

            <div className="l-settings-label">Voice</div>
            <select
              className="l-select-input full"
              value={settings.preferredVoiceURI}
              onChange={(e) => patch({ preferredVoiceURI: e.target.value })}
              aria-label="Choose Emma's voice"
            >
              <option value="">Best English voice automatically</option>
              {voices
                .filter((v) => !/[А-Яа-яЁё]/.test(v.name))
                .slice(0, 20)
                .map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
            </select>
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="l-btn-soft-blue"
                onClick={() => onSpeakText("Hi, I'm Emma! Let's practice Business English together.")}
              >
                <LM.Speaker size={17} />
                <span>Hear Emma</span>
              </button>
            </div>
          </div>

          <div className="l-settings-sec-title">AI conversation (optional)</div>
          <div className="l-settings-card">
            <p className="l-settings-hint" style={{ marginTop: 0 }}>
              By default Emma talks to you with her built-in Business English scripts — <b>free, private and 100% offline, no key needed</b>.
            </p>
            <p className="l-settings-hint">
              Want open-ended free chat? Add your own OpenAI API key to unlock <b>gpt-6-luna</b> replies and optional cloud voice.
            </p>

            <div className="l-toggle-row">
              <div>
                <div className="l-settings-label">Free AI chat on gpt-6-luna</div>
                <div className="l-settings-hint inline">Uses your key at api.openai.com</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!settings.openaiChatEnabled}
                className={`l-switch${settings.openaiChatEnabled ? ' on' : ''}`}
                onClick={() => patch({ openaiChatEnabled: !settings.openaiChatEnabled, openaiModel: 'gpt-6-luna' })}
                data-testid="toggle-openai-chat"
              >
                <span className="l-switch-thumb" />
              </button>
            </div>

            <div className="l-settings-label" style={{ marginTop: 12 }}>OpenAI API key</div>
            <input
              type="password"
              className="l-ex-input"
              placeholder="sk-..."
              value={keyInput}
              onChange={(e) => {
                setKeyInput(e.target.value);
                setKeyStatus('');
              }}
              autoComplete="off"
              aria-label="OpenAI API key"
              data-testid="openai-key-input"
            />
            <label className="l-checkbox-row">
              <input
                type="checkbox"
                checked={!!settings.persistKeys}
                onChange={(e) => {
                  patch({ persistKeys: e.target.checked });
                  if (keyInput.trim()) setOpenAIKey(keyInput.trim(), e.target.checked);
                }}
              />
              <span>Remember key on this device</span>
            </label>
            <div className="l-fb-btn-row">
              <button type="button" className="l-btn-blue-primary flex1" onClick={saveKey} data-testid="save-openai-key">
                Save key
              </button>
              {getOpenAIKey() && (
                <button
                  type="button"
                  className="l-btn-outline"
                  onClick={() => {
                    setOpenAIKey('', false);
                    setKeyInput('');
                    patch({ openaiChatEnabled: false, openaiTtsEnabled: false });
                    setKeyStatus('Key removed. Emma is back to 100% offline mode.');
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            {keyStatus && <div className="l-settings-hint" style={{ color: '#2354F5' }}>{keyStatus}</div>}

            <div className="l-settings-divider" />
            <div className="l-toggle-row">
              <div>
                <div className="l-settings-label">Cloud AI voice (OpenAI TTS)</div>
                <div className="l-settings-hint inline">Off by default — device voice is free &amp; offline</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!settings.openaiTtsEnabled}
                className={`l-switch${settings.openaiTtsEnabled ? ' on' : ''}`}
                onClick={() => patch({ openaiTtsEnabled: !settings.openaiTtsEnabled })}
              >
                <span className="l-switch-thumb" />
              </button>
            </div>
          </div>

          <div className="l-settings-sec-title">Your progress</div>
          <div className="l-settings-card">
            <div className="l-progress-mini-grid">
              <div className="l-progress-mini-box">
                <div className="l-pm-num">{progress.streak || 1}</div>
                <div className="l-pm-label">Day streak</div>
              </div>
              <div className="l-progress-mini-box">
                <div className="l-pm-num">{progress.xp}</div>
                <div className="l-pm-label">Total XP</div>
              </div>
              <div className="l-progress-mini-box">
                <div className="l-pm-num">{progress.exercisesDone.length}</div>
                <div className="l-pm-label">Exercises done</div>
              </div>
            </div>
            {!confirmReset ? (
              <button type="button" className="l-btn-outline danger full-btn" onClick={() => setConfirmReset(true)}>
                Reset learning progress
              </button>
            ) : (
              <div className="l-fb-btn-row">
                <button type="button" className="l-btn-outline flex1" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="l-btn-danger flex1"
                  onClick={() => {
                    setProgress(defaultProgress());
                    setConfirmReset(false);
                  }}
                >
                  Yes, reset
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="l-brief-footer">
          <button type="button" className="l-btn-blue-primary full" onClick={() => { onStopSpeak(); onClose(); }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
