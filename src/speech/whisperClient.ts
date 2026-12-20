// Manages the local Whisper worker (runs speech recognition on-device, no cloud needed).

export class WhisperClient {
  private worker: Worker | null = null;
  private initPromise: Promise<void> | null = null;
  private listeners = new Set<(pct: number, file?: string) => void>();
  private pending = new Map<number, { resolve: (t: string) => void; reject: (e: Error) => void }>();
  private nextId = 1;

  private getBaseUrl(): string {
    const base = import.meta.env.BASE_URL || '/';
    const b = base.endsWith('/') ? base : `${base}/`;
    return `${window.location.origin}${b}`;
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = (ev: MessageEvent) => {
        const m = ev.data || {};
        if (m.type === 'progress') {
          this.listeners.forEach((cb) => cb(Number(m.progress || 0), m.file));
        } else if (m.type === 'result') {
          const job = this.pending.get(m.id);
          if (job) {
            this.pending.delete(m.id);
            job.resolve(String(m.text || ''));
          }
        } else if (m.type === 'error') {
          if (m.stage === 'init') {
            this.initPromise = null;
          }
          if (m.id && this.pending.has(m.id)) {
            const job = this.pending.get(m.id)!;
            this.pending.delete(m.id);
            job.reject(new Error(m.message || 'Ошибка локального Whisper.'));
          }
          this.listeners.forEach((cb) => cb(-1, m.message));
        }
      };
    }
    return this.worker;
  }

  onProgress(cb: (pct: number, file?: string) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  isInitialized(): boolean {
    return this.initPromise !== null;
  }

  init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    const worker = this.ensureWorker();
    this.initPromise = new Promise<void>((resolve, reject) => {
      const onMsg = (ev: MessageEvent) => {
        if (ev.data?.type === 'ready') {
          worker.removeEventListener('message', onMsg);
          try {
            navigator.storage?.persist?.().catch(() => {});
          } catch {
            // ignore
          }
          resolve();
        } else if (ev.data?.type === 'error' && ev.data?.stage === 'init') {
          worker.removeEventListener('message', onMsg);
          reject(new Error('Не удалось загрузить локальную модель речи: ' + (ev.data.message || '')));
        }
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({ type: 'init', baseUrl: this.getBaseUrl() });
    }).catch((e) => {
      this.initPromise = null;
      throw e;
    });
    return this.initPromise;
  }

  async transcribe(samples16k: Float32Array): Promise<string> {
    await this.init();
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise<string>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      // Clone samples so transferring buffer won't detach the caller's copy unexpectedly
      const copy = new Float32Array(samples16k);
      worker.postMessage({ type: 'transcribe', id, audio: copy, baseUrl: this.getBaseUrl() }, [copy.buffer]);
    });
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.initPromise = null;
    }
  }
}

export const whisperClient = new WhisperClient();
