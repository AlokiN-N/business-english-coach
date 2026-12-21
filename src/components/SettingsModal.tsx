import React, { useEffect, useRef, useState } from 'react';
import type { MicEngineMode, UserSettings } from '../types';
import type { AvatarViewHandle } from '../avatar/AvatarView';
import { DEFAULT_CALIBRATION } from '../avatar/geometry';
import { Modal } from './Modal';
import { CoachAvatar } from './CoachAvatar';
import { useEmmaSpeech } from '../hooks/useEmmaSpeech';
import { getEnglishVoices, loadVoices } from '../speech/tts';
import { hasOpenAIKey, listOpenAIModels, setOpenAIKey } from '../ai/openaiClient';
import { clearCustomAvatarData, processCustomAvatarFile, saveCustomAvatarData, type CustomAvatarData } from '../customAvatar';
import { CheckIcon, SparkleIcon, StarIcon, VolumeIcon } from './icons';

interface Props {
  open: boolean;
  onClose: () => void;
  settings: UserSettings;
  onChange: (patch: Partial<UserSettings>) => void;
  customData: CustomAvatarData | null;
  onCustomData: (d: CustomAvatarData | null) => void;
}

type SubTab = 'voice' | 'mic' | 'avatar' | 'ai';

const SUB_TABS: { id: SubTab; label: string }[] = [
  { id: 'voice', label: 'Голос' },
  { id: 'mic', label: 'Микрофон' },
  { id: 'avatar', label: 'Свой аватар' },
  { id: 'ai', label: 'OpenAI' },
];

const TTS_VOICES = ['coral', 'nova', 'sage', 'shimmer', 'alloy', 'ash', 'echo', 'fable', 'onyx', 'verse'];

export function SettingsModal({ open, onClose, settings, onChange, customData, onCustomData }: Props) {
  const [subTab, setSubTab] = useState<SubTab>('voice');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const previewRef = useRef<AvatarViewHandle | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const previewSpeech = useEmmaSpeech({ settingsRef, avatarRef: previewRef });

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [keyDraft, setKeyDraft] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keySaved, setKeySaved] = useState(false);
  const [keyNote, setKeyNote] = useState('');
  const [modelsBusy, setModelsBusy] = useState(false);
  const [modelsList, setModelsList] = useState<string[]>([]);
  const [modelsErr, setModelsErr] = useState('');

  const [micCheckMsg, setMicCheckMsg] = useState('');

  useEffect(() => {
    if (!open) {
      previewSpeech.stop();
      return;
    }
    let active = true;
    const refreshVoices = () => {
      void loadVoices(2500).then((v) => {
        if (active) setVoices(getEnglishVoices(v));
      }).catch(() => {});
    };
    refreshVoices();
    const synth = window.speechSynthesis;
    synth?.addEventListener('voiceschanged', refreshVoices);
    setKeySaved(hasOpenAIKey());
    return () => {
      active = false;
      synth?.removeEventListener('voiceschanged', refreshVoices);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const showPreview = subTab === 'voice' || subTab === 'avatar';
  const previewSettingsRef = settingsRef;

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      const data = await processCustomAvatarFile(file);
      await saveCustomAvatarData(data).catch(() => {});
      onCustomData(data);
      onChange({ avatarMode: 'custom' });
      setAvatarMsg({ kind: 'ok', text: 'Лицо найдено! Аватар уже живой — посмотрите на него на экране диалога.' });
    } catch (e) {
      setAvatarMsg({ kind: 'err', text: (e as Error).message || 'Не удалось обработать фото.' });
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <Modal open={open} title="Настройки" onClose={onClose} wide>
      <div className="seg-tabs" role="tablist">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`seg-tab${subTab === t.id ? ' active' : ''}`}
            onClick={() => setSubTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showPreview && (
        <div className="settings-preview-row">
          <div className="settings-avatar-box">
            <CoachAvatar ref={previewRef} settings={settings} customData={customData} />
          </div>
          <div className="settings-preview-info">
            <strong>{settings.avatarMode === 'custom' && customData ? 'Ваш аватар' : 'Emma — ваш бизнес-коуч'}</strong>
            <p className="muted-sm">
              Так Эмма выглядит и двигает губами. Нажмите «Проверить голос», чтобы посмотреть и послушать.
            </p>
            <button
              type="button"
              className={`btn btn-primary btn-sm${previewSpeech.isSpeaking ? ' speaking' : ''}`}
              onClick={() => {
                if (previewSpeech.isSpeaking) previewSpeech.stop();
                else previewSpeech.speak("Hello! I'm Emma, your business English coach. Let's make this conversation feel real and natural!");
              }}
            >
              <VolumeIcon size={16} />
              {previewSpeech.isSpeaking ? ' Остановить' : ' Проверить голос'}
            </button>
          </div>
        </div>
      )}

      {subTab === 'voice' && (
        <div className="settings-group">
          <label className="field-label" htmlFor="voice-select">Английский голос для живых ответов</label>
          <select
            id="voice-select"
            className="input"
            value={settings.preferredVoiceURI}
            onChange={(e) => onChange({ preferredVoiceURI: e.target.value })}
          >
            <option value="">Авто — лучший естественный голос устройства</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          {voices.length === 0 && <p className="muted-sm">Голоса устройства пока не обнаружены. Проверьте, что английский голос установлен, затем закройте и снова откройте настройки.</p>}
          <p className="muted-sm">
            Начальные фразы всех 10 ситуаций и эталонные ответы озвучены готовой студийной записью. Живые ответы, которые Эмма придумывает специально для вас, читаются голосом вашего устройства.
          </p>

          <label className="field-label" htmlFor="rate-slider">
            Скорость речи Эммы: <strong>{settings.speechRate.toFixed(2)}×</strong>
          </label>
          <input
            id="rate-slider"
            type="range"
            min={0.75}
            max={1.1}
            step={0.05}
            value={settings.speechRate}
            onChange={(e) => onChange({ speechRate: Number(e.target.value) })}
          />

          <ToggleRow
            checked={settings.showTranslations}
            onChange={(v) => onChange({ showTranslations: v })}
            title="Показывать перевод реплик Эммы"
            desc="Русский перевод отображается под английским текстом."
          />
          <ToggleRow
            checked={settings.hideSubtitleWhileSpeaking}
            onChange={(v) => onChange({ hideSubtitleWhileSpeaking: v })}
            title="Прятать субтитры, пока Эмма говорит"
            desc="Сначала слушаете на слух, а английский текст появляется после окончания фразы."
          />
        </div>
      )}

      {subTab === 'mic' && (
        <div className="settings-group">
          <p className="field-label">Как вы отвечаете Эмме</p>
          <div className="radio-cards">
            <RadioCard
              active={settings.micMode === 'auto'}
              title="Авто (рекомендуем)"
              desc="В приложении на iPhone и iPad использует локальный Whisper (надёжно и офлайн). В Chrome/Edge на компьютере — быстрое распознавание браузера, а если оно недоступно, снова Whisper."
              onClick={() => onChange({ micMode: 'auto' as MicEngineMode })}
            />
            <RadioCard
              active={settings.micMode === 'whisper'}
              title="Локальный Whisper — приватно и офлайн"
              desc="Запись с микрофона распознаётся прямо в вашем браузере. Голос не отправляется на серверы. При первом использовании один раз скачивается модель около 40 МБ, дальше она сохранена на устройстве."
              onClick={() => onChange({ micMode: 'whisper' })}
            />
            <RadioCard
              active={settings.micMode === 'keyboard'}
              title="Клавиатура (печатать ответы)"
              desc="Микрофон не включается — вы печатаете ответ по-английски, а Эмма всё равно отвечает вслух с живой мимикой."
              onClick={() => onChange({ micMode: 'keyboard' })}
            />
          </div>
          <div className="info-box">
            <strong>Совет для iPhone:</strong> при первом нажатии микрофона разрешите доступ к микрофону. Во время записи кнопка горит красным; нажмите её второй раз, чтобы Эмма распознала вашу речь. Распознанный текст можно поправить перед отправкой — и даже без микрофона поле ввода всегда доступно.
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={async () => {
              setMicCheckMsg('Проверяем доступ…');
              try {
                if (!navigator.mediaDevices?.getUserMedia) throw new Error('Браузер не предоставляет доступ к микрофону.');
                const s = await navigator.mediaDevices.getUserMedia({ audio: true });
                s.getTracks().forEach((t) => t.stop());
                setMicCheckMsg('✅ Микрофон доступен и работает!');
              } catch (e) {
                setMicCheckMsg('⚠️ ' + ((e as Error).message || 'Доступ к микрофону не предоставлен. Разрешите его в настройках Safari.'));
              }
            }}
          >
            Проверить доступ к микрофону
          </button>
          {micCheckMsg && <p className="muted-sm">{micCheckMsg}</p>}
        </div>
      )}

      {subTab === 'avatar' && (
        <div className="settings-group">
          <p className="field-label">Говорящий аватар на ваш выбор</p>
          <p className="muted-sm">
            Хотите, чтобы роли менеджера на встрече играл ваш знакомый или ваш собственный персонаж? Загрузите фронтальное портретное фото при хорошем свете — приложение само найдёт рот и глаза и заставит его говорить.
          </p>
          <div className="btn-row">
            <label className={`btn btn-primary btn-sm${avatarBusy ? ' disabled' : ''}`}>
              {avatarBusy ? 'Обрабатываем лицо…' : '📷 Загрузить фото для аватара'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                disabled={avatarBusy}
                onChange={(e) => handlePhoto(e.target.files?.[0])}
              />
            </label>
            {customData && settings.avatarMode !== 'custom' && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onChange({ avatarMode: 'custom' })}>
                Включить мой аватар
              </button>
            )}
            {settings.avatarMode !== 'default' && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ avatarMode: 'default' })}>
                Вернуть Эмму
              </button>
            )}
            {customData && (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-danger"
                onClick={async () => {
                  await clearCustomAvatarData();
                  onCustomData(null);
                  onChange({ avatarMode: 'default', calibration: { ...DEFAULT_CALIBRATION } });
                  setAvatarMsg(null);
                }}
              >
                Удалить фото из браузера
              </button>
            )}
          </div>
          {avatarMsg && (
            <p className={avatarMsg.kind === 'ok' ? 'ok-text' : 'err-text'}>
              {avatarMsg.kind === 'ok' && <CheckIcon size={14} />} {avatarMsg.text}
            </p>
          )}
          <div className="info-box">
            🔒 Фото обрабатывается прямо в браузере с помощью библиотеки MediaPipe (файлы лежат на этом же сайте) и хранится только в памяти вашего браузера (IndexedDB). Оно не отправляется в GitHub или OpenAI.
          </div>

          {settings.avatarMode === 'custom' && customData && (
            <div className="calibration-card">
              <div className="row-between">
                <strong>Тонкая настройка мимики на фото</strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => onChange({ calibration: { ...DEFAULT_CALIBRATION } })}
                >
                  Сбросить
                </button>
              </div>
              <SliderRow
                label="Ширина и раскрытие рта"
                value={settings.calibration.scale}
                min={0.7}
                max={1.4}
                step={0.02}
                fmt={(v) => v.toFixed(2)}
                onChange={(v) => onChange({ calibration: { ...settings.calibration, scale: v } })}
              />
              <SliderRow
                label="Смещение рта вниз / вверх"
                value={settings.calibration.offsetY}
                min={-30}
                max={30}
                step={1}
                fmt={(v) => `${v} px`}
                onChange={(v) => onChange({ calibration: { ...settings.calibration, offsetY: v } })}
              />
              <SliderRow
                label="Смещение глаз"
                value={settings.calibration.eyeOffsetY}
                min={-30}
                max={30}
                step={1}
                fmt={(v) => `${v} px`}
                onChange={(v) => onChange({ calibration: { ...settings.calibration, eyeOffsetY: v } })}
              />
              <SliderRow
                label="Сила мимики (морщинки, наклон головы)"
                value={settings.calibration.motion}
                min={0}
                max={1.5}
                step={0.05}
                fmt={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onChange({ calibration: { ...settings.calibration, motion: v } })}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  previewRef.current?.startSynthSpeech(
                    'Let us discuss our quarterly budget and the best strategy for our team.',
                    7,
                    settings.speechRate,
                  )
                }
              >
                <StarIcon size={15} /> Проверить движение рта (без звука)
              </button>
            </div>
          )}
        </div>
      )}

      {subTab === 'ai' && (
        <div className="settings-group">
          <div className="info-box accent">
            <strong>Необязательный раздел — приложение полностью работает без него!</strong>
            <p className="mb-0">
              Без ключа вам доступны все 10 сценариев диалога, локальное распознавание речи Whisper, умные ответы Эммы, разбор грамматики, 86 упражнений и тесты.
            </p>
          </div>
          <p className="field-label">Ваш личный ключ OpenAI (BYO API key)</p>
          <p className="muted-sm">
            Если хотите ещё более свободные ответы Эммы, можно указать свой ключ от <code>platform.openai.com</code>. Ключ сохраняется только в хранилище вашего браузера (sessionStorage или localStorage по вашему выбору) и никогда не вшивается в код сайта на GitHub. Запросы идут из вашего браузера напрямую на <code>api.openai.com</code>.
          </p>
          <div className="key-input-row">
            <input
              type={showKey ? 'text' : 'password'}
              className="input mono"
              placeholder={keySaved ? 'Ключ уже сохранён — введите новый для замены' : 'sk-...'}
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowKey((v) => !v)}>
              {showKey ? 'Скрыть' : 'Показать'}
            </button>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={keyDraft.trim().length < 10}
              onClick={() => {
                setOpenAIKey(keyDraft, settings.persistKeys);
                setKeyDraft('');
                setKeySaved(hasOpenAIKey());
                setKeyNote('✅ Ключ сохранён только в этом браузере.');
              }}
            >
              Сохранить ключ
            </button>
            {keySaved && (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-danger"
                onClick={() => {
                  setOpenAIKey('', settings.persistKeys);
                  setKeySaved(false);
                  onChange({ openaiChatEnabled: false, openaiTtsEnabled: false });
                  setKeyNote('Ключ удалён из браузера.');
                }}
              >
                Удалить ключ
              </button>
            )}
            <span className="status-pill">{keySaved ? '🟢 Ключ есть' : '⚪ Ключ не задан'}</span>
          </div>
          {keyNote && <p className="muted-sm">{keyNote}</p>}
          <ToggleRow
            checked={settings.persistKeys}
            onChange={(v) => {
              onChange({ persistKeys: v });
              if (keySaved) {
                const k = keyDraft;
                void k;
                setKeyNote(v
                  ? 'Новые ключи будут сохраняться между перезапусками (localStorage). Чтобы перенести текущий ключ в долгосрочное хранение, введите его ещё раз.'
                  : 'Теперь ключ будет жить только в текущей сессии вкладки.');
              }
            }}
            title="Хранить ключ после закрытия браузера"
            desc="По умолчанию выключено: ключ стирается при закрытии вкладки — так безопаснее."
          />

          <div className="divider" />
          <ToggleRow
            checked={!!settings.openaiChatEnabled && keySaved}
            disabled={!keySaved}
            onChange={(v) => onChange({ openaiChatEnabled: v })}
            title="Живые ответы Эммы через OpenAI"
            desc="Эмма отвечает в роли, опираясь на смысл вашей реплики, а не на локальный сценарный движок. При ошибке сети автоматически включается встроенный режим."
          />
          <label className="field-label" htmlFor="openai-model-input">
            Модель чата OpenAI
          </label>
          <div className="key-input-row">
            <input
              id="openai-model-input"
              type="text"
              className="input mono"
              value={settings.openaiModel}
              placeholder="gpt-6-luna"
              onChange={(e) => onChange({ openaiModel: e.target.value })}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!keySaved || modelsBusy}
              onClick={async () => {
                setModelsBusy(true);
                setModelsErr('');
                try {
                  const list = await listOpenAIModels();
                  setModelsList(list.map((m) => m.id));
                  if (list.length === 0) setModelsErr('По вашему ключу не найдено моделей чата (или ключу нужно разрешение моделей).');
                } catch (e) {
                  setModelsErr((e as Error).message || 'Не удалось получить список моделей.');
                } finally {
                  setModelsBusy(false);
                }
              }}
            >
              {modelsBusy ? 'Загрузка…' : 'Доступные модели'}
            </button>
          </div>
          <p className="muted-sm">
            Рекомендуемое название по умолчанию — <code>gpt-6-luna</code> (старое название gpt-4o-mini больше не поддерживается OpenAI). Вы можете вписать любое актуальное имя чат-модели, доступное вашему ключу. Названия моделей иногда меняются — кнопка «Доступные модели» показывает реальные модели вашего ключа.
          </p>
          {modelsErr && <p className="err-text">{modelsErr}</p>}
          {modelsList.length > 0 && (
            <div className="chip-wrap">
              {modelsList.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`chip${settings.openaiModel === id ? ' selected' : ''}`}
                  onClick={() => onChange({ openaiModel: id })}
                >
                  {id}
                </button>
              ))}
            </div>
          )}

          <div className="divider" />
          <ToggleRow
            checked={settings.openaiTtsEnabled && keySaved}
            disabled={!keySaved}
            onChange={(v) => onChange({ openaiTtsEnabled: v })}
            title="Озвучка динамических реплик через OpenAI TTS"
            desc="Облачный голос OpenAI (тратит баланс вашего ключа и требует интернет). Студийные стартовые фразы по-прежнему берутся из встроенных MP3."
          />
          {settings.openaiTtsEnabled && keySaved && (
            <select
              className="input"
              value={settings.openaiTtsVoice}
              onChange={(e) => onChange({ openaiTtsVoice: e.target.value })}
            >
              {TTS_VOICES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}
          <p className="muted-sm" style={{ marginTop: 12 }}>
            <SparkleIcon size={14} /> Совет: всё работает бесплатно и без подписки на OpenAI — встроенный локальный Whisper не тратит ничего.
          </p>
        </div>
      )}
    </Modal>
  );
}

function ToggleRow({
  checked,
  onChange,
  title,
  desc,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  desc?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`toggle-row${disabled ? ' disabled' : ''}`}>
      <div className="toggle-text">
        <div className="toggle-title">{title}</div>
        {desc && <div className="muted-sm">{desc}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`switch${checked ? ' on' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          if (!disabled) onChange(!checked);
        }}
      >
        <span className="knob" />
      </button>
    </label>
  );
}

function RadioCard({ active, title, desc, onClick }: { active: boolean; title: string; desc: string; onClick: () => void }) {
  return (
    <button type="button" className={`radio-card${active ? ' active' : ''}`} onClick={onClick}>
      <div className="radio-dot">{active && <span />}</div>
      <div>
        <div className="radio-title">{title}</div>
        <div className="muted-sm">{desc}</div>
      </div>
    </button>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  fmt,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="slider-row">
      <div className="row-between">
        <span className="slider-label">{label}</span>
        <strong className="mono">{fmt(value)}</strong>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
