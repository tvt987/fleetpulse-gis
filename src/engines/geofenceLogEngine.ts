import {
  findActiveGeofences,
  haversineDistanceKm,
} from './geoMathEngine';
import type {
  FleetSimulationState,
  GeofenceEvent,
  GeofenceZone,
  LatLng,
  VehicleSpec,
  VehicleTelemetryState,
} from './types';

export const MIN_GEOFENCE_RADIUS_KM = 1.5;
export const MAX_GEOFENCE_RADIUS_KM = 8.0;
export const MAX_GEOFENCE_EVENTS = 64;

/**
 * Clamps a geofence radius into the operational control-room bounds [1.5, 8.0] km.
 */
export function clampGeofenceRadiusKm(radiusKm: number): number {
  if (!Number.isFinite(radiusKm)) return MIN_GEOFENCE_RADIUS_KM;
  const clamped = Math.min(
    MAX_GEOFENCE_RADIUS_KM,
    Math.max(MIN_GEOFENCE_RADIUS_KM, radiusKm),
  );
  return Number(clamped.toFixed(1));
}

/**
 * Computes the geometric centroid of a polygon in WGS84 coordinates.
 */
export function computePolygonCentroid(vertices: readonly LatLng[]): LatLng {
  if (vertices.length === 0) return { lat: 0, lng: 0 };
  let sumLat = 0;
  let sumLng = 0;
  for (const v of vertices) {
    sumLat += v.lat;
    sumLng += v.lng;
  }
  return {
    lat: sumLat / vertices.length,
    lng: sumLng / vertices.length,
  };
}

/**
 * Returns the effective radius (km) of either a CIRCLE or POLYGON geofence.
 */
export function getGeofenceEffectiveRadiusKm(zone: GeofenceZone): number {
  if (zone.geometry.type === 'CIRCLE') {
    return Number(zone.geometry.radiusKm.toFixed(1));
  }
  if (typeof zone.currentRadiusKm === 'number' && Number.isFinite(zone.currentRadiusKm)) {
    return Number(zone.currentRadiusKm.toFixed(1));
  }
  const centroid = computePolygonCentroid(zone.geometry.vertices);
  if (zone.geometry.vertices.length === 0) return MIN_GEOFENCE_RADIUS_KM;
  const maxDist = Math.max(
    ...zone.geometry.vertices.map((v) => haversineDistanceKm(centroid, v)),
  );
  return Number(Math.max(MIN_GEOFENCE_RADIUS_KM, maxDist).toFixed(1));
}

/**
 * Scales a geofence zone (CIRCLE or POLYGON) smoothly to `targetRadiusKm`
 * without compounding floating-point drift across repeated slider changes.
 */
export function resizeGeofenceZone(
  zone: GeofenceZone,
  targetRadiusKm: number,
): GeofenceZone {
  const clamped = clampGeofenceRadiusKm(targetRadiusKm);
  if (zone.geometry.type === 'CIRCLE') {
    return {
      ...zone,
      currentRadiusKm: clamped,
      geometry: {
        ...zone.geometry,
        radiusKm: clamped,
      },
    };
  }

  const baseVertices = zone.baseVertices ?? zone.geometry.vertices;
  const centroid = computePolygonCentroid(baseVertices);
  const computedBaseRadius =
    zone.baseRadiusKm ??
    Math.max(
      0.5,
      ...baseVertices.map((v) => haversineDistanceKm(centroid, v)),
    );
  const scaleFactor = clamped / Math.max(0.25, computedBaseRadius);

  const scaledVertices: LatLng[] = baseVertices.map((v) => ({
    lat: Number((centroid.lat + (v.lat - centroid.lat) * scaleFactor).toFixed(6)),
    lng: Number((centroid.lng + (v.lng - centroid.lng) * scaleFactor).toFixed(6)),
  }));

  return {
    ...zone,
    baseVertices,
    baseRadiusKm: computedBaseRadius,
    currentRadiusKm: clamped,
    geometry: {
      type: 'POLYGON',
      vertices: scaledVertices,
    },
  };
}

/**
 * Updates a single geofence radius inside a geofence collection immutably.
 */
export function updateGeofenceRadiusInList(
  geofences: readonly GeofenceZone[],
  geofenceId: string,
  targetRadiusKm: number,
): GeofenceZone[] {
  return geofences.map((zone) =>
    zone.id === geofenceId ? resizeGeofenceZone(zone, targetRadiusKm) : zone,
  );
}

/**
 * Computes deterministic ENTER / EXIT geofence events for one vehicle between
 * its previous and current geofence membership sets.
 */
export function diffVehicleGeofenceTransitions(
  spec: VehicleSpec,
  position: LatLng,
  prevGeofenceIds: readonly string[],
  nextGeofenceIds: readonly string[],
  geofences: readonly GeofenceZone[],
  simTimeSec: number,
): GeofenceEvent[] {
  const prevSet = new Set(prevGeofenceIds);
  const nextSet = new Set(nextGeofenceIds);
  const zoneMap = new Map(geofences.map((g) => [g.id, g]));
  const events: GeofenceEvent[] = [];

  for (const gid of nextGeofenceIds) {
    if (!prevSet.has(gid)) {
      const zone = zoneMap.get(gid);
      if (!zone) continue;
      events.push({
        id: `gf-enter-${spec.id}-${gid}-${Math.round(simTimeSec)}`,
        simTimeSec,
        vehicleId: spec.id,
        vehiclePlate: spec.plate,
        geofenceId: zone.id,
        geofenceCode: zone.code,
        geofenceName: zone.name,
        geofenceNameVi: zone.nameVi,
        eventType: 'ENTER',
        position: { ...position },
        radiusKm: getGeofenceEffectiveRadiusKm(zone),
      });
    }
  }

  for (const gid of prevGeofenceIds) {
    if (!nextSet.has(gid)) {
      const zone = zoneMap.get(gid);
      if (!zone) continue;
      events.push({
        id: `gf-exit-${spec.id}-${gid}-${Math.round(simTimeSec)}`,
        simTimeSec,
        vehicleId: spec.id,
        vehiclePlate: spec.plate,
        geofenceId: zone.id,
        geofenceCode: zone.code,
        geofenceName: zone.name,
        geofenceNameVi: zone.nameVi,
        eventType: 'EXIT',
        position: { ...position },
        radiusKm: getGeofenceEffectiveRadiusKm(zone),
      });
    }
  }

  return events;
}

/**
 * Adjusts a geofence zone's radius live on the simulation state, immediately
 * re-evaluating every vehicle's spatial containment and streaming ENTER/EXIT events.
 */
export function updateGeofenceRadiusOnState(
  state: FleetSimulationState,
  geofenceId: string,
  newRadiusKm: number,
): FleetSimulationState {
  const exists = state.geofences.some((g) => g.id === geofenceId);
  if (!exists) return state;

  const nextGeofences = updateGeofenceRadiusInList(
    state.geofences,
    geofenceId,
    newRadiusKm,
  );
  const nextVehicles: Record<string, VehicleTelemetryState> = {};
  const newGeofenceEvents: GeofenceEvent[] = [];

  for (const spec of state.vehicleSpecs) {
    const prev = state.vehicles[spec.id];
    if (!prev) continue;

    const nextActiveIds = findActiveGeofences(prev.position, nextGeofences).map(
      (g) => g.id,
    );
    const transitions = diffVehicleGeofenceTransitions(
      spec,
      prev.position,
      prev.activeGeofenceIds,
      nextActiveIds,
      nextGeofences,
      state.simTimeSec,
    );
    newGeofenceEvents.push(...transitions);

    nextVehicles[spec.id] = {
      ...prev,
      activeGeofenceIds: nextActiveIds,
    };
  }

  const mergedLog = [...newGeofenceEvents.reverse(), ...state.geofenceLog].slice(
    0,
    MAX_GEOFENCE_EVENTS,
  );

  return {
    ...state,
    geofences: nextGeofences,
    vehicles: nextVehicles,
    geofenceLog: mergedLog,
  };
}
