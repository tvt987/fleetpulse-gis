import {
  findActiveGeofences,
  isPointInCircleGeofence,
  samplePointAlongPolyline,
} from './geoMathEngine';
import {
  AMBIENT_OUTSIDE_TEMP_C,
  computeStopCumulativeDistances,
  evaluateThermalStatus,
  getActiveSolution,
} from './fleetTelemetryEngine';
import { getGeofenceEffectiveRadiusKm } from './geofenceLogEngine';
import { DIESEL_CO2_KG_PER_LITER } from './vrpSolverEngine';
import type {
  FleetSimulationState,
  GeofenceEvent,
  ShiftPlaybackSnapshot,
  ThermalSample,
  VehicleStatus,
  VehicleTelemetryState,
} from './types';

export const SHIFT_START_MIN = 480; // 08:00
export const SHIFT_END_MIN = 1020; // 17:00
export const SHIFT_TOTAL_MIN = SHIFT_END_MIN - SHIFT_START_MIN; // 540 min (9h)
export const SHIFT_TOTAL_SEC = SHIFT_TOTAL_MIN * 60; // 32400 sec

/**
 * Converts a playback scrub percentage [0, 100] into exact shift minute [480, 1020].
 */
export function progressPctToShiftMinute(progressPct: number): number {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(progressPct) ? progressPct : 0));
  return Number((SHIFT_START_MIN + (clamped / 100) * SHIFT_TOTAL_MIN).toFixed(1));
}

/**
 * Converts a shift minute [480, 1020] back into a playback percentage [0, 100].
 */
export function shiftMinuteToProgressPct(shiftMinute: number): number {
  const clamped = Math.min(
    SHIFT_END_MIN,
    Math.max(SHIFT_START_MIN, Number.isFinite(shiftMinute) ? shiftMinute : SHIFT_START_MIN),
  );
  return Number((((clamped - SHIFT_START_MIN) / SHIFT_TOTAL_MIN) * 100).toFixed(1));
}

interface SegmentTimelineResult {
  distanceKm: number;
  completedStopIds: string[];
  servicingStopId: string | null;
  doorOpen: boolean;
  finished: boolean;
}

/**
 * Evaluates a truck's distance and stop-servicing state along its route at normalized
 * route progress `u` in [0, 1], inserting realistic unloading dwell intervals at each stop.
 */
function evaluateRouteAtNormalizedProgress(
  totalDistanceKm: number,
  stopIds: readonly string[],
  stopDists: readonly number[],
  u: number,
): SegmentTimelineResult {
  if (totalDistanceKm <= 1e-6 || stopIds.length === 0) {
    return {
      distanceKm: 0,
      completedStopIds: [...stopIds],
      servicingStopId: null,
      doorOpen: false,
      finished: true,
    };
  }

  if (u <= 0) {
    return {
      distanceKm: 0,
      completedStopIds: [],
      servicingStopId: null,
      doorOpen: false,
      finished: false,
    };
  }

  if (u >= 1) {
    return {
      distanceKm: totalDistanceKm,
      completedStopIds: [...stopIds],
      servicingStopId: null,
      doorOpen: false,
      finished: true,
    };
  }

  // Reserve a deterministic dwell fraction per stop (max 32% of route duration combined)
  const perStopDwell = Math.min(0.055, 0.32 / Math.max(1, stopIds.length));
  const totalDwellBudget = perStopDwell * stopIds.length;
  const travelBudget = Math.max(0.2, 1 - totalDwellBudget);

  // Build ordered timeline intervals: [travel leg i] -> [dwell at stop i] -> ... -> [return leg]
  let cursorU = 0;
  let prevDist = 0;
  const completedStopIds: string[] = [];

  for (let i = 0; i < stopIds.length; i++) {
    const legDist = Math.max(0, stopDists[i] - prevDist);
    const legU = (legDist / totalDistanceKm) * travelBudget;

    if (u < cursorU + legU) {
      const localFrac = legU > 1e-9 ? (u - cursorU) / legU : 1;
      return {
        distanceKm: Number((prevDist + legDist * localFrac).toFixed(2)),
        completedStopIds,
        servicingStopId: null,
        doorOpen: false,
        finished: false,
      };
    }

    cursorU += legU;
    prevDist = stopDists[i];

    // Dwell interval at stop i (rear doors open)
    if (u < cursorU + perStopDwell) {
      return {
        distanceKm: Number(stopDists[i].toFixed(2)),
        completedStopIds,
        servicingStopId: stopIds[i],
        doorOpen: true,
        finished: false,
      };
    }

    cursorU += perStopDwell;
    completedStopIds.push(stopIds[i]);
  }

  // Return leg from final stop back to depot
  const returnDist = Math.max(0, totalDistanceKm - prevDist);
  const remainingU = Math.max(1e-9, 1 - cursorU);
  const returnFrac = Math.min(1, Math.max(0, (u - cursorU) / remainingU));
  return {
    distanceKm: Number((prevDist + returnDist * returnFrac).toFixed(2)),
    completedStopIds,
    servicingStopId: null,
    doorOpen: false,
    finished: returnFrac >= 0.999,
  };
}

/**
 * Generates deterministic thermal telemetry samples for a vehicle from 08:00 up to `simTimeSec`.
 */
function buildShiftThermalHistory(
  coldChainClass: VehicleTelemetryState['targetTempC'] extends number ? 'FROZEN' | 'CHILLED' | 'AMBIENT' : never,
  targetTempC: number,
  compressorFault: boolean,
  doorOpenNow: boolean,
  simTimeSec: number,
  vehicleIdx: number,
): ThermalSample[] {
  const sampleCount = 18;
  const samples: ThermalSample[] = [];
  const spanSec = Math.max(180, simTimeSec);
  const faultOnsetSec = SHIFT_TOTAL_SEC * 0.3;

  for (let i = 0; i < sampleCount; i++) {
    const frac = sampleCount > 1 ? i / (sampleCount - 1) : 1;
    const tSec = Math.round(frac * spanSec);
    const wave = Math.sin((tSec / 900) + vehicleIdx * 0.8) * 0.3;
    const isLast = i === sampleCount - 1;
    const doorBump =
      (isLast && doorOpenNow) || (!isLast && i % 5 === 3 && tSec > 1800)
        ? coldChainClass === 'FROZEN'
          ? 1.9
          : coldChainClass === 'CHILLED'
            ? 1.2
            : 0.4
        : 0;

    let tempC = targetTempC + wave + doorBump;
    let faultActiveAtT = false;

    if (compressorFault && tSec >= faultOnsetSec && coldChainClass !== 'AMBIENT') {
      faultActiveAtT = true;
      const faultElapsedMin = (tSec - faultOnsetSec) / 60;
      const warmingFrac = 1 - Math.exp(-faultElapsedMin / 140);
      tempC = Math.min(
        AMBIENT_OUTSIDE_TEMP_C,
        targetTempC + (AMBIENT_OUTSIDE_TEMP_C - targetTempC) * Math.min(0.62, warmingFrac + 0.16),
      );
    }

    samples.push({
      simTimeSec: tSec,
      tempC: Number(tempC.toFixed(2)),
      doorOpen: doorBump > 0,
      compressorFault: faultActiveAtT,
    });
  }

  return samples;
}

/**
 * Computes a complete deterministic fleet playback snapshot at any point
 * along the 9-hour delivery shift (`08:00 -> 17:00`, `0%..100%`).
 */
export function computeShiftPlaybackSnapshot(
  state: FleetSimulationState,
  progressPct: number,
): ShiftPlaybackSnapshot {
  const clampedPct = Math.min(100, Math.max(0, Number.isFinite(progressPct) ? progressPct : 0));
  const shiftMinute = progressPctToShiftMinute(clampedPct);
  const simTimeSec = Math.round((shiftMinute - SHIFT_START_MIN) * 60);
  const shiftFrac = clampedPct / 100;

  const activeSolution = getActiveSolution(state);
  const routeMap = new Map(activeSolution.routes.map((r) => [r.vehicleId, r]));
  const activeIncidents = state.incidents.filter((i) => i.active);
  const maxRouteDist = Math.max(
    1,
    ...activeSolution.routes.map((r) => r.totalDistanceKm),
  );

  const vehicles: Record<string, VehicleTelemetryState> = {};
  const geofenceEvents: GeofenceEvent[] = [];

  let completedStopsCount = 0;
  let totalStopsCount = 0;
  let totalDistanceTraveledKm = 0;
  let totalFuelBurnedLiters = 0;
  let totalCo2EmittedKg = 0;
  let activeBreachCount = 0;

  state.vehicleSpecs.forEach((spec, idx) => {
    const route = routeMap.get(spec.id);
    const livePrev = state.vehicles[spec.id];
    if (!route || !livePrev) return;

    totalStopsCount += route.stops.length;

    // Proportional shift finish window: shorter routes wrap around 14:30-15:45, longest by 16:45
    const finishShiftFrac =
      route.stops.length === 0
        ? 0.05
        : Math.min(0.97, Math.max(0.72, (route.totalDistanceKm / maxRouteDist) * 0.96));

    const routeU = finishShiftFrac > 0 ? Math.min(1, shiftFrac / finishShiftFrac) : 1;
    const stopDists = computeStopCumulativeDistances(route);
    const timeline = evaluateRouteAtNormalizedProgress(
      route.totalDistanceKm,
      route.stopIds,
      stopDists,
      routeU,
    );

    const sampled = samplePointAlongPolyline(route.polyline, timeline.distanceKm);
    const position = timeline.servicingStopId
      ? (route.stops.find((s) => s.id === timeline.servicingStopId)?.position ?? sampled.position)
      : sampled.position;

    let speedMult = 1;
    let inCongestion = false;
    for (const inc of activeIncidents) {
      if (isPointInCircleGeofence(position, inc.center, inc.radiusKm)) {
        speedMult = Math.min(speedMult, inc.speedMultiplier);
        inCongestion = true;
      }
    }

    const speedKmh =
      timeline.finished || timeline.servicingStopId !== null || clampedPct <= 0
        ? 0
        : Number((spec.cruiseSpeedKmh * speedMult).toFixed(1));

    const thermalHistory = buildShiftThermalHistory(
      spec.coldChainClass,
      spec.targetTempC,
      livePrev.compressorFault,
      timeline.doorOpen,
      simTimeSec,
      idx,
    );
    const currentTempC = thermalHistory[thermalHistory.length - 1]?.tempC ?? spec.targetTempC;
    const thermalStatus = evaluateThermalStatus(spec.coldChainClass, currentTempC);

    if (thermalStatus === 'BREACH') {
      activeBreachCount++;
    }

    const nextStop =
      route.stops.find((s) => !timeline.completedStopIds.includes(s.id)) ?? null;
    const nextStopIdx = nextStop
      ? route.stops.findIndex((s) => s.id === nextStop.id)
      : -1;
    const remainingToNextKm =
      nextStopIdx >= 0 ? Math.max(0, stopDists[nextStopIdx] - timeline.distanceKm) : 0;
    const nextStopEtaMin =
      nextStop !== null
        ? Number(((remainingToNextKm / Math.max(15, speedKmh || spec.cruiseSpeedKmh)) * 60).toFixed(1))
        : null;

    let status: VehicleStatus = 'EN_ROUTE';
    if (thermalStatus === 'BREACH') {
      status = 'BREACH';
    } else if (timeline.servicingStopId !== null) {
      status = 'SERVICING';
    } else if (timeline.finished) {
      status = 'COMPLETED';
    } else if (inCongestion) {
      status = 'DELAYED';
    }

    const activeGeofenceIds = findActiveGeofences(position, state.geofences).map(
      (g) => g.id,
    );

    // Reconstruct deterministic geofence ENTER/EXIT events along 0..routeU
    const probeSteps = 12;
    let prevZoneIds = findActiveGeofences(route.polyline[0] ?? position, state.geofences).map(
      (g) => g.id,
    );
    for (let step = 1; step <= probeSteps; step++) {
      const probeU = (routeU * step) / probeSteps;
      const probeDist = route.totalDistanceKm * probeU;
      const probePos = samplePointAlongPolyline(route.polyline, probeDist).position;
      const currZones = findActiveGeofences(probePos, state.geofences);
      const currIds = currZones.map((g) => g.id);
      const probeSimSec = Math.round((simTimeSec * step) / probeSteps);

      for (const z of currZones) {
        if (!prevZoneIds.includes(z.id)) {
          geofenceEvents.push({
            id: `pb-enter-${spec.id}-${z.id}-${step}`,
            simTimeSec: probeSimSec,
            vehicleId: spec.id,
            vehiclePlate: spec.plate,
            geofenceId: z.id,
            geofenceCode: z.code,
            geofenceName: z.name,
            geofenceNameVi: z.nameVi,
            eventType: 'ENTER',
            position: probePos,
            radiusKm: getGeofenceEffectiveRadiusKm(z),
          });
        }
      }

      for (const oldId of prevZoneIds) {
        if (!currIds.includes(oldId)) {
          const z = state.geofences.find((g) => g.id === oldId);
          if (z) {
            geofenceEvents.push({
              id: `pb-exit-${spec.id}-${z.id}-${step}`,
              simTimeSec: probeSimSec,
              vehicleId: spec.id,
              vehiclePlate: spec.plate,
              geofenceId: z.id,
              geofenceCode: z.code,
              geofenceName: z.name,
              geofenceNameVi: z.nameVi,
              eventType: 'EXIT',
              position: probePos,
              radiusKm: getGeofenceEffectiveRadiusKm(z),
            });
          }
        }
      }

      prevZoneIds = currIds;
    }

    const fuelLiters = (timeline.distanceKm * spec.fuelLitersPer100Km) / 100;
    completedStopsCount += timeline.completedStopIds.length;
    totalDistanceTraveledKm += timeline.distanceKm;
    totalFuelBurnedLiters += fuelLiters;
    totalCo2EmittedKg += fuelLiters * DIESEL_CO2_KG_PER_LITER;

    vehicles[spec.id] = {
      ...livePrev,
      position,
      bearingDeg: Number(sampled.bearingDeg.toFixed(1)),
      speedKmh,
      distanceTraveledKm: Number(timeline.distanceKm.toFixed(2)),
      totalRouteDistanceKm: route.totalDistanceKm,
      progressPct:
        route.totalDistanceKm > 0
          ? Number(Math.min(100, (timeline.distanceKm / route.totalDistanceKm) * 100).toFixed(1))
          : 100,
      currentSegmentIndex: sampled.segmentIndex,
      nextStopId: nextStop ? nextStop.id : null,
      nextStopEtaMin,
      completedStopIds: timeline.completedStopIds,
      servicingStopId: timeline.servicingStopId,
      dwellRemainingSec: timeline.servicingStopId ? 30 : 0,
      doorOpen: timeline.doorOpen,
      currentTempC,
      thermalStatus,
      status,
      activeGeofenceIds,
      thermalHistory,
    };
  });

  geofenceEvents.sort((a, b) => b.simTimeSec - a.simTimeSec);

  return {
    progressPct: Number(clampedPct.toFixed(1)),
    shiftMinute,
    simTimeSec,
    completedStopsCount,
    totalStopsCount,
    totalDistanceTraveledKm: Number(totalDistanceTraveledKm.toFixed(1)),
    totalFuelBurnedLiters: Number(totalFuelBurnedLiters.toFixed(1)),
    totalCo2EmittedKg: Number(totalCo2EmittedKg.toFixed(1)),
    activeBreachCount,
    vehicles,
    geofenceEventsUpToTime: geofenceEvents.slice(0, 40),
  };
}
