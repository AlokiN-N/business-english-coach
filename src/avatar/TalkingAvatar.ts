import { computeAmplitudeEnvelope, buildVisemeTimeline, sampleVisemePose, VISEME_SHAPES } from './visemes';
import type { TimedViseme, SpeechPose, VisemeId, VisemeShape } from './visemes';
import type { FaceGeometry, MouthCalibration } from './geometry';
import { DEFAULT_CALIBRATION } from './geometry';
import { DEFAULT_FACE_GEOMETRY } from './defaultGeometry';
import {
  PLATE_POS,
  PLATE_ATLAS_UV,
  MOUTH_FVERT,
  MOUTH_INDICES,
  MOUTH_VERT_COUNT,
  MOUTH_PLATE_KEYS,
} from './mouthMesh';
import type { MouthPlateKey } from './mouthMesh';

export type AvatarMood = 'idle' | 'speaking' | 'listening' | 'thinking';

export interface SpeechDriver {
  duration: number;
  envelope?: Float32Array;
  envFps?: number;
  getTime: () => number;
}

type PlateWeights = Partial<Record<MouthPlateKey, number>>;

export type PoseOverride = Partial<SpeechPose & { brow?: number; blink?: number }> & {
  plates?: PlateWeights;
};

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------

const BASE_VERT = `
attribute vec2 aPos;
varying vec2 vQuad;
void main() {
  vQuad = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Base portrait + real closed-eyes blink layer + gentle rigid head motion + real-skin brow lift.
// No procedural/painted mouth or teeth anywhere — mouth interior comes from photo plates.
const BASE_FRAG = `
precision highp float;
uniform sampler2D uBase;
uniform sampler2D uClosed;
uniform float uHasClosed;
uniform vec2 uImgSize;
uniform vec2 uVisSize;
uniform vec2 uVisOff;
uniform vec2 uBlink;

uniform vec4 uEye0;
uniform vec2 uEye0Off;
uniform vec4 uEye1;
uniform vec2 uEye1Off;
uniform vec2 uBrowL;
uniform vec2 uBrowR;
uniform float uBrowHalfW;
uniform float uBrowLift;
uniform vec4 uHeadInvM;
uniform vec2 uHeadInvT;

varying vec2 vQuad;

vec2 pxUv(vec2 p) {
  return vec2(p.x / uImgSize.x, 1.0 - p.y / uImgSize.y);
}

vec4 eyeLayer(vec2 P, vec4 eye, vec2 eyeOff, float b) {
  if (b <= 0.001) return vec4(0.0);
  float cx = eye.x;
  float cy = eye.y;
  float hw = eye.z;
  float cs = cos(eye.w);
  float sn = sin(eye.w);
  vec2 d = P - vec2(cx, cy);
  float lx = d.x * cs + d.y * sn;
  float ly = -d.x * sn + d.y * cs;
  float u = lx / hw;
  float au = abs(u);

  float tArg = max(0.0, 1.0 - pow(min(au / 1.16, 1.0), 2.0));
  float lArg = max(0.0, 1.0 - pow(min(au / 1.12, 1.0), 2.0));
  float yTop = eyeOff.x * pow(tArg, 0.85);
  float yLash = (eyeOff.y + hw * 0.015) * pow(lArg, 0.85);
  float yEdge = mix(yTop, yLash, b);

  vec3 rgb;
  float w;
  if (uHasClosed > 0.5) {
    float dAbove = max(yEdge - ly, 0.0);
    float fade = exp(-pow(dAbove / (hw * 0.78), 2.0));
    float lySrc = ly - (yEdge - yLash) * fade;
    float gx = cx + lx * cs - lySrc * sn;
    float gy = cy + lx * sn + lySrc * cs;
    rgb = texture2D(uClosed, pxUv(vec2(gx, gy))).rgb;
    float xmask = smoothstep(1.32, 0.92, au);
    float aboveEdge = smoothstep(-1.3, 1.5, yEdge - ly);
    float lowGuard = 1.0 - smoothstep(yLash + hw * 0.28, yLash + hw * 0.50, ly);
    w = xmask * aboveEdge * lowGuard * smoothstep(0.0, 0.05, b);
  } else {
    float travel = max(0.0, yLash - yTop);
    float lySrc = ly - (yEdge - yTop);
    float gx = cx + lx * cs - lySrc * sn;
    float gy = cy + lx * sn + lySrc * cs;
    rgb = texture2D(uBase, pxUv(vec2(gx, gy))).rgb;
    float xmask = smoothstep(1.28, 0.88, au);
    float aboveEdge = smoothstep(-1.2, 1.6, yEdge - ly);
    float lowGuard = 1.0 - smoothstep(yLash, yLash + hw * 0.22, ly);
    w = xmask * aboveEdge * lowGuard * smoothstep(0.0, 0.06, b);
  }
  return vec4(rgb, w);
}

void main() {
  vec2 P0 = uVisOff + vec2(vQuad.x, 1.0 - vQuad.y) * uVisSize;
  // Inverse of head affine motion applied on screen (identical motion moves mouth mesh vertices forward)
  vec2 Q = vec2(uHeadInvM.x * P0.x + uHeadInvM.y * P0.y, uHeadInvM.z * P0.x + uHeadInvM.w * P0.y) + uHeadInvT;

  // Soft real-skin eyebrow micro-lift (fades out above the eyes so eyelids never smear)
  vec2 dBL = (Q - uBrowL) / vec2(uBrowHalfW, uBrowHalfW * 0.52);
  vec2 dBR = (Q - uBrowR) / vec2(uBrowHalfW, uBrowHalfW * 0.52);
  float wBL = exp(-dot(dBL, dBL) * 1.4);
  float wBR = exp(-dot(dBR, dBR) * 1.4);
  float browY = min(uBrowL.y, uBrowR.y);
  float bGuard = 1.0 - smoothstep(uBrowHalfW * 0.28, uBrowHalfW * 0.60, Q.y - browY);
  float liftY = uBrowLift * clamp(wBL + wBR, 0.0, 1.15) * bGuard;
  vec2 sampleP = vec2(Q.x, Q.y - liftY);

  vec3 col = texture2D(uBase, pxUv(sampleP)).rgb;

  vec4 e0 = eyeLayer(Q, uEye0, uEye0Off, uBlink.x);
  if (e0.a > 0.0) col = mix(col, e0.rgb, clamp(e0.a, 0.0, 1.0));
  vec4 e1 = eyeLayer(Q, uEye1, uEye1Off, uBlink.y);
  if (e1.a > 0.0) col = mix(col, e1.rgb, clamp(e1.a, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
`;

// Multi-pass real-photo mouth plate mesh shader (sim_multi math on GPU).
const MOUTH_VERT = `
precision highp float;
attribute vec2 aPos;
attribute vec2 aUv;
attribute float aVert;
uniform vec4 uHeadFwdM;
uniform vec2 uHeadFwdT;
uniform vec2 uVisOff;
uniform vec2 uVisSize;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec2 hp = vec2(uHeadFwdM.x * aPos.x + uHeadFwdM.y * aPos.y, uHeadFwdM.z * aPos.x + uHeadFwdM.w * aPos.y) + uHeadFwdT;
  float cx = ((hp.x - uVisOff.x) / uVisSize.x) * 2.0 - 1.0;
  float cy = 1.0 - ((hp.y - uVisOff.y) / uVisSize.y) * 2.0;
  vUv = aUv;
  vAlpha = aVert;
  gl_Position = vec4(cx, cy, 0.0, 1.0);
}
`;

const MOUTH_FRAG = `
precision highp float;
uniform sampler2D uAtlas;
uniform float uAlphaMul;
varying vec2 vUv;
varying float vAlpha;
void main() {
  gl_FragColor = vec4(texture2D(uAtlas, vUv).rgb, clamp(vAlpha * uAlphaMul, 0.0, 1.0));
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('Shader compile error: ' + info);
  }
  return sh;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string,
  attribs: [string, number][],
): { prog: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> } {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  for (const [name, idx] of attribs) {
    gl.bindAttribLocation(prog, idx, name);
  }
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(prog, info.name);
  }
  return { prog, uniforms };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load avatar portrait: ' + url));
    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// Real-photo mouth plate weights
// Order: ['rest', 'mbp', 'ih', 'eh', 'aa', 'iy', 'oh', 'uw', 'ff', 'th', 'smile']
// ---------------------------------------------------------------------------

const NP = MOUTH_PLATE_KEYS.length; // 11
const IDX_OF: Record<string, number> = {};
MOUTH_PLATE_KEYS.forEach((k, i) => {
  IDX_OF[k] = i;
});
const I_REST = IDX_OF.rest;

const PT_TABLE: Record<VisemeId, PlateWeights> = {
  sil: { rest: 1 },
  PP: { mbp: 1 },
  aa: { aa: 1 },
  ae: { eh: 0.42, aa: 0.58 },
  eh: { eh: 1 },
  ih: { ih: 1 },
  iy: { iy: 1 },
  oh: { oh: 1 },
  ow: { oh: 0.3, uw: 0.7 },
  uw: { uw: 1 },
  uh: { ih: 0.5, eh: 0.5 },
  er: { uw: 0.35, ih: 0.65 },
  FF: { ff: 1 },
  TH: { th: 1 },
  DD: { ih: 0.8, ff: 0.2 },
  SS: { ih: 0.65, ff: 0.35 },
  RR: { uw: 0.4, eh: 0.6 },
};

const PT_VEC: Record<VisemeId, Float32Array> = {} as Record<VisemeId, Float32Array>;
(Object.keys(PT_TABLE) as VisemeId[]).forEach((k) => {
  const v = new Float32Array(NP);
  const obj = PT_TABLE[k];
  for (const pk of Object.keys(obj) as MouthPlateKey[]) {
    const w = obj[pk];
    if (typeof w === 'number' && w > 0) v[IDX_OF[pk]] = w;
  }
  PT_VEC[k] = v;
});

const VISEME_IDS: VisemeId[] = [
  'sil', 'aa', 'ae', 'eh', 'ih', 'iy', 'oh', 'ow', 'uw', 'uh', 'er', 'PP', 'FF', 'TH', 'DD', 'SS', 'RR',
];

function visemeIdOfShape(s: VisemeShape): VisemeId {
  for (let i = 0; i < VISEME_IDS.length; i++) {
    const id = VISEME_IDS[i];
    if (VISEME_SHAPES[id] === s) return id;
  }
  return 'uh';
}

/** Nominal jaw openness per photo plate — keeps cur.jaw consistent with what is drawn. */
const JAW_BY_PLATE = [0.0, 0.01, 0.28, 0.46, 0.92, 0.24, 0.52, 0.2, 0.18, 0.2, 0.12];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerpInto(out: Float32Array, a: Float32Array, b: Float32Array, t: number): void {
  for (let i = 0; i < out.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
}

function mixPlain(a: Record<string, number>, b: Record<string, number>, t: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of Object.keys(a)) out[k] = (out[k] || 0) + (1 - t) * a[k];
  for (const k of Object.keys(b)) out[k] = (out[k] || 0) + t * b[k];
  return out;
}

/**
 * Piecewise-linear mapping from SpeechPose (jaw, pucker, wide, smile) to verified
 * adjacent photo-plate segments only — never blends distant interiors like aa+iy.
 */
function weightsFromPose(jaw: number, pucker: number, wide: number, smile: number): Float32Array {
  jaw = clamp01(jaw);
  const pk = clamp01(pucker);
  const wd = clamp01(wide);
  const sm = clamp01(smile);

  const pkMix = clamp01((pk - 0.08) / 0.52);
  const wideMix = clamp01((wd - 0.5) / 0.3);

  // Non-puckered curve: rest(0) -> ih(0.28) -> eh(0.46) -> aa(0.92)
  const jawA = jaw * (1.0 - 0.5 * wideMix);
  const wa: Record<string, number> = {};
  if (jawA <= 0.28) {
    const t = jawA / 0.28;
    wa.rest = 1 - t;
    wa.ih = t;
  } else if (jawA <= 0.46) {
    const t = (jawA - 0.28) / 0.18;
    wa.ih = 1 - t;
    wa.eh = t;
  } else {
    const t = Math.min(1, (jawA - 0.46) / 0.46);
    wa.eh = 1 - t;
    wa.aa = t;
  }

  // Rounded curve: rest(0) -> uw(0.20) -> oh(0.52)
  const wb: Record<string, number> = {};
  const jB = Math.min(jaw, 0.52);
  if (jB <= 0.2) {
    const t = jB / 0.2;
    wb.rest = 1 - t;
    wb.uw = t;
  } else {
    const t = (jB - 0.2) / 0.32;
    wb.uw = 1 - t;
    wb.oh = t;
  }

  const w: Record<string, number> = {};
  for (const k of Object.keys(wa)) w[k] = (w[k] || 0) + wa[k] * (1 - pkMix);
  for (const k of Object.keys(wb)) w[k] = (w[k] || 0) + wb[k] * pkMix;

  const iyMix = wideMix * clamp01((0.58 - jaw) / 0.24) * (1 - pkMix) * 0.85;
  if (iyMix > 0) {
    for (const k of Object.keys(w)) w[k] *= 1 - iyMix;
    w.iy = (w.iy || 0) + iyMix;
  }

  const sMix = clamp01((sm - 0.3) / 0.7) * Math.max(0, 1 - 2.2 * pk) * Math.max(0, 1 - jaw / 0.45) * 0.65;
  if (sMix > 0) {
    for (const k of Object.keys(w)) w[k] *= 1 - sMix;
    w.smile = (w.smile || 0) + sMix;
  }

  let sum = 0;
  for (const k of Object.keys(w)) sum += w[k];
  const out = new Float32Array(NP);
  if (sum > 0) {
    for (const k of Object.keys(w)) {
      const idx = IDX_OF[k];
      if (idx !== undefined) out[idx] = w[k] / sum;
    }
  } else {
    out[I_REST] = 1;
  }
  return out;
}

export class TalkingAvatar {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private baseProg: WebGLProgram | null = null;
  private mouthProg: WebGLProgram | null = null;
  private bUniforms: Record<string, WebGLUniformLocation | null> = {};
  private mUniforms: Record<string, WebGLUniformLocation | null> = {};
  private texBase: WebGLTexture | null = null;
  private texClosed: WebGLTexture | null = null;
  private texAtlas: WebGLTexture | null = null;
  private quadBuf: WebGLBuffer | null = null;
  private posBuf: WebGLBuffer | null = null;
  private uvBufs: WebGLBuffer[] = [];
  private vertBuf: WebGLBuffer | null = null;
  private idxBuf: WebGLBuffer | null = null;
  private posArr = new Float32Array(MOUTH_VERT_COUNT * 2);

  private geometry: FaceGeometry;
  private hasClosed: boolean;
  private defaultGeomLike: boolean;
  private platesReady = false;
  private uUsePlates = false;
  private cal: MouthCalibration = { ...DEFAULT_CALIBRATION };
  private mood: AvatarMood = 'idle';
  private ready = false;
  private destroyed = false;
  private rafId = 0;
  private videoFraming = false;
  private startClock = performance.now();
  private lastFrameSec = -1;

  readonly cur = {
    jaw: 0,
    pucker: 0.03,
    wide: 0.06,
    smile: 0.12,
    brow: 0.06,
    nod: 0,
    tilt: 0,
  };

  private wCur = new Float32Array(NP).map((_, i) => (i === I_REST ? 1 : 0));
  private wTarget = new Float32Array(NP);
  private moodSmile = 0.16;
  private moodBrow = 0.08;
  private moodTilt = 0;

  // Speech state
  private timeline: TimedViseme[] = [];
  private kTimes: number[] = [];
  private kWeights: Float32Array[] = [];
  private speechDur = 0;
  private envValues: Float32Array | null = null;
  private envFps = 60;
  private getTimeFn: (() => number) | null = null;
  private isSynthFallback = false;
  private synthStart = 0;
  private synthBoundaryTime = 0;
  private synthBoundaryRatio = 0;
  private synthRate = 1;
  private synthTextLen = 1;
  private nodImpulses: number[] = [];
  private overridePose: PoseOverride | null = null;

  // Blink state
  private blinkManual: number | null = null;
  private nextBlinkAt = 1.6 + Math.random() * 2.0;
  private blinkEvents: { t0: number }[] = [];

  constructor(canvas: HTMLCanvasElement, geometry: FaceGeometry) {
    this.canvas = canvas;
    this.geometry = geometry;
    this.hasClosed = true;
    this.defaultGeomLike = this.isDefaultGeometry(geometry);
  }

  get isReady() {
    return this.ready;
  }

  private isDefaultGeometry(g: FaceGeometry): boolean {
    return (
      Math.abs(g.mouth.mx - DEFAULT_FACE_GEOMETRY.mouth.mx) < 3 &&
      Math.abs(g.mouth.my - DEFAULT_FACE_GEOMETRY.mouth.my) < 3 &&
      Math.abs(g.mouth.hwPx - DEFAULT_FACE_GEOMETRY.mouth.hwPx) < 4 &&
      Math.abs((g.mouth.my / Math.max(1, g.height)) - (DEFAULT_FACE_GEOMETRY.mouth.my / 1600)) < 0.01
    );
  }

  async init(baseUrl: string, closedUrl?: string): Promise<void> {
    const gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });
    if (!gl) throw new Error('WebGL is not available in this browser');
    this.gl = gl;

    const b = createProgram(gl, BASE_VERT, BASE_FRAG, [['aPos', 0]]);
    this.baseProg = b.prog;
    this.bUniforms = b.uniforms;

    const m = createProgram(gl, MOUTH_VERT, MOUTH_FRAG, [
      ['aPos', 0],
      ['aUv', 1],
      ['aVert', 2],
    ]);
    this.mouthProg = m.prog;
    this.mUniforms = m.uniforms;

    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    this.posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.posArr.byteLength, gl.DYNAMIC_DRAW);

    this.vertBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertBuf);
    gl.bufferData(gl.ARRAY_BUFFER, MOUTH_FVERT, gl.STATIC_DRAW);

    this.idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, MOUTH_INDICES, gl.STATIC_DRAW);

    this.uvBufs = [];
    for (let k = 0; k < NP; k++) {
      const b2 = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, b2);
      gl.bufferData(gl.ARRAY_BUFFER, PLATE_ATLAS_UV[k], gl.STATIC_DRAW);
      this.uvBufs.push(b2);
    }

    this.texBase = this.createTexture();
    this.texClosed = this.createTexture();
    this.texAtlas = this.createTexture();

    await this.setImages(baseUrl, closedUrl);

    // Load real-photo mouth atlas once for the default avatar.
    try {
      const atlasUrl = this.resolveAtlasUrl(baseUrl);
      const atlasImg = await loadImage(atlasUrl);
      gl.bindTexture(gl.TEXTURE_2D, this.texAtlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasImg);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.platesReady = true;
      this.updatePlatesFlag();
    } catch (e) {
      console.warn('Mouth photo atlas unavailable, using base portrait:', e);
      this.platesReady = false;
    }

    this.ready = true;
    this.lastFrameSec = -1;
    this.renderFrame();
    this.loop();
  }

  private resolveAtlasUrl(baseUrl: string): string {
    const idx = baseUrl.lastIndexOf('/avatar/');
    if (idx >= 0) return baseUrl.slice(0, idx) + '/avatar/mouth-atlas.jpg';
    const clean = baseUrl.split('?')[0];
    const slash = clean.lastIndexOf('/');
    if (slash > 0 && !clean.startsWith('blob:') && !clean.startsWith('data:')) {
      return clean.slice(0, slash + 1) + 'mouth-atlas.jpg';
    }
    const baseEnv = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    return `${baseEnv}avatar/mouth-atlas.jpg`;
  }

  private updatePlatesFlag() {
    this.uUsePlates = this.platesReady && this.defaultGeomLike && this.hasClosed && !!this.texAtlas;
  }

  private createTexture(): WebGLTexture {
    const gl = this.gl!;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private uploadTex(tex: WebGLTexture, img: HTMLImageElement | HTMLCanvasElement) {
    const gl = this.gl!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  async setImages(baseUrl: string, closedUrl?: string): Promise<void> {
    if (!this.gl || !this.texBase || !this.texClosed) return;
    const baseImg = await loadImage(baseUrl);
    this.uploadTex(this.texBase, baseImg);
    if (this.hasClosed && closedUrl) {
      const closedImg = await loadImage(closedUrl);
      this.uploadTex(this.texClosed, closedImg);
    } else {
      this.uploadTex(this.texClosed, baseImg);
    }
    this.geometry = {
      ...this.geometry,
      width: baseImg.naturalWidth || baseImg.width,
      height: baseImg.naturalHeight || baseImg.height,
    };
    this.updatePlatesFlag();
  }

  async setCustomAvatar(
    imageSource: Blob | HTMLImageElement,
    geometry: FaceGeometry,
  ): Promise<void> {
    this.hasClosed = false;
    this.defaultGeomLike = false;
    this.geometry = geometry;
    this.stopSpeech();
    this.setMood('idle');
    const url = imageSource instanceof Blob ? URL.createObjectURL(imageSource) : imageSource.src;
    try {
      await this.setImages(url);
    } finally {
      if (imageSource instanceof Blob) URL.revokeObjectURL(url);
      this.updatePlatesFlag();
    }
  }

  setGeometry(geometry: FaceGeometry, hasClosed: boolean) {
    this.geometry = geometry;
    this.hasClosed = hasClosed;
    this.defaultGeomLike = hasClosed && this.isDefaultGeometry(geometry);
    this.updatePlatesFlag();
  }

  setCalibration(cal: MouthCalibration) {
    this.cal = { ...cal };
  }

  setVideoFraming(v: boolean) {
    this.videoFraming = v;
  }

  setMood(mood: AvatarMood) {
    this.mood = mood;
  }

  startSpeech(driver: SpeechDriver, text: string) {
    this.mood = 'speaking';
    this.speechDur = Math.max(0.1, driver.duration || 0.1);
    this.timeline = buildVisemeTimeline(
      text || '',
      this.speechDur,
      driver.envelope && driver.envFps ? { values: driver.envelope, fps: driver.envFps } : undefined,
    );
    this.envValues = driver.envelope || null;
    this.envFps = driver.envFps || 60;
    this.getTimeFn = driver.getTime;
    this.isSynthFallback = false;
    this.buildSpeechKnots();
  }

  startSynthSpeech(text: string, estimatedSeconds: number, rate = 1) {
    this.mood = 'speaking';
    this.speechDur = Math.max(0.4, estimatedSeconds);
    this.timeline = buildVisemeTimeline(text, this.speechDur);
    this.envValues = null;
    this.getTimeFn = null;
    this.isSynthFallback = true;
    this.synthStart = performance.now();
    this.synthBoundaryTime = 0;
    this.synthBoundaryRatio = 0;
    this.synthRate = rate;
    this.synthTextLen = Math.max(1, text.length);
    this.buildSpeechKnots();
  }

  onSynthBoundary(charIndex: number, charLength = 4) {
    if (!this.isSynthFallback) return;
    const nowElapsed = (performance.now() - this.synthStart) / 1000;
    this.synthBoundaryTime = nowElapsed;
    this.synthBoundaryRatio = Math.min(1, (charIndex + charLength * 0.5) / this.synthTextLen);
  }

  stopSpeech() {
    if (this.mood === 'speaking') this.mood = 'idle';
    this.getTimeFn = null;
    this.isSynthFallback = false;
  }

  triggerNod() {
    const now = (performance.now() - this.startClock) / 1000;
    this.nodImpulses.push(now, now + 0.26);
  }

  /** Debug/testing helper: override mouth pose or null to release. */
  setPoseOverride(p: PoseOverride | null) {
    this.overridePose = p;
    if (p) {
      if (!p.plates) {
        if (p.jaw !== undefined) this.cur.jaw = p.jaw;
        if (p.pucker !== undefined) this.cur.pucker = p.pucker;
        if (p.wide !== undefined) this.cur.wide = p.wide;
        if (p.smile !== undefined) this.cur.smile = p.smile;
      }
      if (p.brow !== undefined) this.cur.brow = p.brow;
    }
    // Always clear blinkManual when p is null OR does not supply numeric blink.
    this.blinkManual = p && typeof p.blink === 'number' ? p.blink : null;
  }

  computeEnvelopeFromChannel(samples: Float32Array, sampleRate: number) {
    return computeAmplitudeEnvelope(samples, sampleRate, 60);
  }

  private sampleEnvelope(t: number): number {
    if (!this.envValues || this.envValues.length === 0) return 0.7 + 0.3 * Math.sin(t * 17);
    const f = t * this.envFps;
    const i0 = Math.floor(f);
    const frac = f - i0;
    const a = this.envValues[Math.min(this.envValues.length - 1, Math.max(0, i0))];
    const b = this.envValues[Math.min(this.envValues.length - 1, Math.max(0, i0 + 1))];
    return a + (b - a) * frac;
  }

  private buildSpeechKnots() {
    const tl = this.timeline;
    const n = tl.length;
    const tgts: Float32Array[] = new Array(Math.max(1, n));
    let prevReal: Float32Array = PT_VEC.sil;
    for (let i = 0; i < n; i++) {
      const it = tl[i];
      const name = visemeIdOfShape(it.shape);
      const d = it.dur;
      if (name === 'sil') {
        if (d >= 0.15) {
          tgts[i] = PT_VEC.sil;
        } else {
          // Micro pause between words: relaxed partial jaw dip, not a hard lip slap.
          const l = prevReal;
          let r: Float32Array = PT_VEC.sil;
          for (let j = i + 1; j < n; j++) {
            const nm = visemeIdOfShape(tl[j].shape);
            if (nm !== 'sil' || tl[j].dur >= 0.15) {
              r = PT_VEC[nm] || PT_VEC.uh;
              break;
            }
          }
          const lObj: Record<string, number> = {};
          const rObj: Record<string, number> = {};
          for (let k = 0; k < NP; k++) {
            if (l[k] > 1e-4) lObj[MOUTH_PLATE_KEYS[k]] = l[k];
            if (r[k] > 1e-4) rObj[MOUTH_PLATE_KEYS[k]] = r[k];
          }
          const baseMix = mixPlain(lObj, rObj, 0.5);
          const mixed = mixPlain(baseMix, { ih: 0.5, eh: 0.5 }, 0.35);
          const arr = new Float32Array(NP);
          for (const mk of Object.keys(mixed) as MouthPlateKey[]) arr[IDX_OF[mk]] = mixed[mk];
          tgts[i] = arr;
        }
      } else {
        tgts[i] = PT_VEC[name] || PT_VEC.uh;
        prevReal = tgts[i];
      }
    }

    const raw: { t: number; w: Float32Array }[] = [];
    if (n > 0) {
      raw.push({ t: Math.max(-0.2, tl[0].time - 0.12), w: PT_VEC.sil });
      for (let i = 0; i < n; i++) {
        const t0 = tl[i].time;
        const d = Math.max(0.01, tl[i].dur);
        const nameI = visemeIdOfShape(tl[i].shape);
        const aFrac = nameI === 'PP' ? 0.12 : 0.18;
        const bFrac = nameI === 'PP' ? 0.72 : 0.64;
        raw.push({ t: t0 + aFrac * d, w: tgts[i] });
        raw.push({ t: t0 + bFrac * d, w: tgts[i] });
      }
      const endT = Math.max(tl[n - 1].time + tl[n - 1].dur, this.speechDur - 0.02);
      raw.push({ t: endT + 0.08, w: PT_VEC.sil });
    }
    raw.sort((a, b) => a.t - b.t);
    this.kTimes = [];
    this.kWeights = [];
    let prevT = -Infinity;
    for (const item of raw) {
      const t = item.t > prevT + 0.005 ? item.t : prevT + 0.005;
      prevT = t;
      this.kTimes.push(t);
      this.kWeights.push(item.w);
    }
  }

  /** Samples smooth target plate weights (with plateau holds at each viseme peak) at time t. */
  private sampleSpeechWeights(t: number, out: Float32Array): void {
    out.fill(0);
    const kt = this.kTimes;
    const kw = this.kWeights;
    if (kt.length === 0) {
      out[I_REST] = 1;
      return;
    }
    if (t <= kt[0]) {
      out.set(kw[0]);
      return;
    }
    const last = kt.length - 1;
    if (t >= kt[last]) {
      out.set(kw[last]);
      return;
    }
    let lo = 0;
    let hi = last;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (kt[mid] <= t) lo = mid;
      else hi = mid;
    }
    const span = Math.max(1e-4, kt[lo + 1] - kt[lo]);
    const u = clamp01((t - kt[lo]) / span);
    const s = u * u * (3 - 2 * u);
    lerpInto(out, kw[lo], kw[lo + 1], s);
  }

  private sampleBlink(nowSec: number): [number, number] {
    if (this.blinkManual !== null) return [this.blinkManual, this.blinkManual];
    if (nowSec >= this.nextBlinkAt) {
      this.blinkEvents.push({ t0: nowSec });
      if (Math.random() < 0.15) this.blinkEvents.push({ t0: nowSec + 0.24 });
      this.nextBlinkAt = nowSec + 2.0 + Math.random() * 3.4;
    }
    let b = 0;
    this.blinkEvents = this.blinkEvents.filter((ev) => nowSec - ev.t0 < 0.4);
    for (const ev of this.blinkEvents) {
      const dt = nowSec - ev.t0;
      if (dt < 0) continue;
      let v = 0;
      if (dt < 0.055) v = dt / 0.055;
      else if (dt < 0.09) v = 1;
      else if (dt < 0.19) v = 1 - (dt - 0.09) / 0.1;
      b = Math.max(b, v);
    }
    return [b, b];
  }

  private resizeIfNeeded() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = this.canvas.clientWidth || this.canvas.width || 390;
    const ch = this.canvas.clientHeight || this.canvas.height || 520;
    const w = Math.max(2, Math.round(cw * dpr));
    const h = Math.max(2, Math.round(ch * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    return { w, h };
  }

  private loop = () => {
    if (this.destroyed || !this.gl) return;
    this.renderFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  /** Renders one frame — also called directly by tests for deterministic frames. */
  renderFrame() {
    const gl = this.gl;
    if (!gl || !this.baseProg) return;

    const nowSec = (performance.now() - this.startClock) / 1000;
    let dt = this.lastFrameSec >= 0 ? nowSec - this.lastFrameSec : 1 / 60;
    if (!(dt > 0)) dt = 1 / 60;
    dt = Math.min(0.12, dt);
    this.lastFrameSec = nowSec;

    const { w, h } = this.resizeIfNeeded();
    gl.viewport(0, 0, w, h);

    const g = this.geometry;
    const cal = this.cal;
    const motionScale = Math.max(0, cal.motion);
    const hwM = g.mouth.hwPx * cal.scale;

    // ---- Mood targets & speech state ----
    let jaw = 0;
    let pucker = 0.03;
    let wide = 0.06;
    let smile = 0.12;
    let brow = 0.05;
    let moodTiltTarget = 0;

    if (this.mood === 'listening') {
      this.moodSmile = 0.34 + Math.sin(nowSec * 0.9) * 0.05;
      this.moodBrow = 0.12 + Math.max(0, Math.sin(nowSec * 0.43)) * 0.12;
      moodTiltTarget = 0.8 + Math.sin(nowSec * 0.35) * 0.6;
    } else if (this.mood === 'speaking') {
      // Keep the face engaged while speaking instead of freezing the idle expression.
      this.moodSmile = 0.13 + Math.sin(nowSec * 1.15 + 0.4) * 0.035;
      this.moodBrow = 0.06 + Math.sin(nowSec * 1.7 + 0.8) * 0.025;
      moodTiltTarget = Math.sin(nowSec * 0.62 + 0.3) * 0.24;
    } else if (this.mood === 'thinking') {
      this.moodSmile = 0.04;
      this.moodBrow = -0.08 + Math.sin(nowSec * 1.1) * 0.05;
      moodTiltTarget = 0.9 + Math.sin(nowSec * 0.7) * 0.3;
    } else {
      this.moodSmile = 0.18 + Math.sin(nowSec * 0.6) * 0.04;
      this.moodBrow = 0.06 + Math.sin(nowSec * 0.53) * 0.04;
      moodTiltTarget = Math.sin(nowSec * 0.27) * 0.35;
    }

    let speakingActive = false;
    let speechJawTarget = 0;
    if (this.mood === 'speaking') {
      speakingActive = true;
      let t = 0;
      let dur = this.speechDur || 2.5;
      let envVal = 0.8;
      if (this.getTimeFn) {
        t = Math.max(0, Math.min(dur, this.getTimeFn()));
        envVal = this.sampleEnvelope(t);
      } else if (this.isSynthFallback) {
        const elapsed = (performance.now() - this.synthStart) / 1000;
        const sinceBoundary = elapsed - this.synthBoundaryTime;
        const rateEstimate = (this.synthTextLen / Math.max(0.4, dur)) * (this.synthRate || 1);
        const estimatedRatio =
          this.synthBoundaryRatio + (sinceBoundary * rateEstimate * 0.7) / this.synthTextLen;
        const ratio = Math.min(
          0.995,
          Math.max(sinceBoundary > 1.2 ? elapsed / dur : this.synthBoundaryRatio, estimatedRatio),
        );
        t = ratio * dur;
        envVal = 0.55 + 0.45 * Math.abs(Math.sin(t * 11.5) * Math.cos(t * 5.3));
      } else {
        t = (nowSec % dur);
        envVal = 0.65 + 0.35 * Math.sin(nowSec * 9);
      }

      if (this.timeline.length > 0 && this.kTimes.length > 0) {
        this.sampleSpeechWeights(t, this.wTarget);
        // Curated pose values from current speech position for cur.pucker/wide/smile continuity
        const pose = sampleVisemePose(this.timeline, t, dur, envVal);
        pucker = pose.pucker;
        wide = pose.wide;
        smile = 0.08 + pose.smile * 0.7;
        brow = 0.08 + 0.24 * Math.pow(Math.max(0, Math.sin(t * 2.9)), 4) * Math.min(1, envVal * 1.3);
      } else {
        // Generic speaking mood without a timeline: gentle organic mix of verified vowels.
        const keys: VisemeId[] = ['ih', 'eh', 'DD', 'uh', 'iy', 'eh', 'SS', 'ih', 'oh'];
        const step = Math.floor(nowSec * 6.5);
        const frac = nowSec * 6.5 - step;
        const a = PT_VEC[keys[((step % keys.length) + keys.length) % keys.length]];
        const b = PT_VEC[keys[(((step + 1) % keys.length) + keys.length) % keys.length]];
        const ss = frac * frac * (3 - 2 * frac);
        lerpInto(this.wTarget, a, b, ss);
        const gate = 0.5 + 0.5 * Math.max(0, Math.sin(nowSec * 2.1));
        for (let k = 0; k < NP; k++) this.wTarget[k] *= gate;
        this.wTarget[I_REST] += 1 - gate;
        pucker = 0.08 + 0.06 * Math.sin(nowSec * 5);
        wide = 0.25 + 0.1 * Math.sin(nowSec * 4.3);
        brow = 0.1 + 0.12 * Math.sin(nowSec * 2.2);
      }
    }

    // Compute override target weights if active
    let overrideWeights: Float32Array | null = null;
    if (this.overridePose) {
      const p = this.overridePose;
      if (p.plates) {
        overrideWeights = new Float32Array(NP);
        let s = 0;
        for (const pk of Object.keys(p.plates) as MouthPlateKey[]) {
          const idx = IDX_OF[pk];
          const val = p.plates[pk] || 0;
          if (idx !== undefined && val > 0) {
            overrideWeights[idx] = val;
            s += val;
          }
        }
        if (s > 0) {
          for (let k = 0; k < NP; k++) overrideWeights[k] /= s;
        } else {
          overrideWeights = null;
        }
      } else {
        const oj = p.jaw ?? jaw;
        const opk = p.pucker ?? pucker;
        const ow = p.wide ?? wide;
        const osm = p.smile ?? smile;
        overrideWeights = weightsFromPose(oj, opk, ow, osm);
        jaw = oj;
        pucker = opk;
        wide = ow;
        smile = osm;
      }
      if (p.brow !== undefined) brow = p.brow;
      if (typeof p.jaw === 'number') jaw = p.jaw;
    }

    // ---- Mouth weights smoothing & cur.jaw sync ----
    if (this.uUsePlates) {
      if (overrideWeights) {
        this.wTarget.set(overrideWeights);
      } else if (!speakingActive) {
        this.wTarget.fill(0);
        if (this.mood === 'listening') {
          const sm = clamp01(0.32 + 0.04 * Math.sin(nowSec * 0.8));
          this.wTarget[IDX_OF.smile] = sm;
          this.wTarget[I_REST] = 1 - sm;
        } else if (this.mood === 'thinking') {
          this.wTarget[IDX_OF.ih] = 0.14;
          this.wTarget[I_REST] = 0.86;
        } else {
          const sm = clamp01(this.moodSmile * 0.85);
          this.wTarget[IDX_OF.smile] = sm;
          this.wTarget[I_REST] = 1 - sm;
        }
      }

      const mbpIdx = IDX_OF.mbp;
      const closingFast = this.wTarget[mbpIdx] > 0.6 && this.wTarget[mbpIdx] > this.wCur[mbpIdx] + 0.05;
      const tau = overrideWeights ? 0.02 : closingFast ? 0.01 : speakingActive ? 0.011 : 0.06;
      const aW = 1 - Math.exp(-dt / tau);
      for (let k = 0; k < NP; k++) this.wCur[k] += (this.wTarget[k] - this.wCur[k]) * aW;

      if (!overrideWeights) {
        if (speakingActive) {
          let jSum = 0;
          let wSum = 0;
          for (let k = 0; k < NP; k++) {
            wSum += this.wCur[k];
            jSum += this.wCur[k] * JAW_BY_PLATE[k];
          }
          jaw = wSum > 1e-5 ? jSum / wSum : 0;
        } else {
          jaw = this.mood === 'thinking' ? 0.06 : 0.0;
        }
      }
      pucker = this.overridePose?.pucker ?? pucker;
      wide = this.overridePose?.wide ?? wide;
      smile = this.overridePose?.smile ?? smile;
    }

    const poseTau = speakingActive ? 0.028 : 0.12;
    const aP = 1 - Math.exp(-dt / poseTau);
    if (overrideWeights) {
      let targetJ = jaw;
      if (this.overridePose && typeof this.overridePose.jaw !== 'number') {
        let jSum = 0;
        for (let k = 0; k < NP; k++) jSum += overrideWeights[k] * JAW_BY_PLATE[k];
        targetJ = jSum;
      }
      this.cur.jaw += (targetJ - this.cur.jaw) * (1 - Math.exp(-dt / 0.02));
    } else if (this.uUsePlates) {
      this.cur.jaw += (jaw - this.cur.jaw) * (speakingActive ? 0.7 : aP);
    } else {
      this.cur.jaw += (jaw - this.cur.jaw) * aP;
    }
    this.cur.pucker += (pucker - this.cur.pucker) * aP;
    this.cur.wide += (wide - this.cur.wide) * aP;
    this.cur.smile += (smile - this.cur.smile) * (1 - Math.exp(-dt / 0.1));
    this.cur.brow += (brow - this.cur.brow) * (1 - Math.exp(-dt / 0.12));
    this.cur.tilt += (moodTiltTarget - this.cur.tilt) * (1 - Math.exp(-dt / 0.4));

    // Nod impulses + gentle speech nods
    let nod = 0;
    this.nodImpulses = this.nodImpulses.filter((t0) => nowSec - t0 < 0.42);
    for (const t0 of this.nodImpulses) {
      const tds = nowSec - t0;
      if (tds >= 0) nod += Math.sin((tds / 0.42) * Math.PI);
    }
    if (speakingActive) {
      // Syllable beats + occasional emphasis nods give the portrait a conversational cadence.
      nod += this.cur.jaw * (0.55 + 0.45 * Math.sin(nowSec * 7.3)) * 0.48;
      nod += Math.max(0, Math.sin(nowSec * 1.85 + 0.7)) * 0.10;
    } else if (this.mood === 'listening') {
      // Small, slow acknowledgements rather than a continuously bobbing head.
      nod += Math.max(0, Math.sin(nowSec * 0.78 + 1.4)) * 0.065;
    }
    this.cur.nod += (nod - this.cur.nod) * (1 - Math.exp(-dt / 0.08));

    const [b0, b1] = this.sampleBlink(nowSec);
    // Keep posture nearly still through eyelid closure, so the blink reads as an eye action
    // rather than the whole face dipping or rolling with it.
    const blinkStillness = 1 - 0.58 * Math.max(b0, b1);

    // ---- Cover-fit crop with safe border margin so rigid head rotation never samples outside photo ----
    const imgW = g.width;
    const imgH = g.height;
    const canvasAspect = w / h;
    const imgAspect = imgW / imgH;
    const maxVisW = imgW * 0.92;
    const maxVisH = imgH * 0.935;
    let visW = imgW;
    let visH = imgH;
    if (canvasAspect > imgAspect) {
      visW = maxVisW;
      visH = visW / canvasAspect;
    } else {
      visH = maxVisH;
      visW = visH * canvasAspect;
    }
    if (visW > maxVisW) {
      visW = maxVisW;
      visH = visW / canvasAspect;
    }
    if (visH > maxVisH) {
      visH = maxVisH;
      visW = visH * canvasAspect;
    }
    visW = Math.min(imgW, Math.max(2, visW));
    visH = Math.min(imgH, Math.max(2, visH));

    const chinY = g.chinPx[1];
    const eyeAvgY = (g.eyes[0].cy + g.eyes[1].cy) / 2;
    let desiredCenterY = eyeAvgY + (chinY - eyeAvgY) * 0.72 + hwM * 0.25;
    if (this.videoFraming) {
      const hairCrownY = Math.max(0, eyeAvgY - (chinY - eyeAvgY) * 1.12);
      desiredCenterY = hairCrownY + visH * 0.57;
    }
    const maxOffX = Math.max(0, imgW - visW);
    const maxOffY = Math.max(0, imgH - visH);
    const mY = Math.min(42, maxOffY * 0.5);
    const mX = Math.min(42, maxOffX * 0.5);
    const offY = Math.min(Math.max(mY, maxOffY - mY), Math.max(mY, desiredCenterY - visH / 2));
    const offX = Math.min(Math.max(mX, maxOffX - mX), Math.max(mX, (imgW - visW) / 2));

    // ---- Head motion transform T(p) = piv + shift + R(angle)*(p - piv) ----
    const t = nowSec;
    const swayAngle =
      (0.022 * Math.sin(t * 0.43) + 0.012 * Math.sin(t * 1.07 + 1.3) + 0.005 * Math.sin(t * 2.31)) *
      motionScale * blinkStillness;
    const tiltAngle = this.cur.tilt * 0.018 * motionScale * blinkStillness;
    const nodTiltAngle = (speakingActive ? Math.sin(t * 3.2) * 0.013 : 0) * motionScale * blinkStillness;
    const angle = swayAngle + tiltAngle + nodTiltAngle;
    const shiftX =
      (7.0 * Math.sin(t * 0.31) + 2.6 * Math.sin(t * 0.79 + 2.1) +
        (speakingActive ? 2.2 * Math.sin(t * 0.58 + 0.5) : 0)) * motionScale * blinkStillness;
    const breathing = 2.0 * Math.sin(t * 0.72 + 0.6) + 0.5 * Math.sin(t * 1.43);
    const shiftY =
      ((4.2 * Math.sin(t * 0.85 + 0.4) + 1.8 * Math.sin(t * 1.9) + breathing) * motionScale +
        this.cur.nod * 58 * motionScale) *
      (this.videoFraming ? 0.8 : 1) * blinkStillness;

    const isEmma = this.defaultGeomLike && this.hasClosed;
    const pivX = isEmma ? 601 : g.mouth.mx;
    const pivY = isEmma ? 960 : chinY + g.mouth.hwPx * 0.75;

    // A barely perceptible breathing scale adds life to the shoulders/upper body without
    // moving the face independently of the photo-based mouth and eye layers.
    const breathScale = 1 + 0.0035 * Math.sin(t * 0.72 + 0.6) * motionScale * blinkStillness;
    const c = Math.cos(angle) * breathScale;
    const s = Math.sin(angle) * breathScale;
    // T_fwd(p) = (m00*x + m01*y + tx, m10*x + m11*y + ty)
    const m00 = c;
    const m01 = -s;
    const m10 = s;
    const m11 = c;
    const tx = pivX + shiftX - (m00 * pivX + m01 * pivY);
    const ty = pivY + shiftY - (m10 * pivX + m11 * pivY);
    // Inverse: Q = invM * P0 + invT (include the tiny breathing scale).
    const det = Math.max(1e-6, m00 * m11 - m01 * m10);
    const i00 = m11 / det;
    const i01 = -m01 / det;
    const i10 = -m10 / det;
    const i11 = m00 / det;
    const itx = -(i00 * tx + i01 * ty);
    const ity = -(i10 * tx + i11 * ty);

    // ================= Draw base portrait =================
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.baseProg);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texBase);
    gl.uniform1i(this.bUniforms.uBase, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.texClosed);
    gl.uniform1i(this.bUniforms.uClosed, 1);

    const bu = this.bUniforms;
    gl.uniform1f(bu.uHasClosed, this.hasClosed ? 1 : 0);
    gl.uniform2f(bu.uImgSize, imgW, imgH);
    gl.uniform2f(bu.uVisSize, visW, visH);
    gl.uniform2f(bu.uVisOff, offX, offY);
    gl.uniform2f(bu.uBlink, b0, b1);

    gl.uniform4f(bu.uEye0, g.eyes[0].cx, g.eyes[0].cy + cal.eyeOffsetY, g.eyes[0].hwPx, g.eyes[0].angle);
    gl.uniform2f(bu.uEye0Off, g.eyes[0].topOffPx, g.eyes[0].lashOffPx);
    gl.uniform4f(bu.uEye1, g.eyes[1].cx, g.eyes[1].cy + cal.eyeOffsetY, g.eyes[1].hwPx, g.eyes[1].angle);
    gl.uniform2f(bu.uEye1Off, g.eyes[1].topOffPx, g.eyes[1].lashOffPx);
    gl.uniform2f(bu.uBrowL, g.browLeftPx[0], g.browLeftPx[1]);
    gl.uniform2f(bu.uBrowR, g.browRightPx[0], g.browRightPx[1]);
    gl.uniform1f(bu.uBrowHalfW, Math.max(20, hwM * 0.78));
    gl.uniform1f(bu.uBrowLift, this.cur.brow * g.mouth.hwPx * 0.1 * Math.max(0, cal.motion));

    gl.uniform4f(bu.uHeadInvM, i00, i01, i10, i11);
    gl.uniform2f(bu.uHeadInvT, itx, ity);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // ================= Draw multi-plate photo mouth =================
    if (this.uUsePlates && this.mouthProg && this.texAtlas) {
      // Normalize wCur over active plates (keep top weights > 0.004, cap at 5 strongest)
      const all: { idx: number; w: number }[] = [];
      for (let k = 0; k < NP; k++) {
        if (this.wCur[k] > 0.004) all.push({ idx: k, w: this.wCur[k] });
      }
      all.sort((a, b) => b.w - a.w);
      const act = all.slice(0, 5);

      if (act.length > 0) {
        let wSum = 0;
        for (const item of act) wSum += item.w;
        for (const item of act) item.w /= wSum;

        for (let v = 0; v < MOUTH_VERT_COUNT; v++) {
          let px = 0;
          let py = 0;
          for (const item of act) {
            const pArr = PLATE_POS[item.idx];
            px += item.w * pArr[v * 2];
            py += item.w * pArr[v * 2 + 1];
          }
          this.posArr[v * 2] = px;
          this.posArr[v * 2 + 1] = py;
        }

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(this.mouthProg);

        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.texAtlas);
        gl.uniform1i(this.mUniforms.uAtlas, 2);

        const mu = this.mUniforms;
        gl.uniform4f(mu.uHeadFwdM, m00, m01, m10, m11);
        gl.uniform2f(mu.uHeadFwdT, tx, ty);
        gl.uniform2f(mu.uVisSize, visW, visH);
        gl.uniform2f(mu.uVisOff, offX, offY);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.posArr, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertBuf);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);

        let cumW = 0;
        for (let j = 0; j < act.length; j++) {
          const item = act[j];
          cumW += item.w;
          const alphaMul = j === 0 ? 1.0 : item.w / Math.max(1e-6, cumW);
          gl.uniform1f(mu.uAlphaMul, alphaMul);

          gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBufs[item.idx]);
          gl.enableVertexAttribArray(1);
          gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);

          gl.drawElements(gl.TRIANGLES, MOUTH_INDICES.length, gl.UNSIGNED_SHORT, 0);
        }
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.disable(gl.BLEND);
        gl.activeTexture(gl.TEXTURE0);
      }
    }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    const gl = this.gl;
    if (gl) {
      if (this.texBase) gl.deleteTexture(this.texBase);
      if (this.texClosed) gl.deleteTexture(this.texClosed);
      if (this.texAtlas) gl.deleteTexture(this.texAtlas);
      for (const b of this.uvBufs) gl.deleteBuffer(b);
      if (this.quadBuf) gl.deleteBuffer(this.quadBuf);
      if (this.posBuf) gl.deleteBuffer(this.posBuf);
      if (this.vertBuf) gl.deleteBuffer(this.vertBuf);
      if (this.idxBuf) gl.deleteBuffer(this.idxBuf);
      if (this.baseProg) gl.deleteProgram(this.baseProg);
      if (this.mouthProg) gl.deleteProgram(this.mouthProg);
    }
    this.gl = null;
  }
}
