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
    version = "2.0.0",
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

app.Run();

public partial class Program;
