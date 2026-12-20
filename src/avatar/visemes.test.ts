import { describe, expect, it } from 'vitest';
import { buildVisemeTimeline, computeAmplitudeEnvelope, sampleVisemePose, wordToVisemes, VISEME_SHAPES } from './visemes';
import { computeFaceGeometry, DEFAULT_CALIBRATION } from './geometry';
import { DEFAULT_FACE_GEOMETRY } from './defaultGeometry';

describe('visemes & amplitude envelope lip-sync', () => {
  it('computeAmplitudeEnvelope tracks loud vs silent audio segments', () => {
    const sr = 16000;
    const secs = 2;
    const samples = new Float32Array(sr * secs);
    // Loud sine in first half, silence in second half
    for (let i = 0; i < sr; i++) {
      samples[i] = Math.sin((2 * Math.PI * 220 * i) / sr) * 0.6;
    }
    const env = computeAmplitudeEnvelope(samples, sr, 60);
    expect(env.fps).toBe(60);
    expect(env.values.length).toBeGreaterThanOrEqual(110);
    const peakLoud = Math.max(...Array.from(env.values.slice(5, 50)));
    const avgSilent = Array.from(env.values.slice(75, 110)).reduce((a, b) => a + b, 0) / 35;
    expect(peakLoud).toBeGreaterThan(0.5);
    expect(avgSilent).toBeLessThan(0.15);
  });

  it('wordToVisemes produces shapes for business words', () => {
    const v = wordToVisemes('budget');
    expect(v.length).toBeGreaterThan(1);
    expect(v.every((u) => u.w > 0 && VISEME_SHAPES[u.v])).toBe(true);
    expect(v.some((u) => VISEME_SHAPES[u.v].jaw > 0)).toBe(true);
  });

  it('buildVisemeTimeline and sampleVisemePose produce finite mouth shapes and close at end', () => {
    const text = 'Thank you for meeting with our team to discuss the contract.';
    const dur = 6;
    const timeline = buildVisemeTimeline(text, dur);
    expect(timeline.length).toBeGreaterThan(10);
    for (let t = 0.1; t < dur; t += 0.05) {
      const pose = sampleVisemePose(timeline, t, dur, 0.9);
      expect(Number.isFinite(pose.jaw)).toBe(true);
      expect(Number.isFinite(pose.pucker)).toBe(true);
      expect(Number.isFinite(pose.wide)).toBe(true);
      expect(pose.jaw).toBeGreaterThanOrEqual(0);
    }
    const closed = sampleVisemePose(timeline, dur, dur);
    expect(closed.jaw).toBe(0);
    expect(buildVisemeTimeline('', 5)).toEqual([]);
  });
});

describe('face geometry for custom avatars', () => {
  it('computeFaceGeometry rejects incomplete landmarks', () => {
    expect(() => computeFaceGeometry(new Array(10).fill({ x: 0.5, y: 0.5, z: 0 }), 1000, 1000)).toThrow();
  });

  it('computeFaceGeometry builds valid mouth & eye geometry from 478 synthetic landmarks', () => {
    const pts = Array.from({ length: 478 }, (_, i) => ({
      x: 0.5 + (Math.cos(i * 2.399) * 0.2),
      y: 0.45 + (Math.sin(i * 2.399) * 0.25),
      z: 0,
    }));
    // Set known mouth / eye / brow anchor positions clearly
    pts[13] = { x: 0.49, y: 0.62, z: 0 }; // upper inner lip
    pts[14] = { x: 0.49, y: 0.64, z: 0 }; // lower inner lip
    pts[61] = { x: 0.42, y: 0.62, z: 0 }; // left mouth corner
    pts[291] = { x: 0.56, y: 0.62, z: 0 }; // right mouth corner
    pts[152] = { x: 0.49, y: 0.80, z: 0 }; // chin
    pts[0] = { x: 0.49, y: 0.60, z: 0 }; // upper lip outer
    pts[17] = { x: 0.49, y: 0.66, z: 0 }; // lower lip outer
    pts[10] = { x: 0.49, y: 0.15, z: 0 }; // forehead top

    const setEye = (outL: number, outR: number, top: number, cx: number, cy: number) => {
      pts[outL] = { x: cx - 0.05, y: cy, z: 0 };
      pts[outR] = { x: cx + 0.05, y: cy, z: 0 };
      pts[top] = { x: cx, y: cy - 0.022, z: 0 };
    };
    setEye(33, 133, 159, 0.38, 0.38);
    setEye(263, 362, 386, 0.60, 0.38);
    pts[105] = { x: 0.37, y: 0.31, z: 0 };
    pts[334] = { x: 0.61, y: 0.31, z: 0 };

    const geo = computeFaceGeometry(pts, 1200, 1500);
    expect(geo.width).toBe(1200);
    expect(geo.mouth.hwPx).toBeGreaterThan(40);
    expect(geo.eyes[0].cx).toBeLessThan(geo.eyes[1].cx);
    expect(geo.chinPx[1]).toBeGreaterThan(geo.mouth.my);
    expect(DEFAULT_CALIBRATION.motion).toBeGreaterThan(0);
    expect(DEFAULT_FACE_GEOMETRY.mouth.hwPx).toBeGreaterThan(40);
  });
});
