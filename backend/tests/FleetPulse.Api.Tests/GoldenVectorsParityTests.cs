using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FleetPulse.Api.Services;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace FleetPulse.Api.Tests;

public sealed class GoldenVectorsParityTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public GoldenVectorsParityTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    private static JsonDocument LoadGoldenVectors()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            var candidate = Path.Combine(dir.FullName, "tests", "golden_vectors.json");
            if (File.Exists(candidate))
            {
                return JsonDocument.Parse(File.ReadAllText(candidate));
            }

            dir = dir.Parent;
        }

        throw new FileNotFoundException("Could not locate shared tests/golden_vectors.json from test output directory.");
    }

    [Fact]
    public void CvrpSolver_MatchesGoldenVectors_AndConserves24StopCapacities()
    {
        using var doc = LoadGoldenVectors();
        var gv = doc.RootElement.GetProperty("cvrp");

        var res = CvrpSolver.OptimizeAndCompare(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops,
            gv.GetProperty("dispatchStartMin").GetInt32(),
            gv.GetProperty("tortuosityFactor").GetDouble());

        var tol = gv.GetProperty("toleranceKm").GetDouble();
        Assert.True(res.OptimizedCvrp.TotalDistanceKm <= res.BaselineFifo.TotalDistanceKm);
        Assert.InRange(Math.Abs(res.BaselineFifo.TotalDistanceKm - gv.GetProperty("expectedFifoDistKm").GetDouble()), 0, tol);
        Assert.InRange(Math.Abs(res.OptimizedCvrp.TotalDistanceKm - gv.GetProperty("expectedOptDistKm").GetDouble()), 0, tol);
        Assert.InRange(Math.Abs(res.Savings.DistanceSavedKm - gv.GetProperty("expectedDistanceSavedKm").GetDouble()), 0, tol);
        Assert.Equal(gv.GetProperty("expectedTotalStops").GetInt32(), res.OptimizedCvrp.TotalStopsServed);
        Assert.Empty(res.OptimizedCvrp.UnassignedStopIds);

        var specMap = CorridorSeedData.FleetVehicles.ToDictionary(v => v.Id, StringComparer.Ordinal);
        var totalWeight = 0.0;
        var totalVolume = 0.0;
        foreach (var route in res.OptimizedCvrp.Routes)
        {
            var spec = specMap[route.VehicleId];
            Assert.True(route.TotalWeightKg <= spec.MaxWeightKg + 1e-6);
            Assert.True(route.TotalVolumeM3 <= spec.MaxVolumeM3 + 1e-6);
            totalWeight += route.TotalWeightKg;
            totalVolume += route.TotalVolumeM3;
        }

        Assert.Equal(gv.GetProperty("expectedTotalWeightKg").GetDouble(), totalWeight, precision: 1);
        Assert.Equal(gv.GetProperty("expectedTotalVolumeM3").GetDouble(), totalVolume, precision: 1);
    }

    [Fact]
    public void UrbanHazardRouter_EnforcesZeroFloodedEdgeTraversal_AcrossAllGoldenScenarios()
    {
        using var doc = LoadGoldenVectors();
        var scenarios = doc.RootElement.GetProperty("astarFloodAvoidance");
        var (nodes, edges) = UrbanHazardRouter.BuildUrbanRoadNetwork();

        foreach (var sc in scenarios.EnumerateArray())
        {
            var start = sc.GetProperty("startNodeId").GetString()!;
            var goal = sc.GetProperty("goalNodeId").GetString()!;
            var hazards = sc.GetProperty("hazards").EnumerateArray().Select(h => new UrbanHazardZone(
                Id: h.GetProperty("id").GetString()!,
                Kind: h.GetProperty("kind").GetString() == "FLOOD_ZONE" ? UrbanHazardKind.FloodZone : UrbanHazardKind.TrafficJam,
                X: h.GetProperty("x").GetDouble(),
                Z: h.GetProperty("z").GetDouble(),
                RadiusUnits: h.GetProperty("radiusUnits").GetDouble(),
                PenaltyFactor: h.GetProperty("penaltyFactor").GetDouble())).ToList();

            var result = UrbanHazardRouter.FindHazardAwarePath(nodes, edges, start, goal, hazards);
            var expectedNodes = sc.GetProperty("expectedNodeIds").EnumerateArray().Select(x => x.GetString()!).ToList();

            Assert.Equal(0, result.FloodedEdgesTraversed);
            Assert.Equal(0, UrbanHazardRouter.CountFloodedEdgesOnPath(nodes, result.NodeIds, hazards));
            Assert.Equal(expectedNodes, result.NodeIds);
            Assert.Equal(sc.GetProperty("expectedDistanceKm").GetDouble(), result.DistanceKm, precision: 2);
        }
    }

    [Fact]
    public void NewtonColdChain_MatchesClosedFormMinus15BreachTimestamp_AndShiftOde()
    {
        using var doc = LoadGoldenVectors();
        var gv = doc.RootElement.GetProperty("newtonColdChain");

        var t0 = gv.GetProperty("t0C").GetDouble();
        var tamb = gv.GetProperty("ambientTempC").GetDouble();
        var k = gv.GetProperty("kPerMin").GetDouble();
        var tol = gv.GetProperty("tolerance").GetDouble();

        var tBreach15 = ColdChainThermalSimulator.ComputeNewtonBreachTimeMin(
            t0, tamb, gv.GetProperty("breachThresholdMinus15C").GetDouble(), k);
        var tBreach12 = ColdChainThermalSimulator.ComputeNewtonBreachTimeMin(
            t0, tamb, gv.GetProperty("criticalThresholdMinus12C").GetDouble(), k);
        var tempAt30 = ColdChainThermalSimulator.ComputeNewtonCoolingTempC(
            t0, tamb, k, gv.GetProperty("probeElapsedMin").GetDouble());

        Assert.NotNull(tBreach15);
        Assert.InRange(Math.Abs(tBreach15!.Value - gv.GetProperty("expectedBreachMinus15Min").GetDouble()), 0, tol);
        Assert.NotNull(tBreach12);
        Assert.InRange(Math.Abs(tBreach12!.Value - gv.GetProperty("expectedBreachMinus12Min").GetDouble()), 0, tol);
        Assert.InRange(Math.Abs(tempAt30 - gv.GetProperty("expectedTempAt30MinC").GetDouble()), 0, tol);

        var simSpec = gv.GetProperty("shiftFaultSimulation");
        var simRes = ColdChainThermalSimulator.Simulate(new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.FrozenPharmaSeafood,
            AmbientTempC: simSpec.GetProperty("ambientTempC").GetDouble(),
            DoorOpenMinPerStop: simSpec.GetProperty("doorOpenMinPerStop").GetDouble(),
            StopCount: simSpec.GetProperty("stopCount").GetInt32(),
            FaultMode: ThermalFaultMode.ReeferFault,
            FaultStartMin: simSpec.GetProperty("faultStartMin").GetInt32(),
            ShiftDurationMin: simSpec.GetProperty("shiftDurationMin").GetInt32(),
            StepMin: simSpec.GetProperty("stepMin").GetInt32(),
            EmergencyReroute: false));

        Assert.Equal(simSpec.GetProperty("expectedMktC").GetDouble(), simRes.MeanKineticTempC, precision: 2);
        Assert.Equal(simSpec.GetProperty("expectedPeakTempC").GetDouble(), simRes.PeakTempC, precision: 2);
        Assert.Equal(simSpec.GetProperty("expectedTimeToBreachMin").GetInt32(), simRes.TimeToBreachMin);
        Assert.Equal(simSpec.GetProperty("expectedCriticalBreachMinutes").GetInt32(), simRes.CriticalBreachMinutes);
    }

    [Fact]
    public void EvElectrification_MatchesGoldenVectorParity()
    {
        using var doc = LoadGoldenVectors();
        var gv = doc.RootElement.GetProperty("evElectrification");

        var roi = FleetElectrificationAnalyzer.Evaluate(new FleetElectrificationRoiRequest(
            FleetSize: gv.GetProperty("fleetSize").GetInt32(),
            DailyKmPerVan: gv.GetProperty("dailyKmPerVan").GetDouble(),
            OperatingDaysPerYear: gv.GetProperty("operatingDaysPerYear").GetInt32()));

        Assert.Equal(gv.GetProperty("expectedAnnualFleetKm").GetInt64(), roi.AnnualFleetKm);
        Assert.Equal(gv.GetProperty("expectedAnnualScope1Co2Tonnes").GetDouble(), roi.AnnualScope1DieselCo2eTonnes, precision: 2);
        Assert.Equal(gv.GetProperty("expectedAnnualScope2Co2Tonnes").GetDouble(), roi.AnnualScope2EvGridCo2eTonnes, precision: 2);
        Assert.Equal(gv.GetProperty("expectedBreakevenMonth").GetInt32(), roi.BreakevenMonth);
        Assert.Equal(gv.GetProperty("expectedFiveYearNetTcoSavingsVnd").GetInt64(), roi.FiveYearNetTcoSavingsVnd);
    }

    [Fact]
    public async Task UrbanRerouteEndpoint_ReturnsZeroFloodedEdgesOverHttp()
    {
        var client = _factory.CreateClient();
        var payload = new UrbanRerouteRequest(
            StartNodeId: "N_2_4",
            GoalNodeId: "N_4_2",
            Hazards: [new UrbanHazardZone("API-FLD-1", UrbanHazardKind.FloodZone, 0, 0, 8.0, 24.0)]);

        var response = await client.PostAsJsonAsync("/api/v1/urban/reroute", payload);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<UrbanRerouteResponse>();
        Assert.NotNull(body);
        Assert.Equal(0, body!.FloodedEdgesTraversed);
        Assert.DoesNotContain("N_3_3", body.NodeIds);
    }
}
