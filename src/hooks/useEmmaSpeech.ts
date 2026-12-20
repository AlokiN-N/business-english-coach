import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { UserSettings } from '../types';
import type { AvatarViewHandle } from '../avatar/AvatarView';
import type { SpeechDriver } from '../avatar/TalkingAvatar';
import { computeAmplitudeEnvelope } from '../avatar/visemes';
import { studioPlayer } from '../speech/studioAudio';
import { estimateSpeechSeconds, getVoicesNow, speakSystem, stopSystemSpeech } from '../speech/tts';
import { hasOpenAIKey, openaiTTS } from '../ai/openaiClient';

export interface UseEmmaSpeechOptions {
  settingsRef: RefObject<UserSettings>;
  avatarRef: RefObject<AvatarViewHandle | null>;
}

export function useEmmaSpeech({ settingsRef, avatarRef }: UseEmmaSpeechOptions) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingTag, setSpeakingTag] = useState<string | null>(null);
  const runRef = useRef(0);
  const mountedRef = useRef(true);
  const cancelFnsRef = useRef<(() => void)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const stop = useCallback(() => {
    runRef.current++;
    clearTimer();
    cancelFnsRef.current.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    cancelFnsRef.current = [];
    try {
      studioPlayer.stop();
    } catch {
      // ignore
    }
    stopSystemSpeech();
    avatarRef.current?.stopSpeech();
    if (mountedRef.current) {
      setIsSpeaking(false);
      setSpeakingTag(null);
    }
  }, [avatarRef]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stop();
    };
  }, [stop]);

  const speakSynthOnly = useCallback(
    (text: string, run: number, tag?: string, onDone?: () => void) => {
      const s = settingsRef.current;
      if (!s || run !== runRef.current) return;
      const rate = s.speechRate || 0.95;
      const est = estimateSpeechSeconds(text, rate);
      avatarRef.current?.startSynthSpeech(text, est, rate);

      let finished = false;
      const finish = (keepMouth?: boolean) => {
        if (finished || run !== runRef.current) return;
        finished = true;
        clearTimer();
        if (!keepMouth) {
          avatarRef.current?.stopSpeech();
          if (mountedRef.current) {
            setIsSpeaking(false);
            setSpeakingTag(null);
          }
        }
        onDone?.();
      };

      const handle = speakSystem(text, {
        voiceURI: s.preferredVoiceURI || undefined,
        rate,
        onStart: () => {
          if (run !== runRef.current) return;
          avatarRef.current?.startSynthSpeech(text, est, rate);
        },
        onBoundary: (ci, cl) => {
          if (run !== runRef.current) return;
          avatarRef.current?.onSynthBoundary(ci, cl);
        },
        onEnd: () => finish(false),
        onError: () => finish(false),
      });
      cancelFnsRef.current.push(() => handle.cancel());
      // If browser has no speech voices at all (e.g. minimal Linux), animate mouth for est duration and finish cleanly.
      // Otherwise keep a generous safety guard so UI never gets stuck in "speaking" if OS drops onend.
      const hasVoices = getVoicesNow().length > 0;
      timerRef.current = setTimeout(() => finish(false), hasVoices ? est * 3000 + 6000 : est * 1000 + 900);
      void tag;
    },
    [avatarRef, settingsRef],
  );

  const speak = useCallback(
    (
      text: string,
      opts: { audioUrl?: string; tag?: string; preferSynth?: boolean; onDone?: () => void } = {},
    ) => {
      stop();
      const cleanText = (text || '').trim();
      if (!cleanText) return;
      const run = runRef.current;
      const s = settingsRef.current;
      if (!s) return;
      const tag = opts.tag || cleanText.slice(0, 32);
      setIsSpeaking(true);
      setSpeakingTag(tag);

      // 1) Optional cloud OpenAI TTS (strictly opt-in via settings + user's own key)
      if (!opts.audioUrl && s.openaiTtsEnabled && hasOpenAIKey()) {
        let cancelledLocal = false;
        let audio: HTMLAudioElement | null = null;
        let objUrl = '';
        cancelFnsRef.current.push(() => {
          cancelledLocal = true;
          if (audio) {
            try {
              audio.pause();
            } catch {
              // ignore
            }
          }
          if (objUrl) URL.revokeObjectURL(objUrl);
        });
        openaiTTS(cleanText, 'tts-1', s.openaiTtsVoice || 'coral')
          .then(({ blob, samples, sampleRate }) => {
            if (cancelledLocal || run !== runRef.current) return;
            objUrl = URL.createObjectURL(blob);
            audio = new Audio(objUrl);
            audio.preload = 'auto';
            const env = computeAmplitudeEnvelope(samples, sampleRate, 60);
            const dur = samples.length / sampleRate;
            const driver: SpeechDriver = {
              duration: dur,
              envelope: env.values,
              envFps: env.fps,
              getTime: () => audio?.currentTime || 0,
            };
            audio.onended = () => {
              if (run !== runRef.current) return;
              avatarRef.current?.stopSpeech();
              setIsSpeaking(false);
              setSpeakingTag(null);
              opts.onDone?.();
            };
            audio.onerror = () => {
              if (run !== runRef.current) return;
              speakSynthOnly(cleanText, run, tag, opts.onDone);
            };
            avatarRef.current?.startAudioSpeech(driver, cleanText);
            audio.play().catch(() => {
              if (run === runRef.current) speakSynthOnly(cleanText, run, tag, opts.onDone);
            });
          })
          .catch(() => {
            if (run !== runRef.current) return;
            speakSynthOnly(cleanText, run, tag, opts.onDone);
          });
        return;
      }

      // 2) Studio MP3 file with envelope lip-sync
      if (opts.audioUrl) {
        studioPlayer
          .play(opts.audioUrl, {
            rate: s.speechRate || 1,
            onEnd: () => {
              if (run !== runRef.current) return;
              clearTimer();
              avatarRef.current?.stopSpeech();
              if (mountedRef.current) {
                setIsSpeaking(false);
                setSpeakingTag(null);
              }
              opts.onDone?.();
            },
            onError: () => {
              if (run !== runRef.current) return;
              avatarRef.current?.stopSpeech();
              speakSynthOnly(cleanText, run, tag, opts.onDone);
            },
          })
          .then(({ driver }) => {
            if (run !== runRef.current) {
              studioPlayer.stop();
              return;
            }
            avatarRef.current?.startAudioSpeech(driver, cleanText);
          })
          .catch(() => {
            if (run !== runRef.current) return;
            // Fallback to system speech if MP3 can't play
            speakSynthOnly(cleanText, run, tag, opts.onDone);
          });
        return;
      }

      // 3) Browser TTS voice synced to viseme timeline
      speakSynthOnly(cleanText, run, tag, opts.onDone);
    },
    [avatarRef, settingsRef, speakSynthOnly, stop],
  );

  return { isSpeaking, speakingTag, speak, stop };
}
