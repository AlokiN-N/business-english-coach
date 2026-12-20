import { computeAmplitudeEnvelope } from '../avatar/visemes';
import type { SpeechDriver } from '../avatar/TalkingAvatar';

export interface StudioTrack {
  url: string;
  duration: number;
  envelope: Float32Array;
  envFps: number;
}

const trackCache = new Map<string, Promise<StudioTrack>>();

export function resolvePublicUrl(relOrAbs: string): string {
  if (/^https?:\/\//i.test(relOrAbs) || relOrAbs.startsWith('blob:') || relOrAbs.startsWith('data:')) {
    return relOrAbs;
  }
  const base = import.meta.env.BASE_URL || '/';
  const cleanRel = relOrAbs.replace(/^\/+/, '');
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  // Root-relative path for dev or relative path for GitHub Pages subpaths
  if (cleanBase === '/') return `/${cleanRel}`;
  return `${window.location.origin}${cleanBase}${cleanRel}`;
}

async function decodeEnvelope(url: string): Promise<{ samples: Float32Array; sampleRate: number; duration: number }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Audio load failed: HTTP ${res.status}`);
  const arr = await res.arrayBuffer();
  const OfflineAC = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const offline = new OfflineAC(1, 44100, 44100);
  const decoded = await offline.decodeAudioData(arr.slice(0));
  return { samples: decoded.getChannelData(0), sampleRate: decoded.sampleRate, duration: decoded.duration };
}

export function getStudioTrack(relOrAbsUrl: string, fallbackDurationSec?: number): Promise<StudioTrack> {
  const url = resolvePublicUrl(relOrAbsUrl);
  const cached = trackCache.get(url);
  if (cached) return cached;
  const p = decodeEnvelope(url)
    .then(({ samples, sampleRate, duration }) => {
      const env = computeAmplitudeEnvelope(samples, sampleRate, 60);
      return { url, duration, envelope: env.values, envFps: env.fps };
    })
    .catch((err) => {
      if (fallbackDurationSec) {
        return {
          url,
          duration: fallbackDurationSec,
          envelope: new Float32Array(Math.ceil(fallbackDurationSec * 60)).fill(0.6),
          envFps: 60,
        };
      }
      trackCache.delete(url);
      throw err;
    });
  trackCache.set(url, p);
  return p;
}

class StudioAudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private unlocked = false;
  private activeStop: (() => void) | null = null;

  get element(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      const a = this.audio as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
        mozPreservesPitch?: boolean;
      };
      a.preservesPitch = true;
      a.webkitPreservesPitch = true;
      a.mozPreservesPitch = true;
    }
    return this.audio;
  }

  unlock() {
    const a = this.element;
    if (this.unlocked) return;
    try {
      // 1-second silent WAV data URI — unlocks HTMLAudioElement playback on iOS after user gesture
      const silentWav =
        'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
      a.src = silentWav;
      const prevVol = a.volume;
      a.volume = 0;
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          a.pause();
          a.currentTime = 0;
          a.volume = prevVol;
          this.unlocked = true;
        }).catch(() => {
          a.volume = prevVol;
        });
      }
    } catch {
      // ignore
    }
  }

  stop() {
    if (this.activeStop) {
      this.activeStop();
      this.activeStop = null;
    }
    const a = this.audio;
    if (a) {
      try {
        a.pause();
      } catch {
        // ignore
      }
    }
  }

  async play(
    relOrAbsUrl: string,
    opts: {
      fallbackDurationSec?: number;
      rate?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (msg: string) => void;
    } = {},
  ): Promise<{ driver: SpeechDriver; stop: () => void }> {
    this.stop();
    const track = await getStudioTrack(relOrAbsUrl, opts.fallbackDurationSec);
    const a = this.element;
    const rate = opts.rate ?? 1;
    a.src = track.url;
    a.playbackRate = rate;
    (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    a.currentTime = 0;
    a.volume = 1;

    let endedClean = false;
    const onEnded = () => {
      cleanup();
      if (!endedClean) return;
      opts.onEnd?.();
    };
    const onErr = () => {
      cleanup();
      opts.onError?.('Не удалось воспроизвести аудио.');
    };
    const cleanup = () => {
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onErr);
      if (this.activeStop === stopFn) this.activeStop = null;
    };
    const stopFn = () => {
      cleanup();
      try {
        a.pause();
      } catch {
        // ignore
      }
      opts.onEnd?.();
    };
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onErr);
    this.activeStop = stopFn;

    try {
      await a.play();
      opts.onStart?.();
    } catch (err) {
      cleanup();
      throw new Error('Нажмите ещё раз, чтобы включить звук на iPhone.');
    }

    const driver: SpeechDriver = {
      duration: track.duration,
      envelope: track.envelope,
      envFps: track.envFps,
      getTime: () => a.currentTime,
    };
    return { driver, stop: stopFn };
  }
}

export const studioPlayer = new StudioAudioPlayer();

if (typeof window !== 'undefined') {
  const unlockOnce = () => {
    studioPlayer.unlock();
    import('./tts').then((m) => m.primeSpeechAndAudio()).catch(() => {});
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
}
