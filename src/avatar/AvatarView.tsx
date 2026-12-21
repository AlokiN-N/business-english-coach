import React, { useEffect, useRef, useState } from 'react';
import { TalkingAvatar, type AvatarMood, type SpeechDriver } from './TalkingAvatar';
import type { FaceGeometry, MouthCalibration } from './geometry';
import type { SpeechPose } from './visemes';

export interface AvatarViewHandle {
  startAudioSpeech: (driver: SpeechDriver, text: string) => void;
  startSynthSpeech: (text: string, estimatedSeconds: number, rate?: number) => void;
  onSynthBoundary: (charIndex: number, charLength?: number) => void;
  stopSpeech: () => void;
  setMood: (mood: AvatarMood) => void;
  setVideoFraming: (v: boolean) => void;
  setCustomAvatar: (blob: Blob | HTMLImageElement, geometry: FaceGeometry) => Promise<void>;
  setDefaultAvatar: () => Promise<void>;
  setCalibration: (cal: MouthCalibration) => void;
  setPoseOverride: (p: Partial<SpeechPose & { brow?: number; blink?: number }> | null) => void;
}

interface Props {
  baseUrl: string;
  closedUrl?: string;
  geometry: FaceGeometry;
  defaultGeometry: FaceGeometry;
  mood?: AvatarMood;
  onReady?: () => void;
  className?: string;
}

export const AvatarView = React.forwardRef<AvatarViewHandle, Props>(function AvatarView(
  { baseUrl, closedUrl, geometry, defaultGeometry, mood = 'idle', onReady, className },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<TalkingAvatar | null>(null);
  const geomRef = useRef(geometry);
  geomRef.current = geometry;
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const inst = new TalkingAvatar(canvas, geomRef.current);
    instanceRef.current = inst;
    (window as unknown as Record<string, unknown>).emmaAvatar = inst;

    inst
      .init(baseUrl, closedUrl)
      .then(() => {
        onReady?.();
      })
      .catch((err) => {
        console.warn('WebGL avatar init failed, falling back to photo mode:', err);
        setWebglFailed(true);
      });

    return () => {
      inst.destroy();
      instanceRef.current = null;
    };
    // Init once; geometry/images updated through handle methods.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    instanceRef.current?.setMood(mood);
  }, [mood]);

  React.useImperativeHandle(
    ref,
    () => ({
      startAudioSpeech: (driver, text) => instanceRef.current?.startSpeech(driver, text),
      startSynthSpeech: (text, est, rate) =>
        instanceRef.current?.startSynthSpeech(text, est, rate),
      onSynthBoundary: (ci, cl) => instanceRef.current?.onSynthBoundary(ci, cl),
      stopSpeech: () => instanceRef.current?.stopSpeech(),
      setMood: (m) => instanceRef.current?.setMood(m),
      setVideoFraming: (v) => instanceRef.current?.setVideoFraming(v),
      setCustomAvatar: async (blob, geo) => {
        await instanceRef.current?.setCustomAvatar(blob, geo);
      },
      setDefaultAvatar: async () => {
        const inst = instanceRef.current;
        if (!inst) return;
        inst.setGeometry(defaultGeometry, true);
        await inst.setImages(baseUrl, closedUrl);
      },
      setCalibration: (cal) => instanceRef.current?.setCalibration(cal),
      setPoseOverride: (p) => instanceRef.current?.setPoseOverride(p),
    }),
    [baseUrl, closedUrl, defaultGeometry],
  );

  return (
    <div className={className ? `avatar-canvas-wrap ${className}` : 'avatar-canvas-wrap'}>
      {!webglFailed ? (
        <canvas ref={canvasRef} className="avatar-canvas" aria-label="Emma — business English coach" />
      ) : (
        <img src={baseUrl} alt="Emma — business English coach" className="avatar-fallback-img" />
      )}
    </div>
  );
});
