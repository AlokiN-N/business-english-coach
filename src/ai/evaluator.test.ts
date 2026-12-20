import { describe, expect, it } from 'vitest';
import { evaluateScenarioAnswer, evaluateShadowing } from './evaluator';
import { SCENARIOS } from '../data/scenarios';

describe('evaluateScenarioAnswer', () => {
  it('returns valid AnswerEvaluation structure for every scenario model answer', () => {
    for (const s of SCENARIOS) {
      const ev = evaluateScenarioAnswer(s.modelEn, s);
      expect(ev.total).toBeGreaterThanOrEqual(0);
      expect(ev.total).toBeLessThanOrEqual(100);
      expect(ev.subscores).toHaveLength(4);
      for (const sub of ev.subscores) {
        expect(sub.max).toBe(25);
        expect(sub.value).toBeGreaterThanOrEqual(0);
        expect(sub.value).toBeLessThanOrEqual(25);
      }
      expect(ev.coveredPoints).toHaveLength(s.expectedPoints.length);
      expect(ev.wordsCount).toBeGreaterThan(20);
      expect(typeof ev.improvedVersionEn).toBe('string');
    }
  });

  it('gives higher score and better coverage to rich relevant answers than empty ones', () => {
    const s = SCENARIOS[0]; // Job interview
    const weak = evaluateScenarioAnswer('Hi.', s);
    const rich = evaluateScenarioAnswer(
      'Over the past five years I worked in project management and led cross-functional teams. What interests me most about this role is the chance to use my organizational skills to improve delivery results. For example, last year I coordinated three suppliers and reduced delays by twenty percent, so I believe I can bring real value to your team because I love organizing clear plans and meeting deadlines.',
      s,
    );
    expect(rich.total).toBeGreaterThan(weak.total + 25);
    expect(rich.coveredPoints.filter(Boolean).length).toBeGreaterThan(weak.coveredPoints.filter(Boolean).length);
    expect(rich.improvedVersionEn.length).toBeGreaterThan(20);
  });

  it('catches grammar issues in spoken response', () => {
    const ev = evaluateScenarioAnswer('I am agree with this, and he don\'t know why because we discussed about budget.', SCENARIOS[1]);
    expect(ev.grammarIssues.length).toBeGreaterThan(0);
    expect(ev.improvedVersionEn.toLowerCase()).not.toContain('am agree');
  });
});

describe('evaluateShadowing', () => {
  const target = 'Could you please send me the contract by Friday?';

  it('scores exact repeat very high with ok words', () => {
    const r = evaluateShadowing(target, target);
    expect(r.score).toBe(100);
    expect(r.words.every((w) => w.status === 'ok')).toBe(true);
    expect(r.tips.length).toBeGreaterThan(0);
    expect(r.targetCount).toBeGreaterThan(5);
  });

  it('penalizes missed and completely different speech', () => {
    const partial = evaluateShadowing('Could you send contract?', target);
    const wrong = evaluateShadowing('Hello banana pizza yesterday.', target);
    const empty = evaluateShadowing('', target);
    expect(partial.score).toBeGreaterThan(wrong.score);
    expect(wrong.score).toBeGreaterThanOrEqual(empty.score);
    expect(partial.words.some((w) => w.status === 'missed')).toBe(true);
  });
});
