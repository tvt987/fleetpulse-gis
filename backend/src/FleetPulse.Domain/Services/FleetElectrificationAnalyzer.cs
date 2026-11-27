using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// Diesel vs Electric Cargo Van 60-month Total Cost of Ownership (TCO) crossover
/// and Scope-1 vs Scope-2 CO2e abatement analyzer for Vietnam commercial fleets.
/// </summary>
public static class FleetElectrificationAnalyzer
{
    public const long VndPerUsd = 25_000;
    public const double DieselScope1KgCo2PerLiter = 2.68;
    public const int TcoHorizonMonths = 60;

    public static FleetElectrificationRoiResponse Evaluate(FleetElectrificationRoiRequest request)
    {
        var fleetSize = Math.Clamp(request.FleetSize, 1, 500);
        var dailyKmPerVan = Math.Round(Math.Clamp(request.DailyKmPerVan, 15.0, 600.0), 1);
        var operatingDays = Math.Clamp(request.OperatingDaysPerYear, 100, 365);
        var dieselPrice = Math.Clamp(request.DieselPriceVndPerLiter, 5_000L, 100_000L);
        var evnTariff = Math.Clamp(request.EvnTariffVndPerKwh, 500L, 20_000L);
        var regenBonusPct = Math.Round(Math.Clamp(request.UrbanRegenBonusPct, 0.0, 35.0), 1);

        var dieselLPer100Km = Math.Clamp(request.DieselConsumptionLPer100Km, 4.0, 55.0);
        var evBaseKwhPer100Km = Math.Clamp(request.EvBaseConsumptionKwhPer100Km, 10.0, 120.0);
        var dieselCapexPerVan = Math.Clamp(request.DieselCapexVndPerVan, 100_000_000L, 5_000_000_000L);
        var evCapexPerVan = Math.Clamp(request.EvCapexVndPerVan, 100_000_000L, 6_000_000_000L);
        var dieselMaintPerKm = Math.Clamp(request.DieselMaintenanceVndPerKm, 0L, 20_000L);
        var evMaintPerKm = Math.Clamp(request.EvMaintenanceVndPerKm, 0L, 20_000L);
        var gridFactor = Math.Clamp(request.VnGridEmissionFactorKgPerKwh, 0.0, 2.0);

        var annualFleetKm = (long)Math.Round(fleetSize * dailyKmPerVan * operatingDays);
        var effectiveEvKwhPer100Km = Math.Round(evBaseKwhPer100Km * (1.0 - regenBonusPct / 100.0), 2);

        var annualDieselLiters = Math.Round((annualFleetKm * dieselLPer100Km) / 100.0, 1);
        var annualEvKwh = Math.Round((annualFleetKm * effectiveEvKwhPer100Km) / 100.0, 1);

        var annualDieselFuelVnd = (long)Math.Round(annualDieselLiters * dieselPrice);
        var annualEvEnergyVnd = (long)Math.Round(annualEvKwh * evnTariff);
        var annualFuelSavingsVnd = annualDieselFuelVnd - annualEvEnergyVnd;
        var annualFuelSavingsUsd = (long)Math.Round(annualFuelSavingsVnd / (double)VndPerUsd);

        var annualDieselMaintVnd = annualFleetKm * dieselMaintPerKm;
        var annualEvMaintVnd = annualFleetKm * evMaintPerKm;
        var annualMaintSavingsVnd = annualDieselMaintVnd - annualEvMaintVnd;

        var annualTotalOpexSavingsVnd = annualFuelSavingsVnd + annualMaintSavingsVnd;
        var annualTotalOpexSavingsUsd = (long)Math.Round(annualTotalOpexSavingsVnd / (double)VndPerUsd);

        var annualScope1Tonnes = Math.Round((annualDieselLiters * DieselScope1KgCo2PerLiter) / 1000.0, 2);
        var annualScope2Tonnes = Math.Round((annualEvKwh * gridFactor) / 1000.0, 2);
        var annualNetAvoidedTonnes = Math.Round(annualScope1Tonnes - annualScope2Tonnes, 2);
        var fiveYearNetAvoidedTonnes = Math.Round(annualNetAvoidedTonnes * 5.0, 2);
        var co2ReductionPct = annualScope1Tonnes > 0.0
            ? Math.Round((annualNetAvoidedTonnes / annualScope1Tonnes) * 100.0, 1)
            : 0.0;

        var dieselCapexTotal = dieselCapexPerVan * fleetSize;
        var evCapexTotal = evCapexPerVan * fleetSize;
        var capexPremiumTotal = evCapexTotal - dieselCapexTotal;
        var capexPremiumUsd = (long)Math.Round(capexPremiumTotal / (double)VndPerUsd);

        var monthlyDieselOpex = (annualDieselFuelVnd + annualDieselMaintVnd) / 12.0;
        var monthlyEvOpex = (annualEvEnergyVnd + annualEvMaintVnd) / 12.0;
        var monthlySavings = monthlyDieselOpex - monthlyEvOpex;

        double? breakevenExact = null;
        int? breakevenMonth = null;

        if (capexPremiumTotal <= 0)
        {
            breakevenExact = 0.0;
            breakevenMonth = 0;
        }
        else if (monthlySavings > 0.0)
        {
            breakevenExact = Math.Round(capexPremiumTotal / monthlySavings, 1);
            var ceilMonth = (int)Math.Ceiling(breakevenExact.Value);
            breakevenMonth = ceilMonth <= TcoHorizonMonths ? ceilMonth : null;
        }

        var series = new List<MonthlyTcoPoint>(TcoHorizonMonths + 1);
        for (var m = 0; m <= TcoHorizonMonths; m++)
        {
            var dieselCumVnd = (long)Math.Round(dieselCapexTotal + monthlyDieselOpex * m);
            var evCumVnd = (long)Math.Round(evCapexTotal + monthlyEvOpex * m);
            series.Add(new MonthlyTcoPoint(
                Month: m,
                DieselCumulativeVnd: dieselCumVnd,
                EvCumulativeVnd: evCumVnd,
                DieselCumulativeUsd: (long)Math.Round(dieselCumVnd / (double)VndPerUsd),
                EvCumulativeUsd: (long)Math.Round(evCumVnd / (double)VndPerUsd),
                NetSavingsVnd: dieselCumVnd - evCumVnd));
        }

        var finalPoint = series[^1];

        return new FleetElectrificationRoiResponse(
            FleetSize: fleetSize,
            DailyKmPerVan: dailyKmPerVan,
            OperatingDaysPerYear: operatingDays,
            AnnualFleetKm: annualFleetKm,
            DieselConsumptionLPer100Km: dieselLPer100Km,
            EffectiveEvKwhPer100Km: effectiveEvKwhPer100Km,
            UrbanRegenBonusPct: regenBonusPct,
            AnnualDieselLiters: annualDieselLiters,
            AnnualEvKwh: annualEvKwh,
            AnnualDieselFuelCostVnd: annualDieselFuelVnd,
            AnnualEvEnergyCostVnd: annualEvEnergyVnd,
            AnnualFuelEnergySavingsVnd: annualFuelSavingsVnd,
            AnnualFuelEnergySavingsUsd: annualFuelSavingsUsd,
            AnnualMaintenanceSavingsVnd: annualMaintSavingsVnd,
            AnnualTotalOpexSavingsVnd: annualTotalOpexSavingsVnd,
            AnnualTotalOpexSavingsUsd: annualTotalOpexSavingsUsd,
            AnnualScope1DieselCo2eTonnes: annualScope1Tonnes,
            AnnualScope2EvGridCo2eTonnes: annualScope2Tonnes,
            AnnualNetCo2eAvoidedTonnes: annualNetAvoidedTonnes,
            FiveYearNetCo2eAvoidedTonnes: fiveYearNetAvoidedTonnes,
            Co2ReductionPct: co2ReductionPct,
            CapexPremiumTotalVnd: capexPremiumTotal,
            CapexPremiumTotalUsd: capexPremiumUsd,
            BreakevenMonth: breakevenMonth,
            BreakevenExactMonth: breakevenExact,
            FiveYearDieselTcoVnd: finalPoint.DieselCumulativeVnd,
            FiveYearEvTcoVnd: finalPoint.EvCumulativeVnd,
            FiveYearNetTcoSavingsVnd: finalPoint.NetSavingsVnd,
            FiveYearNetTcoSavingsUsd: (long)Math.Round(finalPoint.NetSavingsVnd / (double)VndPerUsd),
            MonthlySeries: series);
    }
}
