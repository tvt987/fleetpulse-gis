using System.Diagnostics;
using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// Capacitated Vehicle Routing Problem with Time Windows & Cold-Chain Compatibility (CVRPTW-CC).
/// Implements both Baseline FIFO round-robin and Compartment-Partitioned Clarke-Wright Parallel
/// Savings + Inter-Route Relocate + Intra-Route 2-Opt Local Search.
/// </summary>
public static class CvrpSolver
{
    public const double DieselCo2KgPerLiter = 2.68;
    public const double DieselUsdPerLiter = 0.92;
    public const double OperatingUsdPerKm = 0.44;
    public const double UsdToVndRate = 25400.0;

    private sealed record RouteEvaluation(
        double TotalDistanceKm,
        double TotalDurationMin,
        IReadOnlyList<StopEtaEntry> EtaEntries,
        int OnTimeCount,
        int LateCount,
        double TotalLatenessMin);

    private sealed class WorkingRoute
    {
        public int Id { get; init; }
        public List<DeliveryStop> Stops { get; set; } = [];
        public double WeightKg { get; set; }
        public double VolumeM3 { get; set; }
    }

    public static RouteOptimizationResponse OptimizeAndCompare(
        DepotNode depot,
        IReadOnlyList<VehicleSpec> vehicles,
        IReadOnlyList<DeliveryStop> stops,
        int dispatchStartMin = 480,
        double tortuosityFactor = GeoMathCalculator.DefaultRoadTortuosity)
    {
        var baseline = BuildBaselineFifo(depot, vehicles, stops, dispatchStartMin, tortuosityFactor);
        var optimized = SolveClarkeWright2Opt(depot, vehicles, stops, dispatchStartMin, tortuosityFactor);

        var distanceSavedKm = Math.Round(baseline.TotalDistanceKm - optimized.TotalDistanceKm, 2);
        var distanceSavedPct = baseline.TotalDistanceKm > 0
            ? Math.Round((distanceSavedKm / baseline.TotalDistanceKm) * 100.0, 1)
            : 0.0;

        var savings = new VrpSavingsComparison(
            DistanceSavedKm: distanceSavedKm,
            DistanceSavedPct: distanceSavedPct,
            FuelSavedLiters: Math.Round(baseline.TotalFuelLiters - optimized.TotalFuelLiters, 2),
            Co2SavedKg: Math.Round(baseline.TotalCo2Kg - optimized.TotalCo2Kg, 2),
            CostSavedUsd: Math.Round(baseline.TotalCostUsd - optimized.TotalCostUsd, 2),
            CostSavedVnd: baseline.TotalCostVnd - optimized.TotalCostVnd);

        return new RouteOptimizationResponse(
            BaselineFifo: baseline,
            OptimizedCvrp: optimized,
            Savings: savings,
            SolveTimeMs: optimized.ComputeTimeMs);
    }

    public static VrpSolutionResult BuildBaselineFifo(
        DepotNode depot,
        IReadOnlyList<VehicleSpec> vehicles,
        IReadOnlyList<DeliveryStop> stops,
        int dispatchStartMin = 480,
        double tortuosityFactor = GeoMathCalculator.DefaultRoadTortuosity)
    {
        var sw = Stopwatch.StartNew();
        var assignments = vehicles.ToDictionary(v => v.Id, _ => new List<DeliveryStop>());
        var usedWeight = vehicles.ToDictionary(v => v.Id, _ => 0.0);
        var usedVolume = vehicles.ToDictionary(v => v.Id, _ => 0.0);
        var classCursor = new Dictionary<ColdChainClass, int>
        {
            [ColdChainClass.Frozen] = 0,
            [ColdChainClass.Chilled] = 0,
            [ColdChainClass.Ambient] = 0,
        };
        var unassigned = new List<string>();

        var vehiclesByClass = Enum.GetValues<ColdChainClass>()
            .ToDictionary(cls => cls, cls => vehicles.Where(v => v.ColdChainClass == cls).ToList());

        foreach (var stop in stops)
        {
            var candidates = vehiclesByClass[stop.ColdChainClass];
            if (candidates.Count == 0)
            {
                unassigned.Add(stop.Id);
                continue;
            }

            var startIdx = classCursor[stop.ColdChainClass];
            var placed = false;

            for (var offset = 0; offset < candidates.Count; offset++)
            {
                var idx = (startIdx + offset) % candidates.Count;
                var v = candidates[idx];
                var nextW = usedWeight[v.Id] + stop.WeightKg;
                var nextVol = usedVolume[v.Id] + stop.VolumeM3;

                if (nextW <= v.MaxWeightKg + 1e-6 && nextVol <= v.MaxVolumeM3 + 1e-6)
                {
                    assignments[v.Id].Add(stop);
                    usedWeight[v.Id] = nextW;
                    usedVolume[v.Id] = nextVol;
                    classCursor[stop.ColdChainClass] = (idx + 1) % candidates.Count;
                    placed = true;
                    break;
                }
            }

            if (!placed)
            {
                unassigned.Add(stop.Id);
            }
        }

        var routes = vehicles
            .Select(v => BuildVehicleRoute(depot, v, assignments[v.Id], dispatchStartMin, tortuosityFactor))
            .ToList();

        sw.Stop();
        return AssembleSolution(
            "BASELINE_FIFO",
            depot,
            routes,
            unassigned,
            Math.Max(0.05, sw.Elapsed.TotalMilliseconds),
            twoOptSwaps: 0,
            savingsMerges: 0);
    }

    public static (List<DeliveryStop> Stops, int Swaps) TwoOptOptimizeRoute(
        DepotNode depot,
        IReadOnlyList<DeliveryStop> stops,
        double cruiseSpeedKmh,
        int dispatchStartMin = 480,
        double tortuosityFactor = GeoMathCalculator.DefaultRoadTortuosity)
    {
        if (stops.Count <= 1)
        {
            return (stops.ToList(), 0);
        }

        var best = stops.ToList();
        var bestEval = EvaluateStopSequence(depot, best, cruiseSpeedKmh, dispatchStartMin, tortuosityFactor);
        var swaps = 0;

        var reversed = best.AsEnumerable().Reverse().ToList();
        var revEval = EvaluateStopSequence(depot, reversed, cruiseSpeedKmh, dispatchStartMin, tortuosityFactor);
        if (revEval.TotalLatenessMin < bestEval.TotalLatenessMin - 1e-6 ||
            (Math.Abs(revEval.TotalLatenessMin - bestEval.TotalLatenessMin) <= 1e-6 &&
             revEval.TotalDistanceKm < bestEval.TotalDistanceKm - 1e-6))
        {
            best = reversed;
            bestEval = revEval;
            swaps++;
        }

        var improved = true;
        var iter = 0;
        const int maxIterations = 250;

        while (improved && iter < maxIterations)
        {
            improved = false;
            iter++;

            for (var i = 0; i < best.Count - 1; i++)
            {
                for (var j = i + 1; j < best.Count; j++)
                {
                    var candidate = new List<DeliveryStop>(best.Count);
                    for (var k = 0; k < i; k++) candidate.Add(best[k]);
                    for (var k = j; k >= i; k--) candidate.Add(best[k]);
                    for (var k = j + 1; k < best.Count; k++) candidate.Add(best[k]);

                    var candDist = RouteLoopDistance(depot, candidate, tortuosityFactor);
                    if (candDist < bestEval.TotalDistanceKm - 1e-6)
                    {
                        var candEval = EvaluateStopSequence(depot, candidate, cruiseSpeedKmh, dispatchStartMin, tortuosityFactor);
                        if (candEval.TotalLatenessMin <= bestEval.TotalLatenessMin + 0.5)
                        {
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

        var finalRev = best.AsEnumerable().Reverse().ToList();
        var finalRevEval = EvaluateStopSequence(depot, finalRev, cruiseSpeedKmh, dispatchStartMin, tortuosityFactor);
        if (finalRevEval.TotalLatenessMin < bestEval.TotalLatenessMin - 1e-6)
        {
            best = finalRev;
        }

        return (best, swaps);
    }

    public static VrpSolutionResult SolveClarkeWright2Opt(
        DepotNode depot,
        IReadOnlyList<VehicleSpec> vehicles,
        IReadOnlyList<DeliveryStop> stops,
        int dispatchStartMin = 480,
        double tortuosityFactor = GeoMathCalculator.DefaultRoadTortuosity)
    {
        var sw = Stopwatch.StartNew();
        var vehicleStopsMap = vehicles.ToDictionary(v => v.Id, _ => new List<DeliveryStop>());
        var unassigned = new List<string>();
        var totalTwoOptSwaps = 0;
        var totalSavingsMerges = 0;

        foreach (var cls in new[] { ColdChainClass.Frozen, ColdChainClass.Chilled, ColdChainClass.Ambient })
        {
            var classVehicles = vehicles.Where(v => v.ColdChainClass == cls).ToList();
            var classStops = stops.Where(s => s.ColdChainClass == cls).ToList();

            if (classStops.Count == 0) continue;
            if (classVehicles.Count == 0)
            {
                unassigned.AddRange(classStops.Select(s => s.Id));
                continue;
            }

            var maxFleetWeight = classVehicles.Max(v => v.MaxWeightKg);
            var maxFleetVolume = classVehicles.Max(v => v.MaxVolumeM3);
            var avgSpeed = classVehicles.Average(v => v.CruiseSpeedKmh);

            var activeRoutes = new Dictionary<int, WorkingRoute>();
            var stopToRoute = new Dictionary<string, int>(StringComparer.Ordinal);
            var nextRouteId = 1;

            foreach (var stop in classStops)
            {
                if (stop.WeightKg > maxFleetWeight + 1e-6 || stop.VolumeM3 > maxFleetVolume + 1e-6)
                {
                    unassigned.Add(stop.Id);
                    continue;
                }

                var rid = nextRouteId++;
                activeRoutes[rid] = new WorkingRoute
                {
                    Id = rid,
                    Stops = [stop],
                    WeightKg = stop.WeightKg,
                    VolumeM3 = stop.VolumeM3,
                };
                stopToRoute[stop.Id] = rid;
            }

            var feasibleStops = activeRoutes.Values.Select(r => r.Stops[0]).ToList();
            var depotDist = feasibleStops.ToDictionary(
                s => s.Id,
                s => GeoMathCalculator.RoadDistanceKm(depot.Position, s.Position, tortuosityFactor),
                StringComparer.Ordinal);

            var savingsList = new List<(string StopA, string StopB, double SavingKm)>();
            for (var i = 0; i < feasibleStops.Count; i++)
            {
                for (var j = i + 1; j < feasibleStops.Count; j++)
                {
                    var a = feasibleStops[i];
                    var b = feasibleStops[j];
                    var dAb = GeoMathCalculator.RoadDistanceKm(a.Position, b.Position, tortuosityFactor);
                    var saving = depotDist[a.Id] + depotDist[b.Id] - dAb;
                    savingsList.Add((a.Id, b.Id, saving));
                }
            }

            savingsList.Sort((x, y) =>
            {
                var cmp = y.SavingKm.CompareTo(x.SavingKm);
                if (cmp != 0) return cmp;
                cmp = string.CompareOrdinal(x.StopA, y.StopA);
                return cmp != 0 ? cmp : string.CompareOrdinal(x.StopB, y.StopB);
            });

            foreach (var pair in savingsList)
            {
                if (!stopToRoute.TryGetValue(pair.StopA, out var rIdA) ||
                    !stopToRoute.TryGetValue(pair.StopB, out var rIdB) ||
                    rIdA == rIdB)
                {
                    continue;
                }

                if (!activeRoutes.TryGetValue(rIdA, out var routeA) ||
                    !activeRoutes.TryGetValue(rIdB, out var routeB))
                {
                    continue;
                }

                var aIsStart = routeA.Stops[0].Id == pair.StopA;
                var aIsEnd = routeA.Stops[^1].Id == pair.StopA;
                var bIsStart = routeB.Stops[0].Id == pair.StopB;
                var bIsEnd = routeB.Stops[^1].Id == pair.StopB;

                if ((!aIsStart && !aIsEnd) || (!bIsStart && !bIsEnd)) continue;

                var combinedWeight = routeA.WeightKg + routeB.WeightKg;
                var combinedVolume = routeA.VolumeM3 + routeB.VolumeM3;

                if (combinedWeight > maxFleetWeight + 1e-6 || combinedVolume > maxFleetVolume + 1e-6)
                {
                    continue;
                }

                var left = aIsEnd ? routeA.Stops.ToList() : routeA.Stops.AsEnumerable().Reverse().ToList();
                var right = bIsStart ? routeB.Stops.ToList() : routeB.Stops.AsEnumerable().Reverse().ToList();
                var merged = new List<DeliveryStop>(left.Count + right.Count);
                merged.AddRange(left);
                merged.AddRange(right);

                var remainingDemands = activeRoutes.Values
                    .Where(r => r.Id != rIdA && r.Id != rIdB)
                    .Select(r => (r.WeightKg, r.VolumeM3))
                    .Append((combinedWeight, combinedVolume))
                    .ToList();

                if (remainingDemands.Count <= classVehicles.Count &&
                    !CanAssignRoutesToVehicles(remainingDemands, classVehicles))
                {
                    continue;
                }

                var evalFwd = EvaluateStopSequence(depot, merged, avgSpeed, dispatchStartMin, tortuosityFactor);
                var mergedRev = merged.AsEnumerable().Reverse().ToList();
                var evalRev = EvaluateStopSequence(depot, mergedRev, avgSpeed, dispatchStartMin, tortuosityFactor);
                var chosen = evalRev.TotalLatenessMin < evalFwd.TotalLatenessMin ? mergedRev : merged;
                var bestLate = Math.Min(evalFwd.TotalLatenessMin, evalRev.TotalLatenessMin);

                if (bestLate > 45.0 && activeRoutes.Count <= classVehicles.Count)
                {
                    continue;
                }

                routeA.Stops = chosen;
                routeA.WeightKg = combinedWeight;
                routeA.VolumeM3 = combinedVolume;
                foreach (var s in routeB.Stops)
                {
                    stopToRoute[s.Id] = rIdA;
                }

                activeRoutes.Remove(rIdB);
                totalSavingsMerges++;
            }

            // Consolidate if route count exceeds class fleet size
            var routeList = activeRoutes.Values.ToList();
            while (routeList.Count > classVehicles.Count)
            {
                routeList.Sort((a, b) => a.WeightKg.CompareTo(b.WeightKg));
                var smallest = routeList[0];
                var bestTargetIdx = -1;
                var bestAddedKm = double.PositiveInfinity;
                List<DeliveryStop>? bestCombined = null;

                for (var i = 1; i < routeList.Count; i++)
                {
                    var target = routeList[i];
                    if (target.WeightKg + smallest.WeightKg > maxFleetWeight + 1e-6 ||
                        target.VolumeM3 + smallest.VolumeM3 > maxFleetVolume + 1e-6)
                    {
                        continue;
                    }

                    var baseDist = RouteLoopDistance(depot, target.Stops, tortuosityFactor) +
                                   RouteLoopDistance(depot, smallest.Stops, tortuosityFactor);

                    var candidateStops = target.Stops.ToList();
                    foreach (var stop in smallest.Stops)
                    {
                        var bestPos = 0;
                        var bestPosDist = double.PositiveInfinity;
                        for (var pos = 0; pos <= candidateStops.Count; pos++)
                        {
                            var trial = new List<DeliveryStop>(candidateStops);
                            trial.Insert(pos, stop);
                            var d = RouteLoopDistance(depot, trial, tortuosityFactor);
                            if (d < bestPosDist)
                            {
                                bestPosDist = d;
                                bestPos = pos;
                            }
                        }

                        candidateStops.Insert(bestPos, stop);
                    }

                    var added = RouteLoopDistance(depot, candidateStops, tortuosityFactor) - baseDist;
                    if (added < bestAddedKm)
                    {
                        bestAddedKm = added;
                        bestTargetIdx = i;
                        bestCombined = candidateStops;
                    }
                }

                if (bestTargetIdx != -1 && bestCombined is not null)
                {
                    routeList[bestTargetIdx].Stops = bestCombined;
                    routeList[bestTargetIdx].WeightKg += smallest.WeightKg;
                    routeList[bestTargetIdx].VolumeM3 += smallest.VolumeM3;
                    routeList.RemoveAt(0);
                }
                else
                {
                    unassigned.AddRange(smallest.Stops.Select(s => s.Id));
                    routeList.RemoveAt(0);
                }
            }

            // Assign routes to concrete vehicles (largest demand -> tightest feasible truck)
            var sortedRoutes = routeList
                .OrderByDescending(r => r.WeightKg)
                .ThenByDescending(r => r.VolumeM3)
                .ToList();
            var availVehicles = classVehicles
                .OrderByDescending(v => v.MaxWeightKg)
                .ThenByDescending(v => v.MaxVolumeM3)
                .ToList();
            var taken = new HashSet<string>(StringComparer.Ordinal);

            foreach (var r in sortedRoutes)
            {
                VehicleSpec? chosenV = null;
                var bestSlack = double.PositiveInfinity;

                foreach (var v in availVehicles)
                {
                    if (taken.Contains(v.Id)) continue;
                    if (r.WeightKg <= v.MaxWeightKg + 1e-6 && r.VolumeM3 <= v.MaxVolumeM3 + 1e-6)
                    {
                        var slack = (v.MaxWeightKg - r.WeightKg) / Math.Max(1.0, v.MaxWeightKg) +
                                    (v.MaxVolumeM3 - r.VolumeM3) / Math.Max(1.0, v.MaxVolumeM3);
                        if (slack < bestSlack)
                        {
                            bestSlack = slack;
                            chosenV = v;
                        }
                    }
                }

                if (chosenV is not null)
                {
                    taken.Add(chosenV.Id);
                    vehicleStopsMap[chosenV.Id] = r.Stops.ToList();
                }
                else
                {
                    unassigned.AddRange(r.Stops.Select(s => s.Id));
                }
            }

            // Inter-route single-stop relocate refinement
            var relocated = true;
            var relIters = 0;
            while (relocated && relIters < 20 && classVehicles.Count > 1)
            {
                relocated = false;
                relIters++;

                foreach (var srcV in classVehicles)
                {
                    var srcStops = vehicleStopsMap[srcV.Id];
                    if (srcStops.Count == 0) continue;

                    for (var idx = 0; idx < srcStops.Count; idx++)
                    {
                        var moving = srcStops[idx];
                        var srcWithout = srcStops.Where((_, k) => k != idx).ToList();
                        var srcOldDist = RouteLoopDistance(depot, srcStops, tortuosityFactor);
                        var srcNewDist = RouteLoopDistance(depot, srcWithout, tortuosityFactor);

                        VehicleSpec? bestDstV = null;
                        List<DeliveryStop>? bestDstStops = null;
                        var bestSaving = 1e-4;

                        foreach (var dstV in classVehicles)
                        {
                            if (dstV.Id == srcV.Id) continue;
                            var dstStops = vehicleStopsMap[dstV.Id];
                            var newW = dstStops.Sum(s => s.WeightKg) + moving.WeightKg;
                            var newVol = dstStops.Sum(s => s.VolumeM3) + moving.VolumeM3;
                            if (newW > dstV.MaxWeightKg + 1e-6 || newVol > dstV.MaxVolumeM3 + 1e-6)
                            {
                                continue;
                            }

                            var dstOldDist = RouteLoopDistance(depot, dstStops, tortuosityFactor);
                            for (var insPos = 0; insPos <= dstStops.Count; insPos++)
                            {
                                var trial = new List<DeliveryStop>(dstStops);
                                trial.Insert(insPos, moving);
                                var dstNewDist = RouteLoopDistance(depot, trial, tortuosityFactor);
                                var netSaving = (srcOldDist + dstOldDist) - (srcNewDist + dstNewDist);
                                if (netSaving > bestSaving)
                                {
                                    bestSaving = netSaving;
                                    bestDstV = dstV;
                                    bestDstStops = trial;
                                }
                            }
                        }

                        if (bestDstV is not null && bestDstStops is not null)
                        {
                            vehicleStopsMap[srcV.Id] = srcWithout;
                            vehicleStopsMap[bestDstV.Id] = bestDstStops;
                            relocated = true;
                            break;
                        }
                    }

                    if (relocated) break;
                }
            }

            // Intra-route 2-Opt Local Search
            foreach (var v in classVehicles)
            {
                var assigned = vehicleStopsMap[v.Id];
                if (assigned.Count > 1)
                {
                    var (optStops, swaps) = TwoOptOptimizeRoute(
                        depot,
                        assigned,
                        v.CruiseSpeedKmh,
                        dispatchStartMin,
                        tortuosityFactor);
                    vehicleStopsMap[v.Id] = optStops;
                    totalTwoOptSwaps += swaps;
                }
            }
        }

        var routes = vehicles
            .Select(v => BuildVehicleRoute(depot, v, vehicleStopsMap[v.Id], dispatchStartMin, tortuosityFactor))
            .ToList();

        sw.Stop();
        return AssembleSolution(
            "OPTIMIZED_CW_2OPT",
            depot,
            routes,
            unassigned,
            Math.Max(0.05, sw.Elapsed.TotalMilliseconds),
            totalTwoOptSwaps,
            totalSavingsMerges);
    }

    private static bool CanAssignRoutesToVehicles(
        IReadOnlyList<(double WeightKg, double VolumeM3)> demands,
        IReadOnlyList<VehicleSpec> classVehicles)
    {
        if (demands.Count > classVehicles.Count) return false;

        var sortedDemands = demands
            .OrderByDescending(d => d.WeightKg)
            .ThenByDescending(d => d.VolumeM3)
            .ToList();
        var available = classVehicles
            .OrderByDescending(v => v.MaxWeightKg)
            .ThenByDescending(v => v.MaxVolumeM3)
            .ToList();
        var used = new bool[available.Count];

        foreach (var demand in sortedDemands)
        {
            var bestIdx = -1;
            var bestSlack = double.PositiveInfinity;
            for (var i = 0; i < available.Count; i++)
            {
                if (used[i]) continue;
                var v = available[i];
                if (demand.WeightKg <= v.MaxWeightKg + 1e-6 && demand.VolumeM3 <= v.MaxVolumeM3 + 1e-6)
                {
                    var slack = (v.MaxWeightKg - demand.WeightKg) / Math.Max(1.0, v.MaxWeightKg) +
                                (v.MaxVolumeM3 - demand.VolumeM3) / Math.Max(1.0, v.MaxVolumeM3);
                    if (slack < bestSlack)
                    {
                        bestSlack = slack;
                        bestIdx = i;
                    }
                }
            }

            if (bestIdx == -1) return false;
            used[bestIdx] = true;
        }

        return true;
    }

    private static double RouteLoopDistance(
        DepotNode depot,
        IReadOnlyList<DeliveryStop> stops,
        double tortuosityFactor)
    {
        if (stops.Count == 0) return 0.0;
        var dist = GeoMathCalculator.RoadDistanceKm(depot.Position, stops[0].Position, tortuosityFactor);
        for (var i = 0; i < stops.Count - 1; i++)
        {
            dist += GeoMathCalculator.RoadDistanceKm(stops[i].Position, stops[i + 1].Position, tortuosityFactor);
        }

        dist += GeoMathCalculator.RoadDistanceKm(stops[^1].Position, depot.Position, tortuosityFactor);
        return dist;
    }

    private static RouteEvaluation EvaluateStopSequence(
        DepotNode depot,
        IReadOnlyList<DeliveryStop> stops,
        double cruiseSpeedKmh,
        int dispatchStartMin,
        double tortuosityFactor)
    {
        if (stops.Count == 0)
        {
            return new RouteEvaluation(0, 0, [], 0, 0, 0);
        }

        var speed = Math.Max(15.0, cruiseSpeedKmh);
        var currentPos = depot.Position;
        double currentTimeMin = dispatchStartMin;
        var cumulativeDist = 0.0;
        var onTimeCount = 0;
        var lateCount = 0;
        var totalLateness = 0.0;
        var etaEntries = new List<StopEtaEntry>(stops.Count);

        for (var i = 0; i < stops.Count; i++)
        {
            var stop = stops[i];
            var legKm = GeoMathCalculator.RoadDistanceKm(currentPos, stop.Position, tortuosityFactor);
            var travelMin = (legKm / speed) * 60.0;
            cumulativeDist += legKm;
            var rawArrival = currentTimeMin + travelMin;
            var serviceStart = Math.Max(rawArrival, stop.TimeWindowStartMin);
            var lateness = Math.Max(0.0, rawArrival - stop.TimeWindowEndMin);
            var onTime = lateness <= 0.01;

            if (onTime) onTimeCount++;
            else
            {
                lateCount++;
                totalLateness += lateness;
            }

            var departure = serviceStart + stop.ServiceDurationMin;
            etaEntries.Add(new StopEtaEntry(
                StopId: stop.Id,
                Sequence: i + 1,
                ArrivalMin: Math.Round(rawArrival, 1),
                DepartureMin: Math.Round(departure, 1),
                DistanceFromPrevKm: Math.Round(legKm, 2),
                CumulativeDistanceKm: Math.Round(cumulativeDist, 2),
                OnTime: onTime,
                LatenessMin: Math.Round(lateness, 1)));

            currentPos = stop.Position;
            currentTimeMin = departure;
        }

        var returnKm = GeoMathCalculator.RoadDistanceKm(currentPos, depot.Position, tortuosityFactor);
        var returnMin = (returnKm / speed) * 60.0;

        return new RouteEvaluation(
            TotalDistanceKm: cumulativeDist + returnKm,
            TotalDurationMin: currentTimeMin + returnMin - dispatchStartMin,
            EtaEntries: etaEntries,
            OnTimeCount: onTimeCount,
            LateCount: lateCount,
            TotalLatenessMin: totalLateness);
    }

    private static VehicleRouteResult BuildVehicleRoute(
        DepotNode depot,
        VehicleSpec vehicle,
        IReadOnlyList<DeliveryStop> stops,
        int dispatchStartMin,
        double tortuosityFactor)
    {
        var eval = EvaluateStopSequence(depot, stops, vehicle.CruiseSpeedKmh, dispatchStartMin, tortuosityFactor);
        var totalWeight = stops.Sum(s => s.WeightKg);
        var totalVolume = Math.Round(stops.Sum(s => s.VolumeM3), 2);
        var totalDist = Math.Round(eval.TotalDistanceKm, 2);
        var fuelLiters = Math.Round((totalDist * vehicle.FuelLitersPer100Km) / 100.0, 2);
        var co2Kg = Math.Round(fuelLiters * DieselCo2KgPerLiter, 2);
        var costUsd = Math.Round(fuelLiters * DieselUsdPerLiter + totalDist * OperatingUsdPerKm, 2);
        var costVnd = (long)Math.Round(costUsd * UsdToVndRate);

        var polyline = new List<LatLng>();
        if (stops.Count > 0)
        {
            polyline.Add(depot.Position);
            polyline.AddRange(stops.Select(s => s.Position));
            polyline.Add(depot.Position);
        }
        else
        {
            polyline.Add(depot.Position);
        }

        return new VehicleRouteResult(
            VehicleId: vehicle.Id,
            ColdChainClass: vehicle.ColdChainClass,
            StopIds: stops.Select(s => s.Id).ToList(),
            Polyline: polyline,
            TotalDistanceKm: totalDist,
            TotalWeightKg: Math.Round(totalWeight, 1),
            TotalVolumeM3: totalVolume,
            WeightUtilizationPct: vehicle.MaxWeightKg > 0 ? Math.Round((totalWeight / vehicle.MaxWeightKg) * 100.0, 1) : 0,
            VolumeUtilizationPct: vehicle.MaxVolumeM3 > 0 ? Math.Round((totalVolume / vehicle.MaxVolumeM3) * 100.0, 1) : 0,
            TotalDurationMin: Math.Round(eval.TotalDurationMin, 1),
            FuelLiters: fuelLiters,
            Co2Kg: co2Kg,
            CostUsd: costUsd,
            CostVnd: costVnd,
            EtaEntries: eval.EtaEntries,
            OnTimeStopCount: eval.OnTimeCount,
            LateStopCount: eval.LateCount);
    }

    private static VrpSolutionResult AssembleSolution(
        string mode,
        DepotNode depot,
        IReadOnlyList<VehicleRouteResult> routes,
        IReadOnlyList<string> unassigned,
        double computeTimeMs,
        int twoOptSwaps,
        int savingsMerges)
    {
        var totalServed = routes.Sum(r => r.StopIds.Count);
        var totalOnTime = routes.Sum(r => r.OnTimeStopCount);

        return new VrpSolutionResult(
            Mode: mode,
            Depot: depot,
            Routes: routes,
            UnassignedStopIds: unassigned,
            TotalDistanceKm: Math.Round(routes.Sum(r => r.TotalDistanceKm), 2),
            TotalFuelLiters: Math.Round(routes.Sum(r => r.FuelLiters), 2),
            TotalCo2Kg: Math.Round(routes.Sum(r => r.Co2Kg), 2),
            TotalCostUsd: Math.Round(routes.Sum(r => r.CostUsd), 2),
            TotalCostVnd: routes.Sum(r => r.CostVnd),
            ActiveVehicleCount: routes.Count(r => r.StopIds.Count > 0),
            TotalStopsServed: totalServed,
            OnTimePct: totalServed > 0 ? Math.Round((totalOnTime / (double)totalServed) * 100.0, 1) : 100.0,
            ComputeTimeMs: Math.Round(computeTimeMs, 2),
            TwoOptSwaps: twoOptSwaps,
            SavingsMerges: savingsMerges);
    }
}
