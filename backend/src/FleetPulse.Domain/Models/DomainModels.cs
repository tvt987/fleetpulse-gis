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

public enum ThermalCargoProfileId
{
    FrozenPharmaSeafood,
    VaccineBiologics,
    FreshProduce,
}

public enum ThermalFaultMode
{
    None,
    ReeferFault,
    DoorAjar,
}

public enum SpoilageRiskLevel
{
    Low,
    Elevated,
    High,
    Critical,
}

public sealed record ColdChainThermalSimulateRequest(
    ThermalCargoProfileId Profile = ThermalCargoProfileId.VaccineBiologics,
    double AmbientTempC = 34.0,
    double DoorOpenMinPerStop = 6.0,
    int StopCount = 6,
    ThermalFaultMode FaultMode = ThermalFaultMode.None,
    int FaultStartMin = 180,
    int ShiftDurationMin = 540,
    int StepMin = 5,
    long? CargoValueVnd = null,
    LatLng? VehiclePosition = null,
    bool EmergencyReroute = false);

public sealed record ThermalTimePoint(
    int Minute,
    double HourOffset,
    string ClockLabel,
    double TempC,
    bool DoorOpen,
    bool FaultActive,
    bool Excursion,
    bool CriticalBreach,
    bool ReroutedToDepot);

public sealed record NearestColdDepotMatch(
    string DepotId,
    string Code,
    string Name,
    string District,
    LatLng Position,
    double RoadDistanceKm,
    int EtaMin);

public sealed record ColdChainThermalSimulateResponse(
    ThermalCargoProfileId Profile,
    string ProfileCode,
    double SetpointC,
    double MinSafeC,
    double MaxSafeC,
    double CriticalBreachC,
    double AmbientTempC,
    double DoorOpenMinPerStop,
    ThermalFaultMode FaultMode,
    int FaultStartMin,
    int ShiftDurationMin,
    double MeanKineticTempC,
    double ArithmeticMeanTempC,
    double PeakTempC,
    double MinTempC,
    double FinalTempC,
    int ExcursionMinutes,
    int CriticalBreachMinutes,
    int? TimeToBreachMin,
    int? FirstBreachMinute,
    double SpoilageRiskPct,
    SpoilageRiskLevel SpoilageRiskLevel,
    long CargoValueTotalVnd,
    long CargoValueTotalUsd,
    long CargoValueAtRiskVnd,
    long CargoValueAtRiskUsd,
    NearestColdDepotMatch NearestColdDepot,
    bool EmergencyRerouted,
    int? RerouteArrivalMinute,
    long MitigatedValueRescuedVnd,
    long MitigatedValueRescuedUsd,
    int MitigatedBreachMinutesAvoided,
    IReadOnlyList<ThermalTimePoint> Points);

public sealed record FleetElectrificationRoiRequest(
    int FleetSize = 15,
    double DailyKmPerVan = 145.0,
    int OperatingDaysPerYear = 300,
    long DieselPriceVndPerLiter = 21_500,
    long EvnTariffVndPerKwh = 2_850,
    double UrbanRegenBonusPct = 18.0,
    double DieselConsumptionLPer100Km = 15.5,
    double EvBaseConsumptionKwhPer100Km = 34.0,
    long DieselCapexVndPerVan = 820_000_000,
    long EvCapexVndPerVan = 1_180_000_000,
    long DieselMaintenanceVndPerKm = 1_450,
    long EvMaintenanceVndPerKm = 620,
    double VnGridEmissionFactorKgPerKwh = 0.6592);

public sealed record MonthlyTcoPoint(
    int Month,
    long DieselCumulativeVnd,
    long EvCumulativeVnd,
    long DieselCumulativeUsd,
    long EvCumulativeUsd,
    long NetSavingsVnd);

public sealed record FleetElectrificationRoiResponse(
    int FleetSize,
    double DailyKmPerVan,
    int OperatingDaysPerYear,
    long AnnualFleetKm,
    double DieselConsumptionLPer100Km,
    double EffectiveEvKwhPer100Km,
    double UrbanRegenBonusPct,
    double AnnualDieselLiters,
    double AnnualEvKwh,
    long AnnualDieselFuelCostVnd,
    long AnnualEvEnergyCostVnd,
    long AnnualFuelEnergySavingsVnd,
    long AnnualFuelEnergySavingsUsd,
    long AnnualMaintenanceSavingsVnd,
    long AnnualTotalOpexSavingsVnd,
    long AnnualTotalOpexSavingsUsd,
    double AnnualScope1DieselCo2eTonnes,
    double AnnualScope2EvGridCo2eTonnes,
    double AnnualNetCo2eAvoidedTonnes,
    double FiveYearNetCo2eAvoidedTonnes,
    double Co2ReductionPct,
    long CapexPremiumTotalVnd,
    long CapexPremiumTotalUsd,
    int? BreakevenMonth,
    double? BreakevenExactMonth,
    long FiveYearDieselTcoVnd,
    long FiveYearEvTcoVnd,
    long FiveYearNetTcoSavingsVnd,
    long FiveYearNetTcoSavingsUsd,
    IReadOnlyList<MonthlyTcoPoint> MonthlySeries);

public enum UrbanHazardKind
{
    FloodZone,
    TrafficJam,
}

public sealed record UrbanRoadNode(
    string Id,
    double X,
    double Z,
    string RoadDistrict,
    bool IsHub = false,
    bool IsVertiport = false);

public sealed record UrbanRoadEdge(
    string Id,
    string From,
    string To,
    double DistanceKm,
    string RoadClass,
    double BaseSpeedKmh,
    string Name);

public sealed record UrbanHazardZone(
    string Id,
    UrbanHazardKind Kind,
    double X,
    double Z,
    double RadiusUnits,
    double PenaltyFactor);

public sealed record UrbanRerouteRequest(
    string StartNodeId,
    string GoalNodeId,
    IReadOnlyList<UrbanHazardZone> Hazards);

public sealed record UrbanRerouteResponse(
    IReadOnlyList<string> NodeIds,
    double DistanceKm,
    double EffectiveCostKm,
    int FloodedEdgesTraversed,
    IReadOnlyList<string> AffectedHazardIds);
