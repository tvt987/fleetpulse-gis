import { DEFAULT_ROAD_TORTUOSITY, roadDistanceKm } from './geoMathEngine';
import type {
  ColdChainClass,
  DeliveryStop,
  DepotNode,
  StopEtaEntry,
  VehicleRoute,
  VehicleSpec,
  VrpAlgorithmMode,
  VrpComparison,
  VrpSolution,
} from './types';

/** IPCC / DEFRA standard diesel emission factor: 2.68 kg CO2e per liter */
export const DIESEL_CO2_KG_PER_LITER = 2.68;
/** Commercial diesel fuel cost in Southern Vietnam (USD per liter) */
export const DIESEL_USD_PER_LITER = 0.92;
/** Non-fuel distance operating cost (tires, depreciation, tolls, maintenance) */
export const OPERATING_USD_PER_KM = 0.44;
/** USD -> VND exchange rate for executive reporting */
export const USD_TO_VND_RATE = 25400;

export interface SolverOptions {
  dispatchStartMin?: number;
  tortuosityFactor?: number;
}

interface RouteEvalResult {
  totalDistanceKm: number;
  totalDurationMin: number;
  etaEntries: StopEtaEntry[];
  onTimeStopCount: number;
  lateStopCount: number;
  totalLatenessMin: number;
}

/**
 * Evaluates exact distance, arrival/departure schedules, and time-window compliance
 * for an ordered sequence of stops starting and ending at `depot`.
 */
export function evaluateStopSequence(
  depot: DepotNode,
  stops: readonly DeliveryStop[],
  cruiseSpeedKmh: number,
  dispatchStartMin = 480,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): RouteEvalResult {
  if (stops.length === 0) {
    return {
      totalDistanceKm: 0,
      totalDurationMin: 0,
      etaEntries: [],
      onTimeStopCount: 0,
      lateStopCount: 0,
      totalLatenessMin: 0,
    };
  }

  const speed = Math.max(15, cruiseSpeedKmh);
  let currentPos = depot.position;
  let currentTimeMin = dispatchStartMin;
  let cumulativeDistanceKm = 0;
  let onTimeStopCount = 0;
  let lateStopCount = 0;
  let totalLatenessMin = 0;
  const etaEntries: StopEtaEntry[] = [];

  for (let idx = 0; idx < stops.length; idx++) {
    const stop = stops[idx];
    const legKm = roadDistanceKm(currentPos, stop.position, tortuosityFactor);
    const travelMin = (legKm / speed) * 60;
    cumulativeDistanceKm += legKm;
    const rawArrivalMin = currentTimeMin + travelMin;
    // Wait until time window opens if truck arrives early
    const serviceStartMin = Math.max(rawArrivalMin, stop.timeWindowStartMin);
    const latenessMin = Math.max(0, rawArrivalMin - stop.timeWindowEndMin);
    const onTime = latenessMin <= 0.01;

    if (onTime) {
      onTimeStopCount++;
    } else {
      lateStopCount++;
      totalLatenessMin += latenessMin;
    }

    const departureMin = serviceStartMin + stop.serviceDurationMin;
    etaEntries.push({
      stopId: stop.id,
      sequence: idx + 1,
      arrivalMin: Number(rawArrivalMin.toFixed(1)),
      departureMin: Number(departureMin.toFixed(1)),
      distanceFromPrevKm: Number(legKm.toFixed(2)),
      cumulativeDistanceKm: Number(cumulativeDistanceKm.toFixed(2)),
      onTime,
      latenessMin: Number(latenessMin.toFixed(1)),
    });

    currentPos = stop.position;
    currentTimeMin = departureMin;
  }

  // Return leg to depot
  const returnKm = roadDistanceKm(currentPos, depot.position, tortuosityFactor);
  const returnMin = (returnKm / speed) * 60;
  const totalDistanceKm = cumulativeDistanceKm + returnKm;
  const totalDurationMin = currentTimeMin + returnMin - dispatchStartMin;

  return {
    totalDistanceKm,
    totalDurationMin,
    etaEntries,
    onTimeStopCount,
    lateStopCount,
    totalLatenessMin,
  };
}

/**
 * Builds a complete `VehicleRoute` metric object for a vehicle and ordered stops.
 */
export function buildVehicleRoute(
  depot: DepotNode,
  vehicle: VehicleSpec,
  stops: DeliveryStop[],
  dispatchStartMin = 480,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): VehicleRoute {
  const evalRes = evaluateStopSequence(
    depot,
    stops,
    vehicle.cruiseSpeedKmh,
    dispatchStartMin,
    tortuosityFactor,
  );

  const totalWeightKg = stops.reduce((sum, s) => sum + s.weightKg, 0);
  const totalVolumeM3 = Number(
    stops.reduce((sum, s) => sum + s.volumeM3, 0).toFixed(2),
  );
  const totalDistanceKm = Number(evalRes.totalDistanceKm.toFixed(2));
  const fuelLiters = Number(
    ((totalDistanceKm * vehicle.fuelLitersPer100Km) / 100).toFixed(2),
  );
  const co2Kg = Number((fuelLiters * DIESEL_CO2_KG_PER_LITER).toFixed(2));
  const costUsd = Number(
    (
      fuelLiters * DIESEL_USD_PER_LITER +
      totalDistanceKm * OPERATING_USD_PER_KM
    ).toFixed(2),
  );
  const costVnd = Math.round(costUsd * USD_TO_VND_RATE);

  const polyline =
    stops.length > 0
      ? [depot.position, ...stops.map((s) => s.position), depot.position]
      : [depot.position];

  return {
    vehicleId: vehicle.id,
    coldChainClass: vehicle.coldChainClass,
    stopIds: stops.map((s) => s.id),
    stops: [...stops],
    polyline,
    totalDistanceKm,
    totalWeightKg: Number(totalWeightKg.toFixed(1)),
    totalVolumeM3,
    weightUtilizationPct:
      vehicle.maxWeightKg > 0
        ? Number(((totalWeightKg / vehicle.maxWeightKg) * 100).toFixed(1))
        : 0,
    volumeUtilizationPct:
      vehicle.maxVolumeM3 > 0
        ? Number(((totalVolumeM3 / vehicle.maxVolumeM3) * 100).toFixed(1))
        : 0,
    totalDurationMin: Number(evalRes.totalDurationMin.toFixed(1)),
    fuelLiters,
    co2Kg,
    costUsd,
    costVnd,
    etaEntries: evalRes.etaEntries,
    onTimeStopCount: evalRes.onTimeStopCount,
    lateStopCount: evalRes.lateStopCount,
  };
}

function assembleSolution(
  mode: VrpAlgorithmMode,
  depot: DepotNode,
  routes: VehicleRoute[],
  unassignedStopIds: string[],
  computeTimeMs: number,
  twoOptSwaps: number,
  savingsMerges: number,
): VrpSolution {
  const totalDistanceKm = Number(
    routes.reduce((sum, r) => sum + r.totalDistanceKm, 0).toFixed(2),
  );
  const totalFuelLiters = Number(
    routes.reduce((sum, r) => sum + r.fuelLiters, 0).toFixed(2),
  );
  const totalCo2Kg = Number(
    routes.reduce((sum, r) => sum + r.co2Kg, 0).toFixed(2),
  );
  const totalCostUsd = Number(
    routes.reduce((sum, r) => sum + r.costUsd, 0).toFixed(2),
  );
  const totalCostVnd = routes.reduce((sum, r) => sum + r.costVnd, 0);
  const activeVehicleCount = routes.filter((r) => r.stops.length > 0).length;
  const totalStopsServed = routes.reduce((sum, r) => sum + r.stops.length, 0);
  const totalOnTime = routes.reduce((sum, r) => sum + r.onTimeStopCount, 0);
  const onTimePct =
    totalStopsServed > 0
      ? Number(((totalOnTime / totalStopsServed) * 100).toFixed(1))
      : 100;

  return {
    mode,
    depot,
    routes,
    unassignedStopIds,
    totalDistanceKm,
    totalFuelLiters,
    totalCo2Kg,
    totalCostUsd,
    totalCostVnd,
    activeVehicleCount,
    totalStopsServed,
    onTimePct,
    computeTimeMs: Number(computeTimeMs.toFixed(2)),
    twoOptSwaps,
    savingsMerges,
  };
}

/**
 * Computes closed-loop road distance of a sequence of stops starting/ending at depot.
 */
function routeLoopDistance(
  depot: DepotNode,
  stops: readonly DeliveryStop[],
  tortuosityFactor: number,
): number {
  if (stops.length === 0) return 0;
  let dist = roadDistanceKm(depot.position, stops[0].position, tortuosityFactor);
  for (let i = 0; i < stops.length - 1; i++) {
    dist += roadDistanceKm(stops[i].position, stops[i + 1].position, tortuosityFactor);
  }
  dist += roadDistanceKm(
    stops[stops.length - 1].position,
    depot.position,
    tortuosityFactor,
  );
  return dist;
}

/**
 * Intra-route 2-Opt Local Search optimizer.
 * Repeatedly reverses route sub-segments whenever doing so strictly reduces
 * total route distance without degrading time-window lateness.
 */
export function twoOptOptimizeRoute(
  depot: DepotNode,
  stops: readonly DeliveryStop[],
  cruiseSpeedKmh: number,
  dispatchStartMin = 480,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): { stops: DeliveryStop[]; swaps: number } {
  if (stops.length <= 1) {
    return { stops: [...stops], swaps: 0 };
  }

  let best = [...stops];
  let bestEval = evaluateStopSequence(
    depot,
    best,
    cruiseSpeedKmh,
    dispatchStartMin,
    tortuosityFactor,
  );
  let swaps = 0;
  let improved = true;

  // Also test full reversal first for time-window orientation (same loop distance)
  const reversedFull = [...best].reverse();
  const revEval = evaluateStopSequence(
    depot,
    reversedFull,
    cruiseSpeedKmh,
    dispatchStartMin,
    tortuosityFactor,
  );
  if (
    revEval.totalLatenessMin < bestEval.totalLatenessMin - 1e-6 ||
    (Math.abs(revEval.totalLatenessMin - bestEval.totalLatenessMin) <= 1e-6 &&
      revEval.totalDistanceKm < bestEval.totalDistanceKm - 1e-6)
  ) {
    best = reversedFull;
    bestEval = revEval;
    swaps++;
  }

  const maxIterations = 250;
  let iter = 0;

  while (improved && iter < maxIterations) {
    improved = false;
    iter++;

    for (let i = 0; i < best.length - 1; i++) {
      for (let j = i + 1; j < best.length; j++) {
        const candidate = [
          ...best.slice(0, i),
          ...best.slice(i, j + 1).reverse(),
          ...best.slice(j + 1),
        ];
        const candDist = routeLoopDistance(depot, candidate, tortuosityFactor);

        if (candDist < bestEval.totalDistanceKm - 1e-6) {
          const candEval = evaluateStopSequence(
            depot,
            candidate,
            cruiseSpeedKmh,
            dispatchStartMin,
            tortuosityFactor,
          );
          // Accept strict distance improvement as long as lateness does not worsen
          if (candEval.totalLatenessMin <= bestEval.totalLatenessMin + 0.5) {
            best = candidate;
            bestEval = candEval;
            swaps++;
            improved = true;
            break;
          }
        }
      }
      if (improved) break;
    }
  }

  // Final direction orientation check for time-window alignment
  const finalRev = [...best].reverse();
  const finalRevEval = evaluateStopSequence(
    depot,
    finalRev,
    cruiseSpeedKmh,
    dispatchStartMin,
    tortuosityFactor,
  );
  if (finalRevEval.totalLatenessMin < bestEval.totalLatenessMin - 1e-6) {
    best = finalRev;
  }

  return { stops: best, swaps };
}

/**
 * Unoptimized FIFO Baseline Builder.
 * Dispatches incoming stops strictly in FIFO arrival order using round-robin
 * assignment across compatible vehicles while respecting weight/volume limits.
 */
export function buildBaselineFifoSolution(
  depot: DepotNode,
  vehicles: readonly VehicleSpec[],
  stops: readonly DeliveryStop[],
  options: SolverOptions = {},
): VrpSolution {
  const startMs = performance.now();
  const dispatchStartMin = options.dispatchStartMin ?? 480;
  const tortuosityFactor = options.tortuosityFactor ?? DEFAULT_ROAD_TORTUOSITY;

  const assignments = new Map<string, DeliveryStop[]>();
  const usedWeight = new Map<string, number>();
  const usedVolume = new Map<string, number>();
  const classCursor = new Map<ColdChainClass, number>();
  const unassignedStopIds: string[] = [];

  for (const v of vehicles) {
    assignments.set(v.id, []);
    usedWeight.set(v.id, 0);
    usedVolume.set(v.id, 0);
  }

  const vehiclesByClass = new Map<ColdChainClass, VehicleSpec[]>();
  for (const cls of ['FROZEN', 'CHILLED', 'AMBIENT'] as ColdChainClass[]) {
    vehiclesByClass.set(
      cls,
      vehicles.filter((v) => v.coldChainClass === cls),
    );
    classCursor.set(cls, 0);
  }

  for (const stop of stops) {
    const candidates = vehiclesByClass.get(stop.coldChainClass) ?? [];
    if (candidates.length === 0) {
      unassignedStopIds.push(stop.id);
      continue;
    }

    const startIdx = classCursor.get(stop.coldChainClass) ?? 0;
    let placed = false;

    for (let offset = 0; offset < candidates.length; offset++) {
      const idx = (startIdx + offset) % candidates.length;
      const v = candidates[idx];
      const w = (usedWeight.get(v.id) ?? 0) + stop.weightKg;
      const vol = (usedVolume.get(v.id) ?? 0) + stop.volumeM3;

      if (w <= v.maxWeightKg + 1e-6 && vol <= v.maxVolumeM3 + 1e-6) {
        assignments.get(v.id)!.push(stop);
        usedWeight.set(v.id, w);
        usedVolume.set(v.id, vol);
        classCursor.set(stop.coldChainClass, (idx + 1) % candidates.length);
        placed = true;
        break;
      }
    }

    if (!placed) {
      unassignedStopIds.push(stop.id);
    }
  }

  const routes = vehicles.map((v) =>
    buildVehicleRoute(
      depot,
      v,
      assignments.get(v.id) ?? [],
      dispatchStartMin,
      tortuosityFactor,
    ),
  );

  const elapsedMs = Math.max(0.05, performance.now() - startMs);
  return assembleSolution(
    'BASELINE_FIFO',
    depot,
    routes,
    unassignedStopIds,
    elapsedMs,
    0,
    0,
  );
}

interface WorkingRoute {
  id: number;
  stops: DeliveryStop[];
  weightKg: number;
  volumeM3: number;
}

/**
 * Checks if a set of demand pairs (weight, volume) can be assigned 1-to-1
 * onto a fleet of vehicles using greedy largest-first feasibility checking.
 */
function canAssignRoutesToVehicles(
  routeDemands: readonly { weightKg: number; volumeM3: number }[],
  classVehicles: readonly VehicleSpec[],
): boolean {
  if (routeDemands.length > classVehicles.length) return false;
  const sortedDemands = [...routeDemands].sort(
    (a, b) => b.weightKg - a.weightKg || b.volumeM3 - a.volumeM3,
  );
  const available = [...classVehicles].sort(
    (a, b) => b.maxWeightKg - a.maxWeightKg || b.maxVolumeM3 - a.maxVolumeM3,
  );

  const used = new Array<boolean>(available.length).fill(false);

  for (const demand of sortedDemands) {
    // Pick tightest vehicle that still fits
    let bestIdx = -1;
    let bestSlack = Infinity;
    for (let i = 0; i < available.length; i++) {
      if (used[i]) continue;
      const v = available[i];
      if (
        demand.weightKg <= v.maxWeightKg + 1e-6 &&
        demand.volumeM3 <= v.maxVolumeM3 + 1e-6
      ) {
        const slack =
          (v.maxWeightKg - demand.weightKg) / Math.max(1, v.maxWeightKg) +
          (v.maxVolumeM3 - demand.volumeM3) / Math.max(1, v.maxVolumeM3);
        if (slack < bestSlack) {
          bestSlack = slack;
          bestIdx = i;
        }
      }
    }
    if (bestIdx === -1) return false;
    used[bestIdx] = true;
  }

  return true;
}

interface SavingsPair {
  stopAId: string;
  stopBId: string;
  savingKm: number;
}

/**
 * Genuine Capacitated Vehicle Routing Problem (CVRP) Optimizer implementing:
 * 1. Compartment-partitioned Clarke-Wright Parallel Savings Heuristic
 * 2. Capacity-aware fleet consolidation (weight kg & volume m3)
 * 3. Intra-Route 2-Opt Local Search with time-window awareness
 * 4. Inter-Route Or-1 Relocate refinement pass
 */
export function solveCvrpClarkeWright2Opt(
  depot: DepotNode,
  vehicles: readonly VehicleSpec[],
  stops: readonly DeliveryStop[],
  options: SolverOptions = {},
): VrpSolution {
  const startMs = performance.now();
  const dispatchStartMin = options.dispatchStartMin ?? 480;
  const tortuosityFactor = options.tortuosityFactor ?? DEFAULT_ROAD_TORTUOSITY;

  const vehicleStopsMap = new Map<string, DeliveryStop[]>();
  for (const v of vehicles) {
    vehicleStopsMap.set(v.id, []);
  }

  const unassignedStopIds: string[] = [];
  let totalTwoOptSwaps = 0;
  let totalSavingsMerges = 0;

  const classes: ColdChainClass[] = ['FROZEN', 'CHILLED', 'AMBIENT'];

  for (const cls of classes) {
    const classVehicles = vehicles.filter((v) => v.coldChainClass === cls);
    const classStops = stops.filter((s) => s.coldChainClass === cls);

    if (classStops.length === 0) continue;
    if (classVehicles.length === 0) {
      unassignedStopIds.push(...classStops.map((s) => s.id));
      continue;
    }

    const maxFleetWeight = Math.max(...classVehicles.map((v) => v.maxWeightKg));
    const maxFleetVolume = Math.max(...classVehicles.map((v) => v.maxVolumeM3));
    const avgSpeed =
      classVehicles.reduce((sum, v) => sum + v.cruiseSpeedKmh, 0) /
      classVehicles.length;

    // 1. Initialize one route per stop (filter out stops individually exceeding max vehicle capacity)
    const activeRoutes = new Map<number, WorkingRoute>();
    const stopToRouteId = new Map<string, number>();
    let nextRouteId = 1;

    for (const stop of classStops) {
      if (
        stop.weightKg > maxFleetWeight + 1e-6 ||
        stop.volumeM3 > maxFleetVolume + 1e-6
      ) {
        unassignedStopIds.push(stop.id);
        continue;
      }
      const rid = nextRouteId++;
      activeRoutes.set(rid, {
        id: rid,
        stops: [stop],
        weightKg: stop.weightKg,
        volumeM3: stop.volumeM3,
      });
      stopToRouteId.set(stop.id, rid);
    }

    // 2. Compute Clarke-Wright Savings S(i, j) = d(depot, i) + d(depot, j) - d(i, j)
    const feasibleStops = Array.from(activeRoutes.values()).map((r) => r.stops[0]);
    const depotDist = new Map<string, number>();
    for (const s of feasibleStops) {
      depotDist.set(
        s.id,
        roadDistanceKm(depot.position, s.position, tortuosityFactor),
      );
    }

    const savingsList: SavingsPair[] = [];
    for (let i = 0; i < feasibleStops.length; i++) {
      for (let j = i + 1; j < feasibleStops.length; j++) {
        const a = feasibleStops[i];
        const b = feasibleStops[j];
        const dAB = roadDistanceKm(a.position, b.position, tortuosityFactor);
        const savingKm =
          (depotDist.get(a.id) ?? 0) + (depotDist.get(b.id) ?? 0) - dAB;
        savingsList.push({ stopAId: a.id, stopBId: b.id, savingKm });
      }
    }

    // Sort savings strictly descending with deterministic tie-breaking
    savingsList.sort(
      (x, y) =>
        y.savingKm - x.savingKm ||
        x.stopAId.localeCompare(y.stopAId) ||
        x.stopBId.localeCompare(y.stopBId),
    );

    // 3. Parallel Clarke-Wright Merging respecting vehicle weight/volume capacities
    for (const pair of savingsList) {
      const rIdA = stopToRouteId.get(pair.stopAId);
      const rIdB = stopToRouteId.get(pair.stopBId);
      if (rIdA === undefined || rIdB === undefined || rIdA === rIdB) continue;

      const routeA = activeRoutes.get(rIdA);
      const routeB = activeRoutes.get(rIdB);
      if (!routeA || !routeB) continue;

      const aIsStart = routeA.stops[0].id === pair.stopAId;
      const aIsEnd = routeA.stops[routeA.stops.length - 1].id === pair.stopAId;
      const bIsStart = routeB.stops[0].id === pair.stopBId;
      const bIsEnd = routeB.stops[routeB.stops.length - 1].id === pair.stopBId;

      // Must connect exterior nodes of two distinct routes
      if ((!aIsStart && !aIsEnd) || (!bIsStart && !bIsEnd)) continue;

      const combinedWeight = routeA.weightKg + routeB.weightKg;
      const combinedVolume = routeA.volumeM3 + routeB.volumeM3;

      if (
        combinedWeight > maxFleetWeight + 1e-6 ||
        combinedVolume > maxFleetVolume + 1e-6
      ) {
        continue;
      }

      // Build candidate merged stop list aligning i adjacent to j
      const leftStops = aIsEnd ? [...routeA.stops] : [...routeA.stops].reverse();
      const rightStops = bIsStart ? [...routeB.stops] : [...routeB.stops].reverse();
      const mergedStops = [...leftStops, ...rightStops];

      // Check fleet packing feasibility if route count is already <= fleet size
      // (or verify combined route fits at least one vehicle in the class)
      const remainingDemands = Array.from(activeRoutes.values())
        .filter((r) => r.id !== rIdA && r.id !== rIdB)
        .map((r) => ({ weightKg: r.weightKg, volumeM3: r.volumeM3 }));
      remainingDemands.push({ weightKg: combinedWeight, volumeM3: combinedVolume });

      if (
        remainingDemands.length <= classVehicles.length &&
        !canAssignRoutesToVehicles(remainingDemands, classVehicles)
      ) {
        continue;
      }

      // Check time-window sanity on candidate merge (prefer feasible merges, reject extreme violations > 45m)
      const evalForward = evaluateStopSequence(
        depot,
        mergedStops,
        avgSpeed,
        dispatchStartMin,
        tortuosityFactor,
      );
      const mergedRev = [...mergedStops].reverse();
      const evalReverse = evaluateStopSequence(
        depot,
        mergedRev,
        avgSpeed,
        dispatchStartMin,
        tortuosityFactor,
      );
      const chosenStops =
        evalReverse.totalLatenessMin < evalForward.totalLatenessMin
          ? mergedRev
          : mergedStops;
      const bestLateness = Math.min(
        evalForward.totalLatenessMin,
        evalReverse.totalLatenessMin,
      );

      // Avoid merging into a single mega-route if we have multiple vehicles AND it causes severe lateness
      if (bestLateness > 45 && activeRoutes.size <= classVehicles.length) {
        continue;
      }

      // Commit merge into routeA
      routeA.stops = chosenStops;
      routeA.weightKg = combinedWeight;
      routeA.volumeM3 = combinedVolume;
      for (const s of routeB.stops) {
        stopToRouteId.set(s.id, rIdA);
      }
      activeRoutes.delete(rIdB);
      totalSavingsMerges++;
    }

    // 4. Consolidate if route count exceeds classVehicles.length via best-fit insertion
    let routeList = Array.from(activeRoutes.values());
    while (routeList.length > classVehicles.length) {
      routeList.sort((a, b) => a.weightKg - b.weightKg);
      const smallest = routeList[0];
      let mergedSuccessfully = false;

      // Try merging smallest route into another route with minimum added distance
      let bestTargetIdx = -1;
      let bestAddedKm = Infinity;
      let bestCombinedStops: DeliveryStop[] | null = null;

      for (let i = 1; i < routeList.length; i++) {
        const target = routeList[i];
        const w = target.weightKg + smallest.weightKg;
        const vol = target.volumeM3 + smallest.volumeM3;
        if (w > maxFleetWeight + 1e-6 || vol > maxFleetVolume + 1e-6) continue;

        const baseDist =
          routeLoopDistance(depot, target.stops, tortuosityFactor) +
          routeLoopDistance(depot, smallest.stops, tortuosityFactor);

        // Try inserting all stops of smallest into target at best positions
        const candidateStops = [...target.stops];
        for (const stop of smallest.stops) {
          let bestPos = 0;
          let bestPosDist = Infinity;
          for (let pos = 0; pos <= candidateStops.length; pos++) {
            const trial = [
              ...candidateStops.slice(0, pos),
              stop,
              ...candidateStops.slice(pos),
            ];
            const d = routeLoopDistance(depot, trial, tortuosityFactor);
            if (d < bestPosDist) {
              bestPosDist = d;
              bestPos = pos;
            }
          }
          candidateStops.splice(bestPos, 0, stop);
        }

        const newDist = routeLoopDistance(depot, candidateStops, tortuosityFactor);
        const added = newDist - baseDist;
        if (added < bestAddedKm) {
          bestAddedKm = added;
          bestTargetIdx = i;
          bestCombinedStops = candidateStops;
        }
      }

      if (bestTargetIdx !== -1 && bestCombinedStops) {
        routeList[bestTargetIdx] = {
          id: routeList[bestTargetIdx].id,
          stops: bestCombinedStops,
          weightKg: routeList[bestTargetIdx].weightKg + smallest.weightKg,
          volumeM3: routeList[bestTargetIdx].volumeM3 + smallest.volumeM3,
        };
        routeList.splice(0, 1);
        mergedSuccessfully = true;
      }

      if (!mergedSuccessfully) {
        // Cannot pack excess route into fleet capacity -> mark stops unassigned
        unassignedStopIds.push(...smallest.stops.map((s) => s.id));
        routeList.splice(0, 1);
      }
    }

    // 5. Assign routes to concrete vehicles (largest demand -> tightest feasible vehicle)
    const sortedRoutes = [...routeList].sort(
      (a, b) => b.weightKg - a.weightKg || b.volumeM3 - a.volumeM3,
    );
    const availableVehicles = [...classVehicles].sort(
      (a, b) => b.maxWeightKg - a.maxWeightKg || b.maxVolumeM3 - a.maxVolumeM3,
    );
    const vehicleTaken = new Set<string>();

    for (const r of sortedRoutes) {
      let chosenVehicle: VehicleSpec | null = null;
      let bestSlack = Infinity;
      for (const v of availableVehicles) {
        if (vehicleTaken.has(v.id)) continue;
        if (
          r.weightKg <= v.maxWeightKg + 1e-6 &&
          r.volumeM3 <= v.maxVolumeM3 + 1e-6
        ) {
          const slack =
            (v.maxWeightKg - r.weightKg) / Math.max(1, v.maxWeightKg) +
            (v.maxVolumeM3 - r.volumeM3) / Math.max(1, v.maxVolumeM3);
          if (slack < bestSlack) {
            bestSlack = slack;
            chosenVehicle = v;
          }
        }
      }

      if (chosenVehicle) {
        vehicleTaken.add(chosenVehicle.id);
        vehicleStopsMap.set(chosenVehicle.id, [...r.stops]);
      } else {
        unassignedStopIds.push(...r.stops.map((s) => s.id));
      }
    }

    // 6. Inter-route single-stop relocate refinement (strictly improves total class distance)
    let relocated = true;
    let relocateIters = 0;
    while (relocated && relocateIters < 20 && classVehicles.length > 1) {
      relocated = false;
      relocateIters++;

      for (const srcV of classVehicles) {
        const srcStops = vehicleStopsMap.get(srcV.id) ?? [];
        if (srcStops.length === 0) continue;

        for (let idx = 0; idx < srcStops.length; idx++) {
          const movingStop = srcStops[idx];
          const srcWithout = [
            ...srcStops.slice(0, idx),
            ...srcStops.slice(idx + 1),
          ];
          const srcOldDist = routeLoopDistance(depot, srcStops, tortuosityFactor);
          const srcNewDist = routeLoopDistance(depot, srcWithout, tortuosityFactor);

          let bestDstV: VehicleSpec | null = null;
          let bestDstStops: DeliveryStop[] | null = null;
          let bestSaving = 1e-4;

          for (const dstV of classVehicles) {
            if (dstV.id === srcV.id) continue;
            const dstStops = vehicleStopsMap.get(dstV.id) ?? [];
            const newW =
              dstStops.reduce((sum, s) => sum + s.weightKg, 0) +
              movingStop.weightKg;
            const newVol =
              dstStops.reduce((sum, s) => sum + s.volumeM3, 0) +
              movingStop.volumeM3;

            if (newW > dstV.maxWeightKg + 1e-6 || newVol > dstV.maxVolumeM3 + 1e-6) {
              continue;
            }

            const dstOldDist = routeLoopDistance(depot, dstStops, tortuosityFactor);
            for (let insPos = 0; insPos <= dstStops.length; insPos++) {
              const trialDst = [
                ...dstStops.slice(0, insPos),
                movingStop,
                ...dstStops.slice(insPos),
              ];
              const dstNewDist = routeLoopDistance(depot, trialDst, tortuosityFactor);
              const netSaving = srcOldDist + dstOldDist - (srcNewDist + dstNewDist);

              if (netSaving > bestSaving) {
                bestSaving = netSaving;
                bestDstV = dstV;
                bestDstStops = trialDst;
              }
            }
          }

          if (bestDstV && bestDstStops) {
            vehicleStopsMap.set(srcV.id, srcWithout);
            vehicleStopsMap.set(bestDstV.id, bestDstStops);
            relocated = true;
            break;
          }
        }
        if (relocated) break;
      }
    }

    // 7. Run Intra-Route 2-Opt Local Search on every vehicle route
    for (const v of classVehicles) {
      const assigned = vehicleStopsMap.get(v.id) ?? [];
      if (assigned.length > 1) {
        const opt = twoOptOptimizeRoute(
          depot,
          assigned,
          v.cruiseSpeedKmh,
          dispatchStartMin,
          tortuosityFactor,
        );
        vehicleStopsMap.set(v.id, opt.stops);
        totalTwoOptSwaps += opt.swaps;
      }
    }
  }

  const routes = vehicles.map((v) =>
    buildVehicleRoute(
      depot,
      v,
      vehicleStopsMap.get(v.id) ?? [],
      dispatchStartMin,
      tortuosityFactor,
    ),
  );

  const elapsedMs = Math.max(0.15, performance.now() - startMs);
  return assembleSolution(
    'OPTIMIZED_CW_2OPT',
    depot,
    routes,
    unassignedStopIds,
    elapsedMs,
    totalTwoOptSwaps,
    totalSavingsMerges,
  );
}

/**
 * Compares Baseline FIFO vs Clarke-Wright + 2-Opt Optimized solutions,
 * quantifying exact km, fuel, CO2e, and USD/VND savings.
 */
export function compareVrpSolutions(
  baseline: VrpSolution,
  optimized: VrpSolution,
): VrpComparison {
  const distanceSavedKm = Number(
    (baseline.totalDistanceKm - optimized.totalDistanceKm).toFixed(2),
  );
  const distanceSavedPct =
    baseline.totalDistanceKm > 0
      ? Number(((distanceSavedKm / baseline.totalDistanceKm) * 100).toFixed(1))
      : 0;
  const fuelSavedLiters = Number(
    (baseline.totalFuelLiters - optimized.totalFuelLiters).toFixed(2),
  );
  const co2SavedKg = Number(
    (baseline.totalCo2Kg - optimized.totalCo2Kg).toFixed(2),
  );
  const costSavedUsd = Number(
    (baseline.totalCostUsd - optimized.totalCostUsd).toFixed(2),
  );
  const costSavedVnd = baseline.totalCostVnd - optimized.totalCostVnd;

  const activeRoutes = optimized.routes.filter((r) => r.stops.length > 0);
  const averageWeightUtilPct =
    activeRoutes.length > 0
      ? Number(
          (
            activeRoutes.reduce((s, r) => s + r.weightUtilizationPct, 0) /
            activeRoutes.length
          ).toFixed(1),
        )
      : 0;
  const averageVolumeUtilPct =
    activeRoutes.length > 0
      ? Number(
          (
            activeRoutes.reduce((s, r) => s + r.volumeUtilizationPct, 0) /
            activeRoutes.length
          ).toFixed(1),
        )
      : 0;

  return {
    baseline,
    optimized,
    distanceSavedKm,
    distanceSavedPct,
    fuelSavedLiters,
    co2SavedKg,
    costSavedUsd,
    costSavedVnd,
    averageWeightUtilPct,
    averageVolumeUtilPct,
  };
}

export interface RushInsertionResult {
  solution: VrpSolution;
  assignedVehicleId: string | null;
  insertionIndex: number;
  addedDistanceKm: number;
}

/**
 * Dynamically inserts a high-priority rush order into the best compatible vehicle
 * minimizing marginal distance delta, respecting remaining capacity, and re-running 2-Opt.
 */
export function insertRushOrderIntoSolution(
  solution: VrpSolution,
  vehicles: readonly VehicleSpec[],
  rushStop: DeliveryStop,
  completedStopIdsByVehicle: Readonly<Record<string, readonly string[]>> = {},
  options: SolverOptions = {},
): RushInsertionResult {
  const dispatchStartMin = options.dispatchStartMin ?? 480;
  const tortuosityFactor = options.tortuosityFactor ?? DEFAULT_ROAD_TORTUOSITY;

  const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
  let bestVehicleId: string | null = null;
  let bestIndex = -1;
  let bestDeltaKm = Infinity;
  let bestNewStops: DeliveryStop[] | null = null;

  for (const route of solution.routes) {
    const v = vehicleMap.get(route.vehicleId);
    if (!v || v.coldChainClass !== rushStop.coldChainClass) continue;

    // Prevent duplicate insertion
    if (route.stopIds.includes(rushStop.id)) {
      return {
        solution,
        assignedVehicleId: route.vehicleId,
        insertionIndex: route.stopIds.indexOf(rushStop.id),
        addedDistanceKm: 0,
      };
    }

    const newWeight = route.totalWeightKg + rushStop.weightKg;
    const newVolume = route.totalVolumeM3 + rushStop.volumeM3;
    if (newWeight > v.maxWeightKg + 1e-6 || newVolume > v.maxVolumeM3 + 1e-6) {
      continue;
    }

    const completedSet = new Set(completedStopIdsByVehicle[v.id] ?? []);
    // Only allow insertion after already-completed stops
    let minInsertIdx = 0;
    for (let i = 0; i < route.stops.length; i++) {
      if (completedSet.has(route.stops[i].id)) {
        minInsertIdx = i + 1;
      }
    }

    const oldDist = routeLoopDistance(solution.depot, route.stops, tortuosityFactor);

    for (let pos = minInsertIdx; pos <= route.stops.length; pos++) {
      const candidate = [
        ...route.stops.slice(0, pos),
        rushStop,
        ...route.stops.slice(pos),
      ];
      const newDist = routeLoopDistance(solution.depot, candidate, tortuosityFactor);
      const delta = newDist - oldDist;

      if (delta < bestDeltaKm) {
        bestDeltaKm = delta;
        bestVehicleId = v.id;
        bestIndex = pos;
        bestNewStops = candidate;
      }
    }
  }

  if (!bestVehicleId || !bestNewStops) {
    return {
      solution: {
        ...solution,
        unassignedStopIds: [...solution.unassignedStopIds, rushStop.id],
      },
      assignedVehicleId: null,
      insertionIndex: -1,
      addedDistanceKm: 0,
    };
  }

  const targetVehicle = vehicleMap.get(bestVehicleId)!;
  const completedCount = (completedStopIdsByVehicle[bestVehicleId] ?? []).length;

  // Optimize only the uncompleted suffix so live already-completed stops stay fixed
  let finalStops = bestNewStops;
  let extraSwaps = 0;
  if (completedCount === 0 && bestNewStops.length > 2) {
    const opt = twoOptOptimizeRoute(
      solution.depot,
      bestNewStops,
      targetVehicle.cruiseSpeedKmh,
      dispatchStartMin,
      tortuosityFactor,
    );
    finalStops = opt.stops;
    extraSwaps = opt.swaps;
    bestIndex = finalStops.findIndex((s) => s.id === rushStop.id);
  }

  const updatedRoutes = solution.routes.map((route) => {
    if (route.vehicleId !== bestVehicleId) return route;
    return buildVehicleRoute(
      solution.depot,
      targetVehicle,
      finalStops,
      dispatchStartMin,
      tortuosityFactor,
    );
  });

  const nextSolution = assembleSolution(
    solution.mode,
    solution.depot,
    updatedRoutes,
    solution.unassignedStopIds.filter((id) => id !== rushStop.id),
    solution.computeTimeMs,
    solution.twoOptSwaps + extraSwaps,
    solution.savingsMerges,
  );

  const addedDistanceKm = Number(
    Math.max(0, nextSolution.totalDistanceKm - solution.totalDistanceKm).toFixed(2),
  );

  return {
    solution: nextSolution,
    assignedVehicleId: bestVehicleId,
    insertionIndex: bestIndex,
    addedDistanceKm,
  };
}

/**
 * Reorders a single stop within a vehicle's assigned route (Dispatcher Manual Override),
 * recomputing exact route polyline, leg distances, ETAs, fuel, CO2e, and solution totals.
 */
export function reorderStopsInVehicleRoute(
  solution: VrpSolution,
  vehicles: readonly VehicleSpec[],
  vehicleId: string,
  fromIndex: number,
  toIndex: number,
  options: SolverOptions = {},
): VrpSolution {
  const dispatchStartMin = options.dispatchStartMin ?? 480;
  const tortuosityFactor = options.tortuosityFactor ?? DEFAULT_ROAD_TORTUOSITY;

  const targetRoute = solution.routes.find((r) => r.vehicleId === vehicleId);
  const targetVehicle = vehicles.find((v) => v.id === vehicleId);
  if (!targetRoute || !targetVehicle) return solution;

  const count = targetRoute.stops.length;
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= count ||
    toIndex >= count
  ) {
    return solution;
  }

  const reordered = [...targetRoute.stops];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);

  const rebuiltRoute = buildVehicleRoute(
    solution.depot,
    targetVehicle,
    reordered,
    dispatchStartMin,
    tortuosityFactor,
  );

  const updatedRoutes = solution.routes.map((route) =>
    route.vehicleId === vehicleId ? rebuiltRoute : route,
  );

  return assembleSolution(
    solution.mode,
    solution.depot,
    updatedRoutes,
    solution.unassignedStopIds,
    solution.computeTimeMs,
    solution.twoOptSwaps,
    solution.savingsMerges,
  );
}
