import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  INITIAL_TRAFFIC_INCIDENTS,
  SONG_THAN_DEPOT,
} from '../data/corridorData';
import { isPointInGeofence } from './geoMathEngine';
import {
  createInitialSimulationState,
  stepFleetSimulation,
} from './fleetTelemetryEngine';
import {
  MAX_GEOFENCE_EVENTS,
  MAX_GEOFENCE_RADIUS_KM,
  MIN_GEOFENCE_RADIUS_KM,
  clampGeofenceRadiusKm,
  computePolygonCentroid,
  diffVehicleGeofenceTransitions,
  getGeofenceEffectiveRadiusKm,
  resizeGeofenceZone,
  updateGeofenceRadiusInList,
  updateGeofenceRadiusOnState,
} from './geofenceLogEngine';

function makeSim() {
  return createInitialSimulationState({
    depot: SONG_THAN_DEPOT,
    vehicles: FLEET_VEHICLES,
    stops: CORRIDOR_STOPS,
    geofences: CORRIDOR_GEOFENCES,
    incidents: INITIAL_TRAFFIC_INCIDENTS,
    initialRouteView: 'OPTIMIZED',
  });
}

describe('geofenceLogEngine', () => {
  it('clamps geofence radius strictly within [1.5, 8.0] km bounds', () => {
    expect(clampGeofenceRadiusKm(0.2)).toBe(MIN_GEOFENCE_RADIUS_KM);
    expect(clampGeofenceRadiusKm(14.7)).toBe(MAX_GEOFENCE_RADIUS_KM);
    expect(clampGeofenceRadiusKm(4.26)).toBe(4.3);
    expect(clampGeofenceRadiusKm(Number.NaN)).toBe(MIN_GEOFENCE_RADIUS_KM);
  });

  it('computes accurate polygon centroid for District 1 CBD geofence', () => {
    const cbd = CORRIDOR_GEOFENCES.find((g) => g.id === 'GF-CBD')!;
    expect(cbd.geometry.type).toBe('POLYGON');
    if (cbd.geometry.type === 'POLYGON') {
      const center = computePolygonCentroid(cbd.geometry.vertices);
      expect(center.lat).toBeGreaterThan(10.77);
      expect(center.lat).toBeLessThan(10.785);
      expect(center.lng).toBeGreaterThan(106.69);
      expect(center.lng).toBeLessThan(106.705);
    }
  });

  it('resizes circular geofences immutably without mutating original array', () => {
    const updated = updateGeofenceRadiusInList(CORRIDOR_GEOFENCES, 'GF-CATLAI', 5.4);
    const orig = CORRIDOR_GEOFENCES.find((g) => g.id === 'GF-CATLAI')!;
    const next = updated.find((g) => g.id === 'GF-CATLAI')!;

    expect(getGeofenceEffectiveRadiusKm(orig)).toBe(2.1);
    expect(getGeofenceEffectiveRadiusKm(next)).toBe(5.4);
    expect(next.geometry.type).toBe('CIRCLE');
  });

  it('scales polygon geofence radially around centroid without floating-point drift across repeated resizes', () => {
    const cbd = CORRIDOR_GEOFENCES.find((g) => g.id === 'GF-CBD')!;
    const expanded = resizeGeofenceZone(cbd, 6.5);
    const restored = resizeGeofenceZone(expanded, 2.0);
    const expandedAgain = resizeGeofenceZone(restored, 6.5);

    expect(getGeofenceEffectiveRadiusKm(expanded)).toBe(6.5);
    expect(getGeofenceEffectiveRadiusKm(restored)).toBe(2.0);

    // Point ~3.5 km East of CBD should be inside 6.5 km scaled polygon and outside 2.0 km polygon
    const probe = { lat: 10.776, lng: 106.726 };
    expect(isPointInGeofence(probe, restored)).toBe(false);
    expect(isPointInGeofence(probe, expanded)).toBe(true);

    if (expanded.geometry.type === 'POLYGON' && expandedAgain.geometry.type === 'POLYGON') {
      expect(expandedAgain.geometry.vertices).toEqual(expanded.geometry.vertices);
    }
  });

  it('emits exact ENTER and EXIT transitions when vehicle geofence sets change', () => {
    const spec = FLEET_VEHICLES[0];
    const events = diffVehicleGeofenceTransitions(
      spec,
      SONG_THAN_DEPOT.position,
      ['GF-DEPOT'],
      ['GF-CATLAI'],
      CORRIDOR_GEOFENCES,
      900,
    );

    expect(events).toHaveLength(2);
    const enterEvt = events.find((e) => e.eventType === 'ENTER');
    const exitEvt = events.find((e) => e.eventType === 'EXIT');
    expect(enterEvt?.geofenceId).toBe('GF-CATLAI');
    expect(enterEvt?.vehiclePlate).toBe(spec.plate);
    expect(exitEvt?.geofenceId).toBe('GF-DEPOT');
  });

  it('emits zero transitions when vehicle remains inside the same geofences', () => {
    const events = diffVehicleGeofenceTransitions(
      FLEET_VEHICLES[0],
      SONG_THAN_DEPOT.position,
      ['GF-DEPOT'],
      ['GF-DEPOT'],
      CORRIDOR_GEOFENCES,
      1200,
    );
    expect(events).toHaveLength(0);
  });

  it('streams live ENTER events when expanding Song Than Depot geofence radius to 8.0 km', () => {
    const initial = makeSim();
    const initialInsideCount = Object.values(initial.vehicles).filter((v) =>
      v.activeGeofenceIds.includes('GF-DEPOT'),
    ).length;

    const expanded = updateGeofenceRadiusOnState(initial, 'GF-DEPOT', 8.0);
    const afterInsideCount = Object.values(expanded.vehicles).filter((v) =>
      v.activeGeofenceIds.includes('GF-DEPOT'),
    ).length;

    expect(afterInsideCount).toBeGreaterThanOrEqual(initialInsideCount);
    if (afterInsideCount > initialInsideCount) {
      expect(
        expanded.geofenceLog.some(
          (e) => e.geofenceId === 'GF-DEPOT' && e.eventType === 'ENTER',
        ),
      ).toBe(true);
    }
  });

  it('streams live EXIT events when shrinking an expanded geofence back down to 1.5 km', () => {
    const expanded = updateGeofenceRadiusOnState(makeSim(), 'GF-DEPOT', 8.0);
    const shrunk = updateGeofenceRadiusOnState(expanded, 'GF-DEPOT', 1.5);

    const exitEvents = shrunk.geofenceLog.filter(
      (e) => e.geofenceId === 'GF-DEPOT' && e.eventType === 'EXIT',
    );
    expect(exitEvents.length).toBeGreaterThan(0);
  });

  it('ignores unknown geofence IDs gracefully in updateGeofenceRadiusOnState', () => {
    const initial = makeSim();
    const same = updateGeofenceRadiusOnState(initial, 'GF-UNKNOWN-999', 5.0);
    expect(same).toBe(initial);
  });

  it('records real-time ENTER/EXIT geofence events during multi-tick simulation steps', () => {
    let state = updateGeofenceRadiusOnState(makeSim(), 'GF-DEPOT', 4.0);
    const startLogLen = state.geofenceLog.length;

    for (let i = 0; i < 40; i++) {
      state = stepFleetSimulation(state, 45);
    }

    expect(state.geofenceLog.length).toBeGreaterThan(startLogLen);
    expect(state.geofenceLog.length).toBeLessThanOrEqual(MAX_GEOFENCE_EVENTS);
    expect(
      state.geofenceLog.some((e) => e.eventType === 'ENTER' || e.eventType === 'EXIT'),
    ).toBe(true);
  });

  it('preserves effective radius metadata in emitted geofence events', () => {
    const expanded = updateGeofenceRadiusOnState(makeSim(), 'GF-CATLAI', 7.5);
    const catLaiZone = expanded.geofences.find((g) => g.id === 'GF-CATLAI')!;
    expect(getGeofenceEffectiveRadiusKm(catLaiZone)).toBe(7.5);
    const related = expanded.geofenceLog.filter((e) => e.geofenceId === 'GF-CATLAI');
    for (const evt of related) {
      expect(evt.radiusKm).toBe(7.5);
    }
  });
});
