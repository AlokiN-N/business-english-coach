import { describe, expect, it } from 'vitest';
import { EXERCISES, EXERCISE_CATEGORY_META, KIND_LABELS, validateExercise } from '../data/exercises';
import { gradeExercise } from './exerciseGrader';

describe('exercises dataset & grader', () => {
  it('contains a large, diverse, well-formed set of 86 exercises', () => {
    expect(EXERCISES.length).toBe(86);
    const ids = new Set(EXERCISES.map((e) => e.id));
    expect(ids.size).toBe(EXERCISES.length);

    const kinds = new Set(EXERCISES.map((e) => e.kind));
    expect(kinds.size).toBe(5);
    for (const k of Object.keys(KIND_LABELS)) {
      expect(EXERCISES.some((e) => e.kind === k)).toBe(true);
    }

    for (const ex of EXERCISES) {
      expect(validateExercise(ex)).toEqual([]);
      expect(EXERCISE_CATEGORY_META.some((c) => c.id === ex.category)).toBe(true);
      for (const r of ex.requirements || []) {
        expect(r.checks.length).toBeGreaterThan(0);
      }
    }
  });

  it('model answers always pass the grader for all 5 kinds', () => {
    for (const ex of EXERCISES) {
      let sample = '';
      if (ex.kind === 'mcq') sample = ex.options![ex.correctIndex!];
      else if (ex.kind === 'fill') sample = ex.answer!;
      else if (ex.kind === 'order') sample = ex.chunks!.join(' ');
      else if (ex.kind === 'rewrite') sample = ex.answer!;
      else sample = ex.modelEmail!;

      const g = gradeExercise(ex, sample);
      expect(g.passed, `Model answer failed for ${ex.id}: ${g.feedbackRu.join(' | ')}`).toBe(true);
      expect(g.score).toBeGreaterThanOrEqual(0);
      expect(g.score).toBeLessThanOrEqual(100);
    }
  });

  it('fill accepts alternative answers and ignores case/punctuation', () => {
    const fl1 = EXERCISES.find((e) => e.id === 'fl1')!;
    expect(gradeExercise(fl1, "AM LOOKING").passed).toBe(true);
    expect(gradeExercise(fl1, "'m looking").passed).toBe(true);
    expect(gradeExercise(fl1, 'looks').passed).toBe(false);
  });

  it('order ignores punctuation differences and rejects shuffled order', () => {
    const or1 = EXERCISES.find((e) => e.kind === 'order')!;
    expect(gradeExercise(or1, or1.chunks!.join(' ')).passed).toBe(true);
    const reversed = [...or1.chunks!].reverse().join(' ');
    expect(gradeExercise(or1, reversed).passed).toBe(false);
  });

  it('rejects wrong mcq and empty input gracefully', () => {
    const mcq = EXERCISES.find((e) => e.kind === 'mcq')!;
    const wrongIdx = mcq.correctIndex === 0 ? 1 : 0;
    expect(gradeExercise(mcq, mcq.options![wrongIdx]).passed).toBe(false);
    expect(gradeExercise(mcq, '   ').score).toBe(0);
  });
});
