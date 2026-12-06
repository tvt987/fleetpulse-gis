import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PHASE_DURATION_SEC,
  FLEET_ACTIVITY_PHASES,
  advanceFleetActivityState,
  createFleetActivityState,
  evaluateLivingWorldCue,
  getFleetActivityPhaseSpec,
  getNextFleetActivityPhase,
  selectFleetActivityPhase,
  stepFleetActivityFrame,
  toggleFleetActivityAutoCycle,
} from './fleetActivityDirector';

describe('fleetActivityDirector', () => {
  it('defines all 4 bilingual Saigon Living Ops phases in deterministic order', () => {
    expect(FLEET_ACTIVITY_PHASES.map((p) => p.id)).toEqual([
      'PEAK_DISPATCH',
      'MONSOON_REROUTE',
      'GREEN_WAVE',
      'DRONE_DROP',
    ]);
    for (const phase of FLEET_ACTIVITY_PHASES) {
      expect(phase.labelEn.length).toBeGreaterThan(4);
      expect(phase.labelVi.length).toBeGreaterThan(4);
      expect(phase.slaPct).toBeGreaterThanOrEqual(98);
      expect(phase.slaPct).toBeLessThanOrEqual(100);
    }
    expect(getFleetActivityPhaseSpec('MONSOON_REROUTE').labelEn).toContain('Reroute');
    expect(getFleetActivityPhaseSpec('DRONE_DROP').slaPct).toBe(99.4);
  });

  it('cycles through all 4 phases cleanly when autoCycle is active', () => {
    let state = createFleetActivityState({
      initialPhase: 'PEAK_DISPATCH',
      autoCycle: true,
      phaseDurationSec: 8,
    });
    expect(state.activePhase).toBe('PEAK_DISPATCH');
    expect(state.transitionCount).toBe(0);

    state = advanceFleetActivityState(state, 8.1);
    expect(state.activePhase).toBe('MONSOON_REROUTE');
    expect(state.transitionCount).toBe(1);

    state = advanceFleetActivityState(state, 8.0);
    expect(state.activePhase).toBe('GREEN_WAVE');
    expect(state.transitionCount).toBe(2);

    state = advanceFleetActivityState(state, 8.0);
    expect(state.activePhase).toBe('DRONE_DROP');
    expect(state.transitionCount).toBe(3);

    state = advanceFleetActivityState(state, 8.0);
    expect(state.activePhase).toBe('PEAK_DISPATCH');
    expect(state.transitionCount).toBe(4);
  });

  it('disables autoCycle and resets phase elapsed time on manual phase selection', () => {
    const initial = advanceFleetActivityState(
      createFleetActivityState({ autoCycle: true, phaseDurationSec: 10 }),
      4.2,
    );
    const selected = selectFleetActivityPhase(initial, 'MONSOON_REROUTE');
    expect(selected.activePhase).toBe('MONSOON_REROUTE');
    expect(selected.autoCycle).toBe(false);
    expect(selected.phaseElapsedSec).toBe(0);
    expect(selected.transitionCount).toBe(1);

    // Selecting the same phase again does not increment transitionCount
    const same = selectFleetActivityPhase(selected, 'MONSOON_REROUTE');
    expect(same.transitionCount).toBe(1);

    // Advancing while autoCycle is false stays locked on the chosen phase
    const held = advanceFleetActivityState(selected, 25);
    expect(held.activePhase).toBe('MONSOON_REROUTE');
  });

  it('toggles autoCycle cleanly and resets dwell timer on re-enable', () => {
    let state = selectFleetActivityPhase(createFleetActivityState(), 'GREEN_WAVE');
    state = advanceFleetActivityState(state, 5.0);
    expect(state.autoCycle).toBe(false);
    expect(state.phaseElapsedSec).toBeCloseTo(5.0, 5);

    const enabled = toggleFleetActivityAutoCycle(state);
    expect(enabled.autoCycle).toBe(true);
    expect(enabled.phaseElapsedSec).toBe(0);

    const disabled = toggleFleetActivityAutoCycle(enabled);
    expect(disabled.autoCycle).toBe(false);
  });

  it('clamps frame delta to <= 0.05s in stepFleetActivityFrame and ignores invalid inputs', () => {
    const base = createFleetActivityState({ phaseDurationSec: DEFAULT_PHASE_DURATION_SEC });
    const hugeSpike = stepFleetActivityFrame(base, 4.5);
    expect(hugeSpike.totalElapsedSec).toBeCloseTo(0.05, 6);
    expect(hugeSpike.phaseElapsedSec).toBeCloseTo(0.05, 6);

    expect(stepFleetActivityFrame(base, -1)).toBe(base);
    expect(stepFleetActivityFrame(base, Number.NaN)).toBe(base);
    expect(advanceFleetActivityState(base, 0)).toBe(base);
  });

  it('produces distinct domain-accurate LivingWorldCue signals for every phase', () => {
    const peakCue = evaluateLivingWorldCue(createFleetActivityState({ initialPhase: 'PEAK_DISPATCH' }));
    expect(peakCue.commanderPosture).toBe('MONITOR');
    expect(peakCue.vanBypassActive).toBe(false);
    expect(peakCue.floodHaloIntensity).toBe(0);
    expect(peakCue.ambulancePriority).toBe(false);

    const rerouteCue = evaluateLivingWorldCue(
      createFleetActivityState({ initialPhase: 'MONSOON_REROUTE' }),
    );
    expect(rerouteCue.commanderPosture).toBe('REROUTE_DIRECT');
    expect(rerouteCue.vanBypassActive).toBe(true);
    expect(rerouteCue.floodHaloIntensity).toBe(1);
    expect(rerouteCue.bypassArcIntensity).toBe(1);

    const greenWaveCue = evaluateLivingWorldCue(
      createFleetActivityState({ initialPhase: 'GREEN_WAVE' }),
    );
    expect(greenWaveCue.commanderPosture).toBe('GREEN_WAVE_SALUTE');
    expect(greenWaveCue.ambulancePriority).toBe(true);
    expect(greenWaveCue.greenWaveIntensity).toBe(1);
    expect(greenWaveCue.ambulanceSpeedScale).toBeGreaterThan(peakCue.ambulanceSpeedScale);
    expect(greenWaveCue.sideTrafficYieldFactor).toBeLessThan(0.2);

    const droneMid = advanceFleetActivityState(
      createFleetActivityState({ initialPhase: 'DRONE_DROP', autoCycle: false, phaseDurationSec: 10 }),
      6.5,
    );
    const droneCue = evaluateLivingWorldCue(droneMid);
    expect(droneCue.commanderPosture).toBe('DRONE_SLA_LOG');
    expect(droneCue.dronePadBeaconIntensity).toBe(1);
    expect(droneCue.droneDropProgress01).toBe(1);
    expect(droneCue.slaReadoutPct).toBe(99.4);
  });

  it('wraps getNextFleetActivityPhase cleanly around all 4 phases', () => {
    expect(getNextFleetActivityPhase('PEAK_DISPATCH')).toBe('MONSOON_REROUTE');
    expect(getNextFleetActivityPhase('MONSOON_REROUTE')).toBe('GREEN_WAVE');
    expect(getNextFleetActivityPhase('GREEN_WAVE')).toBe('DRONE_DROP');
    expect(getNextFleetActivityPhase('DRONE_DROP')).toBe('PEAK_DISPATCH');
  });
});
