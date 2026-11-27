using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// Cold-chain Newton thermal drift & breach analyzer plus spatial geofence transition diffing.
/// </summary>
public static class ColdChainTelemetryAnalyzer
{
    public const double AmbientOutsideTempC = 33.5;

    private static readonly IReadOnlyDictionary<ColdChainClass, ThermalThresholds> ThresholdMap =
        new Dictionary<ColdChainClass, ThermalThresholds>
        {
            [ColdChainClass.Frozen] = new(
                SetpointC: -18.5,
                MinOptimalC: -22.0,
                MaxOptimalC: -15.0,
                WarningHighC: -15.0,
                CriticalHighC: -12.0,
                WarningLowC: -25.0,
                CriticalLowC: -28.0),
            [ColdChainClass.Chilled] = new(
                SetpointC: 3.5,
                MinOptimalC: 1.0,
                MaxOptimalC: 6.0,
                WarningHighC: 6.0,
                CriticalHighC: 8.0,
                WarningLowC: 1.0,
                CriticalLowC: -0.5),
            [ColdChainClass.Ambient] = new(
                SetpointC: 26.0,
                MinOptimalC: 15.0,
                MaxOptimalC: 35.0,
                WarningHighC: 36.0,
                CriticalHighC: 42.0,
                WarningLowC: 10.0,
                CriticalLowC: 5.0),
        };

    public static ThermalThresholds GetThresholds(ColdChainClass coldChainClass) =>
        ThresholdMap[coldChainClass];

    public static ThermalComplianceStatus ClassifyTemperature(
        ColdChainClass coldChainClass,
        double tempC)
    {
        var th = GetThresholds(coldChainClass);
        if (tempC > th.CriticalHighC || tempC < th.CriticalLowC)
        {
            return ThermalComplianceStatus.Breach;
        }

        if (tempC > th.WarningHighC || tempC < th.WarningLowC)
        {
            return ThermalComplianceStatus.Warning;
        }

        return ThermalComplianceStatus.Nominal;
    }

    /// <summary>
    /// Evaluates current temperature reading and projects 15-minute thermal evolution
    /// using Newton's law of cooling/warming for compressor fault & open-door scenarios.
    /// </summary>
    public static ThermalAssessment EvaluateThermal(
        ColdChainClass coldChainClass,
        double currentTempC,
        bool doorOpen,
        bool compressorFault)
    {
        var th = GetThresholds(coldChainClass);
        var status = ClassifyTemperature(coldChainClass, currentTempC);

        // Compute deterministic per-minute drift rate and 15-minute Newton projection
        double projected15Min;
        double driftPerMin;

        if (coldChainClass == ColdChainClass.Ambient)
        {
            driftPerMin = (th.SetpointC - currentTempC) * 0.04;
            projected15Min = currentTempC + (th.SetpointC - currentTempC) * (1.0 - Math.Exp(-0.04 * 15.0));
        }
        else if (compressorFault)
        {
            var kPerSec = (coldChainClass == ColdChainClass.Frozen ? 0.0042 : 0.0032) +
                          (doorOpen ? 0.0035 : 0.0);
            var kPerMin = kPerSec * 60.0;
            projected15Min = AmbientOutsideTempC -
                             (AmbientOutsideTempC - currentTempC) * Math.Exp(-kPerMin * 15.0);
            driftPerMin = (AmbientOutsideTempC - currentTempC) * kPerMin;
        }
        else if (doorOpen)
        {
            var ingressPerSec = coldChainClass == ColdChainClass.Frozen ? 0.032 : 0.018;
            driftPerMin = ingressPerSec * 60.0;
            projected15Min = Math.Min(AmbientOutsideTempC, currentTempC + driftPerMin * 15.0);
        }
        else
        {
            // Healthy closed-door PID pull-down toward setpoint
            const double pullPerMin = 0.25;
            projected15Min = th.SetpointC - (th.SetpointC - currentTempC) * Math.Exp(-pullPerMin * 15.0);
            driftPerMin = (th.SetpointC - currentTempC) * pullPerMin;
        }

        var projectedStatus = ClassifyTemperature(coldChainClass, projected15Min);
        var severity = status switch
        {
            ThermalComplianceStatus.Breach => BreachSeverity.Critical,
            ThermalComplianceStatus.Warning => compressorFault ? BreachSeverity.Critical : BreachSeverity.Warning,
            _ => compressorFault && projectedStatus == ThermalComplianceStatus.Breach
                ? BreachSeverity.Warning
                : BreachSeverity.None,
        };

        var message = status switch
        {
            ThermalComplianceStatus.Breach =>
                $"CRITICAL {coldChainClass} thermal breach at {currentTempC:F1}C (limit {th.CriticalHighC:F1}C). Dispatch immediate cold-transfer.",
            ThermalComplianceStatus.Warning =>
                $"WARNING {coldChainClass} excursion at {currentTempC:F1}C (optimal max {th.MaxOptimalC:F1}C). Projected 15m: {projected15Min:F1}C.",
            _ when compressorFault =>
                $"Compressor fault detected on {coldChainClass} unit ({currentTempC:F1}C). Newton warming projection: {projected15Min:F1}C in 15 min.",
            _ =>
                $"{coldChainClass} compartment nominal at {currentTempC:F1}C (setpoint {th.SetpointC:F1}C).",
        };

        return new ThermalAssessment(
            ColdChainClass: coldChainClass,
            CurrentTempC: Math.Round(currentTempC, 2),
            Status: status,
            Severity: severity,
            ThresholdC: th.CriticalHighC,
            EstimatedDriftPerMinC: Math.Round(driftPerMin, 3),
            ProjectedTempIn15MinC: Math.Round(projected15Min, 2),
            AlertMessage: message);
    }

    public static IReadOnlyList<GeofenceTransitionEvent> ComputeGeofenceTransitions(
        string vehicleId,
        string plate,
        LatLng position,
        IReadOnlyCollection<string> previousGeofenceIds,
        IReadOnlyList<GeofenceZone> currentActiveZones,
        IReadOnlyList<GeofenceZone> allZones,
        DateTimeOffset timestampUtc)
    {
        var prevSet = new HashSet<string>(previousGeofenceIds, StringComparer.OrdinalIgnoreCase);
        var currSet = new HashSet<string>(currentActiveZones.Select(z => z.Id), StringComparer.OrdinalIgnoreCase);
        var zoneLookup = allZones.ToDictionary(z => z.Id, StringComparer.OrdinalIgnoreCase);
        var events = new List<GeofenceTransitionEvent>();

        foreach (var zone in currentActiveZones)
        {
            if (!prevSet.Contains(zone.Id))
            {
                var center = GeoMathCalculator.GetGeofenceCenter(zone);
                var distKm = Math.Round(GeoMathCalculator.HaversineDistanceKm(position, center), 2);
                events.Add(new GeofenceTransitionEvent(
                    EventId: $"gf-enter-{vehicleId}-{zone.Id}-{timestampUtc.ToUnixTimeMilliseconds()}",
                    VehicleId: vehicleId,
                    Plate: plate,
                    GeofenceId: zone.Id,
                    GeofenceCode: zone.Code,
                    GeofenceName: zone.Name,
                    EventType: "ENTER",
                    Position: position,
                    DistanceToCenterKm: distKm,
                    RadiusKm: zone.RadiusKm,
                    TimestampUtc: timestampUtc));
            }
        }

        foreach (var oldId in prevSet)
        {
            if (!currSet.Contains(oldId) && zoneLookup.TryGetValue(oldId, out var zone))
            {
                var center = GeoMathCalculator.GetGeofenceCenter(zone);
                var distKm = Math.Round(GeoMathCalculator.HaversineDistanceKm(position, center), 2);
                events.Add(new GeofenceTransitionEvent(
                    EventId: $"gf-exit-{vehicleId}-{zone.Id}-{timestampUtc.ToUnixTimeMilliseconds()}",
                    VehicleId: vehicleId,
                    Plate: plate,
                    GeofenceId: zone.Id,
                    GeofenceCode: zone.Code,
                    GeofenceName: zone.Name,
                    EventType: "EXIT",
                    Position: position,
                    DistanceToCenterKm: distKm,
                    RadiusKm: zone.RadiusKm,
                    TimestampUtc: timestampUtc));
            }
        }

        return events;
    }
}
