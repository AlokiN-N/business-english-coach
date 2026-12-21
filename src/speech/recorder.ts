export interface RecordingResult {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  samples16k: Float32Array;
}

export class MicRecorder {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private startedAt = 0;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private meterRaf = 0;
  private onLevel?: (level: number) => void;
  private autoStopTimer: ReturnType<typeof setTimeout> | null = null;

  get isRecording(): boolean {
    return !!this.recorder && this.recorder.state === 'recording';
  }

  async start(opts: { onLevel?: (level: number) => void; maxSeconds?: number; onAutoStop?: (res: RecordingResult) => void } = {}): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Браузер не даёт доступ к микрофону. Откройте сайт через HTTPS (например, сайт из GitHub Pages) и разрешите микрофон.');
    }
    this.onLevel = opts.onLevel;
    this.chunks = [];
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });
    this.stream = stream;

    // Set up level meter (do NOT connect mic source to destination to avoid feedback)
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.audioCtx = new AC();
    try {
      await this.audioCtx.resume();
    } catch {
      // ignore
    }
    const src = this.audioCtx.createMediaStreamSource(stream);
    const analyser = this.audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.7;
    src.connect(analyser);
    this.analyser = analyser;
    const buf = new Uint8Array(analyser.fftSize);
    const tick = () => {
      if (!this.analyser) return;
      this.analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      this.onLevel?.(Math.min(1, rms * 4));
      this.meterRaf = requestAnimationFrame(tick);
    };
    this.meterRaf = requestAnimationFrame(tick);

    // Choose supported mime type — Safari records audio/mp4
    const candidates = [
      'audio/mp4;codecs=mp4a.40.2',
      'audio/mp4',
      'audio/webm;codecs=opus',
      'audio/webm',
    ];
    const mrAny = MediaRecorder as unknown as { isTypeSupported?: (s: string) => boolean };
    let chosen = '';
    for (const c of candidates) {
      try {
        if (mrAny.isTypeSupported && mrAny.isTypeSupported(c)) {
          chosen = c;
          break;
        }
      } catch {
        // ignore
      }
    }
    let rec: MediaRecorder;
    try {
      rec = chosen ? new MediaRecorder(stream, { mimeType: chosen }) : new MediaRecorder(stream);
    } catch {
      rec = new MediaRecorder(stream);
    }
    this.recorder = rec;
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.chunks.push(e.data);
    };
    this.startedAt = performance.now();
    rec.start(200);

    const maxSec = opts.maxSeconds ?? 90;
    // maxSeconds <= 0 means the user controls the recording duration.
    if (maxSec > 0) {
      this.autoStopTimer = setTimeout(() => {
        if (this.recorder && this.recorder.state === 'recording') {
          this.stop()
            .then((res) => opts.onAutoStop?.(res))
            .catch(() => {});
        }
      }, maxSec * 1000);
    }
  }

  private cleanupMeter() {
    cancelAnimationFrame(this.meterRaf);
    this.analyser = null;
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.autoStopTimer) {
      clearTimeout(this.autoStopTimer);
      this.autoStopTimer = null;
    }
  }

  async cancel(): Promise<void> {
    this.onLevel?.(0);
    if (this.recorder) {
      try {
        this.recorder.onstop = null;
        this.recorder.stop();
      } catch {
        // ignore
      }
      this.recorder = null;
    }
    this.cleanupMeter();
    this.chunks = [];
  }

  async stop(): Promise<RecordingResult> {
    const rec = this.recorder;
    if (!rec) throw new Error('Запись ещё не началась.');
    const durationSec = Math.max(0.1, (performance.now() - this.startedAt) / 1000);
    const mimeType = rec.mimeType || 'audio/mp4';

    const blob = await new Promise<Blob>((resolve, reject) => {
      rec.onstop = () => {
        try {
          resolve(new Blob(this.chunks, { type: mimeType }));
        } catch (e) {
          reject(e);
        }
      };
      try {
        rec.stop();
      } catch (e) {
        reject(e);
      }
    });
    this.recorder = null;
    this.cleanupMeter();
    this.onLevel?.(0);

    const samples16k = await decodeBlobTo16kMono(blob);
    return { blob, mimeType, durationSec, samples16k };
  }
}

export async function decodeBlobTo16kMono(blob: Blob): Promise<Float32Array> {
  const arr = await blob.arrayBuffer();
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  try {
    const decoded = await ctx.decodeAudioData(arr.slice(0));
    const targetLen = Math.max(1, Math.ceil(decoded.duration * 16000));
    try {
      const off = new OfflineAudioContext(1, targetLen, 16000);
      const src = off.createBufferSource();
      src.buffer = decoded;
      src.connect(off.destination);
      src.start(0);
      const rendered = await off.startRendering();
      return rendered.getChannelData(0).slice();
    } catch {
      // Manual average/linear resample fallback
      const input = decoded.getChannelData(0);
      const out = new Float32Array(targetLen);
      const ratio = decoded.sampleRate / 16000;
      for (let i = 0; i < targetLen; i++) {
        const pos = i * ratio;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const a = input[Math.min(input.length - 1, idx)] || 0;
        const b = input[Math.min(input.length - 1, idx + 1)] || 0;
        out[i] = a + (b - a) * frac;
      }
      return out;
    }
  } finally {
    await ctx.close().catch(() => {});
  }
}
