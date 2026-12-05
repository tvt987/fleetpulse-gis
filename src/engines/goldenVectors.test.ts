import { describe, expect, it } from 'vitest';
import goldenVectorsRaw from '../../tests/golden_vectors.json';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  SONG_THAN_DEPOT,
} from '../data/corridorData';
import {
  computeNewtonBreachTimeMin,
  computeNewtonCoolingTempC,
  simulateColdChainThermalExcursion,
} from './coldChainThermalEngine';
import { generateDispatchGeoJson } from './dispatchExportEngine';
import {
  DEFAULT_EV_ELECTRIFICATION_INPUT,
  evaluateEvFleetElectrification,
} from './evFleetCarbonEngine';
import {
  buildUrbanRoadNetwork,
  countFloodedEdgesOnPath,
  createInitialUrbanTwin,
  findHazardAwarePath,
  type UrbanHazardZone,
} from './urbanDroneTwinEngine';
import {
  buildBaselineFifoSolution,
  compareVrpSolutions,
  solveCvrpClarkeWright2Opt,
} from './vrpSolverEngine';
import { resolveFleetApiMode, runCvrpWithParityFallback } from './apiClient';
import { evaluateMonsoonAtmosphere } from '../graphics/saigonMonsoonAtmosphere';

interface GoldenVectors {
  cvrp: {
    dispatchStartMin: number;
    tortuosityFactor: number;
    expectedTotalStops: number;
    expectedTotalWeightKg: number;
    expectedTotalVolumeM3: number;
    expectedFifoDistKm: number;
    expectedOptDistKm: number;
    expectedDistanceSavedKm: number;
    expectedDistanceSavedPct: number;
    toleranceKm: number;
  };
  astarFloodAvoidance: Array<{
    id: string;
    startNodeId: string;
    goalNodeId: string;
    hazards: Array<{
      id: string;
      kind: 'FLOOD_ZONE' | 'TRAFFIC_JAM';
      x: number;
      z: number;
      radiusUnits: number;
      penaltyFactor: number;
    }>;
    expectedNodeIds: string[];
    expectedDistanceKm: number;
    expectedFloodedEdges: number;
  }>;
  newtonColdChain: {
    t0C: number;
    ambientTempC: number;
    kPerMin: number;
    breachThresholdMinus15C: number;
    expectedBreachMinus15Min: number;
    criticalThresholdMinus12C: number;
    expectedBreachMinus12Min: number;
    probeElapsedMin: number;
    expectedTempAt30MinC: number;
    tolerance: number;
    shiftFaultSimulation: {
      profile: 'FROZEN_PHARMA_SEAFOOD';
      ambientTempC: number;
      doorOpenMinPerStop: number;
      stopCount: number;
      faultMode: 'REEFER_FAULT';
      faultStartMin: number;
      shiftDurationMin: number;
      stepMin: number;
      expectedMktC: number;
      expectedPeakTempC: number;
      expectedTimeToBreachMin: number;
      expectedCriticalBreachMinutes: number;
    };
  };
  evElectrification: {
    fleetSize: number;
    dailyKmPerVan: number;
    operatingDaysPerYear: number;
    expectedAnnualFleetKm: number;
    expectedAnnualScope1Co2Tonnes: number;
    expectedAnnualScope2Co2Tonnes: number;
    expectedBreakevenMonth: number;
    expectedFiveYearNetTcoSavingsVnd: number;
  };
}

const GOLDEN: GoldenVectors = goldenVectorsRaw as unknown as GoldenVectors;

describe('Wave 11 Shared Golden Vectors Parity (tests/golden_vectors.json)', () => {
  it('enforces Clarke-Wright + 2-Opt optDist <= fifoDist and exact 24-stop weight/volume conservation', () => {
    const gv = GOLDEN.cvrp;
    const opts = {
      dispatchStartMin: gv.dispatchStartMin,
      tortuosityFactor: gv.tortuosityFactor,
    };
    const fifo = buildBaselineFifoSolution(SONG_THAN_DEPOT, FLEET_VEHICLES, CORRIDOR_STOPS, opts);
    const opt = solveCvrpClarkeWright2Opt(SONG_THAN_DEPOT, FLEET_VEHICLES, CORRIDOR_STOPS, opts);
    const cmp = compareVrpSolutions(fifo, opt);

    expect(opt.totalDistanceKm).toBeLessThanOrEqual(fifo.totalDistanceKm);
    expect(Math.abs(fifo.totalDistanceKm - gv.expectedFifoDistKm)).toBeLessThanOrEqual(gv.toleranceKm);
    expect(Math.abs(opt.totalDistanceKm - gv.expectedOptDistKm)).toBeLessThanOrEqual(gv.toleranceKm);
    expect(Math.abs(cmp.distanceSavedKm - gv.expectedDistanceSavedKm)).toBeLessThanOrEqual(gv.toleranceKm);
    expect(cmp.distanceSavedPct).toBeCloseTo(gv.expectedDistanceSavedPct, 1);

    // Exact 24-stop capacity conservation across all 7 vehicles
    expect(opt.totalStopsServed).toBe(gv.expectedTotalStops);
    expect(opt.unassignedStopIds).toHaveLength(0);

    const specMap = new Map(FLEET_VEHICLES.map((v) => [v.id, v]));
    let sumWeight = 0;
    let sumVolume = 0;
    for (const r of opt.routes) {
      const spec = specMap.get(r.vehicleId)!;
      expect(r.totalWeightKg).toBeLessThanOrEqual(spec.maxWeightKg + 1e-6);
      expect(r.totalVolumeM3).toBeLessThanOrEqual(spec.maxVolumeM3 + 1e-6);
      sumWeight += r.totalWeightKg;
      sumVolume += r.totalVolumeM3;
    }
    expect(sumWeight).toBeCloseTo(gv.expectedTotalWeightKg, 1);
    expect(sumVolume).toBeCloseTo(gv.expectedTotalVolumeM3, 1);
  });

  it('enforces hard ZERO flooded edge traversal across every A* monsoon flood scenario', () => {
    const { nodes, edges } = buildUrbanRoadNetwork();

    for (const sc of GOLDEN.astarFloodAvoidance) {
      const hazards: UrbanHazardZone[] = sc.hazards.map((h) => ({
        id: h.id,
        kind: h.kind,
        x: h.x,
        z: h.z,
        radiusM: Math.round(h.radiusUnits * 120),
        radiusUnits: h.radiusUnits,
        penaltyFactor: h.penaltyFactor,
        label: sc.id,
        district: 'DISTRICT_1',
        createdAtSec: 1,
      }));

      const res = findHazardAwarePath(nodes, edges, sc.startNodeId, sc.goalNodeId, hazards);
      const floodedEdges = countFloodedEdgesOnPath(nodes, res.nodeIds, hazards);

      expect(floodedEdges).toBe(sc.expectedFloodedEdges);
      expect(floodedEdges).toBe(0);
      expect(res.nodeIds).toEqual(sc.expectedNodeIds);
      expect(res.distanceKm).toBeCloseTo(sc.expectedDistanceKm, 2);
    }
  });

  it('matches exact closed-form Newton Law of Cooling -15C breach timestamp and 9h fault ODE', () => {
    const gv = GOLDEN.newtonColdChain;
    const tBreach15 = computeNewtonBreachTimeMin(
      gv.t0C,
      gv.ambientTempC,
      gv.breachThresholdMinus15C,
      gv.kPerMin,
    );
    const tBreach12 = computeNewtonBreachTimeMin(
      gv.t0C,
      gv.ambientTempC,
      gv.criticalThresholdMinus12C,
      gv.kPerMin,
    );
    const tempAt30 = computeNewtonCoolingTempC(
      gv.t0C,
      gv.ambientTempC,
      gv.kPerMin,
      gv.probeElapsedMin,
    );
    const tempAtBreach15 = computeNewtonCoolingTempC(
      gv.t0C,
      gv.ambientTempC,
      gv.kPerMin,
      tBreach15!,
    );

    expect(tBreach15).not.toBeNull();
    expect(Math.abs(tBreach15! - gv.expectedBreachMinus15Min)).toBeLessThanOrEqual(gv.tolerance);
    expect(Math.abs(tempAtBreach15 - gv.breachThresholdMinus15C)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(tBreach12! - gv.expectedBreachMinus12Min)).toBeLessThanOrEqual(gv.tolerance);
    expect(Math.abs(tempAt30 - gv.expectedTempAt30MinC)).toBeLessThanOrEqual(gv.tolerance);

    const sim = simulateColdChainThermalExcursion({
      profileId: gv.shiftFaultSimulation.profile,
      ambientTempC: gv.shiftFaultSimulation.ambientTempC,
      doorOpenMinPerStop: gv.shiftFaultSimulation.doorOpenMinPerStop,
      stopCount: gv.shiftFaultSimulation.stopCount,
      faultMode: gv.shiftFaultSimulation.faultMode,
      faultStartMin: gv.shiftFaultSimulation.faultStartMin,
      shiftDurationMin: gv.shiftFaultSimulation.shiftDurationMin,
      stepMin: gv.shiftFaultSimulation.stepMin,
      emergencyReroute: false,
    });

    expect(sim.meanKineticTempC).toBeCloseTo(gv.shiftFaultSimulation.expectedMktC, 2);
    expect(sim.peakTempC).toBeCloseTo(gv.shiftFaultSimulation.expectedPeakTempC, 2);
    expect(sim.timeToBreachMin).toBe(gv.shiftFaultSimulation.expectedTimeToBreachMin);
    expect(sim.criticalBreachMinutes).toBe(gv.shiftFaultSimulation.expectedCriticalBreachMinutes);
  });

  it('matches EV electrification ROI & Scope-1/Scope-2 carbon parity fixture', () => {
    const gv = GOLDEN.evElectrification;
    const roi = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      fleetSize: gv.fleetSize,
      dailyKmPerVan: gv.dailyKmPerVan,
      operatingDaysPerYear: gv.operatingDaysPerYear,
    });

    expect(roi.annualFleetKm).toBe(gv.expectedAnnualFleetKm);
    expect(roi.annualScope1DieselCo2eTonnes).toBeCloseTo(gv.expectedAnnualScope1Co2Tonnes, 2);
    expect(roi.annualScope2EvGridCo2eTonnes).toBeCloseTo(gv.expectedAnnualScope2Co2Tonnes, 2);
    expect(roi.breakevenMonth).toBe(gv.expectedBreakevenMonth);
    expect(roi.fiveYearNetTcoSavingsVnd).toBe(gv.expectedFiveYearNetTcoSavingsVnd);
  });

  it('exports valid RFC 7946 GeoJSON FeatureCollection with depot, routes, stops, geofences & drones', () => {
    const opt = solveCvrpClarkeWright2Opt(SONG_THAN_DEPOT, FLEET_VEHICLES, CORRIDOR_STOPS);
    const twin = createInitialUrbanTwin();
    const raw = generateDispatchGeoJson(opt, FLEET_VEHICLES, {}, CORRIDOR_GEOFENCES, twin);
    const fc = JSON.parse(raw) as {
      type: string;
      metadata: { rfc: string };
      features: Array<{
        type: string;
        geometry: { type: string; coordinates: unknown };
        properties: Record<string, unknown>;
      }>;
    };

    expect(fc.type).toBe('FeatureCollection');
    expect(fc.metadata.rfc).toBe('RFC 7946');
    expect(fc.features.some((f) => f.properties.featureKind === 'DEPOT')).toBe(true);
    expect(fc.features.filter((f) => f.properties.featureKind === 'DELIVERY_STOP')).toHaveLength(24);
    expect(fc.features.filter((f) => f.properties.featureKind === 'GEOFENCE')).toHaveLength(4);
    expect(fc.features.filter((f) => f.properties.featureKind === 'DRONE_CORRIDOR')).toHaveLength(3);

    // Every GeoJSON Polygon ring must be closed (first coordinate == last coordinate)
    for (const gf of fc.features.filter((f) => f.geometry.type === 'Polygon')) {
      const rings = gf.geometry.coordinates as Array<Array<[number, number]>>;
      expect(rings[0][0]).toEqual(rings[0][rings[0].length - 1]);
    }
  });

  it('resolves deterministic-twin mode cleanly without localhost fetches and evaluates all 4 Monsoon presets', async () => {
    expect(resolveFleetApiMode()).toBe('deterministic-twin');
    const res = await runCvrpWithParityFallback(SONG_THAN_DEPOT, FLEET_VEHICLES, CORRIDOR_STOPS);
    expect(res.mode).toBe('deterministic-twin');
    expect(res.comparison.optimized.totalDistanceKm).toBeLessThan(res.comparison.baseline.totalDistanceKm);

    for (const preset of ['MONSOON_SQUALL', 'TWILIGHT_CLEAR', 'STORM_MIDNIGHT', 'DAWN_BREAK'] as const) {
      const prof = evaluateMonsoonAtmosphere(preset, 40);
      expect(prof.atmosphere.horizonColorHex).toBe(prof.atmosphere.fogColorHex);
      expect(prof.cloudCoverage).toBeGreaterThan(0);
    }
  });
});
