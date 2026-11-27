namespace FleetPulse.Domain.Models;

public sealed record LatLng(double Lat, double Lng);

public enum ColdChainClass
{
    Frozen,
    Chilled,
    Ambient,
}

public enum GeofenceGeometryType
{
    Circle,
    Polygon,
}

public enum ThermalComplianceStatus
{
    Nominal,
    Warning,
    Breach,
}

public enum BreachSeverity
{
    None,
    Warning,
    Critical,
}

public sealed record DepotNode(
    string Id,
    string Code,
    string Name,
    LatLng Position);

public sealed record VehicleSpec(
    string Id,
    string Plate,
    string Driver,
    ColdChainClass ColdChainClass,
    double MaxWeightKg,
    double MaxVolumeM3,
    double CruiseSpeedKmh,
    double FuelLitersPer100Km,
    double TargetTempC);

public sealed record DeliveryStop(
    string Id,
    string Code,
    string CustomerName,
    string District,
    LatLng Position,
    ColdChainClass ColdChainClass,
    double WeightKg,
    double VolumeM3,
    int TimeWindowStartMin,
    int TimeWindowEndMin,
    int ServiceDurationMin);

public sealed record GeofenceZone(
    string Id,
    string Code,
    string Name,
    string Kind,
    GeofenceGeometryType GeometryType,
    LatLng? Center,
    double RadiusKm,
    IReadOnlyList<LatLng>? Vertices);

public sealed record GeofenceTransitionEvent(
    string EventId,
    string VehicleId,
    string Plate,
    string GeofenceId,
    string GeofenceCode,
    string GeofenceName,
    string EventType,
    LatLng Position,
    double DistanceToCenterKm,
    double RadiusKm,
    DateTimeOffset TimestampUtc);

public sealed record StopEtaEntry(
    string StopId,
    int Sequence,
    double ArrivalMin,
    double DepartureMin,
    double DistanceFromPrevKm,
    double CumulativeDistanceKm,
    bool OnTime,
    double LatenessMin);

public sealed record VehicleRouteResult(
    string VehicleId,
    ColdChainClass ColdChainClass,
    IReadOnlyList<string> StopIds,
    IReadOnlyList<LatLng> Polyline,
    double TotalDistanceKm,
    double TotalWeightKg,
    double TotalVolumeM3,
    double WeightUtilizationPct,
    double VolumeUtilizationPct,
    double TotalDurationMin,
    double FuelLiters,
    double Co2Kg,
    double CostUsd,
    long CostVnd,
    IReadOnlyList<StopEtaEntry> EtaEntries,
    int OnTimeStopCount,
    int LateStopCount);

public sealed record VrpSolutionResult(
    string Mode,
    DepotNode Depot,
    IReadOnlyList<VehicleRouteResult> Routes,
    IReadOnlyList<string> UnassignedStopIds,
    double TotalDistanceKm,
    double TotalFuelLiters,
    double TotalCo2Kg,
    double TotalCostUsd,
    long TotalCostVnd,
    int ActiveVehicleCount,
    int TotalStopsServed,
    double OnTimePct,
    double ComputeTimeMs,
    int TwoOptSwaps,
    int SavingsMerges);

public sealed record VrpSavingsComparison(
    double DistanceSavedKm,
    double DistanceSavedPct,
    double FuelSavedLiters,
    double Co2SavedKg,
    double CostSavedUsd,
    long CostSavedVnd);

public sealed record RouteOptimizationRequest(
    DepotNode Depot,
    IReadOnlyList<VehicleSpec> Vehicles,
    IReadOnlyList<DeliveryStop> Stops,
    int DispatchStartMin = 480,
    double TortuosityFactor = 1.28);

public sealed record RouteOptimizationResponse(
    VrpSolutionResult BaselineFifo,
    VrpSolutionResult OptimizedCvrp,
    VrpSavingsComparison Savings,
    double SolveTimeMs);

public sealed record ThermalThresholds(
    double SetpointC,
    double MinOptimalC,
    double MaxOptimalC,
    double WarningHighC,
    double CriticalHighC,
    double WarningLowC,
    double CriticalLowC);

public sealed record ThermalAssessment(
    ColdChainClass ColdChainClass,
    double CurrentTempC,
    ThermalComplianceStatus Status,
    BreachSeverity Severity,
    double ThresholdC,
    double EstimatedDriftPerMinC,
    double ProjectedTempIn15MinC,
    string AlertMessage);

public sealed record TelemetryIngestRequest(
    string VehicleId,
    string? Plate,
    ColdChainClass ColdChainClass,
    double Lat,
    double Lng,
    double ReeferTempC,
    double SpeedKmh = 0,
    bool DoorOpen = false,
    bool CompressorFault = false,
    DateTimeOffset? TimestampUtc = null);

public sealed record TelemetryIngestResponse(
    string VehicleId,
    string Plate,
    LatLng Position,
    IReadOnlyList<string> ActiveGeofenceIds,
    IReadOnlyList<GeofenceTransitionEvent> GeofenceEvents,
    ThermalAssessment Thermal,
    DateTimeOffset IngestedAtUtc);

public sealed record VehicleTelemetrySnapshot(
    string VehicleId,
    string Plate,
    string Driver,
    ColdChainClass ColdChainClass,
    LatLng Position,
    double SpeedKmh,
    double ReeferTempC,
    bool DoorOpen,
    bool CompressorFault,
    ThermalComplianceStatus ThermalStatus,
    BreachSeverity BreachSeverity,
    IReadOnlyList<string> ActiveGeofenceIds,
    DateTimeOffset LastUpdatedUtc);

public sealed record FleetSummaryResponse(
    string Corridor,
    string DepotCode,
    int TotalVehicles,
    int ReportingVehicles,
    int NominalColdChainCount,
    int WarningColdChainCount,
    int BreachColdChainCount,
    int TotalGeofences,
    int TotalGeofenceEventsLogged,
    double? LatestDistanceSavedKm,
    double? LatestDistanceSavedPct,
    double? LatestCo2SavedKg,
    IReadOnlyList<VehicleTelemetrySnapshot> Vehicles,
    IReadOnlyList<GeofenceTransitionEvent> RecentGeofenceEvents,
    DateTimeOffset GeneratedAtUtc);
