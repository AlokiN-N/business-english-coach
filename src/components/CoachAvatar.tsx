import React, { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AvatarView, type AvatarViewHandle } from '../avatar/AvatarView';
import { DEFAULT_FACE_GEOMETRY } from '../avatar/defaultGeometry';
import type { AvatarMood } from '../avatar/TalkingAvatar';
import type { UserSettings } from '../types';
import { type CustomAvatarData, dataUrlToBlob } from '../customAvatar';

interface Props {
  settings: UserSettings;
  customData: CustomAvatarData | null;
  mood?: AvatarMood;
  className?: string;
  videoFraming?: boolean;
}

export const CoachAvatar = React.forwardRef<AvatarViewHandle, Props>(function CoachAvatar(
  { settings, customData, mood = 'idle', className, videoFraming = false },
  ref,
) {
  const innerRef = useRef<AvatarViewHandle | null>(null);
  const [ready, setReady] = useState(false);
  const appliedImageRef = useRef<string | null>(null);

  const proxy = useMemo<AvatarViewHandle>(
    () => ({
      startAudioSpeech: (d, t) => innerRef.current?.startAudioSpeech(d, t),
      startSynthSpeech: (t, s, r) => innerRef.current?.startSynthSpeech(t, s, r),
      onSynthBoundary: (ci, cl) => innerRef.current?.onSynthBoundary(ci, cl),
      stopSpeech: () => innerRef.current?.stopSpeech(),
      setMood: (m) => innerRef.current?.setMood(m),
      setVideoFraming: (v) => innerRef.current?.setVideoFraming(v),
      setCustomAvatar: (b, g) => innerRef.current?.setCustomAvatar(b, g) ?? Promise.resolve(),
      setDefaultAvatar: () => innerRef.current?.setDefaultAvatar() ?? Promise.resolve(),
      setCalibration: (c) => innerRef.current?.setCalibration(c),
      setPoseOverride: (p) => innerRef.current?.setPoseOverride(p),
    }),
    [],
  );

  useImperativeHandle(ref, () => proxy, [proxy]);

  useEffect(() => {
    innerRef.current?.setCalibration(settings.calibration);
  }, [settings.calibration]);

  useEffect(() => {
    innerRef.current?.setVideoFraming(videoFraming);
  }, [videoFraming, ready]);

  useEffect(() => {
    if (!ready || !innerRef.current) return;
    let cancelled = false;
    const apply = async () => {
      const inst = innerRef.current;
      if (!inst) return;
      const wantCustom = settings.avatarMode === 'custom' && !!customData;
      if (wantCustom && customData) {
        if (appliedImageRef.current !== customData.imageDataUrl) {
          try {
            await inst.setCustomAvatar(dataUrlToBlob(customData.imageDataUrl), customData.geometry);
            if (cancelled) return;
            appliedImageRef.current = customData.imageDataUrl;
          } catch (err) {
            console.warn('Custom avatar apply failed:', err);
            return;
          }
        } else {
          inst.setMood(mood);
        }
      } else if (appliedImageRef.current !== null || settings.avatarMode === 'default') {
        if (appliedImageRef.current !== null) {
          try {
            await inst.setDefaultAvatar();
          } catch (err) {
            console.warn('Reset avatar failed:', err);
          }
          appliedImageRef.current = null;
        }
      }
      innerRef.current?.setCalibration(settings.calibration);
    };
    apply();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, settings.avatarMode, customData?.imageDataUrl, customData?.geometry]);

  const base = (import.meta.env.BASE_URL || '/').endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

  return (
    <AvatarView
      ref={innerRef}
      className={className}
      baseUrl={`${base}avatar/emma.jpg`}
      closedUrl={`${base}avatar/emma-closed.jpg`}
      geometry={DEFAULT_FACE_GEOMETRY}
      defaultGeometry={DEFAULT_FACE_GEOMETRY}
      mood={mood}
      onReady={() => setReady(true)}
    />
  );
});
