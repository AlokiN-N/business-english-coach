import type { Exercise } from '../types';
import { checkGrammar } from './grammar';

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.,!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ExerciseGrade {
  score: number; // 0..100
  passed: boolean;
  feedbackRu: string[];
  requirementResults: boolean[];
}

export function gradeExercise(ex: Exercise, input: string): ExerciseGrade {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return { score: 0, passed: false, feedbackRu: ['Сначала введите или соберите ответ 🙂'], requirementResults: [] };
  }

  if (ex.kind === 'mcq') {
    const opts = ex.options || [];
    const chosenIdx = opts.findIndex((o) => o === trimmed) >= 0 ? opts.indexOf(trimmed) : Number(trimmed);
    const passed = chosenIdx === ex.correctIndex;
    return {
      score: passed ? 100 : 0,
      passed,
      feedbackRu: [passed ? 'Верно!' : 'Неверно, попробуйте другой вариант.'],
      requirementResults: [passed],
    };
  }

  if (ex.kind === 'fill') {
    const candidates = [ex.answer || '', ...(ex.acceptable || [])].filter(Boolean).map(normalize);
    const ok = candidates.includes(normalize(trimmed));
    const fb: string[] = [];
    if (ok) fb.push('Верно! Отличная формулировка.');
    else {
      fb.push(`Правильный вариант: «${ex.answer}».`);
      if (candidates.some((c) => Math.abs(c.length - normalize(trimmed).length) <= 2)) {
        fb.push('Вы близки к правильному ответу — сверьте форму слова и предлог.');
      }
    }
    return { score: ok ? 100 : 0, passed: ok, feedbackRu: fb, requirementResults: [ok] };
  }

  if (ex.kind === 'order') {
    const normAns = normalize(trimmed);
    const expected = normalize((ex.chunks || []).join(' '));
    const alts = (ex.acceptable || []).map(normalize);
    const ok = normAns === expected || alts.includes(normAns);
    return {
      score: ok ? 100 : 0,
      passed: ok,
      feedbackRu: ok
        ? ['Совершенно верный порядок и структура!']
        : [`Верный порядок: «${(ex.chunks || []).join(' ')}»`, ex.explanationRu],
      requirementResults: [ok],
    };
  }

  // rewrite & email — rubric-based evaluation
  const reqs = ex.requirements || [];
  const results: boolean[] = reqs.map((r) =>
    r.checks.some((pattern) => {
      try {
        return new RegExp(pattern, 'i').test(trimmed);
      } catch {
        return trimmed.toLowerCase().includes(pattern.toLowerCase());
      }
    }),
  );
  const total = Math.max(1, results.length);
  const matched = results.filter(Boolean).length;
  const grammarIssues = checkGrammar(trimmed);
  const grammarBonus = grammarIssues.length === 0 ? 10 : grammarIssues.length <= 2 ? 5 : 0;
  const score = Math.min(100, Math.round((matched / total) * (ex.kind === 'email' ? 90 : 90)) + grammarBonus);
  const threshold = ex.kind === 'email' ? 70 : 75;
  const passed = score >= threshold && matched >= Math.ceil(total * (ex.kind === 'email' ? 0.65 : 0.75));

  const feedbackRu: string[] = [];
  reqs.forEach((r, i) => {
    if (results[i]) feedbackRu.push(`✓ ${r.labelRu}`);
    else feedbackRu.push(`Добавьте: ${r.labelRu}`);
  });
  if (grammarIssues.length > 0) {
    feedbackRu.push(
      'Обратите внимание на грамматику: ' +
        grammarIssues.map((g) => `«${g.original}» → «${g.suggestion}» (${g.reasonRu})`).join(' '),
    );
  } else if (passed) {
    feedbackRu.push('Грамматика на высоте, деловой тон соблюдён!');
  }

  return { score, passed, feedbackRu, requirementResults: results };
}
