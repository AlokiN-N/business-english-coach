import type { Scenario, UserSettings } from '../types';

const SESSION_KEY = 'emma_openai_key_session';
const LOCAL_KEY = 'emma_openai_key_local';

export function getOpenAIKey(persistKeys = false): string {
  try {
    const s = sessionStorage.getItem(SESSION_KEY) || '';
    const l = localStorage.getItem(LOCAL_KEY) || '';
    return persistKeys ? l || s : s || l;
  } catch {
    return '';
  }
}

export function setOpenAIKey(key: string, persist: boolean): void {
  try {
    const clean = key.trim();
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LOCAL_KEY);
    if (!clean) return;
    if (persist) localStorage.setItem(LOCAL_KEY, clean);
    else sessionStorage.setItem(SESSION_KEY, clean);
  } catch {
    // ignore storage errors
  }
}

export function hasOpenAIKey(): boolean {
  return getOpenAIKey(true).length > 10;
}

async function openaiFetch(path: string, body?: unknown, isForm = false, signal?: AbortSignal): Promise<Response> {
  const key = getOpenAIKey(true);
  if (!key) throw new Error('OpenAI ключ не указан. Добавьте его в Настройках — необязательно, без него работает весь основной режим.');
  const headers: Record<string, string> = { Authorization: `Bearer ${key}` };
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const res = await fetch(`https://api.openai.com${path}`, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? (isForm ? (body as FormData) : JSON.stringify(body)) : undefined,
    signal,
  });
  if (!res.ok) {
    let msg = `Ошибка OpenAI (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error?.message) msg = data.error.message;
    } catch {
      // ignore non-json
    }
    throw new Error(msg);
  }
  return res;
}

export interface OpenAIModelOption {
  id: string;
}

export async function listOpenAIModels(): Promise<OpenAIModelOption[]> {
  const res = await openaiFetch('/v1/models');
  const data = await res.json();
  const models: { id: string }[] = (data.data || [])
    .map((m: { id: string }) => ({ id: m.id }))
    .filter((m: { id: string }) =>
      /^(gpt-|chatgpt)/.test(m.id) &&
      !/(audio|tts|transcribe|realtime|image|vision-preview|codex|instruct|embedding)/i.test(m.id),
    );
  // Sort so mini / flash cheap models come first
  models.sort((a, b) => {
    const rank = (id: string) => (id.includes('mini') ? 0 : id.includes('nano') ? 1 : 2);
    return rank(a.id) - rank(b.id) || a.id.localeCompare(b.id);
  });
  return models.slice(0, 40);
}

export interface AiTurnOptions {
  scenario: Scenario;
  userText: string;
  history: { role: 'assistant' | 'user'; content: string }[];
  levelLabel: string;
  settings: UserSettings;
}

export async function generateAiRoleplayReply(opts: AiTurnOptions): Promise<{ en: string; ru: string }> {
  const { scenario, userText, history, levelLabel, settings } = opts;
  const sys = [
    `You are Emma, roleplaying as "${scenario.roleEmmaRu}" in a business English speaking practice for a Russian-speaking learner (target level ${levelLabel}).`,
    `Scenario context: ${scenario.contextRu}`,
    `Scene opener you already said: "${scenario.promptEn}"`,
    `Rules:`,
    `- Stay in character as a realistic, professional business person.`,
    `- Reply in English only, 2–4 natural conversational sentences (about 35–65 words), matching level ${levelLabel} (not overly academic).`,
    `- React directly and specifically to what the user actually said (reference their ideas, numbers, objections, or proposals).`,
    `- If the user asks you a question, answer it naturally first.`,
    `- End with ONE clear, relevant follow-up question to keep the conversation moving.`,
    `- Keep business etiquette realistic.`,
    `Then on a NEW LINE write exactly "===RU===" followed by the natural Russian translation of your whole English reply.`,
  ].join('\n');

  const messages: { role: string; content: string }[] = [{ role: 'system', content: sys }];
  for (const h of history.slice(-8)) messages.push({ role: h.role, content: h.content });
  messages.push({ role: 'user', content: userText });

  const body: Record<string, unknown> = {
    model: settings.openaiModel || 'gpt-6-luna',
    messages,
    temperature: 0.7,
    max_tokens: 350,
  };
  try {
    const res = await openaiFetch('/v1/chat/completions', body);
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content || '';
    if (content.includes('===RU===')) {
      const [en, ...rest] = content.split('===RU===');
      return { en: en.trim(), ru: rest.join('===RU===').trim() };
    }
    return { en: content.trim() || "Thanks — could you tell me a bit more about that?", ru: '' };
  } catch (err: unknown) {
    // Retry without max_tokens param (some newer models use max_completion_tokens)
    const msg = (err as Error)?.message || '';
    if (/max_tokens|unsupported_parameter/i.test(msg)) {
      delete body.max_tokens;
      body.max_completion_tokens = 500;
      const res = await openaiFetch('/v1/chat/completions', body);
      const data = await res.json();
      const content: string = data?.choices?.[0]?.message?.content || '';
      if (content.includes('===RU===')) {
        const [en, ...rest] = content.split('===RU===');
        return { en: en.trim(), ru: rest.join('===RU===').trim() };
      }
      return { en: content.trim(), ru: '' };
    }
    throw err;
  }
}

export async function openaiTTS(text: string, model = 'tts-1', voice = 'coral'): Promise<{ blob: Blob; samples: Float32Array; sampleRate: number }> {
  const res = await openaiFetch('/v1/audio/speech', { model, voice, input: text });
  const blob = await res.blob();
  const buf = await blob.arrayBuffer();
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  const decoded = await ctx.decodeAudioData(buf.slice(0));
  await ctx.close().catch(() => {});
  return { blob: new Blob([buf], { type: 'audio/mpeg' }), samples: decoded.getChannelData(0), sampleRate: decoded.sampleRate };
}

/** Optional fast cloud Whisper transcription (used only when user opted in with their OpenAI key). */
export async function transcribeOpenAIBlob(audioBlob: Blob): Promise<string> {
  const fd = new FormData();
  const ext = audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
  fd.append('file', audioBlob, `answer.${ext}`);
  fd.append('model', 'whisper-1');
  fd.append('language', 'en');
  const res = await openaiFetch('/v1/audio/transcriptions', fd, true);
  const data = await res.json();
  return (data.text || '').trim();
}
