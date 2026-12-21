import React, { useEffect, useState } from 'react';
import type { UserProgress, UserSettings } from '../types';
import { defaultProgress } from '../store';
import { loadVoices, getEnglishVoices } from '../speech/tts';
import { getOpenAIKey, setOpenAIKey, hasOpenAIKey, generateCoachTurn } from '../ai/openaiClient';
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
  const [testingAI, setTestingAI] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void loadVoices(2500).then((v) => {
        if (active) setVoices(getEnglishVoices(v));
      }).catch(() => {});
    };
    refresh();
    const synth = window.speechSynthesis;
    synth?.addEventListener('voiceschanged', refresh);
    return () => {
      active = false;
      synth?.removeEventListener('voiceschanged', refresh);
    };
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
    if (trimmed) {
      patch({ openaiChatEnabled: true, openaiModel: settings.openaiModel || 'gpt-6-luna' });
      setKeyStatus('Key saved on this device. Test the connection below; AI replies may incur API charges.');
    } else {
      patch({ openaiChatEnabled: false });
      setKeyStatus('Key removed. Emma will use built-in replies.');
    }
  };

  const testAIConnection = async () => {
    const key = keyInput.trim() || getOpenAIKey(true);
    if (!key) {
      setKeyStatus('Paste an OpenAI API key first, then choose Save key.');
      return;
    }
    setOpenAIKey(key, settings.persistKeys);
    patch({ openaiChatEnabled: true });
    setTestingAI(true);
    setKeyStatus('Testing a short live AI conversation…');
    try {
      const result = await generateCoachTurn({
        mode: 'unlimited',
        userText: 'I would like to talk about my plans for this week.',
        history: [],
        settings: { ...settings, openaiChatEnabled: true, openaiModel: settings.openaiModel || 'gpt-6-luna' },
        topicTitle: 'everyday conversation',
      });
      setKeyStatus(`Connected to ${settings.openaiModel || 'gpt-6-luna'}. Sample: “${result.reply.slice(0, 115)}${result.reply.length > 115 ? '…' : ''}”`);
    } catch (err) {
      const detail = (err as Error)?.message || 'Unknown API error';
      setKeyStatus(`AI connection failed: ${detail}`);
    } finally {
      setTestingAI(false);
    }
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
              disabled={voices.length === 0}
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
            {voices.length === 0 && <p className="l-settings-hint">No device English voices detected yet. Check that voices are installed, then close and reopen Settings.</p>}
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

          <div className="l-settings-sec-title">Live AI conversation</div>
          <div className="l-settings-card">
            <p className="l-settings-hint" style={{ marginTop: 0 }}>
              Unlimited Talk uses a live OpenAI model when a valid API key is connected. Without a key, the app falls back to its limited built-in reply scripts.
            </p>
            <p className="l-settings-hint">
              API requests go directly from this device to OpenAI. Usage is billed by OpenAI to your account; create a key with a spending limit and never share it publicly.
            </p>

            <div className="l-toggle-row">
              <div>
                <div className="l-settings-label">Use live AI for conversation</div>
                <div className="l-settings-hint inline">Model: {settings.openaiModel || 'gpt-6-luna'}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!settings.openaiChatEnabled}
                className={`l-switch${settings.openaiChatEnabled ? ' on' : ''}`}
                onClick={() => patch({ openaiChatEnabled: !settings.openaiChatEnabled, openaiModel: settings.openaiModel || 'gpt-6-luna' })}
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
              <button type="button" className="l-btn-outline" onClick={() => void testAIConnection()} disabled={testingAI}>
                {testingAI ? 'Testing…' : 'Test AI'}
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
