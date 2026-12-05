import { roadDistanceKm } from './geoMathEngine';
import type { LatLng } from './types';

export type ThermalCargoProfileId =
  | 'FROZEN_PHARMA_SEAFOOD'
  | 'VACCINE_BIOLOGICS'
  | 'FRESH_PRODUCE';

export type ThermalFaultMode = 'NONE' | 'REEFER_FAULT' | 'DOOR_AJAR';

export type SpoilageRiskLevel = 'LOW' | 'ELEVATED' | 'HIGH' | 'CRITICAL';

export interface ThermalCargoProfile {
  id: ThermalCargoProfileId;
  code: string;
  labelEn: string;
  labelVi: string;
  shortLabelEn: string;
  shortLabelVi: string;
  setpointC: number;
  minSafeC: number;
  maxSafeC: number;
  warningHighC: number;
  criticalBreachC: number;
  defaultCargoValueVnd: number;
  /** Passive thermal ingress rate per minute with sealed doors during fault (min^-1) */
  closedInsulationKPerMin: number;
  /** Additional thermal ingress rate per minute when cargo door is open (min^-1) */
  doorOpenKPerMin: number;
  /** Active compressor pull-down coefficient per minute (min^-1) */
  compressorPullKPerMin: number;
  /** Emergency stationary cold-dock pull-down coefficient per minute (min^-1) */
  depotRecoveryKPerMin: number;
}

export interface ColdHubEmergencyDepot {
  id: string;
  code: string;
  name: string;
  nameVi: string;
  district: string;
  position: LatLng;
}

export interface NearestColdDepotMatch {
  depotId: string;
  code: string;
  name: string;
  nameVi: string;
  district: string;
  position: LatLng;
  roadDistanceKm: number;
  etaMin: number;
}

export interface ThermalSimulationInput {
  profileId: ThermalCargoProfileId;
  /** Ambient Ho Chi Minh City outside temperature (°C), default 34°C */
  ambientTempC: number;
  /** Door-open dwell duration per stop (minutes), 2..12 min */
  doorOpenMinPerStop: number;
  /** Number of delivery door-open stops across the 9-hour shift (default 6) */
  stopCount?: number;
  /** Fault injection mode */
  faultMode: ThermalFaultMode;
  /** Minute within 9-hour shift when fault starts (default 180 = 11:00) */
  faultStartMin?: number;
  /** Total shift length in minutes (default 540 = 9 hours, 08:00..17:00) */
  shiftDurationMin?: number;
  /** Sampling interval in minutes (default 5 min) */
  stepMin?: number;
  /** Cargo monetary value in VND (optional override) */
  cargoValueVnd?: number;
  /** Current live truck position for nearest cold-depot calculation */
  vehiclePosition?: LatLng;
  /** Whether 1-click Emergency Nearest-Cold-Depot Reroute is engaged */
  emergencyReroute?: boolean;
}

export interface ThermalTimePoint {
  minute: number;
  hourOffset: number;
  clockLabel: string;
  tempC: number;
  doorOpen: boolean;
  faultActive: boolean;
  excursion: boolean;
  criticalBreach: boolean;
  reroutedToDepot: boolean;
}

export interface ColdChainThermalSimulationResult {
  profile: ThermalCargoProfile;
  ambientTempC: number;
  doorOpenMinPerStop: number;
  faultMode: ThermalFaultMode;
  faultStartMin: number;
  shiftDurationMin: number;
  points: ThermalTimePoint[];
  /** USP <1079> / ICH Q1A exact Mean Kinetic Temperature (°C) */
  meanKineticTempC: number;
  arithmeticMeanTempC: number;
  peakTempC: number;
  minTempC: number;
  finalTempC: number;
  excursionMinutes: number;
  criticalBreachMinutes: number;
  /** Minutes elapsed from fault onset (or shift start if no fault) until first critical breach; null if never breached */
  timeToBreachMin: number | null;
  /** Absolute shift minute (0..540) when critical breach first occurred; null if never breached */
  firstBreachMinute: number | null;
  spoilageRiskPct: number;
  spoilageRiskLevel: SpoilageRiskLevel;
  cargoValueTotalVnd: number;
  cargoValueTotalUsd: number;
  cargoValueAtRiskVnd: number;
  cargoValueAtRiskUsd: number;
  nearestColdDepot: NearestColdDepotMatch;
  emergencyRerouted: boolean;
  rerouteArrivalMinute: number | null;
  /** Estimated VND rescued compared to unmitigated trajectory when emergency reroute is active */
  mitigatedValueRescuedVnd: number;
  mitigatedValueRescuedUsd: number;
  mitigatedBreachMinutesAvoided: number;
}

export const VND_PER_USD = 25_000;
/** Standard USP <1079> / ICH Q1A activation energy ratio ΔH / R = 83.14472 / 0.008314472 = 10000 K */
export const USP_ACTIVATION_ENERGY_OVER_R_K = 10_000;
export const KELVIN_OFFSET = 273.15;
export const EMERGENCY_REROUTE_SPEED_KMH = 46;
export const DISPATCH_REACTION_DELAY_MIN = 10;
export const DOCK_TRANSFER_SETUP_MIN = 5;

export const THERMAL_CARGO_PROFILES: Record<ThermalCargoProfileId, ThermalCargoProfile> = {
  FROZEN_PHARMA_SEAFOOD: {
    id: 'FROZEN_PHARMA_SEAFOOD',
    code: 'FRZ-18',
    labelEn: '-18°C Frozen Pharma / Seafood',
    labelVi: '-18°C Dược Đông / Hải Sản',
    shortLabelEn: '-18°C Frozen',
    shortLabelVi: '-18°C Đông Sâu',
    setpointC: -18.5,
    minSafeC: -22.0,
    maxSafeC: -15.0,
    warningHighC: -15.0,
    criticalBreachC: -12.0,
    defaultCargoValueVnd: 450_000_000,
    closedInsulationKPerMin: 0.0044,
    doorOpenKPerMin: 0.015,
    compressorPullKPerMin: 0.17,
    depotRecoveryKPerMin: 0.24,
  },
  VACCINE_BIOLOGICS: {
    id: 'VACCINE_BIOLOGICS',
    code: 'VAC-28',
    labelEn: '+2°C–+8°C Vaccine Biologics',
    labelVi: '+2°C–+8°C Vắc-Xin & Sinh Phẩm',
    shortLabelEn: '+2..+8°C Vaccine',
    shortLabelVi: '+2..+8°C Vắc-Xin',
    setpointC: 4.5,
    minSafeC: 2.0,
    maxSafeC: 8.0,
    warningHighC: 6.8,
    criticalBreachC: 8.0,
    defaultCargoValueVnd: 1_850_000_000,
    closedInsulationKPerMin: 0.0048,
    doorOpenKPerMin: 0.017,
    compressorPullKPerMin: 0.19,
    depotRecoveryKPerMin: 0.28,
  },
  FRESH_PRODUCE: {
    id: 'FRESH_PRODUCE',
    code: 'PRD-12',
    labelEn: '+12°C Fresh Produce',
    labelVi: '+12°C Nông Sản Tươi',
    shortLabelEn: '+12°C Produce',
    shortLabelVi: '+12°C Nông Sản',
    setpointC: 12.0,
    minSafeC: 8.0,
    maxSafeC: 14.0,
    warningHighC: 14.0,
    criticalBreachC: 16.0,
    defaultCargoValueVnd: 165_000_000,
    closedInsulationKPerMin: 0.0056,
    doorOpenKPerMin: 0.020,
    compressorPullKPerMin: 0.15,
    depotRecoveryKPerMin: 0.22,
  },
};

export const EMERGENCY_COLD_DEPOTS: readonly ColdHubEmergencyDepot[] = [
  {
    id: 'DEPOT-ST-01',
    code: 'ST-COLD-HUB',
    name: 'Song Than Cold-Hub Consolidation Depot',
    nameVi: 'Kho Lạnh Tổng Hợp Sóng Thần',
    district: 'Di An, Binh Duong',
    position: { lat: 10.8935, lng: 106.7475 },
  },
  {
    id: 'DEPOT-CL-02',
    code: 'CL-REEFER-HUB',
    name: 'Cat Lai Cold Terminal Gate B',
    nameVi: 'Kho Lạnh Cảng Cát Lái Cổng B',
    district: 'Thu Duc / Cat Lai',
    position: { lat: 10.7615, lng: 106.7918 },
  },
  {
    id: 'DEPOT-TSN-03',
    code: 'TSN-PHARMA-VAULT',
    name: 'Tan Son Nhat Air Cargo Cold Vault',
    nameVi: 'Kho Lạnh Dược Hàng Không Tân Sơn Nhất',
    district: 'Tan Binh, HCMC',
    position: { lat: 10.8142, lng: 106.6638 },
  },
  {
    id: 'DEPOT-BH-04',
    code: 'AMATA-COLD-04',
    name: 'Amata Bien Hoa Cold Storage',
    nameVi: 'Kho Lạnh KCN Amata Biên Hòa',
    district: 'Bien Hoa, Dong Nai',
    position: { lat: 10.9462, lng: 106.8745 },
  },
  {
    id: 'DEPOT-BC-05',
    code: 'BC-FROZEN-05',
    name: 'Binh Chanh Frozen Logistics Hub',
    nameVi: 'Trung Tâm Đông Lạnh Bình Chánh',
    district: 'Binh Chanh, HCMC',
    position: { lat: 10.7285, lng: 106.6125 },
  },
];

const DEFAULT_TRUCK_CORRIDOR_POS: LatLng = { lat: 10.7795, lng: 106.7315 };

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function formatShiftMinute(shiftStartMin: number, offsetMin: number): string {
  const total = Math.round(shiftStartMin + offsetMin);
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Closed-form Newton's Law of Cooling/Heating:
 *   T(t) = T_amb + (T_0 - T_amb) * exp(-k * t)
 * Verified across TS and .NET 10 in tests/golden_vectors.json.
 */
export function computeNewtonCoolingTempC(
  initialTempC: number,
  ambientTempC: number,
  kPerMin: number,
  elapsedMin: number,
): number {
  const safeK = Math.max(0, kPerMin);
  const safeT = Math.max(0, elapsedMin);
  return Number(
    (ambientTempC + (initialTempC - ambientTempC) * Math.exp(-safeK * safeT)).toFixed(4),
  );
}

/**
 * Exact closed-form breach timestamp t_breach (minutes) for T(t) to reach breachTempC:
 *   t_breach = -(1 / k) * ln((T_amb - T_breach) / (T_amb - T_0))
 * Returns 0 if already breached, or null if threshold cannot be reached.
 */
export function computeNewtonBreachTimeMin(
  initialTempC: number,
  ambientTempC: number,
  breachTempC: number,
  kPerMin: number,
): number | null {
  if (kPerMin <= 0) return null;
  if (ambientTempC > initialTempC) {
    if (initialTempC >= breachTempC) return 0;
    if (breachTempC >= ambientTempC) return null;
  } else if (ambientTempC < initialTempC) {
    if (initialTempC <= breachTempC) return 0;
    if (breachTempC <= ambientTempC) return null;
  } else {
    return null;
  }
  const ratio = (ambientTempC - breachTempC) / (ambientTempC - initialTempC);
  if (ratio <= 0 || ratio >= 1) return null;
  return Number((-Math.log(ratio) / kPerMin).toFixed(4));
}

/**
 * Computes exact USP <1079> / ICH Q1A Mean Kinetic Temperature (°C) using the
 * Arrhenius non-linear weighting equation with ΔH / R = 10,000 K.
 */
export function computeMeanKineticTemperatureC(tempsC: readonly number[]): number {
  if (tempsC.length === 0) return 0;

  let expSum = 0;
  for (let i = 0; i < tempsC.length; i++) {
    const tempK = Math.max(150, tempsC[i] + KELVIN_OFFSET);
    expSum += Math.exp(-USP_ACTIVATION_ENERGY_OVER_R_K / tempK);
  }

  const avgExp = expSum / tempsC.length;
  if (avgExp <= 0 || !Number.isFinite(avgExp)) {
    return Number((tempsC.reduce((a, b) => a + b, 0) / tempsC.length).toFixed(2));
  }

  const mktKelvin = USP_ACTIVATION_ENERGY_OVER_R_K / -Math.log(avgExp);
  return Number((mktKelvin - KELVIN_OFFSET).toFixed(2));
}

/**
 * Finds the nearest emergency refrigerated depot along the corridor using
 * WGS84 Haversine distance with regional 1.28x road tortuosity.
 */
export function findNearestColdDepot(
  vehiclePosition: LatLng = DEFAULT_TRUCK_CORRIDOR_POS,
  depots: readonly ColdHubEmergencyDepot[] = EMERGENCY_COLD_DEPOTS,
): NearestColdDepotMatch {
  let best = depots[0];
  let bestDistKm = Infinity;

  for (const depot of depots) {
    const dist = roadDistanceKm(vehiclePosition, depot.position);
    if (dist < bestDistKm) {
      bestDistKm = dist;
      best = depot;
    }
  }

  const roundedKm = Number(bestDistKm.toFixed(2));
  const driveMin = (roundedKm / EMERGENCY_REROUTE_SPEED_KMH) * 60;
  const etaMin = Math.max(6, Math.round(driveMin + DOCK_TRANSFER_SETUP_MIN));

  return {
    depotId: best.id,
    code: best.code,
    name: best.name,
    nameVi: best.nameVi,
    district: best.district,
    position: best.position,
    roadDistanceKm: roundedKm,
    etaMin,
  };
}

function buildStopWindows(
  shiftDurationMin: number,
  stopCount: number,
  doorOpenMinPerStop: number,
): Array<{ start: number; end: number }> {
  const safeCount = Math.round(clamp(stopCount, 0, 18));
  if (safeCount === 0 || doorOpenMinPerStop <= 0) return [];

  const spacing = shiftDurationMin / (safeCount + 1);
  const windows: Array<{ start: number; end: number }> = [];
  for (let i = 1; i <= safeCount; i++) {
    const start = Math.round(spacing * i);
    windows.push({ start, end: start + doorOpenMinPerStop });
  }
  return windows;
}

function runCoreSimulation(
  input: ThermalSimulationInput,
  nearestColdDepot: NearestColdDepotMatch,
  forceEmergencyReroute: boolean,
): Omit<
  ColdChainThermalSimulationResult,
  'mitigatedValueRescuedVnd' | 'mitigatedValueRescuedUsd' | 'mitigatedBreachMinutesAvoided'
> {
  const profile = THERMAL_CARGO_PROFILES[input.profileId];
  const ambientTempC = Number(clamp(input.ambientTempC, 18, 48).toFixed(1));
  const doorOpenMinPerStop = Number(clamp(input.doorOpenMinPerStop, 0, 20).toFixed(1));
  const stopCount = input.stopCount ?? 6;
  const shiftDurationMin = Math.round(clamp(input.shiftDurationMin ?? 540, 60, 1440));
  const stepMin = Math.round(clamp(input.stepMin ?? 5, 1, 30));
  const faultStartMin = Math.round(
    clamp(input.faultStartMin ?? 180, 0, Math.max(0, shiftDurationMin - stepMin)),
  );
  const cargoValueTotalVnd = Math.round(
    input.cargoValueVnd && input.cargoValueVnd > 0
      ? input.cargoValueVnd
      : profile.defaultCargoValueVnd,
  );
  const cargoValueTotalUsd = Math.round(cargoValueTotalVnd / VND_PER_USD);

  const rerouteActive = forceEmergencyReroute && input.faultMode !== 'NONE';
  const rerouteArrivalMinute = rerouteActive
    ? Math.min(
        shiftDurationMin,
        faultStartMin + DISPATCH_REACTION_DELAY_MIN + nearestColdDepot.etaMin,
      )
    : null;

  const stopWindows = buildStopWindows(shiftDurationMin, stopCount, doorOpenMinPerStop);
  const points: ThermalTimePoint[] = [];

  // Integrate at 1-minute internal sub-steps for exact Newton ODE stability
  let tempC = profile.setpointC;
  let excursionMinutes = 0;
  let criticalBreachMinutes = 0;
  let firstBreachMinute: number | null = null;
  let excessDegreeMinutes = 0;
  let breachDegreeMinutes = 0;
  let minTempC = tempC;
  let peakTempC = tempC;
  const allMinuteTemps: number[] = [];

  for (let m = 0; m <= shiftDurationMin; m++) {
    const atDepot = rerouteArrivalMinute !== null && m >= rerouteArrivalMinute;
    const faultActive = input.faultMode !== 'NONE' && m >= faultStartMin && !atDepot;
    const scheduledDoorOpen =
      !atDepot && stopWindows.some((w) => m >= w.start && m < w.end);
    const doorOpen = scheduledDoorOpen || (faultActive && input.faultMode === 'DOOR_AJAR');

    if (m > 0) {
      if (atDepot) {
        // Cargo transferred into stationary Cold-Hub dock: strong pull-down to setpoint
        const target = profile.setpointC;
        tempC = target + (tempC - target) * Math.exp(-profile.depotRecoveryKPerMin);
      } else if (faultActive && input.faultMode === 'REEFER_FAULT') {
        // Complete compressor failure: pure Newton's Law of Heating toward tropical ambient
        const kEff =
          profile.closedInsulationKPerMin +
          (scheduledDoorOpen ? profile.doorOpenKPerMin : 0);
        tempC = ambientTempC - (ambientTempC - tempC) * Math.exp(-kEff);
      } else if (faultActive && input.faultMode === 'DOOR_AJAR') {
        // Seal / curtain ajar: warm humid ingress fighting degraded 25% cooling output
        const kIngress = profile.closedInsulationKPerMin + profile.doorOpenKPerMin * 1.45;
        const kCoolDegraded = profile.compressorPullKPerMin * 0.25;
        const tEq =
          (kIngress * ambientTempC + kCoolDegraded * profile.setpointC) /
          (kIngress + kCoolDegraded);
        const kTotal = kIngress + kCoolDegraded;
        tempC = tEq + (tempC - tEq) * Math.exp(-kTotal);
      } else if (scheduledDoorOpen) {
        // Healthy compressor + PVC strip air curtain running while rear door is open at delivery dock
        const kIngress = profile.closedInsulationKPerMin + profile.doorOpenKPerMin;
        const kCoolDoor = profile.compressorPullKPerMin * 0.55;
        const tEq =
          (kIngress * ambientTempC + kCoolDoor * profile.setpointC) /
          (kIngress + kCoolDoor);
        const kTotal = kIngress + kCoolDoor;
        tempC = tEq + (tempC - tEq) * Math.exp(-kTotal);
      } else {
        // Normal sealed-door PID refrigeration cycle maintaining setpoint
        const cycleWave = Math.sin((m / 30) * Math.PI) * 0.25;
        const target = profile.setpointC + cycleWave;
        const kCool = profile.compressorPullKPerMin;
        const kLeak = profile.closedInsulationKPerMin * 0.15;
        const tEq = (kCool * target + kLeak * ambientTempC) / (kCool + kLeak);
        tempC = tEq + (tempC - tEq) * Math.exp(-(kCool + kLeak));
      }
    }

    const roundedTemp = Number(tempC.toFixed(2));
    allMinuteTemps.push(roundedTemp);
    if (roundedTemp > peakTempC) peakTempC = roundedTemp;
    if (roundedTemp < minTempC) minTempC = roundedTemp;

    const isExcursion = roundedTemp > profile.maxSafeC || roundedTemp < profile.minSafeC;
    const isCritical = roundedTemp > profile.criticalBreachC;

    if (m > 0) {
      if (isExcursion) {
        excursionMinutes += 1;
        excessDegreeMinutes += Math.max(0, roundedTemp - profile.maxSafeC);
      }
      if (isCritical) {
        criticalBreachMinutes += 1;
        breachDegreeMinutes += Math.max(0, roundedTemp - profile.criticalBreachC);
        if (firstBreachMinute === null) {
          firstBreachMinute = m;
        }
      }
    }

    if (m % stepMin === 0 || m === shiftDurationMin) {
      points.push({
        minute: m,
        hourOffset: Number((m / 60).toFixed(2)),
        clockLabel: formatShiftMinute(480, m),
        tempC: roundedTemp,
        doorOpen,
        faultActive,
        excursion: isExcursion,
        criticalBreach: isCritical,
        reroutedToDepot: atDepot,
      });
    }
  }

  const meanKineticTempC = computeMeanKineticTemperatureC(allMinuteTemps);
  const arithmeticMeanTempC = Number(
    (allMinuteTemps.reduce((a, b) => a + b, 0) / allMinuteTemps.length).toFixed(2),
  );

  // Time-to-Breach measured from fault injection onset (or shift start if no fault injected)
  let timeToBreachMin: number | null = null;
  if (firstBreachMinute !== null) {
    const refStart = input.faultMode !== 'NONE' ? faultStartMin : 0;
    timeToBreachMin = Math.max(0, firstBreachMinute - refStart);
  }

  // Pharmaceutical/Food Cold-Chain Spoilage Risk Score (0..100%)
  // Sensitive to vaccine biologics (tight USP 2-8C band), critical breach minutes, and MKT excess
  const sensitivityMultiplier =
    profile.id === 'VACCINE_BIOLOGICS'
      ? 1.45
      : profile.id === 'FROZEN_PHARMA_SEAFOOD'
        ? 1.1
        : 0.9;

  const mktExcessC = Math.max(0, meanKineticTempC - profile.maxSafeC);
  const rawRisk =
    (excursionMinutes * 0.14 +
      criticalBreachMinutes * 0.36 +
      excessDegreeMinutes * 0.018 +
      breachDegreeMinutes * 0.045 +
      mktExcessC * 7.5) *
    sensitivityMultiplier;

  const spoilageRiskPct = Number(clamp(rawRisk, 0, 100).toFixed(1));

  let spoilageRiskLevel: SpoilageRiskLevel = 'LOW';
  if (spoilageRiskPct >= 55 || criticalBreachMinutes >= 90) {
    spoilageRiskLevel = 'CRITICAL';
  } else if (spoilageRiskPct >= 25 || criticalBreachMinutes >= 25) {
    spoilageRiskLevel = 'HIGH';
  } else if (spoilageRiskPct >= 8 || excursionMinutes >= 15) {
    spoilageRiskLevel = 'ELEVATED';
  }

  const cargoValueAtRiskVnd = Math.round(cargoValueTotalVnd * (spoilageRiskPct / 100));
  const cargoValueAtRiskUsd = Math.round(cargoValueAtRiskVnd / VND_PER_USD);

  return {
    profile,
    ambientTempC,
    doorOpenMinPerStop,
    faultMode: input.faultMode,
    faultStartMin,
    shiftDurationMin,
    points,
    meanKineticTempC,
    arithmeticMeanTempC,
    peakTempC: Number(peakTempC.toFixed(2)),
    minTempC: Number(minTempC.toFixed(2)),
    finalTempC: points[points.length - 1]?.tempC ?? profile.setpointC,
    excursionMinutes,
    criticalBreachMinutes,
    timeToBreachMin,
    firstBreachMinute,
    spoilageRiskPct,
    spoilageRiskLevel,
    cargoValueTotalVnd,
    cargoValueTotalUsd,
    cargoValueAtRiskVnd,
    cargoValueAtRiskUsd,
    nearestColdDepot,
    emergencyRerouted: rerouteActive,
    rerouteArrivalMinute,
  };
}

/**
 * Simulates a 9-hour cold-chain reefer shift using Newton's Law of Heating/Cooling,
 * computes exact USP <1079> Mean Kinetic Temperature (MKT), Time-to-Breach countdown,
 * Cargo Value at Risk (VND/USD), and Emergency Nearest-Cold-Depot reroute mitigation.
 */
export function simulateColdChainThermalExcursion(
  input: ThermalSimulationInput,
): ColdChainThermalSimulationResult {
  const nearestColdDepot = findNearestColdDepot(
    input.vehiclePosition ?? DEFAULT_TRUCK_CORRIDOR_POS,
  );
  const rerouteRequested = Boolean(input.emergencyReroute);
  const current = runCoreSimulation(input, nearestColdDepot, rerouteRequested);

  if (!rerouteRequested || input.faultMode === 'NONE') {
    return {
      ...current,
      mitigatedValueRescuedVnd: 0,
      mitigatedValueRescuedUsd: 0,
      mitigatedBreachMinutesAvoided: 0,
    };
  }

  // Compare against unmitigated fault baseline to quantify emergency reroute ROI
  const unmitigated = runCoreSimulation(input, nearestColdDepot, false);
  const rescuedVnd = Math.max(
    0,
    unmitigated.cargoValueAtRiskVnd - current.cargoValueAtRiskVnd,
  );
  const rescuedUsd = Math.round(rescuedVnd / VND_PER_USD);
  const breachAvoided = Math.max(
    0,
    unmitigated.criticalBreachMinutes - current.criticalBreachMinutes,
  );

  return {
    ...current,
    mitigatedValueRescuedVnd: rescuedVnd,
    mitigatedValueRescuedUsd: rescuedUsd,
    mitigatedBreachMinutesAvoided: breachAvoided,
  };
}
