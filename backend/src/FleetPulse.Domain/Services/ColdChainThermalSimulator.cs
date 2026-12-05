using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// 9-hour Newton thermal ingress simulator with exact USP &lt;1079&gt; / ICH Q1A
/// Mean Kinetic Temperature (MKT), Time-to-Breach countdown, Cargo Value at Risk,
/// and Emergency Nearest-Cold-Depot reroute mitigation.
/// </summary>
public static class ColdChainThermalSimulator
{
    public const long VndPerUsd = 25_000;
    public const double UspActivationEnergyOverRK = 10_000.0;
    public const double KelvinOffset = 273.15;
    public const double EmergencyRerouteSpeedKmh = 46.0;
    public const int DispatchReactionDelayMin = 10;
    public const int DockTransferSetupMin = 5;

    private static readonly LatLng DefaultTruckPos = new(10.7795, 106.7315);

    private sealed record ProfileSpec(
        string Code,
        double SetpointC,
        double MinSafeC,
        double MaxSafeC,
        double CriticalBreachC,
        long DefaultCargoValueVnd,
        double ClosedInsulationKPerMin,
        double DoorOpenKPerMin,
        double CompressorPullKPerMin,
        double DepotRecoveryKPerMin,
        double SensitivityMultiplier);

    private sealed record ColdDepotSeed(
        string Id,
        string Code,
        string Name,
        string District,
        LatLng Position);

    private static readonly IReadOnlyDictionary<ThermalCargoProfileId, ProfileSpec> Profiles =
        new Dictionary<ThermalCargoProfileId, ProfileSpec>
        {
            [ThermalCargoProfileId.FrozenPharmaSeafood] = new(
                Code: "FRZ-18",
                SetpointC: -18.5,
                MinSafeC: -22.0,
                MaxSafeC: -15.0,
                CriticalBreachC: -12.0,
                DefaultCargoValueVnd: 450_000_000,
                ClosedInsulationKPerMin: 0.0044,
                DoorOpenKPerMin: 0.015,
                CompressorPullKPerMin: 0.17,
                DepotRecoveryKPerMin: 0.24,
                SensitivityMultiplier: 1.10),
            [ThermalCargoProfileId.VaccineBiologics] = new(
                Code: "VAC-28",
                SetpointC: 4.5,
                MinSafeC: 2.0,
                MaxSafeC: 8.0,
                CriticalBreachC: 8.0,
                DefaultCargoValueVnd: 1_850_000_000,
                ClosedInsulationKPerMin: 0.0048,
                DoorOpenKPerMin: 0.017,
                CompressorPullKPerMin: 0.19,
                DepotRecoveryKPerMin: 0.28,
                SensitivityMultiplier: 1.45),
            [ThermalCargoProfileId.FreshProduce] = new(
                Code: "PRD-12",
                SetpointC: 12.0,
                MinSafeC: 8.0,
                MaxSafeC: 14.0,
                CriticalBreachC: 16.0,
                DefaultCargoValueVnd: 165_000_000,
                ClosedInsulationKPerMin: 0.0056,
                DoorOpenKPerMin: 0.020,
                CompressorPullKPerMin: 0.15,
                DepotRecoveryKPerMin: 0.22,
                SensitivityMultiplier: 0.90),
        };

    private static readonly IReadOnlyList<ColdDepotSeed> EmergencyColdDepots =
    [
        new("DEPOT-ST-01", "ST-COLD-HUB", "Song Than Cold-Hub Consolidation Depot", "Di An, Binh Duong", new(10.8935, 106.7475)),
        new("DEPOT-CL-02", "CL-REEFER-HUB", "Cat Lai Cold Terminal Gate B", "Thu Duc / Cat Lai", new(10.7615, 106.7918)),
        new("DEPOT-TSN-03", "TSN-PHARMA-VAULT", "Tan Son Nhat Air Cargo Cold Vault", "Tan Binh, HCMC", new(10.8142, 106.6638)),
        new("DEPOT-BH-04", "AMATA-COLD-04", "Amata Bien Hoa Cold Storage", "Bien Hoa, Dong Nai", new(10.9462, 106.8745)),
        new("DEPOT-BC-05", "BC-FROZEN-05", "Binh Chanh Frozen Logistics Hub", "Binh Chanh, HCMC", new(10.7285, 106.6125)),
    ];

    /// <summary>
    /// Closed-form Newton's Law of Cooling/Heating:
    /// T(t) = T_amb + (T_0 - T_amb) * exp(-k * t)
    /// </summary>
    public static double ComputeNewtonCoolingTempC(
        double initialTempC,
        double ambientTempC,
        double kPerMin,
        double elapsedMin)
    {
        var safeK = Math.Max(0.0, kPerMin);
        var safeT = Math.Max(0.0, elapsedMin);
        return Math.Round(ambientTempC + (initialTempC - ambientTempC) * Math.Exp(-safeK * safeT), 4);
    }

    /// <summary>
    /// Closed-form breach timestamp t_breach (minutes) for T(t) to reach breachTempC:
    /// t_breach = -(1 / k) * ln((T_amb - T_breach) / (T_amb - T_0))
    /// </summary>
    public static double? ComputeNewtonBreachTimeMin(
        double initialTempC,
        double ambientTempC,
        double breachTempC,
        double kPerMin)
    {
        if (kPerMin <= 0.0) return null;
        if (ambientTempC > initialTempC)
        {
            if (initialTempC >= breachTempC) return 0.0;
            if (breachTempC >= ambientTempC) return null;
        }
        else if (ambientTempC < initialTempC)
        {
            if (initialTempC <= breachTempC) return 0.0;
            if (breachTempC <= ambientTempC) return null;
        }
        else
        {
            return null;
        }

        var ratio = (ambientTempC - breachTempC) / (ambientTempC - initialTempC);
        if (ratio <= 0.0 || ratio >= 1.0) return null;
        return Math.Round(-Math.Log(ratio) / kPerMin, 4);
    }

    public static double ComputeMeanKineticTemperatureC(IReadOnlyList<double> tempsC)
    {
        if (tempsC.Count == 0)
        {
            return 0.0;
        }

        var expSum = 0.0;
        for (var i = 0; i < tempsC.Count; i++)
        {
            var tempK = Math.Max(150.0, tempsC[i] + KelvinOffset);
            expSum += Math.Exp(-UspActivationEnergyOverRK / tempK);
        }

        var avgExp = expSum / tempsC.Count;
        if (avgExp <= 0.0 || !double.IsFinite(avgExp))
        {
            return Math.Round(tempsC.Average(), 2);
        }

        var mktK = UspActivationEnergyOverRK / -Math.Log(avgExp);
        return Math.Round(mktK - KelvinOffset, 2);
    }

    public static NearestColdDepotMatch FindNearestColdDepot(LatLng? vehiclePosition)
    {
        var origin = vehiclePosition ?? DefaultTruckPos;
        var best = EmergencyColdDepots[0];
        var bestKm = double.MaxValue;

        foreach (var depot in EmergencyColdDepots)
        {
            var distKm = GeoMathCalculator.RoadDistanceKm(origin, depot.Position);
            if (distKm < bestKm)
            {
                bestKm = distKm;
                best = depot;
            }
        }

        var roundedKm = Math.Round(bestKm, 2);
        var etaMin = Math.Max(6, (int)Math.Round((roundedKm / EmergencyRerouteSpeedKmh) * 60.0 + DockTransferSetupMin));

        return new NearestColdDepotMatch(
            DepotId: best.Id,
            Code: best.Code,
            Name: best.Name,
            District: best.District,
            Position: best.Position,
            RoadDistanceKm: roundedKm,
            EtaMin: etaMin);
    }

    public static ColdChainThermalSimulateResponse Simulate(ColdChainThermalSimulateRequest request)
    {
        var nearestDepot = FindNearestColdDepot(request.VehiclePosition);
        var current = RunCore(request, nearestDepot, request.EmergencyReroute);

        if (!request.EmergencyReroute || request.FaultMode == ThermalFaultMode.None)
        {
            return current;
        }

        var unmitigated = RunCore(request, nearestDepot, forceEmergencyReroute: false);
        var rescuedVnd = Math.Max(0L, unmitigated.CargoValueAtRiskVnd - current.CargoValueAtRiskVnd);
        var rescuedUsd = (long)Math.Round(rescuedVnd / (double)VndPerUsd);
        var breachAvoided = Math.Max(0, unmitigated.CriticalBreachMinutes - current.CriticalBreachMinutes);

        return current with
        {
            MitigatedValueRescuedVnd = rescuedVnd,
            MitigatedValueRescuedUsd = rescuedUsd,
            MitigatedBreachMinutesAvoided = breachAvoided,
        };
    }

    private static ColdChainThermalSimulateResponse RunCore(
        ColdChainThermalSimulateRequest request,
        NearestColdDepotMatch nearestDepot,
        bool forceEmergencyReroute)
    {
        var spec = Profiles[request.Profile];
        var ambientTempC = Math.Round(Math.Clamp(request.AmbientTempC, 18.0, 48.0), 1);
        var doorOpenMin = Math.Round(Math.Clamp(request.DoorOpenMinPerStop, 0.0, 20.0), 1);
        var stopCount = Math.Clamp(request.StopCount, 0, 18);
        var shiftDurationMin = Math.Clamp(request.ShiftDurationMin, 60, 1440);
        var stepMin = Math.Clamp(request.StepMin, 1, 30);
        var faultStartMin = Math.Clamp(request.FaultStartMin, 0, Math.Max(0, shiftDurationMin - stepMin));
        var cargoValueTotalVnd = request.CargoValueVnd is > 0
            ? request.CargoValueVnd.Value
            : spec.DefaultCargoValueVnd;
        var cargoValueTotalUsd = (long)Math.Round(cargoValueTotalVnd / (double)VndPerUsd);

        var rerouteActive = forceEmergencyReroute && request.FaultMode != ThermalFaultMode.None;
        int? rerouteArrivalMinute = rerouteActive
            ? Math.Min(shiftDurationMin, faultStartMin + DispatchReactionDelayMin + nearestDepot.EtaMin)
            : null;

        var stopWindows = new List<(double Start, double End)>(stopCount);
        if (stopCount > 0 && doorOpenMin > 0)
        {
            var spacing = shiftDurationMin / (double)(stopCount + 1);
            for (var i = 1; i <= stopCount; i++)
            {
                var start = Math.Round(spacing * i);
                stopWindows.Add((start, start + doorOpenMin));
            }
        }

        var points = new List<ThermalTimePoint>(shiftDurationMin / stepMin + 2);
        var allMinuteTemps = new List<double>(shiftDurationMin + 1);

        var tempC = spec.SetpointC;
        var excursionMinutes = 0;
        var criticalBreachMinutes = 0;
        int? firstBreachMinute = null;
        var excessDegreeMinutes = 0.0;
        var breachDegreeMinutes = 0.0;
        var minTempC = tempC;
        var peakTempC = tempC;

        for (var m = 0; m <= shiftDurationMin; m++)
        {
            var atDepot = rerouteArrivalMinute.HasValue && m >= rerouteArrivalMinute.Value;
            var faultActive = request.FaultMode != ThermalFaultMode.None && m >= faultStartMin && !atDepot;
            var scheduledDoorOpen = !atDepot && stopWindows.Any(w => m >= w.Start && m < w.End);
            var doorOpen = scheduledDoorOpen || (faultActive && request.FaultMode == ThermalFaultMode.DoorAjar);

            if (m > 0)
            {
                if (atDepot)
                {
                    tempC = spec.SetpointC + (tempC - spec.SetpointC) * Math.Exp(-spec.DepotRecoveryKPerMin);
                }
                else if (faultActive && request.FaultMode == ThermalFaultMode.ReeferFault)
                {
                    var kEff = spec.ClosedInsulationKPerMin + (scheduledDoorOpen ? spec.DoorOpenKPerMin : 0.0);
                    tempC = ambientTempC - (ambientTempC - tempC) * Math.Exp(-kEff);
                }
                else if (faultActive && request.FaultMode == ThermalFaultMode.DoorAjar)
                {
                    var kIngress = spec.ClosedInsulationKPerMin + spec.DoorOpenKPerMin * 1.45;
                    var kCoolDegraded = spec.CompressorPullKPerMin * 0.25;
                    var tEq = (kIngress * ambientTempC + kCoolDegraded * spec.SetpointC) / (kIngress + kCoolDegraded);
                    tempC = tEq + (tempC - tEq) * Math.Exp(-(kIngress + kCoolDegraded));
                }
                else if (scheduledDoorOpen)
                {
                    var kIngress = spec.ClosedInsulationKPerMin + spec.DoorOpenKPerMin;
                    var kCoolDoor = spec.CompressorPullKPerMin * 0.55;
                    var tEq = (kIngress * ambientTempC + kCoolDoor * spec.SetpointC) / (kIngress + kCoolDoor);
                    tempC = tEq + (tempC - tEq) * Math.Exp(-(kIngress + kCoolDoor));
                }
                else
                {
                    var cycleWave = Math.Sin((m / 30.0) * Math.PI) * 0.25;
                    var target = spec.SetpointC + cycleWave;
                    var kCool = spec.CompressorPullKPerMin;
                    var kLeak = spec.ClosedInsulationKPerMin * 0.15;
                    var tEq = (kCool * target + kLeak * ambientTempC) / (kCool + kLeak);
                    tempC = tEq + (tempC - tEq) * Math.Exp(-(kCool + kLeak));
                }
            }

            var roundedTemp = Math.Round(tempC, 2);
            allMinuteTemps.Add(roundedTemp);
            if (roundedTemp > peakTempC) peakTempC = roundedTemp;
            if (roundedTemp < minTempC) minTempC = roundedTemp;

            var isExcursion = roundedTemp > spec.MaxSafeC || roundedTemp < spec.MinSafeC;
            var isCritical = roundedTemp > spec.CriticalBreachC;

            if (m > 0)
            {
                if (isExcursion)
                {
                    excursionMinutes++;
                    excessDegreeMinutes += Math.Max(0.0, roundedTemp - spec.MaxSafeC);
                }

                if (isCritical)
                {
                    criticalBreachMinutes++;
                    breachDegreeMinutes += Math.Max(0.0, roundedTemp - spec.CriticalBreachC);
                    firstBreachMinute ??= m;
                }
            }

            if (m % stepMin == 0 || m == shiftDurationMin)
            {
                var totalMin = 480 + m;
                var clockLabel = $"{(totalMin / 60) % 24:D2}:{totalMin % 60:D2}";
                points.Add(new ThermalTimePoint(
                    Minute: m,
                    HourOffset: Math.Round(m / 60.0, 2),
                    ClockLabel: clockLabel,
                    TempC: roundedTemp,
                    DoorOpen: doorOpen,
                    FaultActive: faultActive,
                    Excursion: isExcursion,
                    CriticalBreach: isCritical,
                    ReroutedToDepot: atDepot));
            }
        }

        var mktC = ComputeMeanKineticTemperatureC(allMinuteTemps);
        var arithmeticMeanC = Math.Round(allMinuteTemps.Average(), 2);

        int? timeToBreachMin = null;
        if (firstBreachMinute.HasValue)
        {
            var refStart = request.FaultMode != ThermalFaultMode.None ? faultStartMin : 0;
            timeToBreachMin = Math.Max(0, firstBreachMinute.Value - refStart);
        }

        var mktExcessC = Math.Max(0.0, mktC - spec.MaxSafeC);
        var rawRisk = (excursionMinutes * 0.14 +
                       criticalBreachMinutes * 0.36 +
                       excessDegreeMinutes * 0.018 +
                       breachDegreeMinutes * 0.045 +
                       mktExcessC * 7.5) * spec.SensitivityMultiplier;

        var spoilageRiskPct = Math.Round(Math.Clamp(rawRisk, 0.0, 100.0), 1);

        var riskLevel = spoilageRiskPct >= 55.0 || criticalBreachMinutes >= 90
            ? SpoilageRiskLevel.Critical
            : spoilageRiskPct >= 25.0 || criticalBreachMinutes >= 25
                ? SpoilageRiskLevel.High
                : spoilageRiskPct >= 8.0 || excursionMinutes >= 15
                    ? SpoilageRiskLevel.Elevated
                    : SpoilageRiskLevel.Low;

        var valueAtRiskVnd = (long)Math.Round(cargoValueTotalVnd * (spoilageRiskPct / 100.0));
        var valueAtRiskUsd = (long)Math.Round(valueAtRiskVnd / (double)VndPerUsd);

        return new ColdChainThermalSimulateResponse(
            Profile: request.Profile,
            ProfileCode: spec.Code,
            SetpointC: spec.SetpointC,
            MinSafeC: spec.MinSafeC,
            MaxSafeC: spec.MaxSafeC,
            CriticalBreachC: spec.CriticalBreachC,
            AmbientTempC: ambientTempC,
            DoorOpenMinPerStop: doorOpenMin,
            FaultMode: request.FaultMode,
            FaultStartMin: faultStartMin,
            ShiftDurationMin: shiftDurationMin,
            MeanKineticTempC: mktC,
            ArithmeticMeanTempC: arithmeticMeanC,
            PeakTempC: Math.Round(peakTempC, 2),
            MinTempC: Math.Round(minTempC, 2),
            FinalTempC: points[^1].TempC,
            ExcursionMinutes: excursionMinutes,
            CriticalBreachMinutes: criticalBreachMinutes,
            TimeToBreachMin: timeToBreachMin,
            FirstBreachMinute: firstBreachMinute,
            SpoilageRiskPct: spoilageRiskPct,
            SpoilageRiskLevel: riskLevel,
            CargoValueTotalVnd: cargoValueTotalVnd,
            CargoValueTotalUsd: cargoValueTotalUsd,
            CargoValueAtRiskVnd: valueAtRiskVnd,
            CargoValueAtRiskUsd: valueAtRiskUsd,
            NearestColdDepot: nearestDepot,
            EmergencyRerouted: rerouteActive,
            RerouteArrivalMinute: rerouteArrivalMinute,
            MitigatedValueRescuedVnd: 0,
            MitigatedValueRescuedUsd: 0,
            MitigatedBreachMinutesAvoided: 0,
            Points: points);
    }
}
