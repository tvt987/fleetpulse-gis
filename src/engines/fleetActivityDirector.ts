export type FleetActivityPhaseId =
  | 'PEAK_DISPATCH'
  | 'MONSOON_REROUTE'
  | 'GREEN_WAVE'
  | 'DRONE_DROP';

export type CommanderPostureMode =
  | 'MONITOR'
  | 'REROUTE_DIRECT'
  | 'GREEN_WAVE_SALUTE'
  | 'DRONE_SLA_LOG';

export interface FleetActivityPhaseSpec {
  readonly id: FleetActivityPhaseId;
  readonly index: number;
  readonly labelEn: string;
  readonly labelVi: string;
  readonly captionEn: string;
  readonly captionVi: string;
  readonly badgeEn: string;
  readonly badgeVi: string;
  readonly accentHex: string;
  readonly slaPct: number;
}

export interface FleetActivityState {
  readonly activePhase: FleetActivityPhaseId;
  readonly autoCycle: boolean;
  readonly phaseElapsedSec: number;
  readonly totalElapsedSec: number;
  readonly phaseDurationSec: number;
  readonly transitionCount: number;
}

export interface LivingWorldCue {
  readonly phase: FleetActivityPhaseId;
  readonly phaseProgress01: number;
  readonly commanderPosture: CommanderPostureMode;
  readonly vanSpeedScale: number;
  readonly vanBypassActive: boolean;
  readonly floodHaloIntensity: number;
  readonly bypassArcIntensity: number;
  readonly ambulancePriority: boolean;
  readonly ambulanceSpeedScale: number;
  readonly ambulanceStrobeRateHz: number;
  readonly greenWaveIntensity: number;
  readonly sideTrafficYieldFactor: number;
  readonly droneDropProgress01: number;
  readonly dronePadBeaconIntensity: number;
  readonly consoleAccentHex: string;
  readonly slaReadoutPct: number;
}

export const DEFAULT_PHASE_DURATION_SEC = 11.0;

export const FLEET_ACTIVITY_PHASES: readonly FleetActivityPhaseSpec[] = [
  {
    id: 'PEAK_DISPATCH',
    index: 0,
    labelEn: 'Peak Dispatch',
    labelVi: 'Điều Phối Cao Điểm',
    captionEn: 'Commander monitors electric vans & couriers rolling across Saigon corridors',
    captionVi: 'Chỉ huy giám sát xe tải điện và đội giao hàng chạy đều trên trục Sài Gòn',
    badgeEn: '14 UNITS LIVE · 98.8% FLOW',
    badgeVi: '14 PHƯƠNG TIỆN · 98.8% LƯU THÔNG',
    accentHex: '#38BDF8',
    slaPct: 98.8,
  },
  {
    id: 'MONSOON_REROUTE',
    index: 1,
    labelEn: 'Monsoon Reroute',
    labelVi: 'Né Ngập Tự Động',
    captionEn: 'Flood halo marks low junction while cyan A* bypass guides vans around water',
    captionVi: 'Vòng cảnh báo ngập sáng lên, tuyến A* màu xanh lơ dẫn đội xe tránh nước',
    badgeEn: 'A* BYPASS 0.4ms · 0 FLOODED',
    badgeVi: 'TUYẾN A* 0.4ms · 0 ĐIỂM NGẬP',
    accentHex: '#22D3EE',
    slaPct: 99.1,
  },
  {
    id: 'GREEN_WAVE',
    index: 2,
    labelEn: 'Green Wave',
    labelVi: 'Làn Xanh Cấp Cứu',
    captionEn: 'Priority ambulance flashes down emerald green-wave arterial as side traffic yields',
    captionVi: 'Xe cấp cứu nháy đèn chạy làn xanh ngọc, giao thông nhánh tự động nhường đường',
    badgeEn: 'EMS 115 PRIORITY · 6 SIGNALS',
    badgeVi: 'ƯU TIÊN 115 · 6 ĐÈN ĐỒNG BỘ',
    accentHex: '#10B981',
    slaPct: 99.3,
  },
  {
    id: 'DRONE_DROP',
    index: 3,
    labelEn: 'Drone Drop',
    labelVi: 'Giao Hàng Drone',
    captionEn: 'Delivery drone glides from hub tower to rooftop parcel pad as commander logs 99.4% SLA',
    captionVi: 'Drone bay từ tháp điều hành đến bãi đáp mái, chỉ huy chốt 99.4% SLA',
    badgeEn: '99.4% SLA LOGGED · PAD LOCKED',
    badgeVi: 'CHỐT 99.4% SLA · KHÓA BÃI ĐÁP',
    accentHex: '#34D399',
    slaPct: 99.4,
  },
] as const;

const PHASE_SPEC_MAP: Readonly<Record<FleetActivityPhaseId, FleetActivityPhaseSpec>> = {
  PEAK_DISPATCH: FLEET_ACTIVITY_PHASES[0],
  MONSOON_REROUTE: FLEET_ACTIVITY_PHASES[1],
  GREEN_WAVE: FLEET_ACTIVITY_PHASES[2],
  DRONE_DROP: FLEET_ACTIVITY_PHASES[3],
};

export function getFleetActivityPhaseSpec(phaseId: FleetActivityPhaseId): FleetActivityPhaseSpec {
  return PHASE_SPEC_MAP[phaseId];
}

export function getNextFleetActivityPhase(phaseId: FleetActivityPhaseId): FleetActivityPhaseId {
  const idx = PHASE_SPEC_MAP[phaseId].index;
  return FLEET_ACTIVITY_PHASES[(idx + 1) % FLEET_ACTIVITY_PHASES.length].id;
}

export function createFleetActivityState(options?: {
  readonly initialPhase?: FleetActivityPhaseId;
  readonly autoCycle?: boolean;
  readonly phaseDurationSec?: number;
}): FleetActivityState {
  const rawDuration = options?.phaseDurationSec ?? DEFAULT_PHASE_DURATION_SEC;
  const phaseDurationSec = Number.isFinite(rawDuration)
    ? Math.max(3, Math.min(60, rawDuration))
    : DEFAULT_PHASE_DURATION_SEC;

  return {
    activePhase: options?.initialPhase ?? 'PEAK_DISPATCH',
    autoCycle: options?.autoCycle ?? true,
    phaseElapsedSec: 0,
    totalElapsedSec: 0,
    phaseDurationSec,
    transitionCount: 0,
  };
}

export function selectFleetActivityPhase(
  state: FleetActivityState,
  phaseId: FleetActivityPhaseId,
): FleetActivityState {
  const changed = state.activePhase !== phaseId;
  return {
    ...state,
    activePhase: phaseId,
    autoCycle: false,
    phaseElapsedSec: 0,
    transitionCount: changed ? state.transitionCount + 1 : state.transitionCount,
  };
}

export function toggleFleetActivityAutoCycle(state: FleetActivityState): FleetActivityState {
  return {
    ...state,
    autoCycle: !state.autoCycle,
    phaseElapsedSec: !state.autoCycle ? 0 : state.phaseElapsedSec,
  };
}

export function advanceFleetActivityState(
  state: FleetActivityState,
  rawDtSec: number,
): FleetActivityState {
  if (!Number.isFinite(rawDtSec) || rawDtSec <= 0) {
    return state;
  }

  const dtSec = Math.min(120, rawDtSec);
  const totalElapsedSec = state.totalElapsedSec + dtSec;
  let phaseElapsedSec = state.phaseElapsedSec + dtSec;
  let activePhase = state.activePhase;
  let transitionCount = state.transitionCount;

  if (state.autoCycle && state.phaseDurationSec > 0) {
    while (phaseElapsedSec >= state.phaseDurationSec) {
      phaseElapsedSec -= state.phaseDurationSec;
      activePhase = getNextFleetActivityPhase(activePhase);
      transitionCount += 1;
    }
  }

  return {
    ...state,
    activePhase,
    phaseElapsedSec,
    totalElapsedSec,
    transitionCount,
  };
}

/**
 * Clamped 60 FPS frame stepper (strictly caps delta time to <= 0.05s to match Wave 9/11 smoothness invariants).
 */
export function stepFleetActivityFrame(
  state: FleetActivityState,
  rawDtSec: number,
): FleetActivityState {
  if (!Number.isFinite(rawDtSec) || rawDtSec <= 0) {
    return state;
  }
  const clampedDt = rawDtSec > 0.05 ? 0.05 : rawDtSec;
  return advanceFleetActivityState(state, clampedDt);
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * Evaluates deterministic real-time choreography cues for all Living Saigon 3D actors,
 * vehicles, traffic beacons, flood halos, and the dispatch commander console.
 */
export function evaluateLivingWorldCue(state: FleetActivityState): LivingWorldCue {
  const spec = getFleetActivityPhaseSpec(state.activePhase);
  const duration = Math.max(1, state.phaseDurationSec);
  const phaseProgress01 = clamp01((state.phaseElapsedSec % duration) / duration);

  switch (state.activePhase) {
    case 'MONSOON_REROUTE':
      return {
        phase: state.activePhase,
        phaseProgress01,
        commanderPosture: 'REROUTE_DIRECT',
        vanSpeedScale: 1.05,
        vanBypassActive: true,
        floodHaloIntensity: 1.0,
        bypassArcIntensity: 1.0,
        ambulancePriority: false,
        ambulanceSpeedScale: 0.72,
        ambulanceStrobeRateHz: 2.2,
        greenWaveIntensity: 0.25,
        sideTrafficYieldFactor: 0.85,
        droneDropProgress01: 0.22,
        dronePadBeaconIntensity: 0.25,
        consoleAccentHex: spec.accentHex,
        slaReadoutPct: spec.slaPct,
      };

    case 'GREEN_WAVE':
      return {
        phase: state.activePhase,
        phaseProgress01,
        commanderPosture: 'GREEN_WAVE_SALUTE',
        vanSpeedScale: 0.58,
        vanBypassActive: false,
        floodHaloIntensity: 0.0,
        bypassArcIntensity: 0.0,
        ambulancePriority: true,
        ambulanceSpeedScale: 2.1,
        ambulanceStrobeRateHz: 6.5,
        greenWaveIntensity: 1.0,
        sideTrafficYieldFactor: 0.1,
        droneDropProgress01: 0.35,
        dronePadBeaconIntensity: 0.3,
        consoleAccentHex: spec.accentHex,
        slaReadoutPct: spec.slaPct,
      };

    case 'DRONE_DROP': {
      // Smooth glide out (0..0.55), hover-descend-deliver at rooftop pad (0.55..0.82), return ascent (0.82..1.0)
      let droneProgress: number;
      if (phaseProgress01 < 0.55) {
        const u = phaseProgress01 / 0.55;
        droneProgress = u * u * (3 - 2 * u);
      } else if (phaseProgress01 < 0.82) {
        droneProgress = 1.0;
      } else {
        const u = (phaseProgress01 - 0.82) / 0.18;
        droneProgress = 1.0 - u * u * (3 - 2 * u) * 0.65;
      }
      return {
        phase: state.activePhase,
        phaseProgress01,
        commanderPosture: 'DRONE_SLA_LOG',
        vanSpeedScale: 0.92,
        vanBypassActive: false,
        floodHaloIntensity: 0.0,
        bypassArcIntensity: 0.0,
        ambulancePriority: false,
        ambulanceSpeedScale: 0.8,
        ambulanceStrobeRateHz: 1.8,
        greenWaveIntensity: 0.32,
        sideTrafficYieldFactor: 0.95,
        droneDropProgress01: Number(clamp01(droneProgress).toFixed(4)),
        dronePadBeaconIntensity: 1.0,
        consoleAccentHex: spec.accentHex,
        slaReadoutPct: spec.slaPct,
      };
    }

    case 'PEAK_DISPATCH':
    default:
      return {
        phase: 'PEAK_DISPATCH',
        phaseProgress01,
        commanderPosture: 'MONITOR',
        vanSpeedScale: 1.15,
        vanBypassActive: false,
        floodHaloIntensity: 0.0,
        bypassArcIntensity: 0.0,
        ambulancePriority: false,
        ambulanceSpeedScale: 0.85,
        ambulanceStrobeRateHz: 1.6,
        greenWaveIntensity: 0.28,
        sideTrafficYieldFactor: 1.0,
        droneDropProgress01: 0.18,
        dronePadBeaconIntensity: 0.24,
        consoleAccentHex: spec.accentHex,
        slaReadoutPct: spec.slaPct,
      };
  }
}
