import React, { useState } from 'react';
import type { UserSettings } from '../types';
import type { TurnFeedback } from '../ai/feedback';
import { PronunciationPanel } from './PronunciationPanel';
import { LM } from './LooraIcons';

interface Props {
  feedback: TurnFeedback;
  extraNotes?: string[];
  settingsRef: React.RefObject<UserSettings>;
  onSpeak: (text: string, onDone?: () => void) => void;
  onStopSpeak: () => void;
  onUseBetter: (text: string) => void;
  onSavePhrase: (en: string, note?: string) => void;
  savedSet: Set<string>;
  canonical?: boolean;
  initialTab?: 'grammar' | 'pronunciation';
}

export function LessonFeedbackCard({
  feedback,
  extraNotes = [],
  settingsRef,
  onSpeak,
  onStopSpeak,
  onUseBetter,
  onSavePhrase,
  savedSet,
  canonical = false,
  initialTab = 'grammar',
}: Props) {
  const [tab, setTab] = useState<'grammar' | 'pronunciation'>(initialTab);
  const saved = savedSet.has(feedback.better.trim().toLowerCase());

  const cleanNotes = extraNotes.filter((n) => n && !/[А-Яа-яЁё]/.test(n)).slice(0, 3);

  return (
    <div className="l-fb-card" data-testid={canonical ? 'lesson-feedback-card' : undefined}>
      {/* Segmented control: Grammar | Pronunciation */}
      <div className="l-seg" role="tablist" aria-label="Feedback type">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'grammar'}
          className={`l-seg-btn${tab === 'grammar' ? ' active' : ''}`}
          onClick={() => {
            onStopSpeak();
            setTab('grammar');
          }}
          data-testid={canonical ? 'seg-grammar' : undefined}
        >
          Grammar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pronunciation'}
          className={`l-seg-btn${tab === 'pronunciation' ? ' active' : ''}`}
          onClick={() => {
            onStopSpeak();
            setTab('pronunciation');
          }}
          data-testid={canonical ? 'seg-pronunciation' : undefined}
        >
          Pronunciation
        </button>
      </div>

      {tab === 'grammar' ? (
        <div className="l-fb-grammar-body" data-testid={canonical ? 'grammar-tab-body' : undefined}>
          <div className="l-pron-sentence-card">
            <div className="l-grammar-label-sm">{"It's better to say:"}</div>
            <div className="l-pron-sentence l-grammar-better-text">{feedback.better}</div>
          </div>

          <div className="l-grammar-score-row">
            <div>
              <span className="l-grammar-score-num" data-testid={canonical ? 'grammar-score' : undefined}>
                {feedback.grammarScore}%
              </span>
              <span className="l-grammar-score-label">Grammar score</span>
            </div>
            <div className="l-grammar-quick-actions">
              <button
                type="button"
                className="l-circle-soft-btn"
                onClick={() => onSpeak(feedback.better)}
                aria-label="Listen to corrected sentence"
                title="Listen to corrected sentence"
              >
                <LM.Speaker size={18} />
              </button>
              <button
                type="button"
                className="l-circle-soft-btn"
                onClick={() => onSavePhrase(feedback.better, feedback.summaryLine)}
                aria-label="Save corrected sentence to vocabulary"
                title="Save phrase"
              >
                {saved ? <LM.BookmarkFilled size={18} color="#1E5BFF" /> : <LM.Bookmark size={18} />}
              </button>
            </div>
          </div>

          <div className="l-grammar-summary">{feedback.summaryLine}</div>

          {feedback.issues.filter((i) => i.original).length > 0 && (
            <ul className="l-grammar-issues" data-testid={canonical ? 'grammar-issues-list' : undefined}>
              {feedback.issues
                .filter((i) => i.original)
                .map((iss, idx) => (
                  <li key={`${iss.original}-${idx}`} className="l-grammar-issue-item">
                    <div className="l-grammar-pair">
                      <span className="l-pair-wrong">{iss.original}</span>
                      <span className="l-pair-arrow">→</span>
                      <span className="l-pair-right">{iss.suggestion}</span>
                    </div>
                    <div className="l-grammar-reason">{iss.reasonEn || `Use “${iss.suggestion}” here.`}</div>
                  </li>
                ))}
            </ul>
          )}

          {cleanNotes.length > 0 && (
            <ul className="l-grammar-issues">
              {cleanNotes.map((n, i) => (
                <li key={`extra-${i}`} className="l-grammar-issue-item">
                  <div className="l-grammar-reason">{n}</div>
                </li>
              ))}
            </ul>
          )}

          <div className="l-fb-btn-row">
            <button type="button" className="l-btn-soft-blue" onClick={() => onUseBetter(feedback.better)} data-testid={canonical ? 'use-better' : undefined}>
              Use in conversation
            </button>
            <button
              type="button"
              className="l-btn-outline"
              onClick={() => setTab('pronunciation')}
            >
              Say it now
            </button>
          </div>
        </div>
      ) : (
        <PronunciationPanel
          target={feedback.better || feedback.original}
          settingsRef={settingsRef}
          onSpeak={onSpeak}
          onStopSpeak={onStopSpeak}
          canonical={canonical}
        />
      )}

      {/* Bottom bar inspired by Loora's "Say it like a native speaker" */}
      <div className="l-native-tip-bar">
        <LM.Lightbulb size={18} color="#5B6573" />
        <span>Say it like a native speaker</span>
      </div>
    </div>
  );
}
