import { describe, expect, it } from 'vitest';
import {
  checkGrammar,
  countWords,
  countFillers,
  findLinkers,
  findPoliteMarkers,
  applyGrammarSuggestions,
} from './grammar';

describe('grammar checker', () => {
  it('detects classic business English mistakes', () => {
    const s = checkGrammar('I am agree with you, and he don\'t understand it.');
    const originals = s.map((i) => i.original.toLowerCase());
    expect(originals.some((o) => o.includes('am agree'))).toBe(true);
    expect(originals.some((o) => o.includes("don't"))).toBe(true);
    for (const i of s) {
      expect(i.suggestion).toBeTruthy();
      expect(i.reasonRu).toBeTruthy();
    }
  });

  it('fixes discuss about and missing modals/to', () => {
    const s1 = checkGrammar("Let's discuss about the budget.");
    expect(s1.some((i) => i.suggestion === 'discuss')).toBe(true);

    const s2 = checkGrammar('We can to deliver on time.');
    expect(s2.some((i) => i.suggestion.toLowerCase().startsWith('can deliver'))).toBe(true);
  });

  it('fixes prepositions on weekdays, in next week, interested on', () => {
    expect(checkGrammar('Let us meet in Monday at 10.')[0]?.suggestion).toBe('on Monday');
    expect(checkGrammar('I am interested on this offer.').some((i) => i.suggestion === 'interested in')).toBe(true);
    expect(checkGrammar('We will meet in next week.').some((i) => i.suggestion.toLowerCase() === 'next week')).toBe(true);
  });

  it('fixes past tense after didn\'t', () => {
    expect(checkGrammar("He didn't went to the meeting.").some((i) => i.suggestion.toLowerCase() === "didn't go")).toBe(true);
    expect(checkGrammar("I didn't sent the report.").some((i) => i.suggestion.toLowerCase() === "didn't send")).toBe(true);
  });

  it('fixes uncountable nouns and comparatives', () => {
    expect(checkGrammar('Can you give me more informations?').some((i) => i.suggestion === 'information')).toBe(true);
    expect(checkGrammar('This is more better for us.').some((i) => i.suggestion === 'better')).toBe(true);
  });

  it('does not invent false positives on clean business sentences', () => {
    const clean =
      'Thank you for your time today. We agreed on the delivery schedule and Anna is responsible for the budget. Could you please send me the updated proposal by Friday?';
    expect(checkGrammar(clean)).toEqual([]);
  });

  it('counts words, fillers, linkers and polite markers', () => {
    expect(countWords("I'm very happy — we'll meet on Monday.")).toBeGreaterThanOrEqual(6);
    expect(countWords('')).toBe(0);

    const f = countFillers('Um, like, we should um finish it you know.');
    expect(f.count).toBeGreaterThanOrEqual(3);

    expect(findLinkers('Because costs rose, we chose a partner; however, quality improved.')).toEqual(
      expect.arrayContaining(['because', 'however']),
    );
    expect(findPoliteMarkers('Could you please help us? Thank you!')).toEqual(expect.arrayContaining(['could', 'please', 'thank']));
  });

  it('applyGrammarSuggestions returns corrected text', () => {
    const fixed = applyGrammarSuggestions('We discuss about the price because he don\'t like it.');
    expect(fixed.toLowerCase()).toContain('discuss the price');
    expect(fixed).toContain("doesn't");
  });
});
