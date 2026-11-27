import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  SONG_THAN_DEPOT,
  URGENT_RUSH_ORDER,
} from '../data/corridorData';
import type { DeliveryStop } from './types';
import {
  DIESEL_CO2_KG_PER_LITER,
  USD_TO_VND_RATE,
  buildBaselineFifoSolution,
  compareVrpSolutions,
  evaluateStopSequence,
  insertRushOrderIntoSolution,
  solveCvrpClarkeWright2Opt,
  twoOptOptimizeRoute,
} from './vrpSolverEngine';

describe('vrpSolverEngine', () => {
  it('assigns all 24 corridor stops in both Baseline FIFO and Clarke-Wright + 2-Opt', () => {
    const baseline = buildBaselineFifoSolution(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );

    expect(baseline.unassignedStopIds).toHaveLength(0);
    expect(optimized.unassignedStopIds).toHaveLength(0);
    expect(baseline.totalStopsServed).toBe(CORRIDOR_STOPS.length);
    expect(optimized.totalStopsServed).toBe(CORRIDOR_STOPS.length);
  });

  it('strictly improves total distance by at least 22% over Baseline FIFO on HCMC corridor', () => {
    const baseline = buildBaselineFifoSolution(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const cmp = compareVrpSolutions(baseline, optimized);

    expect(optimized.totalDistanceKm).toBeLessThan(baseline.totalDistanceKm);
    expect(cmp.distanceSavedKm).toBeGreaterThan(60);
    expect(cmp.distanceSavedPct).toBeGreaterThanOrEqual(22);
    expect(cmp.fuelSavedLiters).toBeGreaterThan(0);
    expect(cmp.co2SavedKg).toBeGreaterThan(0);
    expect(cmp.costSavedUsd).toBeGreaterThan(0);
    expect(cmp.costSavedVnd).toBeGreaterThan(0);
  });

  it('never violates vehicle weight or volume capacity in either solution', () => {
    const vehicleMap = new Map(FLEET_VEHICLES.map((v) => [v.id, v]));
    const baseline = buildBaselineFifoSolution(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );

    for (const sol of [baseline, optimized]) {
      for (const route of sol.routes) {
        const spec = vehicleMap.get(route.vehicleId)!;
        expect(route.totalWeightKg).toBeLessThanOrEqual(spec.maxWeightKg + 1e-6);
        expect(route.totalVolumeM3).toBeLessThanOrEqual(spec.maxVolumeM3 + 1e-6);
        expect(route.weightUtilizationPct).toBeLessThanOrEqual(100.01);
        expect(route.volumeUtilizationPct).toBeLessThanOrEqual(100.01);
      }
    }
  });

  it('strictly enforces cold-chain compartment class compatibility across every route', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );

    for (const route of optimized.routes) {
      for (const stop of route.stops) {
        expect(stop.coldChainClass).toBe(route.coldChainClass);
      }
    }
  });

  it('serves every unique stop exactly once without duplicates', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const servedIds = optimized.routes.flatMap((r) => r.stopIds);
    const uniqueIds = new Set(servedIds);
    expect(servedIds.length).toBe(CORRIDOR_STOPS.length);
    expect(uniqueIds.size).toBe(CORRIDOR_STOPS.length);
  });

  it('starts and ends every active route polyline at the consolidation depot', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    for (const route of optimized.routes) {
      if (route.stops.length > 0) {
        expect(route.polyline[0]).toEqual(SONG_THAN_DEPOT.position);
        expect(route.polyline[route.polyline.length - 1]).toEqual(
          SONG_THAN_DEPOT.position,
        );
        expect(route.polyline.length).toBe(route.stops.length + 2);
      }
    }
  });

  it('is 100% deterministic across repeated solver runs', () => {
    const run1 = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const run2 = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    expect(run1.totalDistanceKm).toBe(run2.totalDistanceKm);
    expect(run1.routes.map((r) => r.stopIds)).toEqual(
      run2.routes.map((r) => r.stopIds),
    );
  });

  it('records genuine Clarke-Wright savings merges and fuel/CO2 emission math', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    expect(optimized.savingsMerges).toBeGreaterThan(10);

    for (const route of optimized.routes) {
      expect(route.co2Kg).toBeCloseTo(
        route.fuelLiters * DIESEL_CO2_KG_PER_LITER,
        1,
      );
      expect(Math.abs(route.costVnd - Math.round(route.costUsd * USD_TO_VND_RATE))).toBeLessThanOrEqual(
        1,
      );
    }
  });

  it('uncrosses a deliberate figure-8 self-intersecting route via twoOptOptimizeRoute', () => {
    const makeStop = (id: string, lat: number, lng: number): DeliveryStop => ({
      id,
      code: id,
      customerName: id,
      customerNameVi: id,
      district: 'Test',
      position: { lat, lng },
      coldChainClass: 'FROZEN',
      weightKg: 100,
      volumeM3: 1,
      timeWindowStartMin: 480,
      timeWindowEndMin: 900,
      serviceDurationMin: 5,
      priority: 'STANDARD',
      cargoSummary: 'Test',
      cargoSummaryVi: 'Test',
    });

    // Deliberately crossed order around Song Than Depot (10.8935, 106.7475)
    const crossed = [
      makeStop('S1', 10.85, 106.68), // SW
      makeStop('S2', 10.94, 106.84), // NE
      makeStop('S3', 10.94, 106.68), // NW
      makeStop('S4', 10.85, 106.84), // SE
    ];

    const beforeEval = evaluateStopSequence(SONG_THAN_DEPOT, crossed, 45);
    const opt = twoOptOptimizeRoute(SONG_THAN_DEPOT, crossed, 45);
    const afterEval = evaluateStopSequence(SONG_THAN_DEPOT, opt.stops, 45);

    expect(opt.swaps).toBeGreaterThan(0);
    expect(afterEval.totalDistanceKm).toBeLessThan(beforeEval.totalDistanceKm);
  });

  it('handles 0 stops and 1 stop gracefully in twoOptOptimizeRoute and solver', () => {
    expect(twoOptOptimizeRoute(SONG_THAN_DEPOT, [], 45)).toEqual({
      stops: [],
      swaps: 0,
    });
    const oneStop = [CORRIDOR_STOPS[0]];
    expect(twoOptOptimizeRoute(SONG_THAN_DEPOT, oneStop, 45).stops).toEqual(oneStop);

    const emptySol = solveCvrpClarkeWright2Opt(SONG_THAN_DEPOT, FLEET_VEHICLES, []);
    expect(emptySol.totalDistanceKm).toBe(0);
    expect(emptySol.activeVehicleCount).toBe(0);
    expect(emptySol.onTimePct).toBe(100);
  });

  it('correctly waits for early time window opening and flags late arrivals', () => {
    const tightStop: DeliveryStop = {
      ...CORRIDOR_STOPS[0],
      timeWindowStartMin: 560, // 09:20
      timeWindowEndMin: 580,
    };
    const resEarly = evaluateStopSequence(SONG_THAN_DEPOT, [tightStop], 48, 480);
    expect(resEarly.etaEntries[0].onTime).toBe(true);
    expect(resEarly.etaEntries[0].departureMin).toBe(
      560 + tightStop.serviceDurationMin,
    );

    const resLate = evaluateStopSequence(SONG_THAN_DEPOT, [tightStop], 48, 600);
    expect(resLate.etaEntries[0].onTime).toBe(false);
    expect(resLate.etaEntries[0].latenessMin).toBeGreaterThan(20);
    expect(resLate.lateStopCount).toBe(1);
  });

  it('marks overweight single stops as unassigned without crashing', () => {
    const impossibleStop: DeliveryStop = {
      ...CORRIDOR_STOPS[0],
      id: 'STOP-HEAVY',
      weightKg: 99999,
    };
    const sol = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      [impossibleStop],
    );
    expect(sol.unassignedStopIds).toContain('STOP-HEAVY');
    expect(sol.totalStopsServed).toBe(0);
  });

  it('marks stops with no matching cold-chain fleet class as unassigned', () => {
    const ambientOnlyFleet = FLEET_VEHICLES.filter(
      (v) => v.coldChainClass === 'AMBIENT',
    );
    const frozenStop = CORRIDOR_STOPS.find((s) => s.coldChainClass === 'FROZEN')!;
    const sol = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      ambientOnlyFleet,
      [frozenStop],
    );
    expect(sol.unassignedStopIds).toContain(frozenStop.id);
  });

  it('dynamically inserts URGENT_RUSH_ORDER into compatible CHILLED vehicle without violating capacity', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const result = insertRushOrderIntoSolution(
      optimized,
      FLEET_VEHICLES,
      URGENT_RUSH_ORDER,
    );

    expect(result.assignedVehicleId).not.toBeNull();
    expect(result.solution.totalStopsServed).toBe(CORRIDOR_STOPS.length + 1);
    const assignedRoute = result.solution.routes.find(
      (r) => r.vehicleId === result.assignedVehicleId,
    )!;
    const assignedSpec = FLEET_VEHICLES.find(
      (v) => v.id === result.assignedVehicleId,
    )!;

    expect(assignedSpec.coldChainClass).toBe(URGENT_RUSH_ORDER.coldChainClass);
    expect(assignedRoute.stopIds).toContain(URGENT_RUSH_ORDER.id);
    expect(assignedRoute.totalWeightKg).toBeLessThanOrEqual(assignedSpec.maxWeightKg);
    expect(assignedRoute.totalVolumeM3).toBeLessThanOrEqual(assignedSpec.maxVolumeM3);
  });

  it('prevents duplicate rush order insertion when called twice', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const first = insertRushOrderIntoSolution(
      optimized,
      FLEET_VEHICLES,
      URGENT_RUSH_ORDER,
    );
    const second = insertRushOrderIntoSolution(
      first.solution,
      FLEET_VEHICLES,
      URGENT_RUSH_ORDER,
    );
    expect(second.solution.totalStopsServed).toBe(first.solution.totalStopsServed);
    expect(second.addedDistanceKm).toBe(0);
  });

  it('keeps already-completed stops ahead of dynamically inserted rush order', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const chilledRoute = optimized.routes.find(
      (r) => r.coldChainClass === 'CHILLED' && r.stops.length >= 2,
    )!;
    const firstCompleted = chilledRoute.stops[0].id;
    const result = insertRushOrderIntoSolution(
      optimized,
      FLEET_VEHICLES,
      URGENT_RUSH_ORDER,
      { [chilledRoute.vehicleId]: [firstCompleted] },
    );

    if (result.assignedVehicleId === chilledRoute.vehicleId) {
      const updated = result.solution.routes.find(
        (r) => r.vehicleId === chilledRoute.vehicleId,
      )!;
      expect(updated.stopIds.indexOf(URGENT_RUSH_ORDER.id)).toBeGreaterThan(
        updated.stopIds.indexOf(firstCompleted),
      );
    }
  });

  it('leaves rush order unassigned if it exceeds all remaining vehicle capacities', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const giantRush: DeliveryStop = {
      ...URGENT_RUSH_ORDER,
      id: 'STOP-RUSH-GIANT',
      weightKg: 9500,
    };
    const res = insertRushOrderIntoSolution(optimized, FLEET_VEHICLES, giantRush);
    expect(res.assignedVehicleId).toBeNull();
    expect(res.solution.unassignedStopIds).toContain('STOP-RUSH-GIANT');
  });

  it('achieves high SLA on-time percentage on the optimized solution', () => {
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    expect(optimized.onTimePct).toBeGreaterThanOrEqual(95);
  });

  it('computes accurate average utilization percentages in compareVrpSolutions', () => {
    const baseline = buildBaselineFifoSolution(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const optimized = solveCvrpClarkeWright2Opt(
      SONG_THAN_DEPOT,
      FLEET_VEHICLES,
      CORRIDOR_STOPS,
    );
    const cmp = compareVrpSolutions(baseline, optimized);
    expect(cmp.averageWeightUtilPct).toBeGreaterThan(40);
    expect(cmp.averageWeightUtilPct).toBeLessThanOrEqual(100);
    expect(cmp.averageVolumeUtilPct).toBeGreaterThan(40);
    expect(cmp.averageVolumeUtilPct).toBeLessThanOrEqual(100);
  });
});
