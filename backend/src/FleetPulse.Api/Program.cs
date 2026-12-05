using System.Text.Json;
using System.Text.Json.Serialization;
using FleetPulse.Api.Services;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

builder.Services.AddSingleton<FleetStateStore>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("FleetPulseCors", policy =>
    {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();
app.UseCors("FleetPulseCors");

app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "FleetPulse.Api",
    version = "4.0.0",
    runtime = $".NET {Environment.Version.Major}.{Environment.Version.Minor}",
    timestampUtc = DateTimeOffset.UtcNow,
}));

app.MapPost("/api/v1/routes/optimize", (RouteOptimizationRequest? request, FleetStateStore store) =>
{
    if (request is null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["request"] = ["Request payload is required."],
        });
    }

    var errors = new Dictionary<string, string[]>();
    if (request.Depot is null)
    {
        errors["depot"] = ["Depot definition is required."];
    }

    if (request.Vehicles is null || request.Vehicles.Count == 0)
    {
        errors["vehicles"] = ["At least one vehicle specification is required."];
    }

    if (request.Stops is null || request.Stops.Count == 0)
    {
        errors["stops"] = ["At least one delivery stop is required."];
    }

    if (request.TortuosityFactor <= 0)
    {
        errors["tortuosityFactor"] = ["Tortuosity factor must be strictly positive."];
    }

    if (errors.Count > 0)
    {
        return Results.ValidationProblem(errors);
    }

    var result = CvrpSolver.OptimizeAndCompare(
        request.Depot!,
        request.Vehicles!,
        request.Stops!,
        request.DispatchStartMin,
        request.TortuosityFactor);

    store.RecordOptimization(result);
    return Results.Ok(result);
});

app.MapPost("/api/v1/telemetry/ingest", (TelemetryIngestRequest? request, FleetStateStore store) =>
{
    if (request is null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["request"] = ["Telemetry payload is required."],
        });
    }

    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(request.VehicleId))
    {
        errors["vehicleId"] = ["VehicleId is required."];
    }

    if (request.Lat is < -90 or > 90)
    {
        errors["lat"] = ["Latitude must be between -90 and 90 degrees."];
    }

    if (request.Lng is < -180 or > 180)
    {
        errors["lng"] = ["Longitude must be between -180 and 180 degrees."];
    }

    if (request.ReeferTempC is < -60 or > 80)
    {
        errors["reeferTempC"] = ["Reefer temperature reading is outside physical sensor bounds [-60, 80]C."];
    }

    if (errors.Count > 0)
    {
        return Results.ValidationProblem(errors);
    }

    var response = store.IngestTelemetry(request);
    return Results.Ok(response);
});

app.MapGet("/api/v1/fleet/summary", (FleetStateStore store) =>
    Results.Ok(store.GetSummary()));

app.MapPost("/api/v1/coldchain/thermal-simulate", (ColdChainThermalSimulateRequest? request) =>
{
    if (request is null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["request"] = ["Thermal simulation request payload is required."],
        });
    }

    var errors = new Dictionary<string, string[]>();
    if (request.AmbientTempC is < -20 or > 65)
    {
        errors["ambientTempC"] = ["Ambient temperature must be between -20 and 65 degrees C."];
    }

    if (request.DoorOpenMinPerStop is < 0 or > 30)
    {
        errors["doorOpenMinPerStop"] = ["Door-open dwell duration must be between 0 and 30 minutes."];
    }

    if (request.StopCount is < 0 or > 24)
    {
        errors["stopCount"] = ["StopCount must be between 0 and 24."];
    }

    if (request.ShiftDurationMin is < 60 or > 1440)
    {
        errors["shiftDurationMin"] = ["ShiftDurationMin must be between 60 and 1440 minutes."];
    }

    if (request.StepMin is < 1 or > 30)
    {
        errors["stepMin"] = ["StepMin must be between 1 and 30 minutes."];
    }

    if (request.CargoValueVnd is <= 0)
    {
        errors["cargoValueVnd"] = ["CargoValueVnd must be strictly positive when supplied."];
    }

    if (request.VehiclePosition is { } pos && (pos.Lat is < -90 or > 90 || pos.Lng is < -180 or > 180))
    {
        errors["vehiclePosition"] = ["VehiclePosition must contain valid WGS84 latitude [-90,90] and longitude [-180,180]."];
    }

    if (errors.Count > 0)
    {
        return Results.ValidationProblem(errors);
    }

    var simulation = ColdChainThermalSimulator.Simulate(request);
    return Results.Ok(simulation);
});

app.MapPost("/api/v1/fleet/electrification-roi", (FleetElectrificationRoiRequest? request) =>
{
    if (request is null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["request"] = ["Electrification ROI request payload is required."],
        });
    }

    var errors = new Dictionary<string, string[]>();
    if (request.FleetSize is < 1 or > 500)
    {
        errors["fleetSize"] = ["FleetSize must be between 1 and 500 vans."];
    }

    if (request.DailyKmPerVan is < 10 or > 1000)
    {
        errors["dailyKmPerVan"] = ["DailyKmPerVan must be between 10 and 1000 km."];
    }

    if (request.OperatingDaysPerYear is < 100 or > 365)
    {
        errors["operatingDaysPerYear"] = ["OperatingDaysPerYear must be between 100 and 365."];
    }

    if (request.DieselPriceVndPerLiter is < 5_000 or > 100_000)
    {
        errors["dieselPriceVndPerLiter"] = ["DieselPriceVndPerLiter must be between 5,000 and 100,000 VND."];
    }

    if (request.EvnTariffVndPerKwh is < 500 or > 20_000)
    {
        errors["evnTariffVndPerKwh"] = ["EvnTariffVndPerKwh must be between 500 and 20,000 VND."];
    }

    if (request.UrbanRegenBonusPct is < 0 or > 40)
    {
        errors["urbanRegenBonusPct"] = ["UrbanRegenBonusPct must be between 0% and 40%."];
    }

    if (request.DieselCapexVndPerVan <= 0 || request.EvCapexVndPerVan <= 0)
    {
        errors["capex"] = ["Vehicle CapEx values must be strictly positive."];
    }

    if (request.VnGridEmissionFactorKgPerKwh is < 0 or > 2.0)
    {
        errors["vnGridEmissionFactorKgPerKwh"] = ["VnGridEmissionFactorKgPerKwh must be between 0 and 2.0 kg CO2e/kWh."];
    }

    if (errors.Count > 0)
    {
        return Results.ValidationProblem(errors);
    }

    var roi = FleetElectrificationAnalyzer.Evaluate(request);
    return Results.Ok(roi);
});

app.MapPost("/api/v1/urban/reroute", (UrbanRerouteRequest? request) =>
{
    if (request is null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["request"] = ["Urban reroute request payload is required."],
        });
    }

    if (string.IsNullOrWhiteSpace(request.StartNodeId) || string.IsNullOrWhiteSpace(request.GoalNodeId))
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["nodes"] = ["Both StartNodeId and GoalNodeId are required."],
        });
    }

    var (nodes, edges) = UrbanHazardRouter.BuildUrbanRoadNetwork();
    var response = UrbanHazardRouter.FindHazardAwarePath(
        nodes,
        edges,
        request.StartNodeId,
        request.GoalNodeId,
        request.Hazards ?? []);
    return Results.Ok(response);
});

app.Run();

public partial class Program;
