import type { PhrasebookItem } from './types';

export function asset(path: string): string {
  const base = (import.meta.env?.BASE_URL || '/') as string;
  const normBase = base.endsWith('/') ? base : `${base}/`;
  return `${normBase}${path.replace(/^\//, '')}`;
}

export function englishGloss(item: Pick<PhrasebookItem, 'noteEn' | 'ru'>): string {
  if (item.noteEn && !/[А-Яа-яЁё]/.test(item.noteEn)) return item.noteEn;
  if (item.ru && !/[А-Яа-яЁё]/.test(item.ru)) return item.ru;
  return '';
}

export function englishOnly(s: string | undefined): string {
  if (!s || /[А-Яа-яЁё]/.test(s)) return '';
  return s;
}
