import { describe, expect, it, vi } from 'vitest';
import {
  FleetAudioFoley,
  isWebAudioSupported,
  type MinimalAudioBuffer,
  type MinimalAudioBufferSourceNode,
  type MinimalAudioContext,
  type MinimalAudioParam,
  type MinimalBiquadFilterNode,
  type MinimalGainNode,
  type MinimalOscillatorNode,
} from './fleetAudioFoley';

function makeParam(initial = 0): MinimalAudioParam {
  const param: MinimalAudioParam = {
    value: initial,
    setValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    linearRampToValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    exponentialRampToValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    cancelScheduledValues: vi.fn(),
  };
  return param;
}

function createMockAudioContext() {
  let state: AudioContextState = 'running';
  const oscillators: MinimalOscillatorNode[] = [];
  const bufferSources: MinimalAudioBufferSourceNode[] = [];
  const gains: MinimalGainNode[] = [];
  const filters: MinimalBiquadFilterNode[] = [];

  const ctx: MinimalAudioContext & {
    oscillators: MinimalOscillatorNode[];
    bufferSources: MinimalAudioBufferSourceNode[];
    gains: MinimalGainNode[];
    filters: MinimalBiquadFilterNode[];
    resumeSpy: ReturnType<typeof vi.fn>;
    suspendSpy: ReturnType<typeof vi.fn>;
    closeSpy: ReturnType<typeof vi.fn>;
  } = {
    get state() {
      return state;
    },
    currentTime: 1.0,
    sampleRate: 24000,
    destination: { connect: vi.fn(), disconnect: vi.fn() },
    oscillators,
    bufferSources,
    gains,
    filters,
    resumeSpy: vi.fn(async () => {
      state = 'running';
    }),
    suspendSpy: vi.fn(async () => {
      state = 'suspended';
    }),
    closeSpy: vi.fn(async () => {
      state = 'closed';
    }),
    createGain(): MinimalGainNode {
      const node: MinimalGainNode = {
        gain: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      gains.push(node);
      return node;
    },
    createBiquadFilter(): MinimalBiquadFilterNode {
      const node: MinimalBiquadFilterNode = {
        type: 'lowpass',
        frequency: makeParam(1000),
        Q: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      filters.push(node);
      return node;
    },
    createBuffer(_ch: number, length: number): MinimalAudioBuffer {
      const data = new Float32Array(length);
      return {
        getChannelData: () => data,
      };
    },
    createBufferSource(): MinimalAudioBufferSourceNode {
      const node: MinimalAudioBufferSourceNode = {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      bufferSources.push(node);
      return node;
    },
    createOscillator(): MinimalOscillatorNode {
      const node: MinimalOscillatorNode = {
        type: 'sine',
        frequency: makeParam(440),
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      oscillators.push(node);
      return node;
    },
    resume() {
      return ctx.resumeSpy();
    },
    suspend() {
      return ctx.suspendSpy();
    },
    close() {
      return ctx.closeSpy();
    },
  };

  return ctx;
}

describe('fleetAudioFoley (Wave 19C Procedural Web Audio Monsoon & Dispatch Foley)', () => {
  it('falls back safely without throwing when Web Audio API is unavailable (SSR / headless Node)', () => {
    expect(isWebAudioSupported()).toBe(false);

    const foley = new FleetAudioFoley({
      audioContextFactory: () => null,
    });
    expect(foley.isEnabled()).toBe(false);
    expect(foley.getSnapshot().audible).toBe(false);

    const afterToggle = foley.toggle();
    expect(afterToggle.enabled).toBe(false);
    expect(afterToggle.audible).toBe(false);
    expect(foley.triggerDispatchChime('OPTIMIZE')).toBe(false);
    expect(foley.triggerDispatchChime('FLOOD_DETOUR')).toBe(false);

    expect(() => foley.setRainIntensity(0.4)).not.toThrow();
    expect(() => foley.setExternalPaused(true)).not.toThrow();
    expect(() => foley.dispose()).not.toThrow();
  });

  it('starts strictly muted by default (zero AudioContext allocation before explicit opt-in)', () => {
    const factory = vi.fn(() => createMockAudioContext());
    const foley = new FleetAudioFoley({ audioContextFactory: factory });

    expect(foley.isEnabled()).toBe(false);
    expect(factory).not.toHaveBeenCalled();
    expect(foley.triggerDispatchChime('OPTIMIZE')).toBe(false);

    foley.dispose();
  });

  it('synthesizes tropical rain ambience + VHF dispatch chimes on opt-in and auto-silences on pause', () => {
    const mockCtx = createMockAudioContext();
    const factory = vi.fn(() => mockCtx);
    const snapshots: boolean[] = [];

    const foley = new FleetAudioFoley({
      initialRainIntensity: 0.85,
      audioContextFactory: factory,
      onStateChange: (s) => snapshots.push(s.audible),
    });

    const onSnap = foley.toggle();
    expect(onSnap.enabled).toBe(true);
    expect(onSnap.audible).toBe(true);
    expect(factory).toHaveBeenCalledTimes(1);
    // 2 looping noise layers (tropical rain hiss + low monsoon wash)
    expect(mockCtx.bufferSources).toHaveLength(2);
    expect(mockCtx.bufferSources[0].loop).toBe(true);
    expect(mockCtx.bufferSources[0].start).toHaveBeenCalled();

    // Dispatch chimes generate clean radio oscillator bursts
    const oscBefore = mockCtx.oscillators.length;
    expect(foley.triggerDispatchChime('OPTIMIZE')).toBe(true);
    expect(mockCtx.oscillators.length).toBe(oscBefore + 2);

    expect(foley.triggerDispatchChime('FLOOD_DETOUR')).toBe(true);
    expect(mockCtx.oscillators.length).toBe(oscBefore + 5);

    // Rain intensity modulation updates filters/gains cleanly
    foley.setRainIntensity(0.2);
    expect(foley.getSnapshot().rainIntensity).toBeCloseTo(0.2, 4);

    // Auto-silence when Docs modal opens (setExternalPaused)
    const pausedSnap = foley.setExternalPaused(true);
    expect(pausedSnap.paused).toBe(true);
    expect(pausedSnap.audible).toBe(false);
    expect(mockCtx.suspendSpy).toHaveBeenCalled();
    expect(foley.triggerDispatchChime('OPTIMIZE')).toBe(false);

    // Resumes smoothly when Docs closes
    const resumedSnap = foley.setExternalPaused(false);
    expect(resumedSnap.paused).toBe(false);
    expect(resumedSnap.audible).toBe(true);
    expect(mockCtx.resumeSpy).toHaveBeenCalled();

    // Clean disposal closes AudioContext and stops looping sources
    foley.dispose();
    expect(mockCtx.closeSpy).toHaveBeenCalledTimes(1);
    expect(mockCtx.bufferSources[0].stop).toHaveBeenCalled();
    expect(snapshots.length).toBeGreaterThanOrEqual(3);
  });
});
