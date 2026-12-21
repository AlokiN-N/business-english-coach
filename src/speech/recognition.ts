import { isIOSDevice, isStandalonePWA } from './tts';

export { isIOSDevice, isStandalonePWA };

interface SpeechAlt {
  transcript: string;
}
interface SpeechResult {
  isFinal: boolean;
  0: SpeechAlt;
  length?: number;
}
interface SpeechEventLike extends Event {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechResult };
}

interface MinimalSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((ev: Event) => void) | null;
  onend: ((ev: Event) => void) | null;
  onerror: ((ev: Event & { error?: string }) => void) | null;
  onresult: ((ev: SpeechEventLike) => void) | null;
}

export function getRecognitionCtor(): (new () => MinimalSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (
    (w.SpeechRecognition as new () => MinimalSpeechRecognition) ||
    (w.webkitSpeechRecognition as new () => MinimalSpeechRecognition) ||
    null
  );
}

export function isSpeechRecognitionAvailable(): boolean {
  return getRecognitionCtor() !== null;
}

/**
 * In installed iOS Home-Screen apps (WebApp), webkitSpeechRecognition historically existed
 * as an object but failed silently. Default to our local Whisper or keyboard dictation there.
 */
export function isBrowserSpeechLikelyUsable(): boolean {
  if (!isSpeechRecognitionAvailable()) return false;
  if (isIOSDevice() && isStandalonePWA()) return false;
  return true;
}

export interface LiveRecognitionCallbacks {
  onStart?: () => void;
  onUpdate?: (fullText: string, interimPart: string) => void;
  onEnd?: (finalText: string, reason: string) => void;
  onFatalError?: (message: string, code: string) => void;
  lang?: string;
  maxSeconds?: number;
  /** Keep browser speech recognition alive for an open-ended practice session. */
  restartUntilStopped?: boolean;
}

export function startLiveRecognition(cb: LiveRecognitionCallbacks): {
  stop: () => void;
  abort: () => void;
} {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    cb.onFatalError?.('Этот браузер не поддерживает встроенное распознавание речи.', 'unsupported');
    return { stop: () => {}, abort: () => {} };
  }

  const rec = new Ctor();
  rec.lang = cb.lang || 'en-US';
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let committed = '';
  let interim = '';
  let stoppedByUser = false;
  let finished = false;
  let started = false;
  let fatalCode = '';
  let restarts = 0;
  let lastActivityAt = Date.now();

  const fullText = () => `${committed} ${interim}`.replace(/\s+/g, ' ').trim();

  const maxTimer: { id?: ReturnType<typeof setTimeout> } = {};
  const watchTimer: { id?: ReturnType<typeof setTimeout> } = {};

  const clearTimers = () => {
    if (maxTimer.id) clearTimeout(maxTimer.id);
    if (watchTimer.id) clearTimeout(watchTimer.id);
  };

  const finish = (reason: string) => {
    if (finished) return;
    finished = true;
    clearTimers();
    try {
      rec.onresult = null;
      rec.onend = null;
      rec.onerror = null;
    } catch {
      // ignore
    }
    cb.onEnd?.(fullText(), reason);
  };

  rec.onstart = () => {
    started = true;
    lastActivityAt = Date.now();
    cb.onStart?.();
  };

  rec.onresult = (ev) => {
    lastActivityAt = Date.now();
    let newInterim = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const res = ev.results[i];
      const t = res?.[0]?.transcript || '';
      if (res.isFinal) committed = `${committed} ${t}`.trim();
      else newInterim += t + ' ';
    }
    interim = newInterim.trim();
    cb.onUpdate?.(fullText(), interim);
  };

  rec.onerror = (ev) => {
    const code = ev.error || 'unknown';
    lastActivityAt = Date.now();
    if (code === 'aborted' && stoppedByUser) return;
    if (code === 'no-speech') return;
    if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'permission-denied') {
      fatalCode = code;
      finish('fatal');
      cb.onFatalError?.(
        'Доступ к микрофону или службе распознавания запрещён. Разрешите микрофон для сайта или выберите «Локальный Whisper» / «Диктовка iPhone».',
        code,
      );
      return;
    }
    if (code === 'network') {
      fatalCode = code;
      finish('network');
      cb.onFatalError?.(
        'Облачная служба распознавания браузера недоступна. Локальный Whisper работает прямо на iPhone без неё.',
        code,
      );
    }
  };

  rec.onend = () => {
    if (finished) return;
    if (!stoppedByUser && started && (cb.restartUntilStopped || restarts < 4)) {
      restarts++;
      setTimeout(() => {
        if (finished || stoppedByUser) return;
        try {
          rec.start();
        } catch {
          finish('end');
        }
      }, 200);
      return;
    }
    finish(stoppedByUser ? 'stopped' : fatalCode || 'silence');
  };

  const maxSeconds = cb.maxSeconds ?? 90;
  if (maxSeconds > 0) {
    maxTimer.id = setTimeout(() => {
      stoppedByUser = true;
      try {
        rec.stop();
      } catch {
        finish('timeout');
      }
    }, maxSeconds * 1000);
  }

  watchTimer.id = setTimeout(() => {
    if (!started && !finished) {
      try {
        rec.abort();
      } catch {
        // ignore
      }
      finish('start-timeout');
    }
  }, 4000);

  try {
    rec.start();
  } catch (err) {
    finish('start-failed');
    cb.onFatalError?.('Не удалось запустить распознавание: ' + String((err as Error)?.message || err), 'start-failed');
  }

  return {
    stop: () => {
      stoppedByUser = true;
      try {
        rec.stop();
      } catch {
        finish('stopped');
      }
      setTimeout(() => finish('stopped'), 800);
    },
    abort: () => {
      stoppedByUser = true;
      try {
        rec.abort();
      } catch {
        // ignore
      }
      finish('aborted');
    },
  };
}
