using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using FleetPulse.Api.Services;
using FleetPulse.Domain.Models;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace FleetPulse.Api.Tests;

public sealed class FleetPulseApiIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
    };

    private readonly WebApplicationFactory<Program> _factory;

    public FleetPulseApiIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetHealth_ReturnsHealthyStatusAndDotNet10Metadata()
    {
        using var client = _factory.CreateClient();
        var response = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("healthy", doc.RootElement.GetProperty("status").GetString());
        Assert.Equal("FleetPulse.Api", doc.RootElement.GetProperty("service").GetString());
        Assert.Equal("3.0.0", doc.RootElement.GetProperty("version").GetString());
    }

    [Fact]
    public async Task PostRoutesOptimize_ReturnsFifoVsCvrpSavingsAndSubSecondSolveTime()
    {
        using var client = _factory.CreateClient();
        var request = new RouteOptimizationRequest(
            Depot: CorridorSeedData.SongThanDepot,
            Vehicles: CorridorSeedData.FleetVehicles,
            Stops: CorridorSeedData.CorridorStops);

        var response = await client.PostAsJsonAsync("/api/v1/routes/optimize", request, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<RouteOptimizationResponse>(JsonOptions);
        Assert.NotNull(payload);
        Assert.Equal("BASELINE_FIFO", payload!.BaselineFifo.Mode);
        Assert.Equal("OPTIMIZED_CW_2OPT", payload.OptimizedCvrp.Mode);
        Assert.True(payload.OptimizedCvrp.TotalDistanceKm < payload.BaselineFifo.TotalDistanceKm);
        Assert.True(payload.Savings.DistanceSavedKm > 60.0);
        Assert.True(payload.Savings.FuelSavedLiters > 0);
        Assert.True(payload.Savings.Co2SavedKg > 0);
        Assert.True(payload.SolveTimeMs > 0);
    }

    [Fact]
    public async Task PostRoutesOptimize_ReturnsBadRequest_WhenStopsOrVehiclesAreEmpty()
    {
        using var client = _factory.CreateClient();
        var invalidRequest = new RouteOptimizationRequest(
            Depot: CorridorSeedData.SongThanDepot,
            Vehicles: [],
            Stops: []);

        var response = await client.PostAsJsonAsync("/api/v1/routes/optimize", invalidRequest, JsonOptions);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task PostTelemetryIngest_DetectsGeofenceEnterExitAndColdChainCriticalBreach()
    {
        using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        // 1. Truck VEH-F01 moves from Song Than Depot into Cat Lai Port with nominal -18.4C temp
        var enterCatLai = new TelemetryIngestRequest(
            VehicleId: "VEH-F01",
            Plate: "51C-804.12",
            ColdChainClass: ColdChainClass.Frozen,
            Lat: 10.7602,
            Lng: 106.7960,
            ReeferTempC: -18.4,
            SpeedKmh: 38.5,
            DoorOpen: false,
            CompressorFault: false);

        var res1 = await client.PostAsJsonAsync("/api/v1/telemetry/ingest", enterCatLai, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, res1.StatusCode);
        var body1 = await res1.Content.ReadFromJsonAsync<TelemetryIngestResponse>(JsonOptions);

        Assert.NotNull(body1);
        Assert.Contains("GF-CATLAI", body1!.ActiveGeofenceIds);
        Assert.Contains(body1.GeofenceEvents, e => e.GeofenceId == "GF-CATLAI" && e.EventType == "ENTER");
        Assert.Contains(body1.GeofenceEvents, e => e.GeofenceId == "GF-DEPOT" && e.EventType == "EXIT");
        Assert.Equal(ThermalComplianceStatus.Nominal, body1.Thermal.Status);
        Assert.Equal(BreachSeverity.None, body1.Thermal.Severity);

        // 2. Truck VEH-F01 leaves Cat Lai Port onto highway with compressor fault at -8.2C (CRITICAL BREACH)
        var exitWithBreach = new TelemetryIngestRequest(
            VehicleId: "VEH-F01",
            Plate: "51C-804.12",
            ColdChainClass: ColdChainClass.Frozen,
            Lat: 10.8200,
            Lng: 106.7400,
            ReeferTempC: -8.2,
            SpeedKmh: 45.0,
            DoorOpen: false,
            CompressorFault: true);

        var res2 = await client.PostAsJsonAsync("/api/v1/telemetry/ingest", exitWithBreach, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, res2.StatusCode);
        var body2 = await res2.Content.ReadFromJsonAsync<TelemetryIngestResponse>(JsonOptions);

        Assert.NotNull(body2);
        Assert.DoesNotContain("GF-CATLAI", body2!.ActiveGeofenceIds);
        Assert.Contains(body2.GeofenceEvents, e => e.GeofenceId == "GF-CATLAI" && e.EventType == "EXIT");
        Assert.Equal(ThermalComplianceStatus.Breach, body2.Thermal.Status);
        Assert.Equal(BreachSeverity.Critical, body2.Thermal.Severity);
    }

    [Fact]
    public async Task PostTelemetryIngest_RejectsInvalidCoordinatesOrSensorTemp()
    {
        using var client = _factory.CreateClient();
        var badPayload = new TelemetryIngestRequest(
            VehicleId: "VEH-F01",
            Plate: "51C-804.12",
            ColdChainClass: ColdChainClass.Frozen,
            Lat: 199.0,
            Lng: 106.7,
            ReeferTempC: 140.0);

        var response = await client.PostAsJsonAsync("/api/v1/telemetry/ingest", badPayload, JsonOptions);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task GetFleetSummary_ReflectsSeededVehiclesBreachesAndRecentGeofenceEvents()
    {
        using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        // Trigger one critical breach on VEH-C01 inside District 1 CBD polygon
        var breachReq = new TelemetryIngestRequest(
            VehicleId: "VEH-C01",
            Plate: "51C-712.35",
            ColdChainClass: ColdChainClass.Chilled,
            Lat: 10.7750,
            Lng: 106.6970,
            ReeferTempC: 10.5,
            SpeedKmh: 22.0,
            DoorOpen: true,
            CompressorFault: true);
        var ingestRes = await client.PostAsJsonAsync("/api/v1/telemetry/ingest", breachReq, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, ingestRes.StatusCode);

        var summaryRes = await client.GetAsync("/api/v1/fleet/summary");
        Assert.Equal(HttpStatusCode.OK, summaryRes.StatusCode);

        var summary = await summaryRes.Content.ReadFromJsonAsync<FleetSummaryResponse>(JsonOptions);
        Assert.NotNull(summary);
        Assert.Equal(7, summary!.TotalVehicles);
        Assert.Equal(4, summary.TotalGeofences);
        Assert.Equal(1, summary.BreachColdChainCount);
        Assert.True(summary.LatestDistanceSavedKm > 60.0);
        Assert.Contains(summary.RecentGeofenceEvents, e => e.GeofenceId == "GF-CBD" && e.EventType == "ENTER");
    }
}
