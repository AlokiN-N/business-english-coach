import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { UserSettings } from '../types';
import { MicRecorder, type RecordingResult } from '../speech/recorder';
import { whisperClient } from '../speech/whisperClient';
import { isBrowserSpeechLikelyUsable, startLiveRecognition } from '../speech/recognition';
import { isIOSDevice, primeSpeechAndAudio } from '../speech/tts';
import { studioPlayer } from '../speech/studioAudio';

export type MicStatus = 'idle' | 'recording' | 'transcribing';

export interface MicCallbacks {
  settingsRef: RefObject<UserSettings>;
  onResult: (text: string, meta: { method: 'browser' | 'whisper'; audioUrl?: string }) => void;
  onStateChange?: (state: MicStatus) => void;
  /** Open-ended Unlimited Talk: keep speech recognition running until the learner taps Stop. */
  unlimited?: boolean;
}

export function useMicInput({ settingsRef, onResult, onStateChange, unlimited = false }: MicCallbacks) {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [kind, setKind] = useState<'browser' | 'whisper' | null>(null);
  const [interim, setInterim] = useState('');
  const [level, setLevel] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [whisperPct, setWhisperPct] = useState<number | null>(null);

  const recorderRef = useRef<MicRecorder | null>(null);
  const lastAudioUrlRef = useRef<string | null>(null);
  const liveRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const attemptRef = useRef(0);
  const mountedRef = useRef(true);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  const applyStatus = useCallback((s: MicStatus) => {
    if (!mountedRef.current) return;
    setStatus(s);
    onStateChangeRef.current?.(s);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const unsub = whisperClient.onProgress((pct) => {
      if (!mountedRef.current) return;
      if (pct >= 0) setWhisperPct(Math.round(pct));
    });
    return () => {
      mountedRef.current = false;
      attemptRef.current++;
      try {
        liveRef.current?.abort();
      } catch {
        // ignore
      }
      try {
        void recorderRef.current?.cancel();
      } catch {
        // ignore
      }
      if (lastAudioUrlRef.current) {
        try { URL.revokeObjectURL(lastAudioUrlRef.current); } catch { /* ignore */ }
      }
      unsub();
    };
  }, []);

  const cancel = useCallback(() => {
    attemptRef.current++;
    try {
      liveRef.current?.abort();
    } catch {
      // ignore
    }
    liveRef.current = null;
    try {
      void recorderRef.current?.cancel();
    } catch {
      // ignore
    }
    if (mountedRef.current) {
      setKind(null);
      setInterim('');
      setLevel(0);
      applyStatus('idle');
    }
  }, [applyStatus]);

  const runWhisper = useCallback(
    async (res: RecordingResult, myId: number) => {
      if (myId !== attemptRef.current || !mountedRef.current) return;
      applyStatus('transcribing');
      try {
        const text = await whisperClient.transcribe(res.samples16k);
        if (myId !== attemptRef.current || !mountedRef.current) return;
        const clean = (text || '').trim();
        setInterim('');
        applyStatus('idle');
        setKind(null);
        if (clean) {
          let audioUrl: string | undefined;
          try {
            if (lastAudioUrlRef.current) URL.revokeObjectURL(lastAudioUrlRef.current);
            audioUrl = URL.createObjectURL(res.blob);
            lastAudioUrlRef.current = audioUrl;
          } catch { audioUrl = undefined; }
          onResultRef.current(clean, { method: 'whisper', audioUrl });
        } else {
          setError('I didn’t catch any words — try speaking a bit closer to the microphone, or type below.');
        }
      } catch {
        if (myId !== attemptRef.current || !mountedRef.current) return;
        applyStatus('idle');
        setKind(null);
        setError('Local Whisper could not transcribe that audio. Try again or use the keyboard.');
      } finally {
        if (mountedRef.current) setWhisperPct(null);
      }
    },
    [applyStatus],
  );

  const startWhisper = useCallback(
    async (myId: number) => {
      setError('');
      setInfo('');
      if (!recorderRef.current) recorderRef.current = new MicRecorder();
      const rec = recorderRef.current;
      if (rec.isRecording) return;

      whisperClient.init().catch(() => {});

      try {
        await rec.start({
          onLevel: (lv) => {
            if (myId === attemptRef.current) setLevel(lv);
          },
          // In Unlimited Talk the learner controls the length of each recording.
          maxSeconds: unlimited ? 0 : 60,
          onAutoStop: (res) => {
            void runWhisper(res, myId);
          },
        });
        if (myId !== attemptRef.current) {
          void rec.cancel();
          return;
        }
        setKind('whisper');
        setInterim('');
        applyStatus('recording');
      } catch (e) {
        if (myId !== attemptRef.current || !mountedRef.current) return;
        applyStatus('idle');
        setKind(null);
        setError((e as Error)?.name === 'NotAllowedError' || /permission|denied/i.test((e as Error)?.message || '')
          ? 'Microphone access is blocked. Allow microphone permission in your browser or iPhone settings, or type below.'
          : 'Could not open the microphone. Check permission and try again, or use the keyboard.');
      }
    },
    [applyStatus, runWhisper, unlimited],
  );

  const stopWhisper = useCallback(async (myId: number) => {
    const rec = recorderRef.current;
    if (!rec || !rec.isRecording) {
      applyStatus('idle');
      return;
    }
    applyStatus('transcribing');
    setLevel(0);
    try {
      const res = await rec.stop();
      await runWhisper(res, myId);
    } catch {
      if (myId === attemptRef.current) {
        applyStatus('idle');
        setKind(null);
        setError('Recording could not be processed — please try again or type below.');
      }
    }
  }, [applyStatus, runWhisper]);

  const start = useCallback(() => {
    const settings = settingsRef.current;
    const myId = ++attemptRef.current;
    setError('');
    setInfo('');
    try {
      studioPlayer.unlock();
      primeSpeechAndAudio();
    } catch {
      // ignore audio unlock errors
    }

    if (settings.micMode === 'keyboard') {
      setError('Keyboard mode is on in Settings — type your answer in the text box below.');
      return;
    }

    // Always stop existing session cleanly before starting a new one
    try {
      liveRef.current?.abort();
    } catch {
      // ignore
    }
    liveRef.current = null;

    const useLocalWhisper = settings.micMode === 'whisper' || isIOSDevice() || !isBrowserSpeechLikelyUsable();
    if (useLocalWhisper) {
      void startWhisper(myId);
      return;
    }

    // Browser live recognition with automatic fallback to local Whisper
    let gotAny = false;
    let handledEnd = false;
    const handle = startLiveRecognition({
      // Unlimited Talk has no hard recording timer; other lesson types keep a concise turn cap.
      maxSeconds: unlimited ? 0 : 60,
      restartUntilStopped: unlimited,
      lang: 'en-US',
      onStart: () => {
        if (myId !== attemptRef.current) return;
        setKind('browser');
        applyStatus('recording');
      },
      onUpdate: (full) => {
        if (myId !== attemptRef.current) return;
        gotAny = true;
        setInterim(full);
      },
      onEnd: (finalText, reason) => {
        if (myId !== attemptRef.current || handledEnd) return;
        handledEnd = true;
        liveRef.current = null;
        setInterim('');
        applyStatus('idle');
        setKind(null);
        if (((reason === 'start-timeout' || reason === 'start-failed') && !gotAny && settingsRef.current.micMode === 'auto') || (reason === 'network' && settingsRef.current.micMode === 'auto')) {
          setInfo('Using local on-device Whisper for offline speech recognition…');
          void startWhisper(myId);
          return;
        }
        const clean = finalText.trim();
        if (clean) {
          onResultRef.current(clean, { method: 'browser' });
        } else if (reason !== 'aborted' && reason !== 'stopped') {
          setError('I didn’t hear anything — tap the microphone and speak English, or type below.');
        }
      },
      onFatalError: (_msg, code) => {
        if (myId !== attemptRef.current || handledEnd) return;
        handledEnd = true;
        liveRef.current = null;
        setInterim('');
        applyStatus('idle');
        setKind(null);
        if ((code === 'network' || code === 'service-not-allowed') && settingsRef.current.micMode === 'auto') {
          setInfo('Online speech service unavailable — switching to local Whisper on your device.');
          void startWhisper(myId);
          return;
        }
        if (code === 'not-allowed' || code === 'permission-denied') {
          setError('Microphone permission denied. Please allow mic access, or type your reply below.');
        } else {
          setError('Speech recognition is unavailable right now — please try typing or switch to Local Whisper in Settings.');
        }
      },
    });
    liveRef.current = handle;
    setKind('browser');
    applyStatus('recording');
  }, [applyStatus, settingsRef, startWhisper]);

  const stop = useCallback(() => {
    if (kind === 'whisper' || (status === 'recording' && recorderRef.current?.isRecording)) {
      void stopWhisper(attemptRef.current);
    } else {
      liveRef.current?.stop();
    }
  }, [kind, status, stopWhisper]);

  return { status, kind, interim, level, error, info, whisperPct, start, stop, cancel };
}
