import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SCENARIOS, RECORDED_MODEL_IDS } from './scenarios';
import { QUIZ_POOL, QUIZ_DECKS, drawQuizQuestions } from './quizzes';

const publicDir = path.resolve(process.cwd(), 'public');

describe('scenarios integrity', () => {
  it('has 10 scenarios with exact expected schema and weights summing to 100', () => {
    expect(SCENARIOS).toHaveLength(10);
    const ids = new Set(SCENARIOS.map((s) => s.id));
    expect(ids.size).toBe(10);

    for (const s of SCENARIOS) {
      expect(s.promptEn.length).toBeGreaterThan(20);
      expect(s.modelEn.length).toBeGreaterThan(40);
      expect(s.followUps.length).toBeGreaterThanOrEqual(3);
      expect(s.usefulPhrases.length).toBeGreaterThanOrEqual(3);
      expect(s.vocabBank.length).toBeGreaterThanOrEqual(5);
      expect(s.starters.length).toBeGreaterThanOrEqual(3);
      const w = s.expectedPoints.reduce((sum, p) => sum + p.weight, 0);
      expect(w).toBe(100);
    }
  });

  it('all recorded opener MP3s and all recorded model MP3s exist in public/', () => {
    expect(RECORDED_MODEL_IDS.length).toBe(10);
    for (const s of SCENARIOS) {
      const opener = path.join(publicDir, s.promptAudio);
      expect(fs.existsSync(opener), `Missing opener MP3: ${opener}`).toBe(true);
      expect(fs.statSync(opener).size).toBeGreaterThan(10_000);

      expect(s.modelAudio).toBeTruthy();
      if (RECORDED_MODEL_IDS.includes(s.id)) {
        const mp = path.join(publicDir, s.modelAudio!);
        expect(fs.existsSync(mp), `Missing model MP3: ${mp}`).toBe(true);
        expect(fs.statSync(mp).size).toBeGreaterThan(20_000);
      }
    }
  });
});

describe('quiz questions & decks integrity', () => {
  it('pool has >= 80 unique questions covering all 4 skills', () => {
    expect(QUIZ_POOL.length).toBeGreaterThanOrEqual(80);
    const ids = new Set(QUIZ_POOL.map((q) => q.id));
    expect(ids.size).toBe(QUIZ_POOL.length);
    for (const skill of ['grammar', 'vocabulary', 'communication', 'reading'] as const) {
      expect(QUIZ_POOL.filter((q) => q.skill === skill).length).toBeGreaterThanOrEqual(10);
    }
  });

  it('every question has unique options, valid correctIndex and Russian explanation', () => {
    for (const q of QUIZ_POOL) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(Number.isInteger(q.correctIndex)).toBe(true);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanationRu.length).toBeGreaterThan(10);
      expect(['A2', 'B1', 'B2', 'C1']).toContain(q.level);
      if (q.skill === 'reading') {
        expect(q.passageEn && q.passageEn.length > 200).toBe(true);
      }
    }
  });

  it('has at least 6 decks and drawQuizQuestions returns fresh unique sets', () => {
    expect(QUIZ_DECKS.length).toBeGreaterThanOrEqual(6);
    for (const deck of QUIZ_DECKS) {
      for (let run = 0; run < 20; run++) {
        const drawn = drawQuizQuestions(deck.id, 10);
        expect(drawn).toHaveLength(10);
        expect(new Set(drawn.map((q) => q.id)).size).toBe(10);
        for (const q of drawn) {
          expect(QUIZ_POOL.some((x) => x.id === q.id)).toBe(true);
        }
      }
    }
  });
});
