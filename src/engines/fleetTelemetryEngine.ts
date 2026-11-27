import {
  DEFAULT_ROAD_TORTUOSITY,
  findActiveGeofences,
  isPointInCircleGeofence,
  roadDistanceKm,
  samplePointAlongPolyline,
} from './geoMathEngine';
import {
  MAX_GEOFENCE_EVENTS,
  diffVehicleGeofenceTransitions,
  getGeofenceEffectiveRadiusKm,
} from './geofenceLogEngine';
import type {
  ColdChainAlert,
  ColdChainClass,
  CustomStopDeltaInfo,
  CustomStopInput,
  DeliveryStop,
  DepotNode,
  DispatchEventEntry,
  FleetSimulationState,
  GeofenceEvent,
  GeofenceZone,
  LatLng,
  ManualOverrideSummary,
  ThermalComplianceStatus,
  ThermalThresholds,
  TrafficIncident,
  VehicleRoute,
  VehicleSpec,
  VehicleStatus,
  VehicleTelemetryState,
  VrpSolution,
} from './types';
import {
  buildBaselineFifoSolution,
  compareVrpSolutions,
  insertRushOrderIntoSolution,
  reorderStopsInVehicleRoute,
  solveCvrpClarkeWright2Opt,
} from './vrpSolverEngine';

export const AMBIENT_OUTSIDE_TEMP_C = 33.5;
export const MAX_THERMAL_HISTORY = 48;
export const DEFAULT_STOP_DWELL_SIM_SEC = 45;

export const THERMAL_THRESHOLDS: Record<ColdChainClass, ThermalThresholds> = {
  FROZEN: {
    setpointC: -18.5,
    minOptimalC: -22.0,
    maxOptimalC: -15.0,
    warningHighC: -15.0,
    criticalHighC: -12.0,
    warningLowC: -25.0,
    criticalLowC: -28.0,
  },
  CHILLED: {
    setpointC: 3.5,
    minOptimalC: 1.0,
    maxOptimalC: 6.0,
    warningHighC: 6.0,
    criticalHighC: 8.0,
    warningLowC: 1.0,
    criticalLowC: -0.5,
  },
  AMBIENT: {
    setpointC: 26.0,
    minOptimalC: 15.0,
    maxOptimalC: 35.0,
    warningHighC: 36.0,
    criticalHighC: 42.0,
    warningLowC: 10.0,
    criticalLowC: 5.0,
  },
};

/**
 * Classifies a reefer temperature reading into NOMINAL, WARNING, or BREACH.
 */
export function evaluateThermalStatus(
  coldChainClass: ColdChainClass,
  tempC: number,
): ThermalComplianceStatus {
  const t = THERMAL_THRESHOLDS[coldChainClass];
  if (tempC > t.criticalHighC || tempC < t.criticalLowC) {
    return 'BREACH';
  }
  if (tempC > t.warningHighC || tempC < t.warningLowC) {
    return 'WARNING';
  }
  return 'NOMINAL';
}

/**
 * Deterministic cold-chain reefer thermal physics update.
 * Models PID compressor pull-down, door-open heat ingress, and Newton warming
 * during compressor failure.
 */
export function updateReeferTemperature(
  currentTempC: number,
  coldChainClass: ColdChainClass,
  doorOpen: boolean,
  compressorFault: boolean,
  deltaSimSec: number,
  simTimeSec: number,
): number {
  if (deltaSimSec <= 0) return Number(currentTempC.toFixed(2));
  const thresholds = THERMAL_THRESHOLDS[coldChainClass];

  if (coldChainClass === 'AMBIENT') {
    const target = 26.0 + Math.sin(simTimeSec / 240) * 1.1;
    const next = currentTempC + (target - currentTempC) * Math.min(1, deltaSimSec * 0.02);
    return Number(next.toFixed(2));
  }

  if (compressorFault) {
    // Newton's law of warming toward ambient HCMC heat (33.5C)
    const leakRate = coldChainClass === 'FROZEN' ? 0.0042 : 0.0032;
    const doorBonus = doorOpen ? 0.0035 : 0;
    const dT = (AMBIENT_OUTSIDE_TEMP_C - currentTempC) * (leakRate + doorBonus) * deltaSimSec;
    return Number(Math.min(AMBIENT_OUTSIDE_TEMP_C, currentTempC + dT).toFixed(2));
  }

  if (doorOpen) {
    // Insulated curtains slow ingress, but open rear door introduces warm humid air
    const ingressRate = coldChainClass === 'FROZEN' ? 0.032 : 0.018;
    const next = Math.min(AMBIENT_OUTSIDE_TEMP_C, currentTempC + ingressRate * deltaSimSec);
    return Number(next.toFixed(2));
  }

  // Healthy closed-door refrigeration cycle pulling toward setpoint with subtle compressor cycle
  const cycleOffset = Math.sin(simTimeSec / 120) * 0.22;
  const target = thresholds.setpointC + cycleOffset;
  const pullRate = 0.055;
  const next = currentTempC + (target - currentTempC) * Math.min(1, pullRate * deltaSimSec);
  return Number(next.toFixed(2));
}

/**
 * Computes cumulative road distances along a route polyline to each stop node.
 */
export function computeStopCumulativeDistances(
  route: VehicleRoute,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): number[] {
  const distances: number[] = [];
  if (route.stops.length === 0 || route.polyline.length < 2) {
    return distances;
  }

  let acc = 0;
  for (let i = 0; i < route.stops.length; i++) {
    acc += roadDistanceKm(route.polyline[i], route.polyline[i + 1], tortuosityFactor);
    distances.push(acc);
  }
  return distances;
}

export function getActiveSolution(state: FleetSimulationState): VrpSolution {
  return state.activeRouteView === 'OPTIMIZED'
    ? state.optimizedSolution
    : state.baselineSolution;
}

function buildInitialVehicleTelemetry(
  vehicle: VehicleSpec,
  route: VehicleRoute,
  geofences: readonly GeofenceZone[],
  staggerIndex: number,
  simTimeSec: number,
): VehicleTelemetryState {
  const totalDist = route.totalDistanceKm;
  // Stagger initial positions cleanly out along leg 1 (10%..22% of route) so fleet is visible on map
  const initialProgress =
    totalDist > 0 ? Math.min(0.24, 0.08 + (staggerIndex % 5) * 0.035) : 0;
  const initialDistKm = Number((totalDist * initialProgress).toFixed(2));
  const sampled = samplePointAlongPolyline(route.polyline, initialDistKm);

  const stopDists = computeStopCumulativeDistances(route);
  const completedStopIds: string[] = [];
  for (let i = 0; i < route.stops.length; i++) {
    if (initialDistKm >= stopDists[i]) {
      completedStopIds.push(route.stops[i].id);
    }
  }
  const nextStop = route.stops.find((s) => !completedStopIds.includes(s.id)) ?? null;
  const nextStopIdx = nextStop
    ? route.stops.findIndex((s) => s.id === nextStop.id)
    : -1;
  const remainingToNextKm =
    nextStopIdx >= 0 ? Math.max(0, stopDists[nextStopIdx] - initialDistKm) : 0;
  const nextStopEtaMin =
    nextStop !== null
      ? Number(((remainingToNextKm / Math.max(15, vehicle.cruiseSpeedKmh)) * 60).toFixed(1))
      : null;

  const baseTemp = Number(
    (vehicle.targetTempC + ((staggerIndex % 3) - 1) * 0.2).toFixed(2),
  );
  const thermalHistory = Array.from({ length: 12 }, (_, idx) => {
    const tSec = Math.max(0, simTimeSec - (11 - idx) * 30);
    const wave = Math.sin((idx + staggerIndex) * 0.7) * 0.25;
    return {
      simTimeSec: tSec,
      tempC: Number((baseTemp + wave).toFixed(2)),
      doorOpen: false,
      compressorFault: false,
    };
  });

  const activeGeofences = findActiveGeofences(sampled.position, geofences).map(
    (g) => g.id,
  );

  return {
    vehicleId: vehicle.id,
    position: sampled.position,
    bearingDeg: Number(sampled.bearingDeg.toFixed(1)),
    speedKmh: route.stops.length > 0 ? vehicle.cruiseSpeedKmh : 0,
    distanceTraveledKm: initialDistKm,
    totalRouteDistanceKm: totalDist,
    progressPct: totalDist > 0 ? Number(((initialDistKm / totalDist) * 100).toFixed(1)) : 100,
    currentSegmentIndex: sampled.segmentIndex,
    nextStopId: nextStop ? nextStop.id : null,
    nextStopEtaMin,
    completedStopIds,
    servicingStopId: null,
    dwellRemainingSec: 0,
    doorOpen: false,
    currentTempC: baseTemp,
    targetTempC: vehicle.targetTempC,
    compressorFault: false,
    thermalStatus: evaluateThermalStatus(vehicle.coldChainClass, baseTemp),
    status: route.stops.length > 0 ? 'EN_ROUTE' : 'COMPLETED',
    activeGeofenceIds: activeGeofences,
    thermalHistory,
  };
}

export interface InitSimulationInput {
  depot: DepotNode;
  vehicles: VehicleSpec[];
  stops: DeliveryStop[];
  geofences: GeofenceZone[];
  incidents: TrafficIncident[];
  dispatchStartMin?: number;
  initialRouteView?: 'BASELINE' | 'OPTIMIZED';
}

/**
 * Initializes the complete deterministic FleetPulse GIS simulation state.
 */
export function createInitialSimulationState(
  input: InitSimulationInput,
): FleetSimulationState {
  const dispatchStartMin = input.dispatchStartMin ?? 480;
  const initialRouteView = input.initialRouteView ?? 'BASELINE';
  const baselineSolution = buildBaselineFifoSolution(
    input.depot,
    input.vehicles,
    input.stops,
    { dispatchStartMin },
  );
  const optimizedSolution = solveCvrpClarkeWright2Opt(
    input.depot,
    input.vehicles,
    input.stops,
    { dispatchStartMin },
  );
  const comparison = compareVrpSolutions(baselineSolution, optimizedSolution);
  const activeSolution =
    initialRouteView === 'OPTIMIZED' ? optimizedSolution : baselineSolution;

  const routeByVehicle = new Map(activeSolution.routes.map((r) => [r.vehicleId, r]));
  const vehicles: Record<string, VehicleTelemetryState> = {};
  const initialGeofenceLog: GeofenceEvent[] = [];

  input.vehicles.forEach((v, idx) => {
    const route = routeByVehicle.get(v.id)!;
    const telemetry = buildInitialVehicleTelemetry(v, route, input.geofences, idx, 360);
    vehicles[v.id] = telemetry;

    for (const gid of telemetry.activeGeofenceIds) {
      const zone = input.geofences.find((g) => g.id === gid);
      if (zone) {
        initialGeofenceLog.push({
          id: `gf-init-${v.id}-${zone.id}`,
          simTimeSec: 360,
          vehicleId: v.id,
          vehiclePlate: v.plate,
          geofenceId: zone.id,
          geofenceCode: zone.code,
          geofenceName: zone.name,
          geofenceNameVi: zone.nameVi,
          eventType: 'ENTER',
          position: { ...telemetry.position },
          radiusKm: getGeofenceEffectiveRadiusKm(zone),
        });
      }
    }
  });

  return {
    simTimeSec: 360,
    dispatchStartMin,
    running: true,
    speedMultiplier: 1,
    activeRouteView: initialRouteView,
    depot: input.depot,
    vehicleSpecs: [...input.vehicles],
    stops: [...input.stops],
    geofences: input.geofences.map((g) => ({ ...g })),
    baselineSolution,
    optimizedSolution,
    cvrpOptimalSnapshot: optimizedSolution,
    comparison,
    vehicles,
    incidents: input.incidents.map((inc) => ({ ...inc })),
    alerts: [],
    rushOrderInjected: false,
    eventLog: [
      {
        id: 'evt-init',
        simTimeSec: 360,
        kind: 'SYSTEM',
        message: `Dispatch shift initialized: ${input.vehicles.length} vehicles, ${input.stops.length} stops across HCMC–Binh Duong–Dong Nai corridor.`,
        messageVi: `Khởi tạo ca điều phối: ${input.vehicles.length} xe, ${input.stops.length} điểm giao trên hành lang TP.HCM–Bình Dương–Đồng Nai.`,
      },
    ],
    geofenceLog: initialGeofenceLog.slice(0, MAX_GEOFENCE_EVENTS),
    manualOverrides: {},
    lastCustomStopDelta: null,
  };
}

/**
 * Re-aligns telemetry vehicles onto a newly activated route solution while
 * preserving thermal states, compressor faults, and smooth map progress.
 */
function syncVehiclesToSolution(
  prevVehicles: Record<string, VehicleTelemetryState>,
  specs: readonly VehicleSpec[],
  solution: VrpSolution,
  geofences: readonly GeofenceZone[],
): Record<string, VehicleTelemetryState> {
  const routeMap = new Map(solution.routes.map((r) => [r.vehicleId, r]));
  const nextVehicles: Record<string, VehicleTelemetryState> = {};

  for (const spec of specs) {
    const prev = prevVehicles[spec.id];
    const route = routeMap.get(spec.id);
    if (!prev || !route) continue;

    const ratio =
      prev.totalRouteDistanceKm > 0
        ? Math.min(0.95, prev.distanceTraveledKm / prev.totalRouteDistanceKm)
        : 0.1;
    const newDistKm = Number((route.totalDistanceKm * ratio).toFixed(2));
    const sampled = samplePointAlongPolyline(route.polyline, newDistKm);
    const stopDists = computeStopCumulativeDistances(route);

    const completedStopIds: string[] = [];
    for (let i = 0; i < route.stops.length; i++) {
      if (newDistKm >= stopDists[i]) {
        completedStopIds.push(route.stops[i].id);
      }
    }

    const nextStop = route.stops.find((s) => !completedStopIds.includes(s.id)) ?? null;
    const nextStopIdx = nextStop
      ? route.stops.findIndex((s) => s.id === nextStop.id)
      : -1;
    const remainingToNextKm =
      nextStopIdx >= 0 ? Math.max(0, stopDists[nextStopIdx] - newDistKm) : 0;
    const nextStopEtaMin =
      nextStop !== null
        ? Number(((remainingToNextKm / Math.max(15, spec.cruiseSpeedKmh)) * 60).toFixed(1))
        : null;

    nextVehicles[spec.id] = {
      ...prev,
      position: sampled.position,
      bearingDeg: Number(sampled.bearingDeg.toFixed(1)),
      distanceTraveledKm: newDistKm,
      totalRouteDistanceKm: route.totalDistanceKm,
      progressPct:
        route.totalDistanceKm > 0
          ? Number(((newDistKm / route.totalDistanceKm) * 100).toFixed(1))
          : 100,
      currentSegmentIndex: sampled.segmentIndex,
      nextStopId: nextStop ? nextStop.id : null,
      nextStopEtaMin,
      completedStopIds,
      servicingStopId: null,
      dwellRemainingSec: 0,
      doorOpen: false,
      activeGeofenceIds: findActiveGeofences(sampled.position, geofences).map(
        (g) => g.id,
      ),
    };
  }

  return nextVehicles;
}

/**
 * Runs Clarke-Wright Savings + Intra-Route 2-Opt CVRP Optimization and switches
 * the live control room onto the optimized routes.
 */
export function runFleetOptimization(
  state: FleetSimulationState,
): FleetSimulationState {
  const optimizedSolution = solveCvrpClarkeWright2Opt(
    state.depot,
    state.vehicleSpecs,
    state.stops,
    { dispatchStartMin: state.dispatchStartMin },
  );
  const comparison = compareVrpSolutions(state.baselineSolution, optimizedSolution);
  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    optimizedSolution,
    state.geofences,
  );

  const event: DispatchEventEntry = {
    id: `evt-opt-${state.simTimeSec}`,
    simTimeSec: state.simTimeSec,
    kind: 'OPTIMIZATION',
    message: `CVRP Clarke-Wright + 2-Opt complete in ${optimizedSolution.computeTimeMs.toFixed(1)}ms: saved ${comparison.distanceSavedKm.toFixed(1)} km (-${comparison.distanceSavedPct.toFixed(1)}%) & ${comparison.co2SavedKg.toFixed(1)} kg CO2e.`,
    messageVi: `Tối ưu CVRP Clarke-Wright + 2-Opt trong ${optimizedSolution.computeTimeMs.toFixed(1)}ms: tiết kiệm ${comparison.distanceSavedKm.toFixed(1)} km (-${comparison.distanceSavedPct.toFixed(1)}%) & ${comparison.co2SavedKg.toFixed(1)} kg CO2e.`,
  };

  return {
    ...state,
    activeRouteView: 'OPTIMIZED',
    optimizedSolution,
    cvrpOptimalSnapshot: optimizedSolution,
    manualOverrides: {},
    comparison,
    vehicles: nextVehicles,
    eventLog: [event, ...state.eventLog].slice(0, 24),
  };
}

/**
 * Toggles active route display between BASELINE FIFO and OPTIMIZED CVRP.
 */
export function setActiveRouteView(
  state: FleetSimulationState,
  view: 'BASELINE' | 'OPTIMIZED',
): FleetSimulationState {
  if (state.activeRouteView === view) return state;
  const targetSol =
    view === 'OPTIMIZED' ? state.optimizedSolution : state.baselineSolution;
  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    targetSol,
    state.geofences,
  );
  return {
    ...state,
    activeRouteView: view,
    vehicles: nextVehicles,
  };
}

/**
 * Deterministic single-tick simulation engine step.
 * Advances all active vehicles, simulates dwell times, congestion speed drops,
 * geofence detection, and cold-chain thermal physics.
 */
export function stepFleetSimulation(
  state: FleetSimulationState,
  deltaSimSec: number,
): FleetSimulationState {
  if (deltaSimSec <= 0) return state;

  const nextSimTimeSec = state.simTimeSec + deltaSimSec;
  const activeSolution = getActiveSolution(state);
  const routeMap = new Map(activeSolution.routes.map((r) => [r.vehicleId, r]));
  const activeIncidents = state.incidents.filter((i) => i.active);

  const nextVehicles: Record<string, VehicleTelemetryState> = {};
  const newAlerts: ColdChainAlert[] = [...state.alerts];
  const newEvents: DispatchEventEntry[] = [...state.eventLog];
  const tickGeofenceEvents: GeofenceEvent[] = [];

  for (const spec of state.vehicleSpecs) {
    const prev = state.vehicles[spec.id];
    const route = routeMap.get(spec.id);
    if (!prev || !route) continue;

    const stopDists = computeStopCumulativeDistances(route);
    let distKm = prev.distanceTraveledKm;
    let completedStopIds = [...prev.completedStopIds];
    let servicingStopId = prev.servicingStopId;
    let dwellRemainingSec = prev.dwellRemainingSec;
    let doorOpen = prev.doorOpen;
    let position = prev.position;
    let bearingDeg = prev.bearingDeg;
    let currentSegmentIndex = prev.currentSegmentIndex;
    let speedKmh = 0;
    let inCongestion = false;

    if (route.stops.length === 0) {
      speedKmh = 0;
    } else if (servicingStopId !== null) {
      // Truck is currently unloading at a stop with doors open
      dwellRemainingSec = Math.max(0, dwellRemainingSec - deltaSimSec);
      doorOpen = true;
      speedKmh = 0;

      if (dwellRemainingSec <= 0) {
        if (!completedStopIds.includes(servicingStopId)) {
          completedStopIds.push(servicingStopId);
        }
        servicingStopId = null;
        doorOpen = false;
      }
    } else if (distKm >= route.totalDistanceKm - 1e-4 && route.totalDistanceKm > 0) {
      // Shift loop complete -> loop seamlessly back onto shift route so telemetry stays continuously live
      distKm = 0;
      completedStopIds = [];
      const sampled = samplePointAlongPolyline(route.polyline, 0);
      position = sampled.position;
      bearingDeg = Number(sampled.bearingDeg.toFixed(1));
      currentSegmentIndex = sampled.segmentIndex;
      speedKmh = spec.cruiseSpeedKmh;
    } else {
      // Calculate effective velocity considering active traffic incidents
      let speedMult = 1;
      for (const inc of activeIncidents) {
        if (isPointInCircleGeofence(prev.position, inc.center, inc.radiusKm)) {
          speedMult = Math.min(speedMult, inc.speedMultiplier);
          inCongestion = true;
        }
      }

      speedKmh = Number((spec.cruiseSpeedKmh * speedMult).toFixed(1));
      const stepKm = (speedKmh * deltaSimSec) / 3600;
      const targetDistKm = Math.min(route.totalDistanceKm, distKm + stepKm);

      // Check if we reached the next uncompleted stop during this tick
      let arrivedStopIdx = -1;
      for (let i = 0; i < route.stops.length; i++) {
        const stopId = route.stops[i].id;
        if (!completedStopIds.includes(stopId) && targetDistKm >= stopDists[i]) {
          arrivedStopIdx = i;
          break;
        }
      }

      if (arrivedStopIdx !== -1) {
        distKm = Number(stopDists[arrivedStopIdx].toFixed(2));
        const stop = route.stops[arrivedStopIdx];
        servicingStopId = stop.id;
        dwellRemainingSec = DEFAULT_STOP_DWELL_SIM_SEC;
        doorOpen = true;
        speedKmh = 0;
        const sampled = samplePointAlongPolyline(route.polyline, distKm);
        position = stop.position;
        bearingDeg = Number(sampled.bearingDeg.toFixed(1));
        currentSegmentIndex = sampled.segmentIndex;
      } else {
        distKm = Number(targetDistKm.toFixed(3));
        const sampled = samplePointAlongPolyline(route.polyline, distKm);
        position = sampled.position;
        bearingDeg = Number(sampled.bearingDeg.toFixed(1));
        currentSegmentIndex = sampled.segmentIndex;
      }
    }

    // Update cold-chain temperature physics
    const nextTempC = updateReeferTemperature(
      prev.currentTempC,
      spec.coldChainClass,
      doorOpen,
      prev.compressorFault,
      deltaSimSec,
      nextSimTimeSec,
    );
    const thermalStatus = evaluateThermalStatus(spec.coldChainClass, nextTempC);

    // Emit cold-chain breach alert if breached and no unacknowledged breach alert exists for this vehicle
    if (thermalStatus === 'BREACH') {
      const hasOpenBreach = newAlerts.some(
        (a) =>
          a.vehicleId === spec.id &&
          a.kind === 'COLD_CHAIN_BREACH' &&
          !a.acknowledged,
      );
      if (!hasOpenBreach) {
        const threshold = THERMAL_THRESHOLDS[spec.coldChainClass].criticalHighC;
        newAlerts.unshift({
          id: `alert-temp-${spec.id}-${Math.round(nextSimTimeSec)}`,
          vehicleId: spec.id,
          vehiclePlate: spec.plate,
          severity: 'CRITICAL',
          kind: 'COLD_CHAIN_BREACH',
          title: `Cold-Chain Breach on ${spec.plate}`,
          titleVi: `Cảnh báo vượt ngưỡng nhiệt độ xe ${spec.plate}`,
          detail: `Reefer sensor climbed to ${nextTempC.toFixed(1)}°C (threshold ${threshold.toFixed(1)}°C). Inspect compressor immediately.`,
          detailVi: `Cảm biến thùng lạnh tăng lên ${nextTempC.toFixed(1)}°C (ngưỡng ${threshold.toFixed(1)}°C). Kiểm tra máy nén ngay.`,
          tempC: nextTempC,
          thresholdC: threshold,
          simTimeSec: nextSimTimeSec,
          acknowledged: false,
        });
      }
    }

    const nextStop =
      route.stops.find((s) => !completedStopIds.includes(s.id)) ?? null;
    const nextStopIdx = nextStop
      ? route.stops.findIndex((s) => s.id === nextStop.id)
      : -1;
    const remainingToNextKm =
      nextStopIdx >= 0 ? Math.max(0, stopDists[nextStopIdx] - distKm) : 0;
    const effectiveEtaSpeed = Math.max(12, speedKmh > 0 ? speedKmh : spec.cruiseSpeedKmh);
    const nextStopEtaMin =
      nextStop !== null
        ? Number(((remainingToNextKm / effectiveEtaSpeed) * 60).toFixed(1))
        : null;

    let status: VehicleStatus = 'EN_ROUTE';
    if (thermalStatus === 'BREACH') {
      status = 'BREACH';
    } else if (servicingStopId !== null) {
      status = 'SERVICING';
    } else if (inCongestion) {
      status = 'DELAYED';
    } else if (
      route.stops.length === 0 ||
      (completedStopIds.length === route.stops.length &&
        distKm >= route.totalDistanceKm - 0.05)
    ) {
      status = 'COMPLETED';
    }

    const thermalHistory = [
      ...prev.thermalHistory,
      {
        simTimeSec: nextSimTimeSec,
        tempC: nextTempC,
        doorOpen,
        compressorFault: prev.compressorFault,
      },
    ].slice(-MAX_THERMAL_HISTORY);

    const activeGeofenceIds = findActiveGeofences(position, state.geofences).map(
      (g) => g.id,
    );
    const transitions = diffVehicleGeofenceTransitions(
      spec,
      position,
      prev.activeGeofenceIds,
      activeGeofenceIds,
      state.geofences,
      nextSimTimeSec,
    );
    tickGeofenceEvents.push(...transitions);

    nextVehicles[spec.id] = {
      ...prev,
      position,
      bearingDeg,
      speedKmh,
      distanceTraveledKm: Number(distKm.toFixed(2)),
      totalRouteDistanceKm: route.totalDistanceKm,
      progressPct:
        route.totalDistanceKm > 0
          ? Number(Math.min(100, (distKm / route.totalDistanceKm) * 100).toFixed(1))
          : 100,
      currentSegmentIndex,
      nextStopId: nextStop ? nextStop.id : null,
      nextStopEtaMin,
      completedStopIds,
      servicingStopId,
      dwellRemainingSec,
      doorOpen,
      currentTempC: nextTempC,
      thermalStatus,
      status,
      activeGeofenceIds,
      thermalHistory,
    };
  }

  return {
    ...state,
    simTimeSec: nextSimTimeSec,
    vehicles: nextVehicles,
    alerts: newAlerts.slice(0, 16),
    eventLog: newEvents.slice(0, 24),
    geofenceLog:
      tickGeofenceEvents.length > 0
        ? [...tickGeofenceEvents.reverse(), ...state.geofenceLog].slice(
            0,
            MAX_GEOFENCE_EVENTS,
          )
        : state.geofenceLog,
  };
}

/**
 * Incident Injector 1: Thu Thiem Tunnel Severe Congestion.
 * Activates congestion zone slowing crossing vehicles by 74% and logs alert.
 */
export function toggleThuThiemCongestion(
  state: FleetSimulationState,
): FleetSimulationState {
  const targetId = 'INC-THUTHIEM';
  const existing = state.incidents.find((i) => i.id === targetId);
  const nextActive = existing ? !existing.active : true;

  const incidents = state.incidents.map((inc) =>
    inc.id === targetId
      ? { ...inc, active: nextActive, startedAtSimSec: state.simTimeSec }
      : inc,
  );

  const alerts = [...state.alerts];
  const eventLog = [...state.eventLog];

  if (nextActive) {
    alerts.unshift({
      id: `alert-congestion-${Math.round(state.simTimeSec)}`,
      vehicleId: 'CORRIDOR',
      vehiclePlate: 'MAI CHI THO / THU THIEM',
      severity: 'WARNING',
      kind: 'CONGESTION_DELAY',
      title: 'Thu Thiem Tunnel Congestion Active',
      titleVi: 'Kẹt xe nghiêm trọng Hầm Thủ Thiêm',
      detail:
        'Corridor speed dropped -74% across 2.4 km radius. East-West fleet ETAs automatically recalculated.',
      detailVi:
        'Tốc độ hành lang giảm -74% trong bán kính 2.4 km. Hệ thống đã tự động tính lại ETA toàn đội xe.',
      simTimeSec: state.simTimeSec,
      acknowledged: false,
    });
    eventLog.unshift({
      id: `evt-cong-${Math.round(state.simTimeSec)}`,
      simTimeSec: state.simTimeSec,
      kind: 'CONGESTION_DELAY',
      message: 'Incident Injected: Thu Thiem Tunnel Congestion (-74% speed factor).',
      messageVi: 'Kích hoạt sự cố: Kẹt xe Hầm Thủ Thiêm (tốc độ giảm -74%).',
    });
  } else {
    eventLog.unshift({
      id: `evt-cong-clr-${Math.round(state.simTimeSec)}`,
      simTimeSec: state.simTimeSec,
      kind: 'SYSTEM',
      message: 'Thu Thiem Tunnel traffic cleared — normal flow restored.',
      messageVi: 'Hầm Thủ Thiêm đã thông thoáng — tốc độ lưu thông bình thường.',
    });
  }

  // Immediately flag any vehicle currently inside the incident radius
  const nextVehicles: Record<string, VehicleTelemetryState> = { ...state.vehicles };
  const incObj = incidents.find((i) => i.id === targetId);
  if (incObj) {
    for (const spec of state.vehicleSpecs) {
      const v = nextVehicles[spec.id];
      if (!v) continue;
      const inside = isPointInCircleGeofence(v.position, incObj.center, incObj.radiusKm);
      if (nextActive && inside && v.status === 'EN_ROUTE') {
        nextVehicles[spec.id] = {
          ...v,
          speedKmh: Number((spec.cruiseSpeedKmh * incObj.speedMultiplier).toFixed(1)),
          status: 'DELAYED',
        };
      } else if (!nextActive && v.status === 'DELAYED') {
        nextVehicles[spec.id] = {
          ...v,
          speedKmh: spec.cruiseSpeedKmh,
          status: 'EN_ROUTE',
        };
      }
    }
  }

  return {
    ...state,
    incidents,
    vehicles: nextVehicles,
    alerts: alerts.slice(0, 16),
    eventLog: eventLog.slice(0, 24),
  };
}

/**
 * Incident Injector 2: Reefer Compressor Fault (-18°C -> -4°C thermal drift).
 * Injects compressor failure on target frozen vehicle (default first FROZEN vehicle),
 * initiates breach spike, and fires a Critical Cold-Chain Alert immediately.
 */
export function injectReeferCompressorFault(
  state: FleetSimulationState,
  targetVehicleId?: string,
): FleetSimulationState {
  const targetSpec =
    state.vehicleSpecs.find((v) => v.id === targetVehicleId) ??
    state.vehicleSpecs.find((v) => v.coldChainClass === 'FROZEN') ??
    state.vehicleSpecs[0];

  if (!targetSpec) return state;
  const prev = state.vehicles[targetSpec.id];
  if (!prev) return state;

  // Immediate thermal fault surge crossing critical -12C threshold so breach fires visibly,
  // followed by continuous Newton warming toward -4C+ on subsequent simulation ticks.
  const faultTempC =
    targetSpec.coldChainClass === 'FROZEN'
      ? Math.max(prev.currentTempC + 7.4, -10.8)
      : targetSpec.coldChainClass === 'CHILLED'
        ? Math.max(prev.currentTempC + 5.5, 9.2)
        : prev.currentTempC + 8.0;

  const roundedTemp = Number(faultTempC.toFixed(1));
  const thermalStatus = evaluateThermalStatus(targetSpec.coldChainClass, roundedTemp);
  const thresholdC = THERMAL_THRESHOLDS[targetSpec.coldChainClass].criticalHighC;

  const updatedVehicle: VehicleTelemetryState = {
    ...prev,
    compressorFault: true,
    currentTempC: roundedTemp,
    thermalStatus,
    status: thermalStatus === 'BREACH' ? 'BREACH' : prev.status,
    thermalHistory: [
      ...prev.thermalHistory,
      {
        simTimeSec: state.simTimeSec,
        tempC: roundedTemp,
        doorOpen: prev.doorOpen,
        compressorFault: true,
      },
    ].slice(-MAX_THERMAL_HISTORY),
  };

  const alert: ColdChainAlert = {
    id: `alert-fault-${targetSpec.id}-${Math.round(state.simTimeSec)}`,
    vehicleId: targetSpec.id,
    vehiclePlate: targetSpec.plate,
    severity: 'CRITICAL',
    kind: 'COLD_CHAIN_BREACH',
    title: `Compressor Fault: ${targetSpec.plate} (${roundedTemp.toFixed(1)}°C)`,
    titleVi: `Lỗi máy nén lạnh: ${targetSpec.plate} (${roundedTemp.toFixed(1)}°C)`,
    detail: `Frozen compartment warming rapidly toward -4.0°C (critical limit ${thresholdC.toFixed(1)}°C). Dispatch mobile cold-transfer or emergency bypass.`,
    detailVi: `Khoang đông lạnh tăng nhiệt nhanh hướng -4.0°C (ngưỡng nguy hiểm ${thresholdC.toFixed(1)}°C). Cần điều xe ứng cứu chuyển tải lạnh.`,
    tempC: roundedTemp,
    thresholdC,
    simTimeSec: state.simTimeSec,
    acknowledged: false,
  };

  const event: DispatchEventEntry = {
    id: `evt-fault-${targetSpec.id}-${Math.round(state.simTimeSec)}`,
    simTimeSec: state.simTimeSec,
    kind: 'COLD_CHAIN_BREACH',
    message: `Compressor fault injected on ${targetSpec.plate}: temp breached ${roundedTemp.toFixed(1)}°C (target ${targetSpec.targetTempC.toFixed(1)}°C).`,
    messageVi: `Kích hoạt lỗi máy nén trên ${targetSpec.plate}: nhiệt độ vượt ngưỡng ${roundedTemp.toFixed(1)}°C (mục tiêu ${targetSpec.targetTempC.toFixed(1)}°C).`,
  };

  return {
    ...state,
    vehicles: {
      ...state.vehicles,
      [targetSpec.id]: updatedVehicle,
    },
    alerts: [alert, ...state.alerts].slice(0, 16),
    eventLog: [event, ...state.eventLog].slice(0, 24),
  };
}

/**
 * Repairs a faulty reefer compressor so temperature smoothly pulls back to setpoint.
 */
export function repairReeferCompressor(
  state: FleetSimulationState,
  vehicleId: string,
): FleetSimulationState {
  const prev = state.vehicles[vehicleId];
  const spec = state.vehicleSpecs.find((v) => v.id === vehicleId);
  if (!prev || !spec) return state;

  const recoveredTemp = spec.targetTempC;
  const updatedVehicle: VehicleTelemetryState = {
    ...prev,
    compressorFault: false,
    currentTempC: recoveredTemp,
    thermalStatus: 'NOMINAL',
    status: prev.servicingStopId ? 'SERVICING' : 'EN_ROUTE',
    thermalHistory: [
      ...prev.thermalHistory,
      {
        simTimeSec: state.simTimeSec,
        tempC: recoveredTemp,
        doorOpen: prev.doorOpen,
        compressorFault: false,
      },
    ].slice(-MAX_THERMAL_HISTORY),
  };

  const alerts = state.alerts.map((a) =>
    a.vehicleId === vehicleId && a.kind === 'COLD_CHAIN_BREACH'
      ? { ...a, acknowledged: true }
      : a,
  );

  return {
    ...state,
    vehicles: {
      ...state.vehicles,
      [vehicleId]: updatedVehicle,
    },
    alerts,
    eventLog: [
      {
        id: `evt-repair-${vehicleId}-${Math.round(state.simTimeSec)}`,
        simTimeSec: state.simTimeSec,
        kind: 'SYSTEM' as const,
        message: `Reefer compressor reset on ${spec.plate}: temperature stabilized at ${recoveredTemp.toFixed(1)}°C.`,
        messageVi: `Khôi phục máy nén lạnh xe ${spec.plate}: nhiệt độ ổn định tại ${recoveredTemp.toFixed(1)}°C.`,
      },
      ...state.eventLog,
    ].slice(0, 24),
  };
}

/**
 * Incident Injector 3: Dynamic Urgent Rush Order Insertion.
 * Inserts a high-priority cold-chain order into both Baseline and Optimized
 * plans, dynamically re-routing the best compatible vehicle in real time!
 */
export function injectRushOrder(
  state: FleetSimulationState,
  rushStop: DeliveryStop,
): FleetSimulationState {
  if (state.stops.some((s) => s.id === rushStop.id)) {
    return state;
  }

  const completedMap: Record<string, string[]> = {};
  for (const [vid, vState] of Object.entries(state.vehicles)) {
    completedMap[vid] = [...vState.completedStopIds];
  }

  const nextStops = [...state.stops, rushStop];
  const optRes = insertRushOrderIntoSolution(
    state.optimizedSolution,
    state.vehicleSpecs,
    rushStop,
    completedMap,
    { dispatchStartMin: state.dispatchStartMin },
  );
  const baseRes = insertRushOrderIntoSolution(
    state.baselineSolution,
    state.vehicleSpecs,
    rushStop,
    completedMap,
    { dispatchStartMin: state.dispatchStartMin },
  );

  const comparison = compareVrpSolutions(baseRes.solution, optRes.solution);
  const activeRes = state.activeRouteView === 'OPTIMIZED' ? optRes : baseRes;
  const activeSol = activeRes.solution;

  const assignedSpec = state.vehicleSpecs.find(
    (v) => v.id === activeRes.assignedVehicleId,
  );

  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    activeSol,
    state.geofences,
  );

  const alert: ColdChainAlert = {
    id: `alert-rush-${rushStop.id}-${Math.round(state.simTimeSec)}`,
    vehicleId: assignedSpec?.id ?? 'DISPATCH',
    vehiclePlate: assignedSpec?.plate ?? 'AUTO-DISPATCH',
    severity: 'INFO',
    kind: 'RUSH_DISPATCH',
    title: `Rush Order Inserted -> ${assignedSpec?.plate ?? 'Unassigned'}`,
    titleVi: `Chèn đơn hỏa tốc -> ${assignedSpec?.plate ?? 'Chưa gán'}`,
    detail: `${rushStop.customerName} (${rushStop.weightKg} kg) dynamically spliced at stop #${activeRes.insertionIndex + 1} (+${activeRes.addedDistanceKm.toFixed(1)} km marginal cost).`,
    detailVi: `${rushStop.customerNameVi} (${rushStop.weightKg} kg) được chèn động tại điểm #${activeRes.insertionIndex + 1} (+${activeRes.addedDistanceKm.toFixed(1)} km phát sinh).`,
    simTimeSec: state.simTimeSec,
    acknowledged: false,
  };

  const event: DispatchEventEntry = {
    id: `evt-rush-${rushStop.id}-${Math.round(state.simTimeSec)}`,
    simTimeSec: state.simTimeSec,
    kind: 'RUSH_DISPATCH',
    message: `Dynamic Rush Order ${rushStop.code} (${rushStop.customerName}) routed to ${assignedSpec?.plate ?? 'N/A'} (+${activeRes.addedDistanceKm.toFixed(1)} km).`,
    messageVi: `Đơn hỏa tốc ${rushStop.code} (${rushStop.customerNameVi}) gán cho ${assignedSpec?.plate ?? 'N/A'} (+${activeRes.addedDistanceKm.toFixed(1)} km).`,
  };

  return {
    ...state,
    stops: nextStops,
    baselineSolution: baseRes.solution,
    optimizedSolution: optRes.solution,
    cvrpOptimalSnapshot: optRes.solution,
    comparison,
    vehicles: nextVehicles,
    rushOrderInjected: true,
    alerts: [alert, ...state.alerts].slice(0, 16),
    eventLog: [event, ...state.eventLog].slice(0, 24),
  };
}

/**
 * Acknowledges an alert by ID.
 */
export function acknowledgeAlert(
  state: FleetSimulationState,
  alertId: string,
): FleetSimulationState {
  return {
    ...state,
    alerts: state.alerts.map((a) =>
      a.id === alertId ? { ...a, acknowledged: true } : a,
    ),
  };
}

const CORRIDOR_ANCHORS: readonly { name: string; pos: LatLng }[] = [
  { name: 'District 1 CBD', pos: { lat: 10.775, lng: 106.700 } },
  { name: 'Thu Duc / Cat Lai', pos: { lat: 10.765, lng: 106.795 } },
  { name: 'Thu Duc SHTP', pos: { lat: 10.848, lng: 106.805 } },
  { name: 'Di An, Binh Duong', pos: { lat: 10.905, lng: 106.765 } },
  { name: 'Thuan An / VSIP I', pos: { lat: 10.942, lng: 106.715 } },
  { name: 'Bien Hoa, Dong Nai', pos: { lat: 10.942, lng: 106.865 } },
  { name: 'District 7 / PMH', pos: { lat: 10.729, lng: 106.720 } },
  { name: 'Binh Tan / West HCMC', pos: { lat: 10.758, lng: 106.608 } },
  { name: 'Tan Binh / Airport', pos: { lat: 10.814, lng: 106.658 } },
  { name: 'District 5 / Cho Lon', pos: { lat: 10.754, lng: 106.658 } },
];

/**
 * Infers the nearest logistics corridor district name from WGS84 coordinates.
 */
export function inferCorridorDistrict(pos: LatLng): string {
  let nearest = CORRIDOR_ANCHORS[0].name;
  let bestDist = Infinity;
  for (const anchor of CORRIDOR_ANCHORS) {
    const d = roadDistanceKm(pos, anchor.pos, 1);
    if (d < bestDist) {
      bestDist = d;
      nearest = anchor.name;
    }
  }
  return nearest;
}

/**
 * Drops a custom delivery stop onto the corridor map and immediately re-runs
 * Baseline FIFO + Clarke-Wright + 2-Opt CVRP, returning updated routes and exact km delta.
 */
export function addCustomStopAndReoptimize(
  state: FleetSimulationState,
  input: CustomStopInput,
): FleetSimulationState {
  const customCount =
    state.stops.filter((s) => s.id.startsWith('STOP-MAP-')).length + 1;
  const clampedWeight = Math.round(
    Math.min(2800, Math.max(80, Number.isFinite(input.weightKg) ? input.weightKg : 600)),
  );
  const volumeM3 = Number(Math.max(0.5, clampedWeight / 225).toFixed(1));
  const district = input.district?.trim() || inferCorridorDistrict(input.position);
  const prefix =
    input.coldChainClass === 'FROZEN'
      ? 'FRZ'
      : input.coldChainClass === 'CHILLED'
        ? 'CHL'
        : 'AMB';
  const stopId = `STOP-MAP-${String(customCount).padStart(2, '0')}`;
  const stopCode = `${prefix}-M${String(customCount).padStart(2, '0')}`;
  const label =
    input.customerName?.trim() || `Map Drop #${customCount} (${district})`;
  const labelVi =
    input.customerNameVi?.trim() || `Điểm Giao Mới #${customCount} (${district})`;

  const newStop: DeliveryStop = {
    id: stopId,
    code: stopCode,
    customerName: label,
    customerNameVi: labelVi,
    district,
    position: {
      lat: Number(input.position.lat.toFixed(5)),
      lng: Number(input.position.lng.toFixed(5)),
    },
    coldChainClass: input.coldChainClass,
    weightKg: clampedWeight,
    volumeM3,
    timeWindowStartMin: 495,
    timeWindowEndMin: 810,
    serviceDurationMin: 10,
    priority: 'HIGH',
    cargoSummary: `Custom ${input.coldChainClass} Dispatch (${clampedWeight} kg)`,
    cargoSummaryVi: `Đơn ${input.coldChainClass} Bổ Sung (${clampedWeight} kg)`,
  };

  const previousOptimizedKm = state.optimizedSolution.totalDistanceKm;
  const nextStops = [...state.stops, newStop];

  const baselineSolution = buildBaselineFifoSolution(
    state.depot,
    state.vehicleSpecs,
    nextStops,
    { dispatchStartMin: state.dispatchStartMin },
  );
  const optimizedSolution = solveCvrpClarkeWright2Opt(
    state.depot,
    state.vehicleSpecs,
    nextStops,
    { dispatchStartMin: state.dispatchStartMin },
  );
  const comparison = compareVrpSolutions(baselineSolution, optimizedSolution);

  const assignedRoute = optimizedSolution.routes.find((r) =>
    r.stopIds.includes(stopId),
  );
  const assignedSpec = assignedRoute
    ? state.vehicleSpecs.find((v) => v.id === assignedRoute.vehicleId) ?? null
    : null;
  const kmDelta = Number(
    (optimizedSolution.totalDistanceKm - previousOptimizedKm).toFixed(2),
  );

  const deltaInfo: CustomStopDeltaInfo = {
    stopId,
    stopCode,
    assignedVehicleId: assignedSpec?.id ?? null,
    assignedVehiclePlate: assignedSpec?.plate ?? null,
    previousOptimizedKm,
    newOptimizedKm: optimizedSolution.totalDistanceKm,
    kmDelta,
    solveTimeMs: optimizedSolution.computeTimeMs,
  };

  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    optimizedSolution,
    state.geofences,
  );

  const sign = kmDelta >= 0 ? '+' : '';
  const event: DispatchEventEntry = {
    id: `evt-map-stop-${stopId}-${Math.round(state.simTimeSec)}`,
    simTimeSec: state.simTimeSec,
    kind: 'OPTIMIZATION',
    message: `Map Stop ${stopCode} (${clampedWeight} kg ${input.coldChainClass}) -> ${assignedSpec?.plate ?? 'Unassigned'}: ${sign}${kmDelta.toFixed(1)} km delta, CVRP solved in ${optimizedSolution.computeTimeMs.toFixed(2)}ms.`,
    messageVi: `Điểm giao ${stopCode} (${clampedWeight} kg ${input.coldChainClass}) -> ${assignedSpec?.plate ?? 'Chưa gán'}: ${sign}${kmDelta.toFixed(1)} km, giải CVRP trong ${optimizedSolution.computeTimeMs.toFixed(2)}ms.`,
  };

  return {
    ...state,
    activeRouteView: 'OPTIMIZED',
    stops: nextStops,
    baselineSolution,
    optimizedSolution,
    cvrpOptimalSnapshot: optimizedSolution,
    comparison,
    vehicles: nextVehicles,
    manualOverrides: {},
    lastCustomStopDelta: deltaInfo,
    eventLog: [event, ...state.eventLog].slice(0, 24),
  };
}

/**
 * Dispatcher Manual Stop Reorder Override: moves a stop Up/Down inside a truck's route,
 * recalculates route km & ETAs, and compares Manual Override km vs CVRP Optimal km.
 */
export function reorderVehicleStopOnState(
  state: FleetSimulationState,
  vehicleId: string,
  fromIndex: number,
  toIndex: number,
): FleetSimulationState {
  const activeSol = getActiveSolution(state);
  const reorderedSol = reorderStopsInVehicleRoute(
    activeSol,
    state.vehicleSpecs,
    vehicleId,
    fromIndex,
    toIndex,
    { dispatchStartMin: state.dispatchStartMin },
  );

  if (reorderedSol === activeSol) return state;

  const isOptimizedView = state.activeRouteView === 'OPTIMIZED';
  const nextOptimized = isOptimizedView ? reorderedSol : state.optimizedSolution;
  const nextBaseline = isOptimizedView ? state.baselineSolution : reorderedSol;
  const comparison = compareVrpSolutions(nextBaseline, nextOptimized);

  const manualRoute = reorderedSol.routes.find((r) => r.vehicleId === vehicleId);
  const optimalRoute = state.cvrpOptimalSnapshot.routes.find(
    (r) => r.vehicleId === vehicleId,
  );

  const nextOverrides: Record<string, ManualOverrideSummary> = {
    ...state.manualOverrides,
  };

  if (manualRoute && optimalRoute) {
    const sameOrder =
      manualRoute.stopIds.length === optimalRoute.stopIds.length &&
      manualRoute.stopIds.every((id, i) => id === optimalRoute.stopIds[i]);

    if (sameOrder && isOptimizedView) {
      delete nextOverrides[vehicleId];
    } else {
      nextOverrides[vehicleId] = {
        vehicleId,
        manualDistanceKm: manualRoute.totalDistanceKm,
        optimalDistanceKm: optimalRoute.totalDistanceKm,
        deltaKm: Number(
          (manualRoute.totalDistanceKm - optimalRoute.totalDistanceKm).toFixed(2),
        ),
        stopIds: [...manualRoute.stopIds],
      };
    }
  }

  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    reorderedSol,
    state.geofences,
  );

  const spec = state.vehicleSpecs.find((v) => v.id === vehicleId);
  const deltaKm = nextOverrides[vehicleId]?.deltaKm ?? 0;
  const sign = deltaKm >= 0 ? '+' : '';

  const event: DispatchEventEntry = {
    id: `evt-reorder-${vehicleId}-${fromIndex}-${toIndex}-${Math.round(state.simTimeSec)}`,
    simTimeSec: state.simTimeSec,
    kind: 'SYSTEM',
    message: `Manual stop override on ${spec?.plate ?? vehicleId}: moved #${fromIndex + 1} -> #${toIndex + 1} (${sign}${deltaKm.toFixed(1)} km vs CVRP optimal).`,
    messageVi: `Điều chỉnh thủ công tuyến ${spec?.plate ?? vehicleId}: đổi điểm #${fromIndex + 1} -> #${toIndex + 1} (${sign}${deltaKm.toFixed(1)} km so với CVRP tối ưu).`,
  };

  return {
    ...state,
    baselineSolution: nextBaseline,
    optimizedSolution: nextOptimized,
    comparison,
    vehicles: nextVehicles,
    manualOverrides: nextOverrides,
    eventLog: [event, ...state.eventLog].slice(0, 24),
  };
}

/**
 * Restores one vehicle (or all vehicles) from dispatcher manual stop override
 * back to the pure CVRP Clarke-Wright + 2-Opt optimal sequence.
 */
export function restoreVehicleOptimalOrder(
  state: FleetSimulationState,
  vehicleId?: string,
): FleetSimulationState {
  if (!vehicleId) {
    const comparison = compareVrpSolutions(
      state.baselineSolution,
      state.cvrpOptimalSnapshot,
    );
    const nextVehicles = syncVehiclesToSolution(
      state.vehicles,
      state.vehicleSpecs,
      state.cvrpOptimalSnapshot,
      state.geofences,
    );
    return {
      ...state,
      activeRouteView: 'OPTIMIZED',
      optimizedSolution: state.cvrpOptimalSnapshot,
      comparison,
      vehicles: nextVehicles,
      manualOverrides: {},
    };
  }

  const optimalRoute = state.cvrpOptimalSnapshot.routes.find(
    (r) => r.vehicleId === vehicleId,
  );
  if (!optimalRoute) return state;

  const updatedRoutes = state.optimizedSolution.routes.map((r) =>
    r.vehicleId === vehicleId ? optimalRoute : r,
  );
  const totalDistanceKm = Number(
    updatedRoutes.reduce((s, r) => s + r.totalDistanceKm, 0).toFixed(2),
  );
  const totalFuelLiters = Number(
    updatedRoutes.reduce((s, r) => s + r.fuelLiters, 0).toFixed(2),
  );
  const totalCo2Kg = Number(
    updatedRoutes.reduce((s, r) => s + r.co2Kg, 0).toFixed(2),
  );
  const totalCostUsd = Number(
    updatedRoutes.reduce((s, r) => s + r.costUsd, 0).toFixed(2),
  );
  const totalCostVnd = updatedRoutes.reduce((s, r) => s + r.costVnd, 0);
  const totalStopsServed = updatedRoutes.reduce((s, r) => s + r.stops.length, 0);
  const totalOnTime = updatedRoutes.reduce((s, r) => s + r.onTimeStopCount, 0);

  const restoredSol: VrpSolution = {
    ...state.optimizedSolution,
    routes: updatedRoutes,
    totalDistanceKm,
    totalFuelLiters,
    totalCo2Kg,
    totalCostUsd,
    totalCostVnd,
    onTimePct:
      totalStopsServed > 0
        ? Number(((totalOnTime / totalStopsServed) * 100).toFixed(1))
        : 100,
  };

  const nextOverrides = { ...state.manualOverrides };
  delete nextOverrides[vehicleId];

  const comparison = compareVrpSolutions(state.baselineSolution, restoredSol);
  const nextVehicles = syncVehiclesToSolution(
    state.vehicles,
    state.vehicleSpecs,
    restoredSol,
    state.geofences,
  );

  return {
    ...state,
    activeRouteView: 'OPTIMIZED',
    optimizedSolution: restoredSol,
    comparison,
    vehicles: nextVehicles,
    manualOverrides: nextOverrides,
  };
}
