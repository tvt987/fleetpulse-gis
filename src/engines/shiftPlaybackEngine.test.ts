import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  INITIAL_TRAFFIC_INCIDENTS,
  SONG_THAN_DEPOT,
} from '../data/corridorData';
import {
  addCustomStopAndReoptimize,
  createInitialSimulationState,
  injectReeferCompressorFault,
  reorderVehicleStopOnState,
  restoreVehicleOptimalOrder,
  runFleetOptimization,
} from './fleetTelemetryEngine';
import {
  SHIFT_END_MIN,
  SHIFT_START_MIN,
  computeShiftPlaybackSnapshot,
  progressPctToShiftMinute,
  shiftMinuteToProgressPct,
} from './shiftPlaybackEngine';
import { reorderStopsInVehicleRoute } from './vrpSolverEngine';

function makeOptimizedSim() {
  return runFleetOptimization(
    createInitialSimulationState({
      depot: SONG_THAN_DEPOT,
      vehicles: FLEET_VEHICLES,
      stops: CORRIDOR_STOPS,
      geofences: CORRIDOR_GEOFENCES,
      incidents: INITIAL_TRAFFIC_INCIDENTS,
      initialRouteView: 'OPTIMIZED',
    }),
  );
}

describe('shiftPlaybackEngine & v2.0 interactive dispatch features', () => {
  it('maps 0%, 50%, and 100% scrub progress accurately to 08:00, 12:30, and 17:00', () => {
    expect(progressPctToShiftMinute(0)).toBe(SHIFT_START_MIN); // 480 = 08:00
    expect(progressPctToShiftMinute(50)).toBe(750); // 12:30
    expect(progressPctToShiftMinute(100)).toBe(SHIFT_END_MIN); // 1020 = 17:00
    expect(shiftMinuteToProgressPct(480)).toBe(0);
    expect(shiftMinuteToProgressPct(750)).toBe(50);
    expect(shiftMinuteToProgressPct(1020)).toBe(100);
  });

  it('clamps out-of-range playback progress values safely', () => {
    expect(progressPctToShiftMinute(-25)).toBe(SHIFT_START_MIN);
    expect(progressPctToShiftMinute(180)).toBe(SHIFT_END_MIN);
    expect(shiftMinuteToProgressPct(200)).toBe(0);
    expect(shiftMinuteToProgressPct(1400)).toBe(100);
  });

  it('positions all trucks at depot at 0% (08:00) with 0 stops completed and 0 fuel burned', () => {
    const sim = makeOptimizedSim();
    const snap = computeShiftPlaybackSnapshot(sim, 0);

    expect(snap.shiftMinute).toBe(480);
    expect(snap.completedStopsCount).toBe(0);
    expect(snap.totalDistanceTraveledKm).toBe(0);
    expect(snap.totalFuelBurnedLiters).toBe(0);
    for (const spec of FLEET_VEHICLES) {
      expect(snap.vehicles[spec.id].position.lat).toBeCloseTo(
        SONG_THAN_DEPOT.position.lat,
        4,
      );
      expect(snap.vehicles[spec.id].position.lng).toBeCloseTo(
        SONG_THAN_DEPOT.position.lng,
        4,
      );
    }
  });

  it('monotonically advances distance, fuel burn, and completed stops across 0% -> 40% -> 100%', () => {
    const sim = makeOptimizedSim();
    const s0 = computeShiftPlaybackSnapshot(sim, 0);
    const s40 = computeShiftPlaybackSnapshot(sim, 40);
    const s75 = computeShiftPlaybackSnapshot(sim, 75);
    const s100 = computeShiftPlaybackSnapshot(sim, 100);

    expect(s40.totalDistanceTraveledKm).toBeGreaterThan(s0.totalDistanceTraveledKm);
    expect(s75.totalDistanceTraveledKm).toBeGreaterThan(s40.totalDistanceTraveledKm);
    expect(s100.totalDistanceTraveledKm).toBeGreaterThanOrEqual(s75.totalDistanceTraveledKm);

    expect(s40.totalFuelBurnedLiters).toBeGreaterThan(0);
    expect(s100.totalFuelBurnedLiters).toBeGreaterThan(s40.totalFuelBurnedLiters);
    expect(s100.totalCo2EmittedKg).toBeGreaterThan(s40.totalCo2EmittedKg);

    expect(s40.completedStopsCount).toBeGreaterThan(0);
    expect(s100.completedStopsCount).toBe(CORRIDOR_STOPS.length);
  });

  it('moves individual trucks to distinct geographic coordinates as the timeline scrubs', () => {
    const sim = makeOptimizedSim();
    const early = computeShiftPlaybackSnapshot(sim, 12);
    const mid = computeShiftPlaybackSnapshot(sim, 48);

    const movedCount = FLEET_VEHICLES.filter((spec) => {
      const a = early.vehicles[spec.id].position;
      const b = mid.vehicles[spec.id].position;
      return Math.abs(a.lat - b.lat) > 0.002 || Math.abs(a.lng - b.lng) > 0.002;
    }).length;

    expect(movedCount).toBeGreaterThanOrEqual(5);
  });

  it('reflects compressor fault thermal breach in scrubbed thermal history after fault onset', () => {
    const faulted = injectReeferCompressorFault(makeOptimizedSim(), 'VEH-F01');
    const preFault = computeShiftPlaybackSnapshot(faulted, 10);
    const postFault = computeShiftPlaybackSnapshot(faulted, 70);

    expect(preFault.vehicles['VEH-F01'].thermalStatus).toBe('NOMINAL');
    expect(postFault.vehicles['VEH-F01'].currentTempC).toBeGreaterThan(-12.0);
    expect(postFault.vehicles['VEH-F01'].thermalStatus).toBe('BREACH');
    expect(postFault.activeBreachCount).toBeGreaterThanOrEqual(1);
  });

  it('reconstructs chronological geofence ENTER/EXIT events along scrubbed shift routes', () => {
    const sim = makeOptimizedSim();
    const snap = computeShiftPlaybackSnapshot(sim, 65);
    expect(snap.geofenceEventsUpToTime.length).toBeGreaterThan(0);
    for (let i = 1; i < snap.geofenceEventsUpToTime.length; i++) {
      expect(snap.geofenceEventsUpToTime[i - 1].simTimeSec).toBeGreaterThanOrEqual(
        snap.geofenceEventsUpToTime[i].simTimeSec,
      );
    }
  });

  it('adds a custom map-clicked stop and immediately re-runs CVRP with km delta telemetry', () => {
    const before = makeOptimizedSim();
    const prevStopCount = before.stops.length;

    const after = addCustomStopAndReoptimize(before, {
      position: { lat: 10.835, lng: 106.765 },
      weightKg: 480,
      coldChainClass: 'CHILLED',
      customerName: 'Thu Duc Cold Drop',
    });

    expect(after.stops.length).toBe(prevStopCount + 1);
    expect(after.activeRouteView).toBe('OPTIMIZED');
    expect(after.lastCustomStopDelta).not.toBeNull();
    expect(after.lastCustomStopDelta?.assignedVehicleId).not.toBeNull();
    expect(after.lastCustomStopDelta?.solveTimeMs).toBeLessThan(15);
    expect(after.optimizedSolution.totalStopsServed).toBe(prevStopCount + 1);
    expect(after.optimizedSolution.totalDistanceKm).toBeLessThan(
      after.baselineSolution.totalDistanceKm,
    );
  });

  it('enforces cold-chain compatibility when inserting custom FROZEN and AMBIENT map drops', () => {
    const sim1 = addCustomStopAndReoptimize(makeOptimizedSim(), {
      position: { lat: 10.745, lng: 106.68 },
      weightKg: 520,
      coldChainClass: 'FROZEN',
    });
    const sim2 = addCustomStopAndReoptimize(sim1, {
      position: { lat: 10.87, lng: 106.82 },
      weightKg: 700,
      coldChainClass: 'AMBIENT',
    });

    for (const route of sim2.optimizedSolution.routes) {
      for (const stop of route.stops) {
        expect(stop.coldChainClass).toBe(route.coldChainClass);
      }
    }
    expect(sim2.stops.length).toBe(CORRIDOR_STOPS.length + 2);
  });

  it('reorders stops inside a truck route and tracks Manual Override km vs CVRP Optimal km', () => {
    const sim = makeOptimizedSim();
    const targetRoute = sim.optimizedSolution.routes.find((r) => r.stops.length >= 3)!;
    const vid = targetRoute.vehicleId;
    const origFirst = targetRoute.stopIds[0];
    const origSecond = targetRoute.stopIds[1];

    const overridden = reorderVehicleStopOnState(sim, vid, 0, 1);
    const updatedRoute = overridden.optimizedSolution.routes.find(
      (r) => r.vehicleId === vid,
    )!;

    expect(updatedRoute.stopIds[0]).toBe(origSecond);
    expect(updatedRoute.stopIds[1]).toBe(origFirst);
    expect(overridden.manualOverrides[vid]).toBeDefined();
    expect(overridden.manualOverrides[vid].optimalDistanceKm).toBe(
      targetRoute.totalDistanceKm,
    );
    expect(overridden.manualOverrides[vid].manualDistanceKm).toBe(
      updatedRoute.totalDistanceKm,
    );
  });

  it('restores a manually overridden vehicle cleanly back to pure CVRP Optimal order', () => {
    const sim = makeOptimizedSim();
    const targetRoute = sim.optimizedSolution.routes.find((r) => r.stops.length >= 3)!;
    const vid = targetRoute.vehicleId;

    const overridden = reorderVehicleStopOnState(sim, vid, 0, 2);
    expect(overridden.manualOverrides[vid]).toBeDefined();

    const restored = restoreVehicleOptimalOrder(overridden, vid);
    const restoredRoute = restored.optimizedSolution.routes.find(
      (r) => r.vehicleId === vid,
    )!;
    expect(restored.manualOverrides[vid]).toBeUndefined();
    expect(restoredRoute.stopIds).toEqual(targetRoute.stopIds);
    expect(restoredRoute.totalDistanceKm).toBe(targetRoute.totalDistanceKm);
  });

  it('ignores out-of-bounds indices safely in reorderStopsInVehicleRoute', () => {
    const sim = makeOptimizedSim();
    const sol = sim.optimizedSolution;
    expect(reorderStopsInVehicleRoute(sol, FLEET_VEHICLES, 'VEH-F01', -1, 1)).toBe(sol);
    expect(reorderStopsInVehicleRoute(sol, FLEET_VEHICLES, 'VEH-F01', 0, 99)).toBe(sol);
    expect(reorderStopsInVehicleRoute(sol, FLEET_VEHICLES, 'NO-TRUCK', 0, 1)).toBe(sol);
  });
});
