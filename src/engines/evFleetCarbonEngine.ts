export interface EvElectrificationInput {
  /** Number of delivery vans in the fleet (5..50) */
  fleetSize: number;
  /** Daily route kilometers per van (linked to CVRP optimized route km/day) */
  dailyKmPerVan: number;
  /** Operating delivery days per year (default 300) */
  operatingDaysPerYear?: number;
  /** Diesel DO 0.001S-V price in VND per liter (default 21,500) */
  dieselPriceVndPerLiter: number;
  /** Vietnam EVN commercial electricity charging tariff in VND/kWh (default 2,850) */
  evnTariffVndPerKwh: number;
  /** Urban stop-and-go regenerative braking energy recovery bonus % (0..30, default 18%) */
  urbanRegenBonusPct: number;
  /** Diesel van average consumption L/100km (default 15.5) */
  dieselConsumptionLPer100Km?: number;
  /** Electric cargo van gross consumption kWh/100km before regen bonus (default 34.0) */
  evBaseConsumptionKwhPer100Km?: number;
  /** Upfront CapEx per Diesel cargo van in VND (default 820,000,000) */
  dieselCapexVndPerVan?: number;
  /** Upfront CapEx per EV cargo van incl. depot charger share in VND (default 1,180,000,000) */
  evCapexVndPerVan?: number;
  /** Diesel maintenance & wear cost VND/km (default 1,450) */
  dieselMaintenanceVndPerKm?: number;
  /** EV maintenance & regenerative brake wear cost VND/km (default 620) */
  evMaintenanceVndPerKm?: number;
  /** Vietnam MONRE Scope-2 grid electricity emission factor kg CO2e/kWh (default 0.6592) */
  vnGridEmissionFactorKgPerKwh?: number;
}

export interface MonthlyTcoPoint {
  month: number;
  dieselCumulativeVnd: number;
  evCumulativeVnd: number;
  dieselCumulativeUsd: number;
  evCumulativeUsd: number;
  netSavingsVnd: number;
}

export interface EvElectrificationResult {
  fleetSize: number;
  dailyKmPerVan: number;
  operatingDaysPerYear: number;
  annualFleetKm: number;
  dieselConsumptionLPer100Km: number;
  effectiveEvKwhPer100Km: number;
  urbanRegenBonusPct: number;
  annualDieselLiters: number;
  annualEvKwh: number;
  annualDieselFuelCostVnd: number;
  annualEvEnergyCostVnd: number;
  annualFuelEnergySavingsVnd: number;
  annualFuelEnergySavingsUsd: number;
  annualMaintenanceSavingsVnd: number;
  annualTotalOpexSavingsVnd: number;
  annualTotalOpexSavingsUsd: number;
  /** Direct tailpipe Scope-1 CO2e completely eliminated (tonnes/year) */
  annualScope1DieselCo2eTonnes: number;
  /** Indirect electricity grid Scope-2 CO2e emitted by EV charging (tonnes/year) */
  annualScope2EvGridCo2eTonnes: number;
  /** Net Scope-1 + Scope-2 CO2e avoided (tonnes/year) */
  annualNetCo2eAvoidedTonnes: number;
  fiveYearNetCo2eAvoidedTonnes: number;
  co2ReductionPct: number;
  capexPremiumTotalVnd: number;
  capexPremiumTotalUsd: number;
  /** First integer month (1..60) where EV cumulative TCO <= Diesel cumulative TCO; null if > 60 */
  breakevenMonth: number | null;
  /** Exact fractional breakeven month; null if EV monthly OpEx >= Diesel monthly OpEx */
  breakevenExactMonth: number | null;
  fiveYearDieselTcoVnd: number;
  fiveYearEvTcoVnd: number;
  fiveYearNetTcoSavingsVnd: number;
  fiveYearNetTcoSavingsUsd: number;
  /** 61 monthly points from month 0 (CapEx) through month 60 (5-year horizon) */
  monthlySeries: MonthlyTcoPoint[];
}

export const EV_VND_PER_USD = 25_000;
export const DIESEL_SCOPE1_KG_CO2_PER_LITER = 2.68;
export const DEFAULT_VN_GRID_SCOPE2_KG_CO2_PER_KWH = 0.6592;
export const TCO_HORIZON_MONTHS = 60;

export const DEFAULT_EV_ELECTRIFICATION_INPUT: EvElectrificationInput = {
  fleetSize: 15,
  dailyKmPerVan: 145,
  operatingDaysPerYear: 300,
  dieselPriceVndPerLiter: 21_500,
  evnTariffVndPerKwh: 2_850,
  urbanRegenBonusPct: 18,
  dieselConsumptionLPer100Km: 15.5,
  evBaseConsumptionKwhPer100Km: 34.0,
  dieselCapexVndPerVan: 820_000_000,
  evCapexVndPerVan: 1_180_000_000,
  dieselMaintenanceVndPerKm: 1_450,
  evMaintenanceVndPerKm: 620,
  vnGridEmissionFactorKgPerKwh: DEFAULT_VN_GRID_SCOPE2_KG_CO2_PER_KWH,
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes Diesel vs Electric Cargo Van fleet electrification economics,
 * Scope-1 vs Scope-2 CO2e abatement, and 60-month cumulative TCO crossover trajectory.
 */
export function evaluateEvFleetElectrification(
  input: EvElectrificationInput,
): EvElectrificationResult {
  const fleetSize = Math.round(clamp(input.fleetSize, 1, 500));
  const dailyKmPerVan = Number(clamp(input.dailyKmPerVan, 15, 600).toFixed(1));
  const operatingDaysPerYear = Math.round(
    clamp(input.operatingDaysPerYear ?? 300, 100, 365),
  );
  const dieselPriceVndPerLiter = Math.round(
    clamp(input.dieselPriceVndPerLiter, 5_000, 100_000),
  );
  const evnTariffVndPerKwh = Math.round(clamp(input.evnTariffVndPerKwh, 500, 20_000));
  const urbanRegenBonusPct = Number(clamp(input.urbanRegenBonusPct, 0, 35).toFixed(1));

  const dieselConsumptionLPer100Km = clamp(
    input.dieselConsumptionLPer100Km ?? 15.5,
    4,
    55,
  );
  const evBaseConsumptionKwhPer100Km = clamp(
    input.evBaseConsumptionKwhPer100Km ?? 34.0,
    10,
    120,
  );
  const dieselCapexVndPerVan = Math.round(
    clamp(input.dieselCapexVndPerVan ?? 820_000_000, 100_000_000, 5_000_000_000),
  );
  const evCapexVndPerVan = Math.round(
    clamp(input.evCapexVndPerVan ?? 1_180_000_000, 100_000_000, 6_000_000_000),
  );
  const dieselMaintenanceVndPerKm = clamp(
    input.dieselMaintenanceVndPerKm ?? 1_450,
    0,
    20_000,
  );
  const evMaintenanceVndPerKm = clamp(input.evMaintenanceVndPerKm ?? 620, 0, 20_000);
  const gridFactorKgPerKwh = clamp(
    input.vnGridEmissionFactorKgPerKwh ?? DEFAULT_VN_GRID_SCOPE2_KG_CO2_PER_KWH,
    0,
    2.0,
  );

  const annualFleetKm = Math.round(fleetSize * dailyKmPerVan * operatingDaysPerYear);
  const effectiveEvKwhPer100Km = Number(
    (evBaseConsumptionKwhPer100Km * (1 - urbanRegenBonusPct / 100)).toFixed(2),
  );

  const annualDieselLiters = Number(
    ((annualFleetKm * dieselConsumptionLPer100Km) / 100).toFixed(1),
  );
  const annualEvKwh = Number(
    ((annualFleetKm * effectiveEvKwhPer100Km) / 100).toFixed(1),
  );

  const annualDieselFuelCostVnd = Math.round(annualDieselLiters * dieselPriceVndPerLiter);
  const annualEvEnergyCostVnd = Math.round(annualEvKwh * evnTariffVndPerKwh);
  const annualFuelEnergySavingsVnd = annualDieselFuelCostVnd - annualEvEnergyCostVnd;
  const annualFuelEnergySavingsUsd = Math.round(
    annualFuelEnergySavingsVnd / EV_VND_PER_USD,
  );

  const annualDieselMaintVnd = Math.round(annualFleetKm * dieselMaintenanceVndPerKm);
  const annualEvMaintVnd = Math.round(annualFleetKm * evMaintenanceVndPerKm);
  const annualMaintenanceSavingsVnd = annualDieselMaintVnd - annualEvMaintVnd;

  const annualTotalOpexSavingsVnd =
    annualFuelEnergySavingsVnd + annualMaintenanceSavingsVnd;
  const annualTotalOpexSavingsUsd = Math.round(
    annualTotalOpexSavingsVnd / EV_VND_PER_USD,
  );

  // Scope 1 (Diesel direct combustion) vs Scope 2 (EVN grid generation) CO2e
  const annualScope1DieselCo2eTonnes = Number(
    ((annualDieselLiters * DIESEL_SCOPE1_KG_CO2_PER_LITER) / 1000).toFixed(2),
  );
  const annualScope2EvGridCo2eTonnes = Number(
    ((annualEvKwh * gridFactorKgPerKwh) / 1000).toFixed(2),
  );
  const annualNetCo2eAvoidedTonnes = Number(
    (annualScope1DieselCo2eTonnes - annualScope2EvGridCo2eTonnes).toFixed(2),
  );
  const fiveYearNetCo2eAvoidedTonnes = Number(
    (annualNetCo2eAvoidedTonnes * 5).toFixed(2),
  );
  const co2ReductionPct =
    annualScope1DieselCo2eTonnes > 0
      ? Number(
          (
            (annualNetCo2eAvoidedTonnes / annualScope1DieselCo2eTonnes) *
            100
          ).toFixed(1),
        )
      : 0;

  const dieselCapexTotalVnd = dieselCapexVndPerVan * fleetSize;
  const evCapexTotalVnd = evCapexVndPerVan * fleetSize;
  const capexPremiumTotalVnd = evCapexTotalVnd - dieselCapexTotalVnd;
  const capexPremiumTotalUsd = Math.round(capexPremiumTotalVnd / EV_VND_PER_USD);

  const monthlyDieselOpexVnd = (annualDieselFuelCostVnd + annualDieselMaintVnd) / 12;
  const monthlyEvOpexVnd = (annualEvEnergyCostVnd + annualEvMaintVnd) / 12;
  const monthlySavingsVnd = monthlyDieselOpexVnd - monthlyEvOpexVnd;

  let breakevenExactMonth: number | null = null;
  let breakevenMonth: number | null = null;

  if (capexPremiumTotalVnd <= 0) {
    breakevenExactMonth = 0;
    breakevenMonth = 0;
  } else if (monthlySavingsVnd > 0) {
    breakevenExactMonth = Number((capexPremiumTotalVnd / monthlySavingsVnd).toFixed(1));
    const ceilMonth = Math.ceil(breakevenExactMonth);
    breakevenMonth = ceilMonth <= TCO_HORIZON_MONTHS ? ceilMonth : null;
  }

  const monthlySeries: MonthlyTcoPoint[] = [];
  for (let m = 0; m <= TCO_HORIZON_MONTHS; m++) {
    const dieselCumVnd = Math.round(dieselCapexTotalVnd + monthlyDieselOpexVnd * m);
    const evCumVnd = Math.round(evCapexTotalVnd + monthlyEvOpexVnd * m);
    monthlySeries.push({
      month: m,
      dieselCumulativeVnd: dieselCumVnd,
      evCumulativeVnd: evCumVnd,
      dieselCumulativeUsd: Math.round(dieselCumVnd / EV_VND_PER_USD),
      evCumulativeUsd: Math.round(evCumVnd / EV_VND_PER_USD),
      netSavingsVnd: dieselCumVnd - evCumVnd,
    });
  }

  const finalPoint = monthlySeries[TCO_HORIZON_MONTHS];
  const fiveYearDieselTcoVnd = finalPoint.dieselCumulativeVnd;
  const fiveYearEvTcoVnd = finalPoint.evCumulativeVnd;
  const fiveYearNetTcoSavingsVnd = finalPoint.netSavingsVnd;
  const fiveYearNetTcoSavingsUsd = Math.round(
    fiveYearNetTcoSavingsVnd / EV_VND_PER_USD,
  );

  return {
    fleetSize,
    dailyKmPerVan,
    operatingDaysPerYear,
    annualFleetKm,
    dieselConsumptionLPer100Km,
    effectiveEvKwhPer100Km,
    urbanRegenBonusPct,
    annualDieselLiters,
    annualEvKwh,
    annualDieselFuelCostVnd,
    annualEvEnergyCostVnd,
    annualFuelEnergySavingsVnd,
    annualFuelEnergySavingsUsd,
    annualMaintenanceSavingsVnd,
    annualTotalOpexSavingsVnd,
    annualTotalOpexSavingsUsd,
    annualScope1DieselCo2eTonnes,
    annualScope2EvGridCo2eTonnes,
    annualNetCo2eAvoidedTonnes,
    fiveYearNetCo2eAvoidedTonnes,
    co2ReductionPct,
    capexPremiumTotalVnd,
    capexPremiumTotalUsd,
    breakevenMonth,
    breakevenExactMonth,
    fiveYearDieselTcoVnd,
    fiveYearEvTcoVnd,
    fiveYearNetTcoSavingsVnd,
    fiveYearNetTcoSavingsUsd,
    monthlySeries,
  };
}
