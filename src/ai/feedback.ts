import type { GrammarIssue } from '../types';
import { checkGrammar } from './grammar';

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
}

export interface TurnFeedback {
  original: string;
  better: string;
  issues: GrammarIssue[];
  spans: HighlightSpan[];
  hasCorrections: boolean;
  grammarScore: number; // 0..100 (1 issue -> 87% like Loora!)
  summaryLine: string;
}

/** Replaces occurrences of `needle` in `haystack` (case-insensitive) once per distinct issue, keeping clean spacing. */
function replaceCI(haystack: string, needle: string, replacement: string): string {
  const idx = haystack.toLowerCase().indexOf(needle.toLowerCase());
  if (idx < 0) return haystack;
  return haystack.slice(0, idx) + replacement + haystack.slice(idx + needle.length);
}

export function polishSentence(s: string): string {
  let out = (s || '').trim().replace(/\s+([,.!?;:])/g, '$1').replace(/\s{2,}/g, ' ');
  if (out && /^[a-z]/.test(out)) out = out.charAt(0).toUpperCase() + out.slice(1);
  if (out && !/[.!?]$/.test(out)) out += '.';
  return out;
}

export function analyzeTurn(textRaw: string): TurnFeedback {
  const original = textRaw.trim();
  if (/[А-Яа-яЁё]/.test(original)) {
    return {
      original: original.replace(/[А-Яа-яЁё]+/g, ' ').replace(/\s+/g, ' ').trim(),
      better: 'In our meeting today, I would like to share a few clear ideas.',
      issues: [],
      spans: [],
      hasCorrections: true,
      grammarScore: 60,
      summaryLine: 'Emma practises Business English in English — here’s a natural sentence you can use to practise.',
    };
  }
  const rawIssues = checkGrammar(original);

  // Compute highlight spans on ORIGINAL text (non-overlapping) and apply clean replacements
  const spans: HighlightSpan[] = [];
  const appliedIssues: GrammarIssue[] = [];
  let better = original;

  // Sort issues by position in text
  const located = rawIssues
    .map((iss) => {
      let pos = original.toLowerCase().indexOf(iss.original.toLowerCase());
      if (pos < 0 && iss.original === 'hey man/bro') {
        const m = /\bhey (man|bro|dude)\b/i.exec(original);
        if (m && m.index !== undefined) pos = m.index;
      }
      return { iss, pos };
    })
    .filter((x) => x.pos >= 0)
    .sort((a, b) => a.pos - b.pos);

  for (const { iss } of located) {
    let spanStart = spans.length === 0 ? -1 : -1;
    // Find first non-overlapping occurrence not yet marked
    const lowerOrig = iss.original.toLowerCase();
    let cursor = 0;
    while (true) {
      const found = original.toLowerCase().indexOf(lowerOrig, cursor);
      if (found < 0) break;
      const end = found + iss.original.length;
      const clash = spans.some((sp) => found < sp.end && end > sp.start);
      if (!clash) {
        spanStart = found;
        spans.push({ start: found, end, text: iss.original });
        break;
      }
      cursor = end;
    }

    // Build better by replacing the nth occurrence or first remaining copy in better
    const betterLower = better.toLowerCase();
    const inBetter = betterLower.indexOf(lowerOrig);
    if (inBetter >= 0 && iss.suggestion) {
      better = better.slice(0, inBetter) + iss.suggestion + better.slice(inBetter + iss.original.length);
      appliedIssues.push(iss);
    }
    void spanStart;
  }

  better = polishSentence(better);

  const filteredIssues = (appliedIssues.length > 0 ? appliedIssues : located.map((l) => l.iss).filter((i) => spans.some((s) => s.text.toLowerCase() === i.original.toLowerCase()))).filter(
    (i) => !/[А-Яа-яЁё]/.test((i.original || '') + (i.suggestion || '') + (i.reasonEn || '')),
  );
  const uniqReasons: string[] = [];
  for (const iss of filteredIssues) {
    const r = iss.reasonEn || `Consider saying "${iss.suggestion}" instead of "${iss.original}".`;
    if (!uniqReasons.includes(r)) uniqReasons.push(r);
  }

  // Deduplicate spans in case loop pushed twice
  const cleanSpans: HighlightSpan[] = [];
  for (const sp of spans) {
    if (!cleanSpans.some((c) => sp.start < c.end && sp.end > c.start)) cleanSpans.push(sp);
  }
  cleanSpans.sort((a, b) => a.start - b.start);

  const hasCorrections = better.toLowerCase() !== original.toLowerCase() || cleanSpans.length > 0;
  const grammarScore = cleanSpans.length === 0 ? 100 : Math.max(40, 100 - cleanSpans.length * 13);

  return {
    original,
    better: hasCorrections ? better : polishSentence(original),
    issues: filteredIssues.length > 0 ? filteredIssues : uniqReasons.map((r) => ({ original: '', suggestion: '', reasonRu: '', reasonEn: r })),
    spans: cleanSpans,
    hasCorrections: hasCorrections && (cleanSpans.length > 0 || better.toLowerCase() !== original.toLowerCase()),
    grammarScore,
    summaryLine: cleanSpans.length === 0
      ? 'Well done — your sentence sounds natural and clear!'
      : cleanSpans.length === 1
        ? 'One quick tweak will make this sound much more natural.'
        : `A few small tweaks (${cleanSpans.length}) will make this sound much more natural.`,
  };
}
