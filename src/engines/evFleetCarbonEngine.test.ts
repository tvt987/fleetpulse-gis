import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EV_ELECTRIFICATION_INPUT,
  DIESEL_SCOPE1_KG_CO2_PER_LITER,
  TCO_HORIZON_MONTHS,
  evaluateEvFleetElectrification,
} from './evFleetCarbonEngine';

describe('evFleetCarbonEngine', () => {
  it('computes realistic baseline 15-van HCMC fleet electrification ROI with sub-60-month TCO crossover', () => {
    const res = evaluateEvFleetElectrification(DEFAULT_EV_ELECTRIFICATION_INPUT);

    expect(res.fleetSize).toBe(15);
    expect(res.annualFleetKm).toBe(15 * 145 * 300);
    expect(res.annualFuelEnergySavingsVnd).toBeGreaterThan(1_000_000_000);
    expect(res.annualTotalOpexSavingsUsd).toBeGreaterThan(60_000);
    expect(res.breakevenMonth).not.toBeNull();
    expect(res.breakevenMonth!).toBeGreaterThan(12);
    expect(res.breakevenMonth!).toBeLessThan(48);
    expect(res.fiveYearNetTcoSavingsVnd).toBeGreaterThan(0);
    expect(res.monthlySeries.length).toBe(TCO_HORIZON_MONTHS + 1);
  });

  it('produces exact Scope-1 Diesel CO2e vs Scope-2 Vietnam EVN grid CO2e savings', () => {
    const res = evaluateEvFleetElectrification(DEFAULT_EV_ELECTRIFICATION_INPUT);

    const expectedScope1 = Number(
      ((res.annualDieselLiters * DIESEL_SCOPE1_KG_CO2_PER_LITER) / 1000).toFixed(2),
    );
    expect(res.annualScope1DieselCo2eTonnes).toBeCloseTo(expectedScope1, 2);
    expect(res.annualScope2EvGridCo2eTonnes).toBeGreaterThan(0);
    expect(res.annualScope2EvGridCo2eTonnes).toBeLessThan(res.annualScope1DieselCo2eTonnes);
    expect(res.annualNetCo2eAvoidedTonnes).toBeCloseTo(
      res.annualScope1DieselCo2eTonnes - res.annualScope2EvGridCo2eTonnes,
      2,
    );
    expect(res.co2ReductionPct).toBeGreaterThan(45);
    expect(res.fiveYearNetCo2eAvoidedTonnes).toBeCloseTo(
      res.annualNetCo2eAvoidedTonnes * 5,
      1,
    );
  });

  it('applies urban regenerative braking bonus to reduce effective kWh/100km, energy cost, and Scope-2 CO2e', () => {
    const noRegen = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      urbanRegenBonusPct: 0,
    });
    const highRegen = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      urbanRegenBonusPct: 25,
    });

    expect(highRegen.effectiveEvKwhPer100Km).toBeCloseTo(
      noRegen.effectiveEvKwhPer100Km * 0.75,
      2,
    );
    expect(highRegen.annualEvEnergyCostVnd).toBeLessThan(noRegen.annualEvEnergyCostVnd);
    expect(highRegen.annualScope2EvGridCo2eTonnes).toBeLessThan(
      noRegen.annualScope2EvGridCo2eTonnes,
    );
    expect(highRegen.annualNetCo2eAvoidedTonnes).toBeGreaterThan(
      noRegen.annualNetCo2eAvoidedTonnes,
    );
    expect(highRegen.breakevenExactMonth!).toBeLessThan(noRegen.breakevenExactMonth!);
  });

  it('scales annual savings, CapEx premium, and CO2e linearly with fleet size (5 to 50 vans) while keeping breakeven month invariant', () => {
    const smallFleet = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      fleetSize: 5,
    });
    const largeFleet = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      fleetSize: 50,
    });

    expect(largeFleet.annualFleetKm).toBe(smallFleet.annualFleetKm * 10);
    expect(largeFleet.capexPremiumTotalVnd).toBe(smallFleet.capexPremiumTotalVnd * 10);
    expect(largeFleet.annualNetCo2eAvoidedTonnes).toBeCloseTo(
      smallFleet.annualNetCo2eAvoidedTonnes * 10,
      1,
    );
    expect(largeFleet.breakevenMonth).toBe(smallFleet.breakevenMonth);
  });

  it('shortens breakeven crossover month as daily route kilometers per van increase', () => {
    const lowMileage = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      dailyKmPerVan: 70,
    });
    const highMileage = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      dailyKmPerVan: 220,
    });

    expect(highMileage.breakevenExactMonth!).toBeLessThan(lowMileage.breakevenExactMonth!);
    expect(highMileage.fiveYearNetTcoSavingsVnd).toBeGreaterThan(
      lowMileage.fiveYearNetTcoSavingsVnd,
    );
  });

  it('improves EV payback when diesel prices rise or EVN charging tariff drops', () => {
    const base = evaluateEvFleetElectrification(DEFAULT_EV_ELECTRIFICATION_INPUT);
    const expensiveDiesel = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      dieselPriceVndPerLiter: 28_000,
    });
    const offPeakEvn = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      evnTariffVndPerKwh: 1_900,
    });

    expect(expensiveDiesel.breakevenExactMonth!).toBeLessThan(base.breakevenExactMonth!);
    expect(offPeakEvn.breakevenExactMonth!).toBeLessThan(base.breakevenExactMonth!);
  });

  it('returns null breakevenMonth within 60-month horizon for very low mileage + high tariff fleets', () => {
    const slowPayback = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      dailyKmPerVan: 25,
      evnTariffVndPerKwh: 5_500,
    });

    expect(slowPayback.breakevenMonth).toBeNull();
    expect(slowPayback.fiveYearNetTcoSavingsVnd).toBeLessThan(0);
  });

  it('keeps monthly cumulative TCO series strictly monotonic and matches month-0 CapEx and month-60 totals', () => {
    const res = evaluateEvFleetElectrification(DEFAULT_EV_ELECTRIFICATION_INPUT);
    const m0 = res.monthlySeries[0];
    const m60 = res.monthlySeries[60];

    expect(m0.month).toBe(0);
    expect(m0.evCumulativeVnd - m0.dieselCumulativeVnd).toBe(res.capexPremiumTotalVnd);
    expect(m60.dieselCumulativeVnd).toBe(res.fiveYearDieselTcoVnd);
    expect(m60.evCumulativeVnd).toBe(res.fiveYearEvTcoVnd);
    expect(m60.netSavingsVnd).toBe(res.fiveYearNetTcoSavingsVnd);

    for (let i = 1; i < res.monthlySeries.length; i++) {
      expect(res.monthlySeries[i].dieselCumulativeVnd).toBeGreaterThan(
        res.monthlySeries[i - 1].dieselCumulativeVnd,
      );
      expect(res.monthlySeries[i].evCumulativeVnd).toBeGreaterThan(
        res.monthlySeries[i - 1].evCumulativeVnd,
      );
    }
  });

  it('confirms exact crossover transition in monthlySeries at breakevenMonth', () => {
    const res = evaluateEvFleetElectrification(DEFAULT_EV_ELECTRIFICATION_INPUT);
    expect(res.breakevenMonth).not.toBeNull();
    const bm = res.breakevenMonth!;

    expect(res.monthlySeries[bm - 1].evCumulativeVnd).toBeGreaterThan(
      res.monthlySeries[bm - 1].dieselCumulativeVnd,
    );
    expect(res.monthlySeries[bm].evCumulativeVnd).toBeLessThanOrEqual(
      res.monthlySeries[bm].dieselCumulativeVnd,
    );
  });

  it('handles zero CapEx premium gracefully with immediate month-0 breakeven', () => {
    const parity = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      dieselCapexVndPerVan: 950_000_000,
      evCapexVndPerVan: 950_000_000,
    });

    expect(parity.capexPremiumTotalVnd).toBe(0);
    expect(parity.breakevenMonth).toBe(0);
    expect(parity.breakevenExactMonth).toBe(0);
  });

  it('clamps extreme out-of-range inputs cleanly without NaN or negative km', () => {
    const res = evaluateEvFleetElectrification({
      fleetSize: -20,
      dailyKmPerVan: 9999,
      dieselPriceVndPerLiter: 1,
      evnTariffVndPerKwh: -500,
      urbanRegenBonusPct: 99,
    });

    expect(res.fleetSize).toBe(1);
    expect(res.dailyKmPerVan).toBe(600);
    expect(res.urbanRegenBonusPct).toBe(35);
    expect(Number.isFinite(res.annualNetCo2eAvoidedTonnes)).toBe(true);
    expect(Number.isFinite(res.fiveYearNetTcoSavingsUsd)).toBe(true);
  });

  it('reflects zero Scope-2 CO2e if fleet charges exclusively from 100% rooftop solar PPA (grid factor = 0)', () => {
    const solarCharged = evaluateEvFleetElectrification({
      ...DEFAULT_EV_ELECTRIFICATION_INPUT,
      vnGridEmissionFactorKgPerKwh: 0,
    });

    expect(solarCharged.annualScope2EvGridCo2eTonnes).toBe(0);
    expect(solarCharged.annualNetCo2eAvoidedTonnes).toBe(
      solarCharged.annualScope1DieselCo2eTonnes,
    );
    expect(solarCharged.co2ReductionPct).toBe(100);
  });
});
