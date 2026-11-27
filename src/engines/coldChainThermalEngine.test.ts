import { describe, expect, it } from 'vitest';
import {
  EMERGENCY_COLD_DEPOTS,
  THERMAL_CARGO_PROFILES,
  computeMeanKineticTemperatureC,
  findNearestColdDepot,
  simulateColdChainThermalExcursion,
} from './coldChainThermalEngine';

describe('coldChainThermalEngine', () => {
  it('computes exact USP <1079> Mean Kinetic Temperature equal to constant temperature when flat', () => {
    const flat = Array.from({ length: 60 }, () => 4.5);
    expect(computeMeanKineticTemperatureC(flat)).toBeCloseTo(4.5, 2);
  });

  it('weights thermal excursions more heavily than arithmetic mean (MKT > arithmetic mean)', () => {
    const temps = [-18.5, -18.5, -18.5, -18.5, 12.0, 18.0];
    const arithmetic = temps.reduce((a, b) => a + b, 0) / temps.length;
    const mkt = computeMeanKineticTemperatureC(temps);
    expect(mkt).toBeGreaterThan(arithmetic);
  });

  it('handles empty temperature arrays safely in computeMeanKineticTemperatureC', () => {
    expect(computeMeanKineticTemperatureC([])).toBe(0);
  });

  it('keeps -18C Frozen Pharma/Seafood nominal with zero critical breach under normal HCMC 34C operation', () => {
    const res = simulateColdChainThermalExcursion({
      profileId: 'FROZEN_PHARMA_SEAFOOD',
      ambientTempC: 34,
      doorOpenMinPerStop: 5,
      faultMode: 'NONE',
    });

    expect(res.points.length).toBe(109); // 0..540 min in 5-min steps
    expect(res.criticalBreachMinutes).toBe(0);
    expect(res.timeToBreachMin).toBeNull();
    expect(res.spoilageRiskLevel).toBe('LOW');
    expect(res.meanKineticTempC).toBeLessThan(-15.0);
  });

  it('keeps +2C..+8C Vaccine Biologics inside USP safe threshold under healthy short-door stops', () => {
    const res = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 3,
      faultMode: 'NONE',
    });

    expect(res.criticalBreachMinutes).toBe(0);
    expect(res.spoilageRiskLevel).toBe('LOW');
    expect(res.meanKineticTempC).toBeGreaterThanOrEqual(2.0);
    expect(res.meanKineticTempC).toBeLessThanOrEqual(8.0);
  });

  it('models +12C Fresh Produce profile with accurate setpoint and bounded thermal curve', () => {
    const res = simulateColdChainThermalExcursion({
      profileId: 'FRESH_PRODUCE',
      ambientTempC: 34,
      doorOpenMinPerStop: 4,
      faultMode: 'NONE',
    });

    expect(res.profile.id).toBe('FRESH_PRODUCE');
    expect(res.points[0].tempC).toBeCloseTo(THERMAL_CARGO_PROFILES.FRESH_PRODUCE.setpointC, 1);
    expect(res.criticalBreachMinutes).toBe(0);
    expect(res.peakTempC).toBeLessThan(16.0);
  });

  it('triggers severe thermal breach, rising MKT, finite Time-to-Breach, and CRITICAL risk on REEFER_FAULT', () => {
    const normal = simulateColdChainThermalExcursion({
      profileId: 'FROZEN_PHARMA_SEAFOOD',
      ambientTempC: 34,
      doorOpenMinPerStop: 6,
      faultMode: 'NONE',
    });

    const faulted = simulateColdChainThermalExcursion({
      profileId: 'FROZEN_PHARMA_SEAFOOD',
      ambientTempC: 34,
      doorOpenMinPerStop: 6,
      faultMode: 'REEFER_FAULT',
      faultStartMin: 180,
    });

    expect(faulted.meanKineticTempC).toBeGreaterThan(normal.meanKineticTempC + 10);
    expect(faulted.peakTempC).toBeGreaterThan(15);
    expect(faulted.criticalBreachMinutes).toBeGreaterThan(250);
    expect(faulted.timeToBreachMin).not.toBeNull();
    expect(faulted.timeToBreachMin!).toBeGreaterThan(5);
    expect(faulted.timeToBreachMin!).toBeLessThan(60);
    expect(faulted.spoilageRiskLevel).toBe('CRITICAL');
    expect(faulted.cargoValueAtRiskVnd).toBeGreaterThan(0);
    expect(faulted.cargoValueAtRiskUsd).toBeGreaterThan(0);
  });

  it('models DOOR_AJAR continuous humid ingress causing sustained excursion & breach on Vaccine Biologics', () => {
    const ajar = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 6,
      faultMode: 'DOOR_AJAR',
      faultStartMin: 180,
    });

    expect(ajar.peakTempC).toBeGreaterThan(8.0);
    expect(ajar.criticalBreachMinutes).toBeGreaterThan(200);
    expect(ajar.timeToBreachMin).not.toBeNull();
    expect(ajar.spoilageRiskLevel).toBe('CRITICAL');
    expect(ajar.cargoValueAtRiskVnd).toBeGreaterThan(500_000_000);
  });

  it('accelerates Time-to-Breach and increases peak temp under hotter HCMC ambient temperatures', () => {
    const coolAmbient = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 24,
      doorOpenMinPerStop: 6,
      faultMode: 'REEFER_FAULT',
      faultStartMin: 180,
    });

    const hotAmbient = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 40,
      doorOpenMinPerStop: 6,
      faultMode: 'REEFER_FAULT',
      faultStartMin: 180,
    });

    expect(hotAmbient.peakTempC).toBeGreaterThan(coolAmbient.peakTempC);
    expect(hotAmbient.meanKineticTempC).toBeGreaterThan(coolAmbient.meanKineticTempC);
    expect(hotAmbient.timeToBreachMin!).toBeLessThanOrEqual(coolAmbient.timeToBreachMin!);
  });

  it('increases peak excursion temperature as door-open stop duration increases from 2 to 12 min', () => {
    const shortDoor = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 2,
      faultMode: 'NONE',
    });

    const longDoor = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 12,
      faultMode: 'NONE',
    });

    expect(longDoor.peakTempC).toBeGreaterThan(shortDoor.peakTempC);
    expect(longDoor.meanKineticTempC).toBeGreaterThan(shortDoor.meanKineticTempC);
  });

  it('selects the geographically closest Southern Corridor cold depot using road Haversine math', () => {
    const nearCatLai = findNearestColdDepot({ lat: 10.764, lng: 106.790 });
    expect(nearCatLai.depotId).toBe('DEPOT-CL-02');
    expect(nearCatLai.roadDistanceKm).toBeLessThan(2);

    const nearAirport = findNearestColdDepot({ lat: 10.812, lng: 106.665 });
    expect(nearAirport.depotId).toBe('DEPOT-TSN-03');
    expect(nearAirport.etaMin).toBeGreaterThanOrEqual(6);
    expect(EMERGENCY_COLD_DEPOTS.length).toBeGreaterThanOrEqual(5);
  });

  it('rescues cargo value and slashes critical breach minutes when 1-Click Emergency Cold-Depot Reroute is engaged', () => {
    const unmitigated = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 6,
      faultMode: 'REEFER_FAULT',
      faultStartMin: 180,
      vehiclePosition: { lat: 10.7795, lng: 106.7315 },
      emergencyReroute: false,
    });

    const mitigated = simulateColdChainThermalExcursion({
      profileId: 'VACCINE_BIOLOGICS',
      ambientTempC: 34,
      doorOpenMinPerStop: 6,
      faultMode: 'REEFER_FAULT',
      faultStartMin: 180,
      vehiclePosition: { lat: 10.7795, lng: 106.7315 },
      emergencyReroute: true,
    });

    expect(mitigated.emergencyRerouted).toBe(true);
    expect(mitigated.rerouteArrivalMinute).not.toBeNull();
    expect(mitigated.criticalBreachMinutes).toBeLessThan(unmitigated.criticalBreachMinutes);
    expect(mitigated.finalTempC).toBeLessThan(6.0);
    expect(mitigated.cargoValueAtRiskVnd).toBeLessThan(unmitigated.cargoValueAtRiskVnd);
    expect(mitigated.mitigatedValueRescuedVnd).toBeGreaterThan(500_000_000);
    expect(mitigated.mitigatedBreachMinutesAvoided).toBeGreaterThan(250);
  });

  it('clamps extreme out-of-range inputs safely without producing NaN or Infinity', () => {
    const res = simulateColdChainThermalExcursion({
      profileId: 'FROZEN_PHARMA_SEAFOOD',
      ambientTempC: 999,
      doorOpenMinPerStop: -10,
      faultMode: 'REEFER_FAULT',
      faultStartMin: -50,
    });

    expect(Number.isFinite(res.meanKineticTempC)).toBe(true);
    expect(Number.isFinite(res.spoilageRiskPct)).toBe(true);
    expect(res.ambientTempC).toBe(48);
    expect(res.doorOpenMinPerStop).toBe(0);
    expect(res.faultStartMin).toBe(0);
  });
});
