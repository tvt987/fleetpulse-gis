using FleetPulse.Api.Services;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;
using Xunit;

namespace FleetPulse.Api.Tests;

public sealed class CvrpSolverTests
{
    [Fact]
    public void OptimizeAndCompare_StrictlyBeatsBaselineFifoByAtLeast22Percent()
    {
        var response = CvrpSolver.OptimizeAndCompare(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);

        Assert.Empty(response.BaselineFifo.UnassignedStopIds);
        Assert.Empty(response.OptimizedCvrp.UnassignedStopIds);
        Assert.Equal(CorridorSeedData.CorridorStops.Count, response.OptimizedCvrp.TotalStopsServed);

        Assert.True(response.OptimizedCvrp.TotalDistanceKm < response.BaselineFifo.TotalDistanceKm);
        Assert.True(response.Savings.DistanceSavedKm > 60.0);
        Assert.True(response.Savings.DistanceSavedPct >= 22.0);
        Assert.True(response.Savings.FuelSavedLiters > 0);
        Assert.True(response.Savings.Co2SavedKg > 0);
        Assert.True(response.Savings.CostSavedUsd > 0);
        Assert.True(response.Savings.CostSavedVnd > 0);
        Assert.True(response.OptimizedCvrp.SavingsMerges > 0);
    }

    [Fact]
    public void SolveClarkeWright2Opt_NeverViolatesWeightOrVolumeCapacity()
    {
        var vehicleMap = CorridorSeedData.FleetVehicles.ToDictionary(v => v.Id);
        var response = CvrpSolver.OptimizeAndCompare(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);

        foreach (var solution in new[] { response.BaselineFifo, response.OptimizedCvrp })
        {
            foreach (var route in solution.Routes)
            {
                var spec = vehicleMap[route.VehicleId];
                Assert.True(route.TotalWeightKg <= spec.MaxWeightKg + 1e-6);
                Assert.True(route.TotalVolumeM3 <= spec.MaxVolumeM3 + 1e-6);
                Assert.True(route.WeightUtilizationPct <= 100.01);
                Assert.True(route.VolumeUtilizationPct <= 100.01);
            }
        }
    }

    [Fact]
    public void SolveClarkeWright2Opt_StrictlyEnforcesColdChainClassCompatibility()
    {
        var stopMap = CorridorSeedData.CorridorStops.ToDictionary(s => s.Id);
        var optimized = CvrpSolver.SolveClarkeWright2Opt(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);

        foreach (var route in optimized.Routes)
        {
            foreach (var stopId in route.StopIds)
            {
                Assert.Equal(route.ColdChainClass, stopMap[stopId].ColdChainClass);
            }
        }
    }

    [Fact]
    public void SolveClarkeWright2Opt_IsDeterministicAndServesEveryStopExactlyOnce()
    {
        var run1 = CvrpSolver.SolveClarkeWright2Opt(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);
        var run2 = CvrpSolver.SolveClarkeWright2Opt(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);

        Assert.Equal(run1.TotalDistanceKm, run2.TotalDistanceKm);
        Assert.Equal(run1.TotalCo2Kg, run2.TotalCo2Kg);

        var allServed = run1.Routes.SelectMany(r => r.StopIds).ToList();
        Assert.Equal(CorridorSeedData.CorridorStops.Count, allServed.Count);
        Assert.Equal(CorridorSeedData.CorridorStops.Count, allServed.Distinct().Count());
    }

    [Fact]
    public void TwoOptOptimizeRoute_UncrossesDeliberateFigureEightLoop()
    {
        var depot = new DepotNode("D0", "D0", "Depot", new LatLng(10.80, 106.70));
        var crossedStops = new List<DeliveryStop>
        {
            new("S1", "S1", "North-West", "NW", new(10.85, 106.65), ColdChainClass.Frozen, 200, 1.0, 480, 900, 5),
            new("S2", "S2", "South-East", "SE", new(10.75, 106.75), ColdChainClass.Frozen, 200, 1.0, 480, 900, 5),
            new("S3", "S3", "North-East", "NE", new(10.85, 106.75), ColdChainClass.Frozen, 200, 1.0, 480, 900, 5),
            new("S4", "S4", "South-West", "SW", new(10.75, 106.65), ColdChainClass.Frozen, 200, 1.0, 480, 900, 5),
        };

        var beforeDist = LoopDist(depot, crossedStops);
        var (optStops, swaps) = CvrpSolver.TwoOptOptimizeRoute(depot, crossedStops, 48.0);
        var afterDist = LoopDist(depot, optStops);

        Assert.True(swaps > 0);
        Assert.True(afterDist < beforeDist);
    }

    [Fact]
    public void SolveClarkeWright2Opt_MarksOverweightOrIncompatibleStopAsUnassigned()
    {
        var overweight = new DeliveryStop(
            "STOP-OVER", "OVR-01", "Overweight Bulk", "Binh Duong",
            new LatLng(10.91, 106.75), ColdChainClass.Frozen, 99999, 10, 480, 900, 10);

        var result = CvrpSolver.SolveClarkeWright2Opt(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            [.. CorridorSeedData.CorridorStops, overweight]);

        Assert.Contains("STOP-OVER", result.UnassignedStopIds);
        Assert.Equal(CorridorSeedData.CorridorStops.Count, result.TotalStopsServed);
    }

    private static double LoopDist(DepotNode depot, IReadOnlyList<DeliveryStop> stops)
    {
        var d = GeoMathCalculator.RoadDistanceKm(depot.Position, stops[0].Position);
        for (var i = 0; i < stops.Count - 1; i++)
        {
            d += GeoMathCalculator.RoadDistanceKm(stops[i].Position, stops[i + 1].Position);
        }

        d += GeoMathCalculator.RoadDistanceKm(stops[^1].Position, depot.Position);
        return d;
    }
}
