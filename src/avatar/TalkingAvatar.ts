import { computeAmplitudeEnvelope } from './visemes';
import { buildVisemeTimeline, sampleVisemePose, type TimedViseme, type SpeechPose } from './visemes';
import type { FaceGeometry, MouthCalibration } from './geometry';
import { DEFAULT_CALIBRATION } from './geometry';

export type AvatarMood = 'idle' | 'speaking' | 'listening' | 'thinking';

export interface SpeechDriver {
  duration: number;
  envelope?: Float32Array;
  envFps?: number;
  getTime: () => number;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vQuad;
void main() {
  vQuad = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
uniform sampler2D uBase;
uniform sampler2D uClosed;
uniform float uHasClosed;
uniform vec2 uImgSize;
uniform vec2 uVisSize;
uniform vec2 uVisOff;
uniform float uTime;
uniform vec4 uMouthA;  // jaw, pucker, wide, smile
uniform vec4 uExpr;    // browRaise, nod, tilt, warm
uniform vec2 uBlink;   // eye0, eye1

uniform vec2 uM0;
uniform vec2 uMU;
uniform vec2 uMV;
uniform vec4 uMMeta;   // hwPx, cornerMidY, upThickPx, loThickPx
uniform vec2 uChin;

uniform vec4 uEye0;
uniform vec2 uEye0Off;
uniform vec4 uEye1;
uniform vec2 uEye1Off;
uniform vec2 uBrowL;
uniform vec2 uBrowR;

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
  // Pixel position in base image coordinates (y down from top)
  vec2 P0 = uVisOff + vec2(vQuad.x, 1.0 - vQuad.y) * uVisSize;
  float hw = uMMeta.x;

  // Subtle head sway/nod/tilt in image space around neck pivot
  vec2 headC = vec2(uM0.x, uM0.y - hw * 1.45);
  float hr = length((P0 - headC) / vec2(hw * 3.0, hw * 4.3));
  float headW = 1.0 - smoothstep(0.62, 1.12, hr);

  float t = uTime;
  vec2 piv = vec2(uChin.x, uChin.y + hw * 0.6);
  float angle = sin(t * 0.33) * 0.0075 + uExpr.z * 0.024;
  vec2 rp = P0 - piv;
  float ca = cos(-angle);
  float sa = sin(-angle);
  vec2 rotP = piv + vec2(rp.x * ca - rp.y * sa, rp.x * sa + rp.y * ca);

  float swayX = sin(t * 0.52) * hw * 0.022 + cos(t * 0.83 + 1.3) * hw * 0.012;
  float swayY = sin(t * 0.74 + 0.5) * hw * 0.018 + uExpr.y * hw * 0.085;
  vec2 Q = mix(P0, rotP + vec2(swayX, swayY), headW);

  // Eyebrow micro motion (local vertical shift around brows)
  float browHalfW = hw * 0.78;
  vec2 dBL = (Q - uBrowL) / vec2(browHalfW, browHalfW * 0.52);
  vec2 dBR = (Q - uBrowR) / vec2(browHalfW, browHalfW * 0.52);
  float wBL = exp(-dot(dBL, dBL) * 1.4);
  float wBR = exp(-dot(dBR, dBR) * 1.4);
  float browLift = -uExpr.x * hw * 0.11;

  // Mouth local coordinates
  vec2 rel = Q - uM0;
  float lx = dot(rel, uMU);
  float ly = dot(rel, uMV);
  float Mw = hw;
  float jaw = clamp(uMouthA.x, 0.0, 1.0);
  float pucker = clamp(uMouthA.y, 0.0, 1.0);
  float wide = clamp(uMouthA.z, 0.0, 1.0);
  float smile = clamp(uMouthA.w, 0.0, 1.0);

  float wRatio = clamp(0.80 - 0.34 * pucker + 0.14 * wide + 0.05 * smile, 0.42, 1.10);
  float wOpen = Mw * wRatio;

  // Smooth continuous horizontal warp (zero at x=0, zero far away)
  float gx4 = pow(abs(lx) / (Mw * 1.25), 4.0);
  float ly2 = ly / (Mw * 0.62);
  float dispX = (lx / Mw) * (wOpen - Mw) * exp(-gx4 - ly2 * ly2);

  float cornerMidY = uMMeta.y;
  float effCornerY = cornerMidY - smile * Mw * 0.075;
  float seamY = effCornerY * pow(lx / Mw, 2.0);

  float uNorm = lx / max(wOpen, 1.0);
  float uCl = clamp(abs(uNorm), 0.0, 1.0);
  float shapeExp = 0.72 + 0.38 * pucker;
  float profRaw = sqrt(max(0.0, 1.0 - uCl * uCl));
  float profile = pow(max(profRaw, 0.0001), shapeExp) * (abs(uNorm) < 1.0 ? 1.0 : 0.0);

  float openPx = jaw * Mw * 0.52;
  float shiftU = openPx * (0.33 - 0.08 * pucker);
  float shiftL = openPx * 0.67;

  float yu = seamY - shiftU * profile;
  float yl = seamY + shiftL * profile;

  float upThickPx = uMMeta.z;
  float loThickPx = uMMeta.w;

  float dU = max(yu - ly, 0.0);
  float fallU = 1.0 - smoothstep(upThickPx * 0.9, upThickPx + Mw * 0.30, dU);
  float bx = abs(lx) / (wOpen + Mw * 0.45);
  float bellX = exp(-bx * bx * bx * bx);
  float fwdYUp = -shiftU * profile * fallU * bellX;

  float dL = max(ly - yl, 0.0);
  float fallL = 1.0 - smoothstep(loThickPx * 0.9, loThickPx + Mw * 0.44, dL);
  float fwdYDown = shiftL * profile * fallL * bellX;

  float midBlend = smoothstep(seamY - Mw * 0.04, seamY + Mw * 0.04, ly);
  float fwdY = mix(fwdYUp, fwdYDown, midBlend);

  float fwdYSmile = -smile * Mw * 0.10 * exp(-pow((abs(lx) - wOpen) / (Mw * 0.30), 2.0) - pow(ly / (Mw * 0.35), 2.0));
  float jawDrop = jaw * Mw * 0.055 * exp(-pow(lx / (Mw * 1.15), 2.0) - pow((ly - Mw * 1.05) / (Mw * 0.85), 2.0));

  float srcLx = lx - dispX;
  float srcLy = ly - (fwdY + fwdYSmile + jawDrop);

  // Mouth source position in global image pixels, plus brow lift
  vec2 Msrc = uM0 + srcLx * uMU + srcLy * uMV;
  float bWeight = wBL + wBR;
  Msrc.y += browLift * clamp(bWeight, 0.0, 1.2);
  // Also gently move brows on closed-eye blend through Msrc only (disjoint from eyes)

  vec3 col = texture2D(uBase, pxUv(Msrc)).rgb;

  // Oral cavity interior
  float openH = max(yl - yu, 0.0);
  float insideY = smoothstep(-0.8, 1.2, ly - yu) * (1.0 - smoothstep(-1.2, 0.8, ly - yl));
  float inside = insideY * smoothstep(0.4, 2.4, openH);

  float tt = clamp((ly - yu) / max(openH, 1.0), 0.0, 1.0);
  vec3 cTop = vec3(0.245, 0.062, 0.072);
  vec3 cBot = vec3(0.11, 0.024, 0.033);
  vec3 cavity = mix(cTop, cBot, tt) * (0.56 + 0.44 * smoothstep(0.0, 0.22, tt));
  float lightGrad = 0.06 * exp(-pow((uNorm + 0.3) / 0.8, 2.0));
  cavity += vec3(1.0, 0.45, 0.45) * lightGrad * (1.0 - 0.6 * tt);

  // Subtle tongue at larger openings
  float tongueVis = clamp((jaw - 0.55) / 0.45, 0.0, 1.0) * (1.0 - 0.6 * pucker);
  float tongueShape = smoothstep(0.62, 0.95, tt) * (1.0 - smoothstep(0.30, 0.85, abs(uNorm))) * tongueVis;
  cavity = mix(cavity, vec3(0.42, 0.15, 0.17), tongueShape * 0.6);

  // Upper teeth arch
  float arch = max(0.0, 1.0 - 0.85 * uNorm * uNorm);
  float xInLip = srcLx;
  float toothPitch = Mw * 0.285;
  float cellFrac = abs(fract(xInLip / toothPitch + 0.5) - 0.5) * 2.0;
  float roundLift = Mw * 0.011 * smoothstep(0.45, 1.0, cellFrac);
  float gapDark = 1.0 - 0.11 * exp(-pow(cellFrac / 0.085, 2.0));

  float toothDepthPx = Mw * 0.112 * (1.0 - 0.32 * pucker);
  float toothBottomY = yu + toothDepthPx * arch - roundLift;
  float wMask = 1.0 - smoothstep(0.40, 0.78, abs(uNorm));
  float tMask = smoothstep(-0.2, 1.6, ly - yu)
              * (1.0 - smoothstep(toothBottomY - 1.6, toothBottomY + 0.9, ly))
              * wMask * clamp(jaw * 4.0 - 0.12, 0.0, 1.0) * smoothstep(2.5, 6.5, openH);
  float rt = clamp((ly - yu) / max(toothDepthPx * arch, 1.0), 0.0, 1.0);
  float shade = 0.46 + 0.52 * smoothstep(0.0, 0.62, rt);
  vec3 tCol = vec3(0.86, 0.83, 0.79) * (shade * gapDark);
  cavity = mix(cavity, tCol, tMask);
  float underT = exp(-pow(max(ly - toothBottomY, 0.0) / 2.5, 2.0)) * wMask * (1.0 - tMask) * clamp(jaw * 3.0, 0.0, 1.0);
  cavity *= (1.0 - 0.30 * underT);

  // Subtle warm inner lower lip rim
  float rimL = exp(-pow(max(yl - ly, 0.0) / 2.0, 2.0)) * (1.0 - smoothstep(0.3, 0.8, abs(uNorm)));
  cavity = mix(cavity, vec3(0.50, 0.24, 0.24), rimL * 0.18 * smoothstep(0.5, 3.0, openH));

  col = mix(col, cavity, inside);

  // Eyelids (eyes disjoint from mouth area, evaluated at Q)
  vec4 e0 = eyeLayer(Q, uEye0, uEye0Off, uBlink.x);
  if (e0.a > 0.0) col = mix(col, e0.rgb, clamp(e0.a, 0.0, 1.0));
  vec4 e1 = eyeLayer(Q, uEye1, uEye1Off, uBlink.y);
  if (e1.a > 0.0) col = mix(col, e1.rgb, clamp(e1.a, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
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

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не удалось загрузить портрет аватара: ' + url));
    img.src = url;
  });
}

export class TalkingAvatar {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private texBase: WebGLTexture | null = null;
  private texClosed: WebGLTexture | null = null;
  private geometry: FaceGeometry;
  private hasClosed: boolean;
  private cal: MouthCalibration = { ...DEFAULT_CALIBRATION };
  private mood: AvatarMood = 'idle';
  private rafId = 0;
  private startClock = performance.now();
  private destroyed = false;
  private ready = false;

  // Speech state
  private timeline: TimedViseme[] = [];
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

  // Smoothed current params
  private cur = { jaw: 0, pucker: 0.02, wide: 0.06, smile: 0.14, brow: 0.04, nod: 0, tilt: 0 };
  private moodTarget = { smile: 0.15, brow: 0.05, tilt: 0 };

  // Blinks
  private nextBlinkAt = 1.4;
  private blinkEvents: { t0: number }[] = [];
  private blinkManual: number | null = null;

  // Pose override for testing/calibration
  private overridePose: Partial<SpeechPose & { brow?: number }> | null = null;

  // Nod impulse
  private nodImpulses: number[] = [];

  constructor(canvas: HTMLCanvasElement, geometry: FaceGeometry) {
    this.canvas = canvas;
    this.geometry = geometry;
    this.hasClosed = true;
  }

  get isReady() {
    return this.ready;
  }

  async init(baseUrl: string, closedUrl?: string): Promise<void> {
    const gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    });
    if (!gl) throw new Error('WebGL недоступен в этом браузере');
    this.gl = gl;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
    }
    this.program = prog;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const names = [
      'uBase', 'uClosed', 'uHasClosed', 'uImgSize', 'uVisSize', 'uVisOff', 'uTime',
      'uMouthA', 'uExpr', 'uBlink', 'uM0', 'uMU', 'uMV', 'uMMeta', 'uChin',
      'uEye0', 'uEye0Off', 'uEye1', 'uEye1Off', 'uBrowL', 'uBrowR',
    ];
    for (const n of names) this.uniforms[n] = gl.getUniformLocation(prog, n);

    this.texBase = this.createTexture();
    this.texClosed = this.createTexture();

    await this.setImages(baseUrl, closedUrl);
    this.ready = true;
    this.loop();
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
  }

  async setCustomAvatar(
    imageSource: Blob | HTMLImageElement,
    geometry: FaceGeometry,
  ): Promise<void> {
    this.hasClosed = false;
    this.geometry = geometry;
    let url: string;
    if (imageSource instanceof Blob) {
      url = URL.createObjectURL(imageSource);
    } else {
      url = imageSource.src;
    }
    await this.setImages(url);
  }

  setGeometry(geometry: FaceGeometry, hasClosed: boolean) {
    this.geometry = geometry;
    this.hasClosed = hasClosed;
  }

  setCalibration(cal: MouthCalibration) {
    this.cal = { ...cal };
  }

  private videoFraming = false;

  setVideoFraming(v: boolean) {
    this.videoFraming = v;
  }

  setMood(mood: AvatarMood) {
    this.mood = mood;
  }

  startSpeech(driver: SpeechDriver, text: string) {
    this.mood = 'speaking';
    this.speechDur = Math.max(0.1, driver.duration);
    this.timeline = buildVisemeTimeline(text, this.speechDur, driver.envelope && driver.envFps ? {
      values: driver.envelope,
      fps: driver.envFps,
    } : undefined);
    this.envValues = driver.envelope || null;
    this.envFps = driver.envFps || 60;
    this.getTimeFn = driver.getTime;
    this.isSynthFallback = false;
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
    this.nodImpulses.push(now, now + 0.28);
  }

  /** Debug/testing helper: override mouth pose or null to release. */
  setPoseOverride(p: Partial<SpeechPose & { brow?: number; blink?: number }> | null) {
    this.overridePose = p;
    if (p) {
      this.cur.jaw = p.jaw ?? this.cur.jaw;
      this.cur.pucker = p.pucker ?? this.cur.pucker;
      this.cur.wide = p.wide ?? this.cur.wide;
      this.cur.smile = p.smile ?? this.cur.smile;
      if (p.brow !== undefined) this.cur.brow = p.brow;
    }
    if (p && typeof p.blink === 'number') {
      this.blinkManual = p.blink;
    } else if (!p) {
      this.blinkManual = null;
    }
  }

  computeEnvelopeFromChannel(samples: Float32Array, sampleRate: number) {
    return computeAmplitudeEnvelope(samples, sampleRate, 60);
  }

  private sampleEnvelope(t: number): number {
    if (!this.envValues || this.envValues.length === 0) return 0.75 + 0.25 * Math.sin(t * 22);
    const f = t * this.envFps;
    const i0 = Math.floor(f);
    const frac = f - i0;
    const a = this.envValues[Math.min(this.envValues.length - 1, Math.max(0, i0))];
    const b = this.envValues[Math.min(this.envValues.length - 1, Math.max(0, i0 + 1))];
    return a + (b - a) * frac;
  }

  private sampleBlink(nowSec: number): [number, number] {
    if (this.blinkManual !== null) return [this.blinkManual, this.blinkManual];
    if (nowSec >= this.nextBlinkAt) {
      this.blinkEvents.push({ t0: nowSec });
      if (Math.random() < 0.16) this.blinkEvents.push({ t0: nowSec + 0.22 });
      this.nextBlinkAt = nowSec + 2.2 + Math.random() * 3.4;
    }
    let b = 0;
    this.blinkEvents = this.blinkEvents.filter((ev) => nowSec - ev.t0 < 0.45);
    for (const ev of this.blinkEvents) {
      const dt = nowSec - ev.t0;
      if (dt < 0) continue;
      let v = 0;
      if (dt < 0.055) v = dt / 0.055;
      else if (dt < 0.09) v = 1;
      else if (dt < 0.2) v = 1 - (dt - 0.09) / 0.11;
      b = Math.max(b, v);
    }
    return [b, Math.min(1, b * 0.97 + 0.03 * b)];
  }

  private resizeIfNeeded() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(2, Math.round(this.canvas.clientHeight * dpr));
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
    if (!gl || !this.program) return;
    const nowSec = (performance.now() - this.startClock) / 1000;
    const { w, h } = this.resizeIfNeeded();
    gl.viewport(0, 0, w, h);

    const g = this.geometry;
    const cal = this.cal;
    const hwM = g.mouth.hwPx * cal.scale;
    const mCx = g.mouth.mx;
    const mCy = g.mouth.my + cal.offsetY;

    // Determine speech parameters
    let jaw = 0;
    let pucker = 0.03;
    let wide = 0.06;
    let smile = this.moodTarget.smile;
    let brow = this.moodTarget.brow;

    if (this.mood === 'listening') {
      this.moodTarget.smile = 0.26 + Math.sin(nowSec * 0.9) * 0.05;
      this.moodTarget.brow = 0.10 + Math.max(0, Math.sin(nowSec * 0.43)) * 0.1;
      this.moodTarget.tilt = Math.sin(nowSec * 0.35) * 0.4;
    } else if (this.mood === 'thinking') {
      this.moodTarget.smile = 0.03;
      this.moodTarget.brow = -0.12 + Math.sin(nowSec * 1.1) * 0.04;
      this.moodTarget.tilt = 0.35 + Math.sin(nowSec * 0.7) * 0.1;
    } else if (this.mood !== 'speaking') {
      this.moodTarget.smile = 0.18 + Math.sin(nowSec * 0.6) * 0.03;
      this.moodTarget.brow = 0.05;
      this.moodTarget.tilt = 0;
    }

    if (this.mood === 'speaking') {
      let t = 0;
      let dur = this.speechDur;
      if (this.getTimeFn) {
        t = this.getTimeFn();
        const envVal = this.sampleEnvelope(Math.max(0, Math.min(dur, t)));
        const pose = sampleVisemePose(this.timeline, t, dur, envVal);
        jaw = pose.jaw;
        pucker = pose.pucker;
        wide = pose.wide;
        smile = 0.12 + pose.smile;
        // Occasional eyebrow emphasis on speech beats
        brow = 0.06 + 0.14 * Math.pow(Math.max(0, Math.sin(t * 2.7)), 3) * Math.min(1, envVal * 1.4);
      } else if (this.isSynthFallback) {
        // For browser speechSynthesis: anchor cursor at last boundary and advance gently
        const elapsed = (performance.now() - this.synthStart) / 1000;
        const sinceBoundary = (performance.now() - this.synthStart) / 1000 - this.synthBoundaryTime;
        const rateEstimate = this.synthTextLen / dur;
        const estimatedRatio = this.synthBoundaryRatio + (sinceBoundary * rateEstimate * 0.7) / this.synthTextLen;
        const ratio = Math.min(0.995, Math.max(sinceBoundary > 1.2 ? elapsed / dur : this.synthBoundaryRatio, estimatedRatio));
        t = ratio * dur;
        const speechEnergy = 0.55 + 0.45 * Math.abs(Math.sin(t * 11.5) * Math.cos(t * 5.3));
        const pose = sampleVisemePose(this.timeline, t, dur, speechEnergy);
        jaw = pose.jaw;
        pucker = pose.pucker;
        wide = pose.wide;
        smile = 0.12 + pose.smile;
        brow = 0.07 + 0.1 * Math.max(0, Math.sin(t * 2.3));
        void elapsed;
      }
    }

    if (this.overridePose) {
      const p = this.overridePose;
      jaw = p.jaw ?? jaw;
      pucker = p.pucker ?? pucker;
      wide = p.wide ?? wide;
      smile = p.smile ?? smile;
      brow = p.brow ?? brow;
    }

    // Smooth parameters (spring-like exponential filter)
    const k = this.mood === 'speaking' ? 0.42 : 0.12;
    this.cur.jaw += (jaw - this.cur.jaw) * k;
    this.cur.pucker += (pucker - this.cur.pucker) * (k * 0.85);
    this.cur.wide += (wide - this.cur.wide) * (k * 0.85);
    this.cur.smile += (smile - this.cur.smile) * 0.14;
    this.cur.brow += (brow - this.cur.brow) * 0.12;
    this.cur.tilt += (this.moodTarget.tilt - this.cur.tilt) * 0.06;

    // Nod impulses decay
    let nod = 0;
    this.nodImpulses = this.nodImpulses.filter((t0) => nowSec - t0 < 0.3);
    for (const t0 of this.nodImpulses) {
      const dt = nowSec - t0;
      if (dt >= 0) nod += Math.sin((dt / 0.3) * Math.PI) * 0.5;
    }
    this.cur.nod += (nod - this.cur.nod) * 0.2;

    const [b0, b1] = this.sampleBlink(nowSec);

    // Cover-fit crop inside image bounds, focusing slightly below eyes to frame hair + shoulders
    const imgW = g.width;
    const imgH = g.height;
    const canvasAspect = w / h;
    const imgAspect = imgW / imgH;
    let visW = imgW;
    let visH = imgH;
    if (canvasAspect > imgAspect) {
      visW = imgW;
      visH = imgW / canvasAspect;
    } else {
      visH = imgH;
      visW = imgH * canvasAspect;
    }
    // Focus center between hair crown and collarbone
    const chinY = g.chinPx[1];
    const eyeAvgY = (g.eyes[0].cy + g.eyes[1].cy) / 2;
    const desiredCenterY = eyeAvgY + (chinY - eyeAvgY) * 0.72 + hwM * 0.35;
    const maxOffY = Math.max(0, imgH - visH);
    let offY = Math.min(maxOffY, Math.max(0, desiredCenterY - visH / 2));
    if (this.videoFraming) {
      const hairCrownY = Math.max(0, eyeAvgY - (chinY - eyeAvgY) * 1.12);
      offY = Math.min(maxOffY, Math.max(0, hairCrownY - visH * 0.07));
    }
    const offX = Math.max(0, (imgW - visW) / 2);

    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texBase);
    gl.uniform1i(this.uniforms.uBase, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.texClosed);
    gl.uniform1i(this.uniforms.uClosed, 1);

    gl.uniform1f(this.uniforms.uHasClosed, this.hasClosed ? 1 : 0);
    gl.uniform2f(this.uniforms.uImgSize, imgW, imgH);
    gl.uniform2f(this.uniforms.uVisSize, visW, visH);
    gl.uniform2f(this.uniforms.uVisOff, offX, offY);
    gl.uniform1f(this.uniforms.uTime, nowSec);
    gl.uniform4f(
      this.uniforms.uMouthA,
      this.cur.jaw * cal.motion,
      this.cur.pucker * Math.min(1.2, cal.motion),
      this.cur.wide,
      this.cur.smile,
    );
    gl.uniform4f(this.uniforms.uExpr, this.cur.brow, this.cur.nod, this.cur.tilt, 0);
    gl.uniform2f(this.uniforms.uBlink, b0, b1);

    gl.uniform2f(this.uniforms.uM0, mCx, mCy);
    gl.uniform2f(this.uniforms.uMU, g.mouth.ux, g.mouth.uy);
    gl.uniform2f(this.uniforms.uMV, g.mouth.vx, g.mouth.vy);
    gl.uniform4f(
      this.uniforms.uMMeta,
      hwM,
      g.mouth.cornerMidY * cal.scale,
      g.mouth.upThickPx * cal.scale,
      g.mouth.loThickPx * cal.scale,
    );
    gl.uniform2f(this.uniforms.uChin, g.chinPx[0], g.chinPx[1]);

    gl.uniform4f(this.uniforms.uEye0, g.eyes[0].cx, g.eyes[0].cy + cal.eyeOffsetY, g.eyes[0].hwPx, g.eyes[0].angle);
    gl.uniform2f(this.uniforms.uEye0Off, g.eyes[0].topOffPx, g.eyes[0].lashOffPx);
    gl.uniform4f(this.uniforms.uEye1, g.eyes[1].cx, g.eyes[1].cy + cal.eyeOffsetY, g.eyes[1].hwPx, g.eyes[1].angle);
    gl.uniform2f(this.uniforms.uEye1Off, g.eyes[1].topOffPx, g.eyes[1].lashOffPx);
    gl.uniform2f(this.uniforms.uBrowL, g.browLeftPx[0], g.browLeftPx[1]);
    gl.uniform2f(this.uniforms.uBrowR, g.browRightPx[0], g.browRightPx[1]);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    if (this.gl) {
      if (this.texBase) this.gl.deleteTexture(this.texBase);
      if (this.texClosed) this.gl.deleteTexture(this.texClosed);
      if (this.program) this.gl.deleteProgram(this.program);
    }
    this.gl = null;
  }
}
