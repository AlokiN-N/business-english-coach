// System speech synthesis wrapper (browser voices on the device, incl. iOS Samantha / enhanced voices).

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

let cachedVoices: SpeechSynthesisVoice[] = [];

export function getVoicesNow(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) cachedVoices = list;
  return cachedVoices;
}

export async function loadVoices(timeoutMs = 2000): Promise<SpeechSynthesisVoice[]> {
  if (!isTtsSupported()) return [];
  const immediate = getVoicesNow();
  if (immediate.length > 0) return immediate;
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const done = () => {
      synth.removeEventListener('voiceschanged', onChange);
      clearTimeout(timer);
      const v = getVoicesNow();
      resolve(v);
    };
    const onChange = () => {
      if (synth.getVoices().length > 0) done();
    };
    synth.addEventListener('voiceschanged', onChange);
    const timer = setTimeout(done, timeoutMs);
  });
}

export function getEnglishVoices(voices = getVoicesNow()): SpeechSynthesisVoice[] {
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang) || v.lang.toLowerCase() === 'en');
  const qualityRank = (v: SpeechSynthesisVoice) => {
    const n = v.name.toLowerCase();
    let score = 0;
    if (/enhanced|premium|natural|neural|siri/.test(n)) score += 50;
    if (/samantha|ava|allison|zoe|evan|nicky/.test(n)) score += 40;
    if (/aria|jenny|ana|emma|sarah|linda|michelle|catherine/.test(n)) score += 35;
    if (/google us english/.test(n)) score += 35;
    if (/karen|moira|tessa|serena|kate|stephanie|martha|melina/.test(n)) score += 25;
    if (v.lang.toLowerCase().startsWith('en-us')) score += 15;
    else if (v.lang.toLowerCase().startsWith('en-gb')) score += 10;
    if (v.localService) score += 5;
    return score;
  };
  return en.sort((a, b) => qualityRank(b) - qualityRank(a) || a.name.localeCompare(b.name));
}

export function resolveEnglishVoice(preferredURI?: string): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (!voices.length) return null;
  if (preferredURI) {
    const found = voices.find((v) => v.voiceURI === preferredURI);
    if (found) return found;
  }
  return voices[0];
}

export function splitIntoChunks(text: string, maxLen = 230): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean ? [clean] : [];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).trim().length <= maxLen) {
      cur = (cur + ' ' + s).trim();
    } else {
      if (cur) chunks.push(cur);
      if (s.length <= maxLen) cur = s;
      else {
        // Hard split very long sentence at commas or spaces
        const words = s.split(' ');
        let part = '';
        for (const w of words) {
          if ((part + ' ' + w).trim().length > maxLen) {
            if (part) chunks.push(part);
            part = w;
          } else part = (part + ' ' + w).trim();
        }
        cur = part;
      }
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

export interface SpeakOptions {
  voiceURI?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onBoundary?: (charIndex: number, charLength?: number) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

let activeSpeakToken = 0;

export function stopSystemSpeech(): void {
  activeSpeakToken++;
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function estimateSpeechSeconds(text: string, rate = 1): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  // ~2.4 words per second at rate 1.0 including natural sentence pauses
  return Math.max(1, (words / (2.35 * rate)) + 0.9);
}

export function speakSystem(text: string, opts: SpeakOptions = {}): { cancel: () => void } {
  const token = ++activeSpeakToken;
  // Keep conversational replies in fewer, fuller utterances; short utterances sound clipped and robotic.
  const chunks = splitIntoChunks(text, 460);
  if (!isTtsSupported() || chunks.length === 0) {
    opts.onError?.('Синтез речи в этом браузере недоступен.');
    return { cancel: () => {} };
  }

  let voice = resolveEnglishVoice(opts.voiceURI);
  const rate = opts.rate ?? 1;
  const pitch = opts.pitch ?? 1;
  const synth = window.speechSynthesis;
  synth.cancel();

  let cancelled = false;
  let index = 0;
  let globalOffset = 0;
  let watchdog: ReturnType<typeof setTimeout> | null = null;
  let keepAlive: ReturnType<typeof setInterval> | null = null;

  const clearTimers = () => {
    if (watchdog) clearTimeout(watchdog);
    if (keepAlive) clearInterval(keepAlive);
    watchdog = null;
    keepAlive = null;
  };

  const cleanupFinish = (isErr = false) => {
    clearTimers();
    if (cancelled || token !== activeSpeakToken) return;
    if (isErr) opts.onError?.('Браузер прервал озвучивание.');
    else opts.onEnd?.();
  };

  const speakNext = () => {
    if (cancelled || token !== activeSpeakToken) return;
    if (index >= chunks.length) {
      cleanupFinish(false);
      return;
    }
    const chunkText = chunks[index];
    const baseOffset = globalOffset;
    globalOffset += chunkText.length + 1;
    const u = new SpeechSynthesisUtterance(chunkText);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = 'en-US';
    }
    u.rate = rate;
    u.pitch = pitch;

    let ended = false;
    const finishChunk = (ok: boolean) => {
      if (ended) return;
      ended = true;
      if (watchdog) clearTimeout(watchdog);
      if (cancelled || token !== activeSpeakToken) return;
      if (!ok) {
        cleanupFinish(true);
        return;
      }
      opts.onBoundary?.(baseOffset + chunkText.length, 1);
      index++;
      // Leave a small human-like breath between rare long-text chunks, not a hard 60 ms splice.
      setTimeout(speakNext, /[.!?…]\s*$/.test(chunkText) ? 135 : 45);
    };

    u.onstart = () => {
      if (index === 0) opts.onStart?.();
    };
    u.onboundary = (ev) => {
      if (typeof ev.charIndex === 'number') {
        opts.onBoundary?.(baseOffset + ev.charIndex, (ev as SpeechSynthesisEvent & { charLength?: number }).charLength || 4);
      }
    };
    u.onend = () => finishChunk(true);
    u.onerror = (ev) => {
      const code = (ev as SpeechSynthesisErrorEvent).error;
      if (code === 'interrupted' || code === 'canceled') return;
      finishChunk(false);
    };

    const est = estimateSpeechSeconds(chunkText, rate);
    watchdog = setTimeout(() => {
      // On iOS speechSynthesis occasionally stalls — rescue cleanly.
      try {
        synth.cancel();
      } catch {
        // ignore
      }
      finishChunk(true);
    }, est * 1000 * 2.4 + 3500);

    synth.speak(u);
  };

  // Keep iOS long-running queue alive gently
  keepAlive = setInterval(() => {
    if (synth.speaking && !cancelled) {
      try {
        synth.resume();
      } catch {
        // ignore
      }
    }
  }, 9000);

  // Some browsers return an empty voice list on first page load. Wait for the native voices
  // instead of silently speaking with a low-quality default voice for Emma's first reply.
  if (getVoicesNow().length > 0) {
    setTimeout(speakNext, 20);
  } else {
    void loadVoices(1800).then(() => {
      if (cancelled || token !== activeSpeakToken) return;
      voice = resolveEnglishVoice(opts.voiceURI);
      speakNext();
    });
  }

  return {
    cancel: () => {
      cancelled = true;
      clearTimers();
      if (token === activeSpeakToken) {
        activeSpeakToken++;
        try {
          synth.cancel();
        } catch {
          // ignore
        }
      }
    },
  };
}

let primed = false;

/** Must be called inside a user gesture on iOS to unlock speech and audio playback. */
export function primeSpeechAndAudio(): void {
  if (primed) return;
  primed = true;
  try {
    if (isTtsSupported()) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch {
    // ignore
  }
}
