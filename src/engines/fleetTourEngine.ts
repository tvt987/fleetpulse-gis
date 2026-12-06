/**
 * Wave 19C — Guided Cinematic Camera Tour Kinematics Engine
 *
 * Pure deterministic, zero-Three.js-dependency camera choreographer gliding smoothly across:
 * 1. Saigon Monsoon Highway (Ba Son Bridge + Wet-Asphalt Expressways + Saigon River)
 * 2. Reefer EV Fleet Convoy (Central District 1 Corridor + Flood-Avoidance Vans & Couriers)
 * 3. Fleet Dispatch Commander (Elevated Open-Air Glass Hub + Commander + Illuminated 3D GIS Console)
 * 4. Cold-Chain Depot (Sky-Vertiport Cold Hub + Rooftop Cryo-Drone Landing Pad)
 */

export type FleetTourStopId =
  | 'SAIGON_HIGHWAY'
  | 'REEFER_CONVOY'
  | 'DISPATCH_COMMANDER'
  | 'COLD_CHAIN_DEPOT';

export type Vec3Tuple = readonly [number, number, number];

export interface FleetTourWaypoint {
  readonly id: FleetTourStopId;
  readonly index: number;
  readonly labelEn: string;
  readonly labelVi: string;
  readonly subtitleEn: string;
  readonly subtitleVi: string;
  readonly badgeEn: string;
  readonly badgeVi: string;
  readonly cameraPos: Vec3Tuple;
  readonly lookAt: Vec3Tuple;
  readonly dwellSec: number;
  readonly driftRadius: number;
  readonly driftHeight: number;
}

export interface FleetTourState {
  readonly active: boolean;
  readonly currentIndex: number;
  readonly previousIndex: number;
  readonly elapsedInStopSec: number;
  readonly totalElapsedSec: number;
  readonly completedLoops: number;
}

export interface FleetTourPose {
  readonly stop: FleetTourWaypoint;
  readonly stopProgress01: number;
  readonly transitionAlpha: number;
  readonly cameraX: number;
  readonly cameraY: number;
  readonly cameraZ: number;
  readonly lookAtX: number;
  readonly lookAtY: number;
  readonly lookAtZ: number;
}

export const FLEET_TOUR_WAYPOINTS: readonly FleetTourWaypoint[] = [
  {
    id: 'SAIGON_HIGHWAY',
    index: 0,
    labelEn: 'Saigon Monsoon Highway',
    labelVi: 'Cao Tốc Mưa Giông Sài Gòn',
    subtitleEn: 'Ba Son cable-stayed bridge, wet-asphalt arterials & Saigon River corridor',
    subtitleVi: 'Cầu dây văng Ba Son, trục đường mưa ướt & hành lang sông Sài Gòn',
    badgeEn: 'STOP 1/4 · ARTERIAL CORRIDOR',
    badgeVi: 'CHẶNG 1/4 · TRỤC CAO TỐC',
    cameraPos: [28.0, 27.5, 36.5],
    lookAt: [7.5, 5.2, -1.5],
    dwellSec: 6.5,
    driftRadius: 2.8,
    driftHeight: 0.7,
  },
  {
    id: 'REEFER_CONVOY',
    index: 1,
    labelEn: 'Reefer EV Fleet Convoy',
    labelVi: 'Đoàn Xe Lạnh Điện EV',
    subtitleEn: 'A* flood-bypass electric vans, -18C reefer trucks & EMS 115 green-wave lane',
    subtitleVi: 'Xe tải điện né ngập A*, xe lạnh -18C & làn xanh ưu tiên cấp cứu 115',
    badgeEn: 'STOP 2/4 · ACTIVE CONVOY',
    badgeVi: 'CHẶNG 2/4 · ĐỘI XE CHẠY TUYẾN',
    cameraPos: [-22.5, 16.8, 28.5],
    lookAt: [1.5, 2.0, 8.5],
    dwellSec: 6.5,
    driftRadius: 2.4,
    driftHeight: 0.55,
  },
  {
    id: 'DISPATCH_COMMANDER',
    index: 2,
    labelEn: 'Fleet Dispatch Commander',
    labelVi: 'Chỉ Huy Điều Phối Đội Xe',
    subtitleEn: 'Elevated open-air glass sky-deck, holographic Saigon GIS console & live telemetry',
    subtitleVi: 'Đài kính điều hành trên cao, bàn bản đồ GIS 3D & giám sát thời gian thực',
    badgeEn: 'STOP 3/4 · COMMAND DECK',
    badgeVi: 'CHẶNG 3/4 · ĐÀI CHỈ HUY',
    cameraPos: [35.4, 26.4, 51.2],
    lookAt: [36.2, 23.2, 38.4],
    dwellSec: 6.5,
    driftRadius: 1.4,
    driftHeight: 0.35,
  },
  {
    id: 'COLD_CHAIN_DEPOT',
    index: 3,
    labelEn: 'Cold-Chain Depot',
    labelVi: 'Kho Lạnh & Bãi Đáp Drone',
    subtitleEn: 'Sky-Vertiport cold-storage hub, rooftop drone deck & Landmark 81 skyline',
    subtitleVi: 'Trung tâm kho lạnh Sky-Vertiport, bãi đáp drone mái & tháp Landmark 81',
    badgeEn: 'STOP 4/4 · COLD-HUB VERTIPORT',
    badgeVi: 'CHẶNG 4/4 · KHO LẠNH DRONE',
    cameraPos: [36.5, 21.5, -4.5],
    lookAt: [18.5, 6.4, -19.8],
    dwellSec: 6.5,
    driftRadius: 2.5,
    driftHeight: 0.6,
  },
] as const;

const TRANSITION_FRACTION = 0.36;

export function getFleetTourWaypoint(index: number): FleetTourWaypoint {
  const len = FLEET_TOUR_WAYPOINTS.length;
  const wrapped = ((Math.trunc(index) % len) + len) % len;
  return FLEET_TOUR_WAYPOINTS[wrapped];
}

export function createFleetTourState(active = false): FleetTourState {
  return {
    active,
    currentIndex: 0,
    previousIndex: FLEET_TOUR_WAYPOINTS.length - 1,
    elapsedInStopSec: 0,
    totalElapsedSec: 0,
    completedLoops: 0,
  };
}

export function startFleetTour(
  state: FleetTourState,
  startIndex = 0,
): FleetTourState {
  const target = getFleetTourWaypoint(startIndex).index;
  const prev = getFleetTourWaypoint(target - 1).index;
  return {
    ...state,
    active: true,
    currentIndex: target,
    previousIndex: prev,
    elapsedInStopSec: 0,
  };
}

export function stopFleetTour(state: FleetTourState): FleetTourState {
  if (!state.active) return state;
  return {
    ...state,
    active: false,
  };
}

export function toggleFleetTour(state: FleetTourState): FleetTourState {
  return state.active ? stopFleetTour(state) : startFleetTour(state, 0);
}

export function jumpToFleetTourStop(
  state: FleetTourState,
  stopIndex: number,
): FleetTourState {
  const target = getFleetTourWaypoint(stopIndex).index;
  return {
    ...state,
    active: true,
    previousIndex: state.currentIndex,
    currentIndex: target,
    elapsedInStopSec: 0,
  };
}

/**
 * Quintic smootherstep (C2 continuous zero-jerk camera transitions).
 */
export function smootherstep01(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Advances Guided Tour state with strict dt <= 0.05s clamp (Wave 9/11 smoothness invariant).
 */
export function stepFleetTourState(
  state: FleetTourState,
  rawDtSec: number,
): FleetTourState {
  if (!state.active || !Number.isFinite(rawDtSec) || rawDtSec <= 0) {
    return state;
  }
  const dt = rawDtSec > 0.05 ? 0.05 : rawDtSec;
  return advanceFleetTourState(state, dt);
}

/**
 * Advances Guided Tour state across arbitrary positive elapsed seconds (ideal for deterministic tests).
 */
export function advanceFleetTourState(
  state: FleetTourState,
  rawDtSec: number,
): FleetTourState {
  if (!state.active || !Number.isFinite(rawDtSec) || rawDtSec <= 0) {
    return state;
  }

  const dtSec = Math.min(120, rawDtSec);
  let currentIndex = state.currentIndex;
  let previousIndex = state.previousIndex;
  let elapsedInStopSec = state.elapsedInStopSec + dtSec;
  let completedLoops = state.completedLoops;

  let safety = 0;
  while (safety < 32) {
    const currentStop = getFleetTourWaypoint(currentIndex);
    if (elapsedInStopSec < currentStop.dwellSec) break;
    elapsedInStopSec -= currentStop.dwellSec;
    previousIndex = currentIndex;
    const nextIdx = (currentIndex + 1) % FLEET_TOUR_WAYPOINTS.length;
    if (nextIdx === 0) {
      completedLoops += 1;
    }
    currentIndex = nextIdx;
    safety += 1;
  }

  return {
    active: true,
    currentIndex,
    previousIndex,
    elapsedInStopSec,
    totalElapsedSec: state.totalElapsedSec + dtSec,
    completedLoops,
  };
}

/**
 * Computes smoothly eased camera position & lookAt coordinates for the current Guided Tour state.
 */
export function evaluateFleetTourPose(state: FleetTourState): FleetTourPose {
  const curr = getFleetTourWaypoint(state.currentIndex);
  const prev = getFleetTourWaypoint(state.previousIndex);
  const stopProgress01 = Math.max(0, Math.min(1, state.elapsedInStopSec / Math.max(0.5, curr.dwellSec)));
  const transitionAlpha = smootherstep01(stopProgress01 / TRANSITION_FRACTION);

  const baseCamX = prev.cameraPos[0] + (curr.cameraPos[0] - prev.cameraPos[0]) * transitionAlpha;
  const baseCamY = prev.cameraPos[1] + (curr.cameraPos[1] - prev.cameraPos[1]) * transitionAlpha;
  const baseCamZ = prev.cameraPos[2] + (curr.cameraPos[2] - prev.cameraPos[2]) * transitionAlpha;

  const lookAtX = prev.lookAt[0] + (curr.lookAt[0] - prev.lookAt[0]) * transitionAlpha;
  const lookAtY = prev.lookAt[1] + (curr.lookAt[1] - prev.lookAt[1]) * transitionAlpha;
  const lookAtZ = prev.lookAt[2] + (curr.lookAt[2] - prev.lookAt[2]) * transitionAlpha;

  // Subtle orbital breathing parallax during dwell so the frame stays cinematic and alive
  const dwellAngle = stopProgress01 * Math.PI * 1.15;
  const driftEnvelope = Math.sin(stopProgress01 * Math.PI);
  const driftX = Math.sin(dwellAngle) * curr.driftRadius * driftEnvelope;
  const driftZ = (Math.cos(dwellAngle) - 1) * curr.driftRadius * 0.45 * driftEnvelope;
  const driftY = Math.sin(stopProgress01 * Math.PI * 2) * curr.driftHeight * 0.45 * driftEnvelope;

  return {
    stop: curr,
    stopProgress01,
    transitionAlpha,
    cameraX: baseCamX + driftX,
    cameraY: baseCamY + driftY,
    cameraZ: baseCamZ + driftZ,
    lookAtX,
    lookAtY,
    lookAtZ,
  };
}
