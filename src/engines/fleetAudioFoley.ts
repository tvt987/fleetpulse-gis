/**
 * Wave 19C — Opt-In Procedural Web Audio Saigon Monsoon & Dispatch Foley Engine
 *
 * Strictly muted by default (zero AudioContext allocation until explicit user opt-in).
 * Synthesizes soft tropical rain ambience + subtle monsoon wash + crisp VHF radio
 * dispatch confirmation chimes on route re-optimization and flood detours.
 * Automatically silences on `tvt:pause-bg-webgl`, `document.hidden`, or Docs open.
 */

export type DispatchChimeKind = 'OPTIMIZE' | 'FLOOD_DETOUR' | 'TOUR_STOP';

export interface FleetAudioSnapshot {
  readonly supported: boolean;
  readonly enabled: boolean;
  readonly paused: boolean;
  readonly audible: boolean;
  readonly rainIntensity: number;
}

export interface MinimalAudioParam {
  value: number;
  setValueAtTime(value: number, startTime: number): unknown;
  linearRampToValueAtTime(value: number, endTime: number): unknown;
  exponentialRampToValueAtTime(value: number, endTime: number): unknown;
  cancelScheduledValues?(cancelTime: number): unknown;
}

export interface MinimalAudioNode {
  connect(destination: MinimalAudioNode): unknown;
  disconnect(): void;
}

export interface MinimalGainNode extends MinimalAudioNode {
  readonly gain: MinimalAudioParam;
}

export interface MinimalBiquadFilterNode extends MinimalAudioNode {
  type: BiquadFilterType;
  readonly frequency: MinimalAudioParam;
  readonly Q: MinimalAudioParam;
}

export interface MinimalAudioBuffer {
  getChannelData(channel: number): Float32Array;
}

export interface MinimalAudioBufferSourceNode extends MinimalAudioNode {
  buffer: MinimalAudioBuffer | null;
  loop: boolean;
  start(when?: number): void;
  stop(when?: number): void;
}

export interface MinimalOscillatorNode extends MinimalAudioNode {
  type: OscillatorType;
  readonly frequency: MinimalAudioParam;
  start(when?: number): void;
  stop(when?: number): void;
}

export interface MinimalAudioContext {
  readonly state: AudioContextState;
  readonly currentTime: number;
  readonly sampleRate: number;
  readonly destination: MinimalAudioNode;
  createGain(): MinimalGainNode;
  createBiquadFilter(): MinimalBiquadFilterNode;
  createBuffer(numberOfChannels: number, length: number, sampleRate: number): MinimalAudioBuffer;
  createBufferSource(): MinimalAudioBufferSourceNode;
  createOscillator(): MinimalOscillatorNode;
  resume(): Promise<void>;
  suspend(): Promise<void>;
  close(): Promise<void>;
}

export interface FleetAudioFoleyOptions {
  readonly initialRainIntensity?: number;
  readonly audioContextFactory?: () => MinimalAudioContext | null;
  readonly onStateChange?: (snapshot: FleetAudioSnapshot) => void;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function resolveDefaultAudioContextConstructor(): (new () => MinimalAudioContext) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: new () => MinimalAudioContext;
    webkitAudioContext?: new () => MinimalAudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function isWebAudioSupported(
  customFactory?: () => MinimalAudioContext | null,
): boolean {
  if (customFactory) return true;
  return resolveDefaultAudioContextConstructor() !== null;
}

/**
 * Deterministic procedural pink-warm rain buffer (2 seconds seamless loop).
 * Uses a multi-stage leaky integrator (Voss-style) so tropical rain sounds soft
 * and natural without harsh high-frequency white-noise hiss.
 */
function populateSoftRainNoise(samples: Float32Array): void {
  let seed = 0x51a90421;
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;

  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    b0 = 0.996 * b0 + white * 0.055;
    b1 = 0.985 * b1 + white * 0.075;
    b2 = 0.945 * b2 + white * 0.12;
    b3 = 0.72 * b3 + white * 0.16;
    const pink = (b0 + b1 + b2 + b3) * 0.42;
    // Soft crossfade envelope at loop edges to guarantee zero click on repeat
    const edgeFade =
      i < 512
        ? i / 512
        : i > samples.length - 512
          ? (samples.length - i) / 512
          : 1;
    samples[i] = Math.max(-0.95, Math.min(0.95, pink * edgeFade));
  }
}

export class FleetAudioFoley {
  private readonly factory: () => MinimalAudioContext | null;
  private readonly onStateChange?: (snapshot: FleetAudioSnapshot) => void;
  private readonly supported: boolean;

  private ctx: MinimalAudioContext | null = null;
  private masterGain: MinimalGainNode | null = null;
  private rainGain: MinimalGainNode | null = null;
  private rainFilter: MinimalBiquadFilterNode | null = null;
  private washGain: MinimalGainNode | null = null;
  private rainSource: MinimalAudioBufferSourceNode | null = null;
  private washSource: MinimalAudioBufferSourceNode | null = null;

  private enabled = false;
  private bgWebglPaused = false;
  private docHidden = false;
  private externalPaused = false;
  private rainIntensity: number;
  private disposed = false;

  public constructor(options: FleetAudioFoleyOptions = {}) {
    this.rainIntensity = clamp01(options.initialRainIntensity ?? 0.85);
    this.onStateChange = options.onStateChange;
    this.supported = isWebAudioSupported(options.audioContextFactory);
    this.factory =
      options.audioContextFactory ??
      (() => {
        const Ctor = resolveDefaultAudioContextConstructor();
        if (!Ctor) return null;
        try {
          return new Ctor();
        } catch {
          return null;
        }
      });

    this.attachLifecycleListeners();
  }

  public getSnapshot(): FleetAudioSnapshot {
    const paused = this.isSilenced();
    return {
      supported: this.supported,
      enabled: this.enabled,
      paused,
      audible: this.enabled && !paused && this.ctx !== null,
      rainIntensity: this.rainIntensity,
    };
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(nextEnabled: boolean): FleetAudioSnapshot {
    if (this.disposed) return this.getSnapshot();
    if (!nextEnabled) {
      this.enabled = false;
      this.applyMasterGainAndState();
      return this.emitState();
    }

    if (!this.supported) {
      this.enabled = false;
      return this.emitState();
    }

    const ready = this.ensureGraph();
    this.enabled = ready;
    this.applyMasterGainAndState();
    if (ready && !this.isSilenced()) {
      this.triggerDispatchChime('TOUR_STOP');
    }
    return this.emitState();
  }

  public toggle(): FleetAudioSnapshot {
    return this.setEnabled(!this.enabled);
  }

  public setRainIntensity(intensity01: number): void {
    this.rainIntensity = clamp01(intensity01);
    if (!this.ctx || !this.rainGain || !this.rainFilter || !this.washGain) return;
    const now = this.ctx.currentTime;
    const targetRain = 0.02 + this.rainIntensity * 0.075;
    const targetFreq = 680 + this.rainIntensity * 780;
    const targetWash = 0.012 + this.rainIntensity * 0.028;
    try {
      this.rainGain.gain.cancelScheduledValues?.(now);
      this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, now);
      this.rainGain.gain.linearRampToValueAtTime(targetRain, now + 0.25);

      this.rainFilter.frequency.cancelScheduledValues?.(now);
      this.rainFilter.frequency.setValueAtTime(this.rainFilter.frequency.value, now);
      this.rainFilter.frequency.linearRampToValueAtTime(targetFreq, now + 0.25);

      this.washGain.gain.cancelScheduledValues?.(now);
      this.washGain.gain.setValueAtTime(this.washGain.gain.value, now);
      this.washGain.gain.linearRampToValueAtTime(targetWash, now + 0.25);
    } catch {
      // Safe fallback for minimal mocks
    }
  }

  public setExternalPaused(paused: boolean): FleetAudioSnapshot {
    if (this.externalPaused === paused) return this.getSnapshot();
    this.externalPaused = paused;
    this.applyMasterGainAndState();
    return this.emitState();
  }

  /**
   * Plays a crisp procedural VHF radio dispatch confirmation chime when enabled & audible.
   * Zero-cost no-op while muted, paused, hidden, or when Web Audio is unavailable.
   */
  public triggerDispatchChime(kind: DispatchChimeKind): boolean {
    if (this.disposed || !this.enabled || this.isSilenced() || !this.ctx || !this.masterGain) {
      return false;
    }

    const now = this.ctx.currentTime;
    const notes: ReadonlyArray<{ freq: number; start: number; dur: number; peak: number; type: OscillatorType }> =
      kind === 'FLOOD_DETOUR'
        ? [
            { freq: 659.25, start: 0.0, dur: 0.095, peak: 0.08, type: 'triangle' },
            { freq: 880.0, start: 0.085, dur: 0.095, peak: 0.085, type: 'sine' },
            { freq: 1174.66, start: 0.17, dur: 0.14, peak: 0.075, type: 'sine' },
          ]
        : kind === 'OPTIMIZE'
          ? [
              { freq: 783.99, start: 0.0, dur: 0.09, peak: 0.08, type: 'sine' },
              { freq: 1046.5, start: 0.08, dur: 0.15, peak: 0.085, type: 'triangle' },
            ]
          : [
              { freq: 587.33, start: 0.0, dur: 0.08, peak: 0.05, type: 'sine' },
              { freq: 880.0, start: 0.07, dur: 0.11, peak: 0.055, type: 'sine' },
            ];

    try {
      const radioBand = this.ctx.createBiquadFilter();
      radioBand.type = 'bandpass';
      radioBand.frequency.setValueAtTime(kind === 'FLOOD_DETOUR' ? 1450 : 1200, now);
      radioBand.Q.setValueAtTime(1.1, now);
      radioBand.connect(this.masterGain);

      for (const note of notes) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = note.type;
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        env.gain.setValueAtTime(0.0001, now + note.start);
        env.gain.linearRampToValueAtTime(note.peak, now + note.start + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

        osc.connect(env);
        env.connect(radioBand);
        osc.start(now + note.start);
        osc.stop(now + note.start + note.dur + 0.02);
      }
      return true;
    } catch {
      return false;
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;
    this.detachLifecycleListeners();

    try {
      this.rainSource?.stop();
    } catch {
      // Ignore already-stopped source
    }
    try {
      this.washSource?.stop();
    } catch {
      // Ignore already-stopped source
    }

    this.rainSource?.disconnect();
    this.washSource?.disconnect();
    this.rainFilter?.disconnect();
    this.rainGain?.disconnect();
    this.washGain?.disconnect();
    this.masterGain?.disconnect();

    this.rainSource = null;
    this.washSource = null;
    this.rainFilter = null;
    this.rainGain = null;
    this.washGain = null;
    this.masterGain = null;

    if (this.ctx) {
      const toClose = this.ctx;
      this.ctx = null;
      void toClose.close().catch(() => {
        // Ignore close errors during teardown
      });
    }
  }

  private isSilenced(): boolean {
    return this.bgWebglPaused || this.docHidden || this.externalPaused;
  }

  private ensureGraph(): boolean {
    if (this.ctx) return true;
    const ctx = this.factory();
    if (!ctx) return false;

    try {
      const sampleRate = Math.max(8000, ctx.sampleRate || 44100);
      const bufferLen = Math.floor(sampleRate * 2);
      const rainBuf = ctx.createBuffer(1, bufferLen, sampleRate);
      populateSoftRainNoise(rainBuf.getChannelData(0));

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Layer 1: Tropical Saigon rain hiss through warm bandpass
      const rainSource = ctx.createBufferSource();
      rainSource.buffer = rainBuf;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.setValueAtTime(680 + this.rainIntensity * 780, ctx.currentTime);
      rainFilter.Q.setValueAtTime(0.68, ctx.currentTime);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.02 + this.rainIntensity * 0.075, ctx.currentTime);

      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);
      rainSource.start(ctx.currentTime);

      // Layer 2: Soft low-frequency monsoon city wash (distant highway + rain air)
      const washSource = ctx.createBufferSource();
      washSource.buffer = rainBuf;
      washSource.loop = true;

      const washFilter = ctx.createBiquadFilter();
      washFilter.type = 'lowpass';
      washFilter.frequency.setValueAtTime(210, ctx.currentTime);
      washFilter.Q.setValueAtTime(0.5, ctx.currentTime);

      const washGain = ctx.createGain();
      washGain.gain.setValueAtTime(0.012 + this.rainIntensity * 0.028, ctx.currentTime);

      washSource.connect(washFilter);
      washFilter.connect(washGain);
      washGain.connect(masterGain);
      washSource.start(ctx.currentTime);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.rainGain = rainGain;
      this.rainFilter = rainFilter;
      this.washGain = washGain;
      this.rainSource = rainSource;
      this.washSource = washSource;
      return true;
    } catch {
      return false;
    }
  }

  private applyMasterGainAndState(): void {
    if (!this.ctx || !this.masterGain) return;
    const shouldPlay = this.enabled && !this.isSilenced();
    const now = this.ctx.currentTime;

    try {
      this.masterGain.gain.cancelScheduledValues?.(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      if (shouldPlay) {
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume().catch(() => {});
        }
        this.masterGain.gain.linearRampToValueAtTime(0.9, now + 0.14);
      } else {
        this.masterGain.gain.linearRampToValueAtTime(0.0, now + 0.08);
        if (this.ctx.state === 'running') {
          void this.ctx.suspend().catch(() => {});
        }
      }
    } catch {
      // Defensive guard against mock / suspended contexts
    }
  }

  private emitState(): FleetAudioSnapshot {
    const snap = this.getSnapshot();
    this.onStateChange?.(snap);
    return snap;
  }

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    this.docHidden = document.hidden;
    this.applyMasterGainAndState();
    this.emitState();
  };

  private readonly handlePauseBgWebgl = (ev: Event): void => {
    const detail = (ev as CustomEvent<{ paused?: boolean }>).detail;
    this.bgWebglPaused = Boolean(detail?.paused);
    this.applyMasterGainAndState();
    this.emitState();
  };

  private attachLifecycleListeners(): void {
    if (typeof document !== 'undefined') {
      this.docHidden = document.hidden;
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('tvt:pause-bg-webgl', this.handlePauseBgWebgl);
    }
  }

  private detachLifecycleListeners(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('tvt:pause-bg-webgl', this.handlePauseBgWebgl);
    }
  }
}
