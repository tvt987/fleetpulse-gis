using System.Collections.Concurrent;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;

namespace FleetPulse.Api.Services;

/// <summary>
/// Thread-safe in-memory telemetry & optimization state store representing the Redis/TimescaleDB
/// hot-state cache layer for live fleet snapshots and geofence transition history.
/// </summary>
public sealed class FleetStateStore
{
    private readonly ConcurrentDictionary<string, VehicleTelemetrySnapshot> _snapshots =
        new(StringComparer.OrdinalIgnoreCase);
    private readonly ConcurrentQueue<GeofenceTransitionEvent> _geofenceEvents = new();
    private readonly IReadOnlyDictionary<string, VehicleSpec> _fleetSpecs;
    private readonly List<GeofenceZone> _geofences;
    private readonly object _optimizationLock = new();
    private VrpSavingsComparison? _latestSavings;

    public FleetStateStore()
    {
        _fleetSpecs = CorridorSeedData.FleetVehicles.ToDictionary(v => v.Id, StringComparer.OrdinalIgnoreCase);
        _geofences = [.. CorridorSeedData.CorridorGeofences];

        var now = DateTimeOffset.UtcNow;
        foreach (var spec in CorridorSeedData.FleetVehicles)
        {
            var initialPos = CorridorSeedData.SongThanDepot.Position;
            var activeIds = GeoMathCalculator
                .FindActiveGeofences(initialPos, _geofences)
                .Select(z => z.Id)
                .ToList();

            var thermal = ColdChainTelemetryAnalyzer.EvaluateThermal(
                spec.ColdChainClass,
                spec.TargetTempC,
                doorOpen: false,
                compressorFault: false);

            _snapshots[spec.Id] = new VehicleTelemetrySnapshot(
                VehicleId: spec.Id,
                Plate: spec.Plate,
                Driver: spec.Driver,
                ColdChainClass: spec.ColdChainClass,
                Position: initialPos,
                SpeedKmh: 0,
                ReeferTempC: spec.TargetTempC,
                DoorOpen: false,
                CompressorFault: false,
                ThermalStatus: thermal.Status,
                BreachSeverity: thermal.Severity,
                ActiveGeofenceIds: activeIds,
                LastUpdatedUtc: now);
        }

        // Pre-seed initial corridor CVRP savings baseline
        var initialOpt = CvrpSolver.OptimizeAndCompare(
            CorridorSeedData.SongThanDepot,
            CorridorSeedData.FleetVehicles,
            CorridorSeedData.CorridorStops);
        _latestSavings = initialOpt.Savings;
    }

    public IReadOnlyList<GeofenceZone> Geofences => _geofences;

    public void RecordOptimization(RouteOptimizationResponse optimization)
    {
        lock (_optimizationLock)
        {
            _latestSavings = optimization.Savings;
        }
    }

    public TelemetryIngestResponse IngestTelemetry(TelemetryIngestRequest request)
    {
        var timestamp = request.TimestampUtc ?? DateTimeOffset.UtcNow;
        var pos = new LatLng(request.Lat, request.Lng);

        _fleetSpecs.TryGetValue(request.VehicleId, out var knownSpec);
        var plate = !string.IsNullOrWhiteSpace(request.Plate)
            ? request.Plate.Trim()
            : knownSpec?.Plate ?? request.VehicleId;
        var driver = knownSpec?.Driver ?? "Assigned Contractor";

        var prevGeofenceIds = _snapshots.TryGetValue(request.VehicleId, out var prev)
            ? prev.ActiveGeofenceIds
            : [];

        var activeZones = GeoMathCalculator.FindActiveGeofences(pos, _geofences);
        var activeIds = activeZones.Select(z => z.Id).ToList();

        var transitions = ColdChainTelemetryAnalyzer.ComputeGeofenceTransitions(
            vehicleId: request.VehicleId,
            plate: plate,
            position: pos,
            previousGeofenceIds: prevGeofenceIds,
            currentActiveZones: activeZones,
            allZones: _geofences,
            timestampUtc: timestamp);

        foreach (var evt in transitions)
        {
            _geofenceEvents.Enqueue(evt);
            while (_geofenceEvents.Count > 200)
            {
                _geofenceEvents.TryDequeue(out _);
            }
        }

        var thermal = ColdChainTelemetryAnalyzer.EvaluateThermal(
            request.ColdChainClass,
            request.ReeferTempC,
            request.DoorOpen,
            request.CompressorFault);

        _snapshots[request.VehicleId] = new VehicleTelemetrySnapshot(
            VehicleId: request.VehicleId,
            Plate: plate,
            Driver: driver,
            ColdChainClass: request.ColdChainClass,
            Position: pos,
            SpeedKmh: Math.Round(Math.Max(0, request.SpeedKmh), 1),
            ReeferTempC: Math.Round(request.ReeferTempC, 2),
            DoorOpen: request.DoorOpen,
            CompressorFault: request.CompressorFault,
            ThermalStatus: thermal.Status,
            BreachSeverity: thermal.Severity,
            ActiveGeofenceIds: activeIds,
            LastUpdatedUtc: timestamp);

        return new TelemetryIngestResponse(
            VehicleId: request.VehicleId,
            Plate: plate,
            Position: pos,
            ActiveGeofenceIds: activeIds,
            GeofenceEvents: transitions,
            Thermal: thermal,
            IngestedAtUtc: timestamp);
    }

    public FleetSummaryResponse GetSummary()
    {
        var vehicles = _snapshots.Values
            .OrderBy(v => v.VehicleId, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var recentEvents = _geofenceEvents
            .Reverse()
            .Take(20)
            .ToList();

        VrpSavingsComparison? savings;
        lock (_optimizationLock)
        {
            savings = _latestSavings;
        }

        return new FleetSummaryResponse(
            Corridor: "Ho Chi Minh City - Binh Duong - Dong Nai",
            DepotCode: CorridorSeedData.SongThanDepot.Code,
            TotalVehicles: vehicles.Count,
            ReportingVehicles: vehicles.Count,
            NominalColdChainCount: vehicles.Count(v => v.ThermalStatus == ThermalComplianceStatus.Nominal),
            WarningColdChainCount: vehicles.Count(v => v.ThermalStatus == ThermalComplianceStatus.Warning),
            BreachColdChainCount: vehicles.Count(v => v.ThermalStatus == ThermalComplianceStatus.Breach),
            TotalGeofences: _geofences.Count,
            TotalGeofenceEventsLogged: _geofenceEvents.Count,
            LatestDistanceSavedKm: savings?.DistanceSavedKm,
            LatestDistanceSavedPct: savings?.DistanceSavedPct,
            LatestCo2SavedKg: savings?.Co2SavedKg,
            Vehicles: vehicles,
            RecentGeofenceEvents: recentEvents,
            GeneratedAtUtc: DateTimeOffset.UtcNow);
    }
}
