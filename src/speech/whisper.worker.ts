import { pipeline, env } from '@huggingface/transformers';

// Ensure single-threaded WASM (GitHub Pages has no COOP/COEP headers for SharedArrayBuffer).
const onnxEnv = (env as unknown as { backends: { onnx: { wasm?: Record<string, unknown> } } }).backends.onnx;
if (onnxEnv?.wasm) {
  onnxEnv.wasm.numThreads = 1;
  onnxEnv.wasm.proxy = false;
}
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false;

let asrInstance: any = null;
let initPromise: Promise<any> | null = null;

function initModel(baseUrl: string) {
  if (initPromise) return initPromise;
  if (onnxEnv?.wasm) {
    onnxEnv.wasm.wasmPaths = `${baseUrl}ort/`;
  }
  env.localModelPath = `${baseUrl}models/`;

  const approxSizes: Record<string, number> = {
    'decoder_model_merged_quantized.onnx': 30_720_000,
    'encoder_model_quantized.onnx': 10_125_000,
    'tokenizer.json': 2_300_000,
  };
  const totals = new Map<string, { loaded: number; total: number }>();
  let lastPostAt = 0;
  let lastPostedPct = -1;

  initPromise = pipeline('automatic-speech-recognition', 'whisper-tiny.en', {
    device: 'wasm',
    dtype: 'q8',
    progress_callback: (p: Record<string, unknown>) => {
      const file = String(p.file || '');
      if (!file) return;
      if (p.status === 'initiate') {
        totals.set(file, { loaded: 0, total: Number(p.total || approxSizes[file.split('/').pop() || '']) || 1_000_000 });
      } else if (p.status === 'progress') {
        const total = Number(p.total || approxSizes[file.split('/').pop() || '']) || 1_000_000;
        totals.set(file, { loaded: Number(p.loaded || 0), total });
      } else if (p.status === 'done' || p.status === 'ready') {
        const prev = totals.get(file);
        totals.set(file, { loaded: prev?.total || 100, total: prev?.total || 100 });
      }
      let loaded = 0;
      let total = 0;
      totals.forEach((v) => {
        loaded += v.loaded;
        total += v.total;
      });
      const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
      const now = Date.now();
      // Throttle progress messages so iPhone UI stays smooth during the ~40 MB first download
      if (now - lastPostAt >= 150 || (pct >= 98 && pct !== lastPostedPct) || p.status === 'done') {
        lastPostAt = now;
        lastPostedPct = pct;
        self.postMessage({ type: 'progress', progress: pct, file: file.split('/').pop() });
      }
    },
  } as any).then((asr) => {
    asrInstance = asr;
    self.postMessage({ type: 'ready' });
    return asr;
  });
  return initPromise;
}

self.onmessage = async (ev: MessageEvent) => {
  const msg = ev.data || {};
  if (msg.type === 'init') {
    try {
      await initModel(msg.baseUrl || '/');
    } catch (err) {
      initPromise = null;
      self.postMessage({ type: 'error', stage: 'init', message: String((err as Error)?.message || err) });
    }
  } else if (msg.type === 'transcribe') {
    const id = msg.id;
    try {
      const asr = asrInstance || (await initModel(msg.baseUrl || '/'));
      const samples = msg.audio as Float32Array;
      // English-only whisper-tiny.en does NOT accept `language` or `task` options.
      const out = await asr(samples, {
        chunk_length_s: 30,
        return_timestamps: false,
      });
      const text = (Array.isArray(out) ? out.map((x) => x.text).join(' ') : out?.text || '').trim();
      self.postMessage({ type: 'result', id, text });
    } catch (err) {
      self.postMessage({ type: 'error', stage: 'transcribe', id, message: String((err as Error)?.message || err) });
    }
  }
};
