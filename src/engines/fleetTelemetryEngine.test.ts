import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  INITIAL_TRAFFIC_INCIDENTS,
  SONG_THAN_DEPOT,
  URGENT_RUSH_ORDER,
} from '../data/corridorData';
import {
  AMBIENT_OUTSIDE_TEMP_C,
  MAX_THERMAL_HISTORY,
  acknowledgeAlert,
  createInitialSimulationState,
  evaluateThermalStatus,
  getActiveSolution,
  injectReeferCompressorFault,
  injectRushOrder,
  repairReeferCompressor,
  runFleetOptimization,
  setActiveRouteView,
  stepFleetSimulation,
  toggleThuThiemCongestion,
  updateReeferTemperature,
} from './fleetTelemetryEngine';

function makeDefaultState() {
  return createInitialSimulationState({
    depot: SONG_THAN_DEPOT,
    vehicles: FLEET_VEHICLES,
    stops: CORRIDOR_STOPS,
    geofences: CORRIDOR_GEOFENCES,
    incidents: INITIAL_TRAFFIC_INCIDENTS,
    initialRouteView: 'BASELINE',
  });
}

describe('fleetTelemetryEngine', () => {
  it('classifies FROZEN thermal thresholds accurately (NOMINAL, WARNING, BREACH)', () => {
    expect(evaluateThermalStatus('FROZEN', -18.5)).toBe('NOMINAL');
    expect(evaluateThermalStatus('FROZEN', -14.0)).toBe('WARNING');
    expect(evaluateThermalStatus('FROZEN', -11.5)).toBe('BREACH');
    expect(evaluateThermalStatus('FROZEN', -29.0)).toBe('BREACH');
  });

  it('classifies CHILLED and AMBIENT thermal thresholds accurately', () => {
    expect(evaluateThermalStatus('CHILLED', 3.5)).toBe('NOMINAL');
    expect(evaluateThermalStatus('CHILLED', 7.0)).toBe('WARNING');
    expect(evaluateThermalStatus('CHILLED', 9.0)).toBe('BREACH');
    expect(evaluateThermalStatus('CHILLED', -1.0)).toBe('BREACH');
    expect(evaluateThermalStatus('AMBIENT', 27.0)).toBe('NOMINAL');
    expect(evaluateThermalStatus('AMBIENT', 38.0)).toBe('WARNING');
    expect(evaluateThermalStatus('AMBIENT', 44.0)).toBe('BREACH');
  });

  it('pulls healthy closed-door reefer temperature back toward setpoint', () => {
    const warmer = -14.0;
    const next = updateReeferTemperature(warmer, 'FROZEN', false, false, 15, 100);
    expect(next).toBeLessThan(warmer);
  });

  it('raises reefer temperature when rear cargo doors open at a delivery stop', () => {
    const start = -18.5;
    const next = updateReeferTemperature(start, 'FROZEN', true, false, 30, 100);
    expect(next).toBeGreaterThan(start);
  });

  it('warms frozen compartment rapidly toward ambient temperature during compressor fault', () => {
    let temp = -18.5;
    for (let i = 0; i < 20; i++) {
      temp = updateReeferTemperature(temp, 'FROZEN', false, true, 15, i * 15);
    }
    expect(temp).toBeGreaterThan(-4.5);
    expect(temp).toBeLessThanOrEqual(AMBIENT_OUTSIDE_TEMP_C);
  });

  it('keeps ambient dry-box temperature near HCMC daytime cargo range', () => {
    const next = updateReeferTemperature(26.0, 'AMBIENT', false, false, 30, 500);
    expect(next).toBeGreaterThan(22);
    expect(next).toBeLessThan(30);
  });

  it('initializes all 7 fleet vehicles with staggered positions and thermal histories', () => {
    const state = makeDefaultState();
    expect(Object.keys(state.vehicles)).toHaveLength(FLEET_VEHICLES.length);
    for (const spec of FLEET_VEHICLES) {
      const v = state.vehicles[spec.id];
      expect(v.thermalHistory.length).toBeGreaterThanOrEqual(10);
      expect(v.thermalStatus).toBe('NOMINAL');
      expect(v.distanceTraveledKm).toBeGreaterThan(0);
    }
  });

  it('advances fleet positions and simTimeSec deterministically on each tick', () => {
    const initial = makeDefaultState();
    const after = stepFleetSimulation(initial, 30);

    expect(after.simTimeSec).toBe(initial.simTimeSec + 30);
    const v0Before = initial.vehicles['VEH-F01'];
    const v0After = after.vehicles['VEH-F01'];
    expect(v0After.distanceTraveledKm).toBeGreaterThan(v0Before.distanceTraveledKm);
    expect(
      v0After.position.lat !== v0Before.position.lat ||
        v0After.position.lng !== v0Before.position.lng,
    ).toBe(true);
  });

  it('caps thermalHistory length at MAX_THERMAL_HISTORY over long runs', () => {
    let state = makeDefaultState();
    for (let i = 0; i < 60; i++) {
      state = stepFleetSimulation(state, 20);
    }
    expect(state.vehicles['VEH-F01'].thermalHistory.length).toBeLessThanOrEqual(
      MAX_THERMAL_HISTORY,
    );
  });

  it('opens cargo doors during stop dwell and marks stops completed over time', () => {
    let state = runFleetOptimization(makeDefaultState());
    let sawServicing = false;
    for (let i = 0; i < 120; i++) {
      state = stepFleetSimulation(state, 30);
      if (Object.values(state.vehicles).some((v) => v.doorOpen && v.status === 'SERVICING')) {
        sawServicing = true;
      }
    }
    const totalCompleted = Object.values(state.vehicles).reduce(
      (sum, v) => sum + v.completedStopIds.length,
      0,
    );
    expect(sawServicing).toBe(true);
    expect(totalCompleted).toBeGreaterThan(0);
  });

  it('switches active routes from BASELINE to OPTIMIZED with quantifiable distance savings', () => {
    const initial = makeDefaultState();
    expect(initial.activeRouteView).toBe('BASELINE');
    const baseDist = getActiveSolution(initial).totalDistanceKm;

    const optimized = runFleetOptimization(initial);
    expect(optimized.activeRouteView).toBe('OPTIMIZED');
    const optDist = getActiveSolution(optimized).totalDistanceKm;

    expect(optDist).toBeLessThan(baseDist);
    expect(optimized.comparison.distanceSavedPct).toBeGreaterThanOrEqual(22);
    expect(optimized.eventLog[0].kind).toBe('OPTIMIZATION');
  });

  it('toggles back and forth cleanly via setActiveRouteView', () => {
    const opt = runFleetOptimization(makeDefaultState());
    const backToBase = setActiveRouteView(opt, 'BASELINE');
    expect(backToBase.activeRouteView).toBe('BASELINE');
    expect(getActiveSolution(backToBase).mode).toBe('BASELINE_FIFO');
  });

  it('injects Thu Thiem Tunnel Congestion and slows trucks inside the radius', () => {
    let state = runFleetOptimization(makeDefaultState());
    // Place VEH-F01 right inside Thu Thiem Tunnel corridor
    state = {
      ...state,
      vehicles: {
        ...state.vehicles,
        'VEH-F01': {
          ...state.vehicles['VEH-F01'],
          position: { lat: 10.7748, lng: 106.7265 },
        },
      },
    };

    const congested = toggleThuThiemCongestion(state);
    const inc = congested.incidents.find((i) => i.id === 'INC-THUTHIEM')!;
    expect(inc.active).toBe(true);
    expect(congested.vehicles['VEH-F01'].status).toBe('DELAYED');
    expect(congested.vehicles['VEH-F01'].speedKmh).toBeLessThan(15);
    expect(congested.alerts.some((a) => a.kind === 'CONGESTION_DELAY')).toBe(true);

    // Toggling again clears congestion
    const cleared = toggleThuThiemCongestion(congested);
    expect(cleared.incidents.find((i) => i.id === 'INC-THUTHIEM')!.active).toBe(false);
    expect(cleared.vehicles['VEH-F01'].status).toBe('EN_ROUTE');
  });

  it('injects Reefer Compressor Fault, fires CRITICAL breach alert, and drifts temp toward -4C', () => {
    const initial = makeDefaultState();
    const faulted = injectReeferCompressorFault(initial, 'VEH-F01');

    const v = faulted.vehicles['VEH-F01'];
    expect(v.compressorFault).toBe(true);
    expect(v.thermalStatus).toBe('BREACH');
    expect(v.status).toBe('BREACH');
    expect(v.currentTempC).toBeGreaterThan(-12.0);
    expect(
      faulted.alerts.some(
        (a) =>
          a.vehicleId === 'VEH-F01' &&
          a.severity === 'CRITICAL' &&
          a.kind === 'COLD_CHAIN_BREACH',
      ),
    ).toBe(true);

    // Subsequent ticks continue thermal drift warmer toward -4C+
    let drifted = faulted;
    for (let i = 0; i < 12; i++) {
      drifted = stepFleetSimulation(drifted, 15);
    }
    expect(drifted.vehicles['VEH-F01'].currentTempC).toBeGreaterThan(v.currentTempC);
    expect(drifted.vehicles['VEH-F01'].currentTempC).toBeGreaterThan(-5.0);
  });

  it('repairs compressor fault and restores NOMINAL thermal state', () => {
    const faulted = injectReeferCompressorFault(makeDefaultState(), 'VEH-F01');
    const repaired = repairReeferCompressor(faulted, 'VEH-F01');

    expect(repaired.vehicles['VEH-F01'].compressorFault).toBe(false);
    expect(repaired.vehicles['VEH-F01'].thermalStatus).toBe('NOMINAL');
    expect(repaired.vehicles['VEH-F01'].currentTempC).toBe(-18.5);
    expect(
      repaired.alerts
        .filter((a) => a.vehicleId === 'VEH-F01' && a.kind === 'COLD_CHAIN_BREACH')
        .every((a) => a.acknowledged),
    ).toBe(true);
  });

  it('dynamically injects Urgent Rush Order and logs dispatch rerouting alert', () => {
    const initial = runFleetOptimization(makeDefaultState());
    const afterRush = injectRushOrder(initial, URGENT_RUSH_ORDER);

    expect(afterRush.rushOrderInjected).toBe(true);
    expect(afterRush.stops.length).toBe(initial.stops.length + 1);
    expect(afterRush.optimizedSolution.totalStopsServed).toBe(
      initial.optimizedSolution.totalStopsServed + 1,
    );
    expect(afterRush.alerts.some((a) => a.kind === 'RUSH_DISPATCH')).toBe(true);
  });

  it('ignores duplicate rush order injections idempotently', () => {
    const once = injectRushOrder(makeDefaultState(), URGENT_RUSH_ORDER);
    const twice = injectRushOrder(once, URGENT_RUSH_ORDER);
    expect(twice.stops.length).toBe(once.stops.length);
  });

  it('acknowledges individual alerts cleanly', () => {
    const faulted = injectReeferCompressorFault(makeDefaultState(), 'VEH-F01');
    const targetId = faulted.alerts[0].id;
    const acked = acknowledgeAlert(faulted, targetId);
    expect(acked.alerts.find((a) => a.id === targetId)!.acknowledged).toBe(true);
  });

  it('ignores non-positive simulation tick deltas', () => {
    const state = makeDefaultState();
    expect(stepFleetSimulation(state, 0)).toBe(state);
    expect(stepFleetSimulation(state, -5)).toBe(state);
  });
});
