export type VisemeId =
  | 'sil'
  | 'aa'
  | 'ae'
  | 'eh'
  | 'ih'
  | 'iy'
  | 'oh'
  | 'ow'
  | 'uw'
  | 'uh'
  | 'er'
  | 'PP'
  | 'FF'
  | 'TH'
  | 'DD'
  | 'SS'
  | 'RR';

export interface VisemeShape {
  jaw: number;
  pucker: number;
  wide: number;
  smile: number;
}

export const VISEME_SHAPES: Record<VisemeId, VisemeShape> = {
  sil: { jaw: 0, pucker: 0, wide: 0.04, smile: 0.08 },
  aa: { jaw: 0.92, pucker: 0.08, wide: 0.12, smile: 0.04 },
  ae: { jaw: 0.68, pucker: 0.05, wide: 0.3, smile: 0.06 },
  eh: { jaw: 0.46, pucker: 0.08, wide: 0.42, smile: 0.1 },
  ih: { jaw: 0.28, pucker: 0.03, wide: 0.52, smile: 0.15 },
  iy: { jaw: 0.24, pucker: 0.0, wide: 0.88, smile: 0.28 },
  oh: { jaw: 0.52, pucker: 0.58, wide: 0.05, smile: 0 },
  ow: { jaw: 0.3, pucker: 0.82, wide: 0.0, smile: 0 },
  uw: { jaw: 0.2, pucker: 0.88, wide: 0.0, smile: 0 },
  uh: { jaw: 0.34, pucker: 0.16, wide: 0.15, smile: 0.04 },
  er: { jaw: 0.28, pucker: 0.32, wide: 0.2, smile: 0.04 },
  PP: { jaw: 0.02, pucker: 0.2, wide: 0.04, smile: 0.05 },
  FF: { jaw: 0.18, pucker: 0.06, wide: 0.14, smile: 0.08 },
  TH: { jaw: 0.2, pucker: 0.16, wide: 0.12, smile: 0.1 },
  DD: { jaw: 0.24, pucker: 0.04, wide: 0.32, smile: 0.08 },
  SS: { jaw: 0.15, pucker: 0.26, wide: 0.45, smile: 0.16 },
  RR: { jaw: 0.24, pucker: 0.38, wide: 0.18, smile: 0.06 },
};

interface RawUnit {
  v: VisemeId;
  w: number; // relative duration weight
}

const SMALL_WORDS: Record<string, VisemeId[]> = {
  a: ['eh'],
  i: ['aa'],
  you: ['iy', 'uw'],
  the: ['uh'],
  to: ['uw'],
  do: ['uw'],
  we: ['iy'],
  he: ['iy'],
  she: ['iy'],
  me: ['iy'],
  be: ['iy'],
  my: ['aa', 'iy'],
};

/** Converts an English word into a compact sequence of weighted viseme targets. */
export function wordToVisemes(rawWord: string): RawUnit[] {
  let w = rawWord.toLowerCase().replace(/[^a-z']/g, '').replace(/'/g, '');
  if (!w) return [];
  if (SMALL_WORDS[w]) return SMALL_WORDS[w].map((v) => ({ v, w: 1.1 }));

  // Common pronunciation shortcuts for business vocabulary
  const out: RawUnit[] = [];
  const push = (v: VisemeId, weight: number) => {
    if (out.length > 0 && out[out.length - 1].v === v && v !== 'PP') {
      out[out.length - 1].w += weight * 0.55;
    } else {
      out.push({ v, w: weight });
    }
  };

  let i = 0;
  const n = w.length;
  const isVowel = (c: string) => 'aeiouy'.includes(c);
  // Handle final silent 'e' (make, price, role, budget? budget ends with t)
  const silentFinalE = n > 3 && w.endsWith('e') && !w.endsWith('ee') && !w.endsWith('ye');
  const limit = silentFinalE ? n - 1 : n;

  while (i < limit) {
    const rest = w.slice(i, limit);
    if (rest.startsWith('tion') || rest.startsWith('sion')) {
      push('SS', 0.8);
      push('aa', 0.9);
      push('ih', 0.5);
      i += 4;
      continue;
    }
    if (rest.startsWith('tch')) {
      push('CH' in VISEME_SHAPES ? ('CH' as VisemeId) : 'SS', 0.9);
      i += 3;
      continue;
    }
    const two = rest.slice(0, 2);
    if (two === 'th') {
      push('TH', 0.7);
      i += 2;
      continue;
    }
    if (two === 'sh') {
      push('SS', 1.0);
      i += 2;
      continue;
    }
    if (two === 'ch') {
      push('SS', 0.85);
      push('DD', 0.4);
      i += 2;
      continue;
    }
    if (two === 'ph') {
      push('FF', 0.8);
      i += 2;
      continue;
    }
    if (two === 'gh') {
      // often silent after vowels (night, though)
      i += 2;
      continue;
    }
    if (two === 'ck') {
      push('DD', 0.55);
      i += 2;
      continue;
    }
    if (two === 'qu') {
      push('DD', 0.55);
      push('uw', 0.8);
      i += 2;
      continue;
    }
    if (two === 'oo') {
      push('uw', 1.2);
      i += 2;
      continue;
    }
    if (two === 'ee' || two === 'ea') {
      push('iy', 1.25);
      i += 2;
      continue;
    }
    if (two === 'oa' || two === 'ow' && i === limit - 2 && i > 0 && w.startsWith('kn')) {
      push('oh', 1.2);
      i += 2;
      continue;
    }
    if (two === 'ai' || two === 'ay') {
      push('eh', 0.85);
      push('iy', 0.55);
      i += 2;
      continue;
    }
    if (two === 'oi' || two === 'oy') {
      push('oh', 0.85);
      push('iy', 0.55);
      i += 2;
      continue;
    }
    if (two === 'ou') {
      push('aa', 0.85);
      push('uw', 0.7);
      i += 2;
      continue;
    }
    if (two === 'ow') {
      push('aa', 0.8);
      push('ow', 0.65);
      i += 2;
      continue;
    }
    if (two === 'au' || two === 'aw') {
      push('oh', 1.2);
      i += 2;
      continue;
    }
    if (two === 'ng') {
      push('DD', 0.6);
      i += 2;
      continue;
    }

    const ch = w[i];
    switch (ch) {
      case 'a':
        push('ae', 1.1);
        break;
      case 'e':
        push('eh', 1.05);
        break;
      case 'i':
        push('ih', 0.95);
        break;
      case 'o':
        push('aa', 1.1);
        break;
      case 'u':
        push('uh', 1.0);
        break;
      case 'y':
        push(isVowel(w[i - 1] || 'a') ? 'iy' : 'iy', 0.95);
        break;
      case 'm':
      case 'b':
      case 'p':
        push('PP', 0.7);
        break;
      case 'f':
      case 'v':
        push('FF', 0.65);
        break;
      case 's':
      case 'z':
        push('SS', 0.7);
        break;
      case 'r':
        push('RR', 0.75);
        break;
      default:
        push('DD', 0.62);
        break;
    }
    i++;
  }

  if (out.length === 0) push('uh', 1);
  // Ensure diphthong 'ow' is expressed as two-shape sequence via tiny split in timeline builder if needed.
  return out;
}

export interface TimedViseme {
  time: number; // seconds from start
  dur: number; // duration weight (seconds)
  shape: VisemeShape;
}

function expandViseme(u: RawUnit, dur: number): { shape: VisemeShape; dur: number }[] {
  if (u.v === 'ow') {
    return [
      { shape: VISEME_SHAPES.aa, dur: dur * 0.55 },
      { shape: VISEME_SHAPES.uw, dur: dur * 0.45 },
    ];
  }
  return [{ shape: VISEME_SHAPES[u.v], dur }];
}

/**
 * Computes an amplitude envelope (0..~1.2) from mono PCM samples at a fixed frame rate.
 * Used for syncing lips with recorded MP3 audio even when playing at 0.75x speed.
 */
export function computeAmplitudeEnvelope(
  samples: Float32Array,
  sampleRate: number,
  fps = 60,
): { values: Float32Array; fps: number } {
  const win = Math.max(1, Math.round(sampleRate / fps));
  const frames = Math.max(1, Math.ceil(samples.length / win));
  const raw = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    const s = f * win;
    const e = Math.min(samples.length, s + win);
    let sum = 0;
    for (let i = s; i < e; i++) sum += samples[i] * samples[i];
    raw[f] = Math.sqrt(sum / Math.max(1, e - s));
  }
  // Reference level: 85th percentile of non-silent windows
  const sorted = Array.from(raw).sort((a, b) => a - b);
  const ref = Math.max(0.015, sorted[Math.floor(sorted.length * 0.85)] || 0.05);
  const out = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    const prev = raw[Math.max(0, f - 1)];
    const cur = raw[f];
    const next = raw[Math.min(frames - 1, f + 1)];
    // Small temporal smoothing so mouth doesn't jitter on syllable transients
    out[f] = Math.min(1.25, ((prev + cur * 2 + next) / 4 / ref));
  }
  return { values: out, fps };
}

/**
 * Builds a phoneme/viseme timeline mapped onto actual non-silent speech regions of the audio.
 * If envelope values are omitted, uses text-length estimation over `duration`.
 */
export function buildVisemeTimeline(
  text: string,
  duration: number,
  envelope?: { values: Float32Array; fps: number },
): TimedViseme[] {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || duration <= 0) return [];

  interface Piece {
    shape: VisemeShape;
    weight: number;
    silence?: boolean;
  }
  const pieces: Piece[] = [];
  tokens.forEach((token, idx) => {
    const vis = wordToVisemes(token);
    vis.forEach((u) => {
      expandViseme(u, u.w).forEach((p) => pieces.push({ shape: p.shape, weight: p.dur }));
    });
    // Short natural gap after most words, longer after punctuation
    const punct = /[,.!?;:—–]$/.test(token);
    const isQuestionEnd = idx === tokens.length - 1 && /\?$/.test(token);
    if (punct) {
      pieces.push({ shape: VISEME_SHAPES.sil, weight: 3.2, silence: true });
    } else if (idx < tokens.length - 1) {
      pieces.push({ shape: VISEME_SHAPES.sil, weight: 0.75, silence: true });
    } else if (isQuestionEnd) {
      pieces.push({ shape: VISEME_SHAPES.sil, weight: 1.5, silence: true });
    }
  });

  // Compute speech-mass CDF to map word/phoneme weight onto spoken (non-silent) parts of audio
  const nEnv = envelope ? envelope.values.length : 0;
  const cdf = new Float32Array(nEnv + 1);
  if (envelope && nEnv > 0) {
    const scale = envelope.values.length / Math.max(0.1, duration);
    for (let i = 1; i <= nEnv; i++) {
      const v = envelope.values[i - 1];
      // Floor is tiny compared with speech so pauses accumulate very little mass
      const mass = Math.max(0, v - 0.07);
      cdf[i] = cdf[i - 1] + mass * (1 / scale);
    }
  }
  const totalMass = nEnv > 0 ? cdf[nEnv] : 0;
  const useMass = totalMass > 0.15 * duration && totalMass > 0.5;

  const invMass = (frac: number): number => {
    const target = frac * totalMass;
    let lo = 0;
    let hi = nEnv;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return (lo / nEnv) * duration;
  };

  // Distribute weights; with envelope, silence pieces take tiny fixed share so they sit in real pauses
  const weights = pieces.map((p) => (useMass && p.silence ? p.weight * 0.22 : p.weight));
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;

  const timeline: TimedViseme[] = [];
  let cumW = 0;
  const leadIn = Math.min(0.16, duration * 0.03);
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    const tStartFrac = cumW / totalW;
    cumW += weights[i];
    const tEndFrac = cumW / totalW;
    const t0 = useMass
      ? Math.min(duration, Math.max(0, invMass(tStartFrac) - leadIn * (1 - tStartFrac)))
      : Math.min(duration, tStartFrac * duration);
    const t1 = useMass
      ? Math.min(duration, Math.max(t0, invMass(tEndFrac)))
      : Math.min(duration, tEndFrac * duration);
    timeline.push({
      time: t0,
      dur: Math.max(0.01, t1 - t0),
      shape: p.shape,
    });
  }
  // Final silence keyframe at duration end to let lips settle
  timeline.push({
    time: Math.max(0, duration - 0.06),
    dur: 0.06,
    shape: VISEME_SHAPES.sil,
  });
  return timeline.sort((a, b) => a.time - b.time);
}

export interface SpeechPose {
  jaw: number;
  pucker: number;
  wide: number;
  smile: number;
}

/** Smoothly samples the viseme timeline at time t, modulated by live envelope amplitude. */
export function sampleVisemePose(
  timeline: TimedViseme[],
  t: number,
  duration: number,
  envValue = 1,
): SpeechPose {
  if (timeline.length === 0 || t <= 0 || t >= duration) {
    return { jaw: 0, pucker: 0.04, wide: 0.06, smile: 0.12 };
  }
  // Find piece index
  let idx = 0;
  for (let i = 0; i < timeline.length; i++) {
    if (t >= timeline[i].time) idx = i;
    else break;
  }
  const cur = timeline[idx];
  const next = timeline[Math.min(timeline.length - 1, idx + 1)];
  const local = Math.min(1, Math.max(0, (t - cur.time) / Math.max(0.01, cur.dur)));
  // Blend toward next shape in last 40% of segment (coarticulation)
  const blend = local < 0.55 ? 0 : ((local - 0.55) / 0.45);
  const s = blend * blend * (3 - 2 * blend);
  const shapeA = cur.shape;
  const shapeB = next.shape;
  const envGate = Math.min(1.15, Math.max(0, 0.08 + 1.12 * envValue));
  const isSil = shapeA.jaw === 0;
  return {
    jaw: isSil ? 0 : Math.min(1, (shapeA.jaw * (1 - s) + shapeB.jaw * s) * envGate),
    pucker: shapeA.pucker * (1 - s) + shapeB.pucker * s,
    wide: shapeA.wide * (1 - s) + shapeB.wide * s,
    smile: shapeA.smile * (1 - s) + shapeB.smile * s,
  };
}
