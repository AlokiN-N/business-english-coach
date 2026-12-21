import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { UserSettings } from '../types';
import { scorePronunciation, getBaselineWords, type PronScore, type PronWord } from '../ai/pronunciation';
import { estimateSpeechSeconds } from '../speech/tts';
import { useMicInput } from '../hooks/useMicInput';
import { LM } from './LooraIcons';

interface Props {
  target: string;
  settingsRef: React.RefObject<UserSettings>;
  onSpeak: (text: string, onDone?: () => void) => void;
  onStopSpeak?: () => void;
  canonical?: boolean;
}

export function PronunciationPanel({ target, settingsRef, onSpeak, onStopSpeak, canonical = false }: Props) {
  const [res, setRes] = useState<PronScore>(() => scorePronunciation(target, null));
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [looping, setLooping] = useState(false);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settingsLocalRef = useRef(settingsRef.current);
  settingsLocalRef.current = settingsRef.current;

  useEffect(() => {
    setRes(scorePronunciation(target, null));
    setSelectedWord(null);
  }, [target]);

  const ttsSettingsRef = settingsRef;

  const mic = useMicInput({
    settingsRef: ttsSettingsRef,
    onResult: (spoken) => {
      const targetToScore = selectedWord || target;
      const scored = scorePronunciation(targetToScore, spoken);
      if (selectedWord) {
        // Merge single-word attempt result into whole-sentence marks so other words stay consistent
        setRes((prev) => {
          const matchIdx = prev.words.findIndex((w) => w.word.toLowerCase() === selectedWord.toLowerCase());
          const mergedWords = prev.words.map((w, i) =>
            i === matchIdx
              ? { ...w, status: scored.words[0]?.status || 'missed', label: scored.words[0]?.label || 'Try again', tip: scored.words[0]?.tip || '' }
              : w,
          );
          const okCount = mergedWords.filter((w) => w.status === 'ok').length;
          const closeCount = mergedWords.filter((w) => w.status === 'close').length;
          const score = Math.round(((okCount + closeCount * 0.55) / Math.max(1, mergedWords.length)) * 100);
          return {
            attempted: true,
            score,
            words: mergedWords,
            heard: prev.heard ? `${prev.heard} (word: ${spoken})` : spoken,
            tip: scored.tip,
          };
        });
      } else {
        setRes(scored);
      }
      onStopSpeak?.();
    },
  });

  // Mic state ref helper for onStateChange mood? Keep local to component.
  const stopLoop = useCallback(() => {
    setLooping(false);
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    };
  }, []);

  const startLoop = useCallback(() => {
    onStopSpeak?.();
    setLooping(true);
  }, [onStopSpeak]);

  useEffect(() => {
    if (!looping) {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      return;
    }
    let cancelled = false;
    const tickSpeak = () => {
      if (cancelled) return;
      const textToSay = selectedWord || target;
      const estMs = estimateSpeechSeconds(textToSay, settingsLocalRef.current.speechRate || 0.95) * 1000;
      onSpeak(textToSay);
      loopTimerRef.current = setTimeout(tickSpeak, Math.min(9000, estMs + 1800));
    };
    tickSpeak();
    return () => {
      cancelled = true;
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    };
  }, [looping, selectedWord, target, onSpeak]);

  const toggleLoop = () => {
    if (looping) {
      stopLoop();
      onStopSpeak?.();
    } else {
      mic.cancel();
      startLoop();
    }
  };

  const handleTapWord = (w: PronWord) => {
    stopLoop();
    mic.cancel();
    setSelectedWord((prev) => (prev?.toLowerCase() === w.word.toLowerCase() ? null : w.word));
  };

  const activeTarget = selectedWord || target;
  const rows: PronWord[] = selectedWord
    ? (() => {
        const found = res.words.filter((w) => w.word.toLowerCase() === selectedWord.toLowerCase());
        return found.length > 0 ? [found[0]] : getBaselineWords(selectedWord).slice(0, 1);
      })()
    : res.words;

  const handleMic = () => {
    stopLoop();
    onStopSpeak?.();
    if (mic.status === 'recording') {
      mic.stop();
    } else if (mic.status === 'idle') {
      mic.start();
    }
  };

  return (
    <div className="l-pron-panel" data-testid={canonical ? 'pron-panel' : undefined}>
      {/* Sentence / target card with left black bar */}
      <div className="l-pron-sentence-card">
        {selectedWord && (
          <div className="l-pron-chip-banner">
            <span>
              Practicing word: <b>{selectedWord}</b>
            </span>
            <button type="button" className="l-tiny-close" onClick={() => setSelectedWord(null)} aria-label="Practice whole sentence">
              <LM.Close size={14} />
            </button>
          </div>
        )}
        <div className="l-pron-sentence" data-testid={canonical ? 'pron-target-sentence' : undefined}>
          {res.words.map((w, i) => {
            const isSel = selectedWord?.toLowerCase() === w.word.toLowerCase();
            const highlight = isSel || (res.attempted && !selectedWord && w.status !== 'ok');
            return (
              <React.Fragment key={`${w.word}-${i}`}>
                <button
                  type="button"
                  className={`l-p-tok${highlight ? ' peach' : ''}${isSel ? ' selected' : ''}`}
                  onClick={() => handleTapWord(w)}
                  title={`Practice pronunciation of ${w.word}`}
                >
                  {w.word}
                </button>{' '}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Toolbar row — like Loora's */}
      <div className="l-pron-toolbar">
        <button
          type="button"
          className={`l-loop-circle${looping ? ' active' : ''}`}
          onClick={toggleLoop}
          aria-label={looping ? 'Stop repeating model' : 'Loop model pronunciation'}
          title="Loop model pronunciation"
          data-testid={canonical ? 'pron-loop' : undefined}
        >
          <LM.InfinityLoop size={20} color={looping ? '#ffffff' : '#ffffff'} />
        </button>
        <button
          type="button"
          className="l-plain-icon-btn"
          onClick={() => {
            stopLoop();
            mic.cancel();
            onSpeak(activeTarget);
          }}
          aria-label="Listen to model pronunciation"
          title="Listen"
          data-testid={canonical ? 'pron-listen-model' : undefined}
        >
          <LM.Speaker size={21} />
        </button>

        <div className="l-pron-score-wrap" data-testid={canonical ? 'pron-score' : undefined}>
          {res.attempted ? <span className="l-pron-score-num">{res.score}%</span> : <span className="l-pron-score-dash">–</span>}
        </div>
        <span className="l-pron-practice-label">{res.attempted ? 'RETRY' : 'PRACTICE'}</span>
        <button
          type="button"
          className={`l-plain-icon-btn${mic.status === 'recording' ? ' rec' : ''}`}
          onClick={handleMic}
          aria-label={mic.status === 'recording' ? 'Stop recording' : 'Practice with microphone'}
          title="Practice with microphone"
          data-testid={canonical ? 'pron-mic-top' : undefined}
        >
          {mic.status === 'recording' ? <LM.Stop size={20} color="#fff" /> : <LM.Mic size={21} />}
        </button>
      </div>

      {/* Pronunciation breakdown table */}
      <div className="l-pron-table-wrap">
        <div className="l-pron-table-head">
          <span>Word</span>
          <span>Phone</span>
          <span>Feedback</span>
        </div>
        <div className="l-pron-rows" data-testid={canonical ? 'pron-words-table' : undefined}>
          {rows.map((w, i) => {
            const labelText = res.attempted || selectedWord ? w.label : 'Tap to practice';
            const good = res.attempted && w.status === 'ok';
            const okMid = res.attempted && w.status === 'close';
            return (
              <button
                type="button"
                key={`row-${w.word}-${i}`}
                className={`l-pron-row${selectedWord === w.word ? ' active' : ''}`}
                onClick={() => {
                  stopLoop();
                  onSpeak(w.word);
                }}
              >
                <span className="l-pron-col-word">{w.word}</span>
                <span className="l-pron-col-phone">{w.phonemes}</span>
                <span className={`l-pron-col-fb${good ? ' excellent' : okMid ? ' good' : res.attempted ? ' retry' : ''}`}>
                  {res.attempted && (
                    <span className="l-stars" aria-hidden="true">
                      {good ? (
                        <>
                          <LM.Star size={15} />
                          <LM.Star size={15} />
                        </>
                      ) : (
                        <LM.Star size={15} color={okMid ? '#F5B301' : '#C4C7CE'} />
                      )}
                    </span>
                  )}
                  <span>{labelText}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Word tip when selected */}
      {selectedWord && (
        <div className="l-word-tip-box" data-testid={canonical ? 'pron-word-tip' : undefined}>
          <b>{selectedWord}</b> <span className="l-muted">{phonemeForDisplay(selectedWord)}</span>
          <div className="l-word-tip-text">
            {res.attempted
              ? rows[0]?.tip
              : `Listen first, then say "${selectedWord}" out loud.`}
          </div>
        </div>
      )}

      {res.attempted && (
        <div className="l-pron-heard" data-testid={canonical ? 'pron-heard' : undefined}>
          <span className="l-muted">I heard: </span>“{res.heard}”
        </div>
      )}
      {res.attempted && <div className="l-pron-tip-line">{res.tip}</div>}

      {/* Hint & retry controls */}
      <div className="l-pron-hint">Tap any word to practice</div>

      {mic.status === 'recording' && (
        <div className="l-pron-status rec" data-testid={canonical ? 'pron-listening-status' : undefined}>
          <span className="l-pulse-dot" /> Listening… tap the mic when you finish
          {mic.kind === 'whisper' && <span className="l-status-sub"> (Offline Whisper)</span>}
        </div>
      )}
      {mic.status === 'transcribing' && (
        <div className="l-pron-status" data-testid={canonical ? 'pron-transcribing-status' : undefined}>
          Recognizing your speech{mic.whisperPct !== null ? `… model ${mic.whisperPct}%` : '…'}
        </div>
      )}
      {mic.error && <div className="l-inline-err">{mic.error}</div>}
      {mic.info && !mic.error && <div className="l-inline-info">{mic.info}</div>}

      <button
        type="button"
        className={`l-pron-big-mic-btn${mic.status === 'recording' ? ' recording' : ''}`}
        onClick={handleMic}
        disabled={mic.status === 'transcribing'}
        data-testid={canonical ? 'pron-retry' : undefined}
      >
        {mic.status === 'recording' ? <LM.Stop size={18} /> : <LM.Mic size={19} />}
        <span>{mic.status === 'recording' ? 'Stop & score' : mic.status === 'transcribing' ? 'Scoring…' : selectedWord ? `Practice "${selectedWord}"` : 'Practice with microphone'}</span>
      </button>
    </div>
  );
}

function phonemeForDisplay(w: string): string {
  return getBaselineWords(w)[0]?.phonemes || `/${w.toLowerCase()}/`;
}
