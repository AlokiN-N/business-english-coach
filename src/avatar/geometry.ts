export interface LandmarkPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  z?: number;
}

export interface EyeGeometry {
  /** Chord midpoint X in image pixels */
  cx: number;
  /** Chord midpoint Y in image pixels */
  cy: number;
  /** Half distance between eye corners, in pixels */
  hwPx: number;
  /** Angle of the eye chord (left corner -> right corner) in radians */
  angle: number;
  /** Local Y offset of upper open lid center relative to chord midpoint (negative = above) */
  topOffPx: number;
  /** Local Y offset of closed lash line relative to chord midpoint (positive = slightly below chord) */
  lashOffPx: number;
}

export interface MouthGeometry {
  /** Midpoint of inner upper and lower lip (13/14) in image pixels */
  mx: number;
  my: number;
  /** Unit vector along lips from left to right (in image coordinates, y down) */
  ux: number;
  uy: number;
  /** Unit vector perpendicular to lips pointing down toward the chin */
  vx: number;
  vy: number;
  /** Half distance between mouth corners, in pixels */
  hwPx: number;
  /** Local Y of midpoint of lip corners relative to M0 along V (typically negative, corners higher) */
  cornerMidY: number;
  /** Distance from inner upper lip M0 to outer upper lip vermilion (0), in pixels */
  upThickPx: number;
  /** Distance from inner lower lip M0 to outer lower lip vermilion (17), in pixels */
  loThickPx: number;
}

export interface FaceGeometry {
  width: number;
  height: number;
  mouth: MouthGeometry;
  /** Eye 0 = on image-left side (landmarks 33/133/159), Eye 1 = on image-right side (263/362/386) */
  eyes: [EyeGeometry, EyeGeometry];
  browLeftPx: [number, number];
  browRightPx: [number, number];
  chinPx: [number, number];
  facePivotPx: [number, number];
}

export interface MouthCalibration {
  /** Multiplier of mouth width/openness 0.7..1.4 (default 1) */
  scale: number;
  /** Vertical offset of mouth center in image pixels (default 0) */
  offsetY: number;
  /** Vertical offset of eyes in image pixels (default 0) */
  eyeOffsetY: number;
  /** Overall facial motion strength multiplier 0..1.5 (default 1) */
  motion: number;
}

export const DEFAULT_CALIBRATION: MouthCalibration = {
  scale: 1,
  offsetY: 0,
  eyeOffsetY: 0,
  motion: 1,
};

function px(p: LandmarkPoint, width: number, height: number): [number, number] {
  return [p.x * width, p.y * height];
}

/**
 * Computes the facial geometry used by the talking-head WebGL shader from MediaPipe's 478 landmarks.
 * Works both for the built-in Emma portrait and for user-uploaded front-facing portraits.
 */
export function computeFaceGeometry(
  landmarks: LandmarkPoint[],
  width: number,
  height: number,
): FaceGeometry {
  if (!landmarks || landmarks.length < 400) {
    throw new Error('Нужно распознать лицо: недостаточно точек (ожидаются 478 ориентиров).');
  }
  const P = (i: number) => px(landmarks[i], width, height);

  // Mouth basis
  const m0a = P(13);
  const m0b = P(14);
  const mx = (m0a[0] + m0b[0]) / 2;
  const my = (m0a[1] + m0b[1]) / 2;
  const cL = P(61);
  const cR = P(291);
  // Ensure left-to-right ordering in image space regardless of slight head turns
  const [cLeft, cRight] = cL[0] <= cR[0] ? [cL, cR] : [cR, cL];
  const dxU = cRight[0] - cLeft[0];
  const dyU = cRight[1] - cLeft[1];
  const chordLen = Math.hypot(dxU, dyU) || 1;
  const ux = dxU / chordLen;
  const uy = dyU / chordLen;
  let vx = -uy;
  let vy = ux;
  const chin = P(152);
  // V must point toward the chin (positive y in image)
  const dotV = (chin[0] - mx) * vx + (chin[1] - my) * vy;
  if (dotV < 0 || vy < -0.2) {
    vx = -vx;
    vy = -vy;
  }
  const hwPx = chordLen / 2;
  const cornerMidLocalX = 0; // along U midpoint is centered
  void cornerMidLocalX;
  const cmx = (cLeft[0] + cRight[0]) / 2 - mx;
  const cmy = (cLeft[1] + cRight[1]) / 2 - my;
  const cornerMidY = cmx * vx + cmy * vy;
  const up0 = P(0);
  const lo17 = P(17);
  const upThickPx = Math.max(hwPx * 0.12, (mx - up0[0]) * vx + (my - up0[1]) * vy);
  const loThickPx = Math.max(hwPx * 0.18, (lo17[0] - mx) * vx + (lo17[1] - my) * vy);

  // Eyes: 33/133/159 on image-left, 263/362/386 on image-right for frontal face
  const makeEye = (aIdx: number, bIdx: number, topIdx: number): EyeGeometry => {
    const a = P(aIdx);
    const b = P(bIdx);
    const [eL, eR] = a[0] <= b[0] ? [a, b] : [b, a];
    const cx = (eL[0] + eR[0]) / 2;
    const cy = (eL[1] + eR[1]) / 2;
    const ex = eR[0] - eL[0];
    const ey = eR[1] - eL[1];
    const len = Math.hypot(ex, ey) || 1;
    const hwE = len / 2;
    const angle = Math.atan2(ey, ex);
    // Downward perpendicular in local eye coords is (-sin(angle), cos(angle))
    const downX = -Math.sin(angle);
    const downY = Math.cos(angle);
    const topP = P(topIdx);
    const topOffPx = (topP[0] - cx) * downX + (topP[1] - cy) * downY;
    const lashOffPx = Math.max(hwE * 0.04, hwE * 0.12);
    return { cx, cy, hwPx: hwE, angle, topOffPx, lashOffPx };
  };

  const eyesRaw: [EyeGeometry, EyeGeometry] = [makeEye(33, 133, 159), makeEye(263, 362, 386)];
  const eyes: [EyeGeometry, EyeGeometry] =
    eyesRaw[0].cx <= eyesRaw[1].cx ? eyesRaw : [eyesRaw[1], eyesRaw[0]];

  const brow0 = P(105);
  const brow1 = P(334);
  const browA = [brow0[0], brow0[1]] as [number, number];
  const browB = [brow1[0], brow1[1]] as [number, number];
  const browLeft = browA[0] <= browB[0] ? browA : browB;
  const browRight = browA[0] <= browB[0] ? browB : browA;

  const forehead = P(10);

  return {
    width,
    height,
    mouth: {
      mx,
      my,
      ux,
      uy,
      vx,
      vy,
      hwPx,
      cornerMidY,
      upThickPx,
      loThickPx,
    },
    eyes,
    browLeftPx: browLeft,
    browRightPx: browRight,
    chinPx: chin,
    facePivotPx: [(mx + forehead[0]) / 2, (my + forehead[1]) / 2],
  };
}
