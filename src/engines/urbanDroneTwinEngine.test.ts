import { describe, expect, it } from 'vitest';
import {
  HCMC_NO_FLY_ZONES,
  SAIGON_RIVER_CENTERLINE,
  addHazardToUrbanTwin,
  applyMonsoonStormPreset,
  buildHcmcUrbanSkyline,
  buildUrbanRoadNetwork,
  classifyUrbanDistrict,
  clearAllHazards,
  computeSafeDroneBezierArc,
  createInitialUrbanTwin,
  evaluateEdgeHazardPenalty,
  findHazardAwarePath,
  findNearestRoadNode,
  formatDistrictLabel,
  insertUrgentStopIntoUrbanTwin,
  isPointInRiverCorridor,
  latLngToUrbanXZ,
  pointToSegmentDistanceXZ,
  sampleDroneArcAtProgress,
  samplePolylineXZAtProgress,
  urbanXZToLatLng,
} from './urbanDroneTwinEngine';

describe('urbanDroneTwinEngine (v4.0 3D Urban Logistics Digital Twin)', () => {
  it('converts HCMC LatLng to 3D urban XZ and inverts back accurately', () => {
    const bitexcoCoord = { lat: 10.7716, lng: 106.7044 };
    const xz = latLngToUrbanXZ(bitexcoCoord);
    expect(xz.x).toBeGreaterThan(-44);
    expect(xz.x).toBeLessThan(44);
    expect(xz.z).toBeGreaterThan(-44);
    expect(xz.z).toBeLessThan(44);

    const roundTrip = urbanXZToLatLng(xz);
    expect(Math.abs(roundTrip.lat - bitexcoCoord.lat)).toBeLessThan(0.002);
    expect(Math.abs(roundTrip.lng - bitexcoCoord.lng)).toBeLessThan(0.002);
  });

  it('clamps extreme out-of-bounds LatLng and XZ coordinates cleanly without NaN', () => {
    const clampedXZ = latLngToUrbanXZ({ lat: 99, lng: -20 });
    expect(clampedXZ.x).toBe(-44);
    expect(clampedXZ.z).toBe(-44);

    const clampedLatLng = urbanXZToLatLng({ x: 999, z: -999 });
    expect(Number.isFinite(clampedLatLng.lat)).toBe(true);
    expect(Number.isFinite(clampedLatLng.lng)).toBe(true);
  });

  it('classifies all 7 iconic Ho Chi Minh City districts accurately', () => {
    expect(classifyUrbanDistrict(-2, 4)).toBe('DISTRICT_1');
    expect(classifyUrbanDistrict(18, 8)).toBe('THU_THIEM');
    expect(classifyUrbanDistrict(14, -12)).toBe('BINH_THANH');
    expect(classifyUrbanDistrict(-18, 2)).toBe('DISTRICT_3');
    expect(classifyUrbanDistrict(6, 30)).toBe('DISTRICT_7');
    expect(classifyUrbanDistrict(-28, -24)).toBe('TAN_SON_NHAT');
    expect(classifyUrbanDistrict(24, -32)).toBe('SONG_THAN_HUB');
    expect(formatDistrictLabel('THU_THIEM')).toContain('Thu Thiem');
  });

  it('builds a connected 49-node HCMC arterial road graph with bridges and expressways', () => {
    const { nodes, edges } = buildUrbanRoadNetwork();
    expect(nodes.length).toBe(49);
    expect(edges.length).toBeGreaterThanOrEqual(90);

    const bridges = edges.filter((e) => e.roadClass === 'BRIDGE');
    const expressways = edges.filter((e) => e.roadClass === 'EXPRESSWAY');
    expect(bridges.length).toBeGreaterThanOrEqual(4);
    expect(expressways.length).toBeGreaterThanOrEqual(20);
    expect(edges.every((e) => e.distanceKm > 0 && e.baseSpeedKmh > 0)).toBe(true);
    expect(nodes.some((n) => n.isHub)).toBe(true);
    expect(nodes.some((n) => n.isVertiport)).toBe(true);
  });

  it('generates deterministic extruded HCMC skyline with Landmark 81, Bitexco & Thu Thiem Spire', () => {
    const b1 = buildHcmcUrbanSkyline();
    const b2 = buildHcmcUrbanSkyline();
    expect(b1.length).toBeGreaterThan(80);
    expect(b1).toEqual(b2);

    const landmark81 = b1.find((b) => b.landmarkKind === 'LANDMARK_81');
    const bitexco = b1.find((b) => b.landmarkKind === 'BITEXCO');
    const thuThiem = b1.find((b) => b.landmarkKind === 'THU_THIEM_TOWER');
    const vertiport = b1.find((b) => b.landmarkKind === 'VERTIPORT_HUB');

    expect(landmark81).toBeDefined();
    expect(bitexco).toBeDefined();
    expect(thuThiem).toBeDefined();
    expect(vertiport).toBeDefined();
    expect(landmark81!.height).toBeGreaterThan(bitexco!.height);
  });

  it('keeps every procedural skyline tower outside the Saigon River channel and respects Tan Son Nhat clearance', () => {
    const buildings = buildHcmcUrbanSkyline();
    for (const b of buildings) {
      expect(isPointInRiverCorridor(b.x, b.z, 3.2)).toBe(false);
      if (b.district === 'TAN_SON_NHAT') {
        expect(b.height).toBeLessThanOrEqual(3.5);
      }
    }
    expect(SAIGON_RIVER_CENTERLINE.length).toBeGreaterThanOrEqual(7);
  });

  it('computes exact point-to-segment distances including perpendicular and endpoint projections', () => {
    expect(pointToSegmentDistanceXZ(5, 3, 0, 0, 10, 0)).toBeCloseTo(3, 5);
    expect(pointToSegmentDistanceXZ(-4, 0, 0, 0, 10, 0)).toBeCloseTo(4, 5);
    expect(pointToSegmentDistanceXZ(15, 0, 0, 0, 10, 0)).toBeCloseTo(5, 5);
    expect(pointToSegmentDistanceXZ(3, 4, 0, 0, 0, 0)).toBeCloseTo(5, 5);
  });

  it('finds nearest urban road intersection node accurately', () => {
    const { nodes } = buildUrbanRoadNetwork();
    const nearOrigin = findNearestRoadNode(nodes, 1.2, -1.8);
    expect(nearOrigin.x).toBe(0);
    expect(nearOrigin.z).toBe(0);
    expect(nearOrigin.id).toBe('N_3_3');
  });

  it('solves baseline shortest A* route across HCMC in under 1ms with zero hazard penalties', () => {
    const { nodes, edges } = buildUrbanRoadNetwork();
    const res = findHazardAwarePath(nodes, edges, 'N_1_5', 'N_4_2', []);
    expect(res.nodeIds[0]).toBe('N_1_5');
    expect(res.nodeIds[res.nodeIds.length - 1]).toBe('N_4_2');
    expect(res.distanceKm).toBeGreaterThan(4);
    expect(res.effectiveCostKm).toBeCloseTo(res.distanceKm, 2);
    expect(res.affectedHazardIds).toHaveLength(0);
    expect(res.solveLatencyMs).toBeLessThan(1.0);
  });

  it('handles identical start/goal and unknown node ids safely in A* pathfinder', () => {
    const { nodes, edges } = buildUrbanRoadNetwork();
    const same = findHazardAwarePath(nodes, edges, 'N_3_3', 'N_3_3', []);
    expect(same.nodeIds).toEqual(['N_3_3']);
    expect(same.distanceKm).toBe(0);

    const missing = findHazardAwarePath(nodes, edges, 'UNKNOWN', 'N_3_3', []);
    expect(missing.nodeIds).toEqual([]);
    expect(missing.waypointsXZ).toEqual([]);
  });

  it('dynamically reroutes ground vans around a Monsoon Flood Dome dropped directly on their path', () => {
    const { nodes, edges } = buildUrbanRoadNetwork();
    const clean = findHazardAwarePath(nodes, edges, 'N_2_4', 'N_4_2', []);
    expect(clean.nodeIds).toContain('N_3_3'); // passes straight through (0, 0)

    const floodAtCenter = {
      id: 'HZ-TEST-FLOOD',
      kind: 'FLOOD_ZONE' as const,
      x: 0,
      z: 0,
      radiusM: 960,
      radiusUnits: 8.0,
      penaltyFactor: 24.0,
      label: 'Central Flood',
      district: 'DISTRICT_1' as const,
      createdAtSec: 10,
    };

    const rerouted = findHazardAwarePath(nodes, edges, 'N_2_4', 'N_4_2', [floodAtCenter]);
    expect(rerouted.nodeIds).not.toContain('N_3_3');
    expect(rerouted.nodeIds[0]).toBe('N_2_4');
    expect(rerouted.nodeIds[rerouted.nodeIds.length - 1]).toBe('N_4_2');
    expect(rerouted.distanceKm).toBeGreaterThanOrEqual(clean.distanceKm);
    expect(rerouted.solveLatencyMs).toBeLessThan(1.0);
  });

  it('applies stronger edge cost penalty for FLOOD_ZONE than TRAFFIC_JAM', () => {
    const { nodes } = buildUrbanRoadNetwork();
    const u = nodes.find((n) => n.id === 'N_3_2')!;
    const v = nodes.find((n) => n.id === 'N_3_3')!;

    const floodPen = evaluateEdgeHazardPenalty(u, v, [
      {
        id: 'H1',
        kind: 'FLOOD_ZONE',
        x: -7,
        z: 0,
        radiusM: 840,
        radiusUnits: 7,
        penaltyFactor: 22,
        label: 'Flood',
        district: 'DISTRICT_1',
        createdAtSec: 1,
      },
    ]);
    const jamPen = evaluateEdgeHazardPenalty(u, v, [
      {
        id: 'H2',
        kind: 'TRAFFIC_JAM',
        x: -7,
        z: 0,
        radiusM: 840,
        radiusUnits: 7,
        penaltyFactor: 6.2,
        label: 'Jam',
        district: 'DISTRICT_1',
        createdAtSec: 1,
      },
    ]);

    expect(floodPen.multiplier).toBeGreaterThan(jamPen.multiplier);
    expect(floodPen.affectedHazardIds).toEqual(['H1']);
    expect(jamPen.affectedHazardIds).toEqual(['H2']);
  });

  it('creates initial HCMC 3D digital twin with 4 refrigerated ground vans, 3 airborne drones & healthy KPIs', () => {
    const twin = createInitialUrbanTwin();
    expect(twin.vans).toHaveLength(4);
    expect(twin.drones).toHaveLength(3);
    expect(twin.hazards).toHaveLength(0);
    expect(twin.kpis.activeGroundVans).toBe(4);
    expect(twin.kpis.airborneDrones).toBe(3);
    expect(twin.kpis.totalActiveUnits).toBe(7);
    expect(twin.kpis.reroutedVansCount).toBe(0);
    expect(twin.kpis.coldChainCompliancePct).toBe(100);
    expect(twin.kpis.rerouteSolveLatencyMs).toBeLessThan(1.0);
    expect(twin.kpis.distanceSavedPct).toBeGreaterThan(15);
    expect(twin.vans.some((v) => v.plate === 'VN-51D-882.19')).toBe(true);
  });

  it('computes elevated 3D drone Bezier flight arcs within 45m-110m altitude envelope', () => {
    const arc = computeSafeDroneBezierArc({ x: 18, z: -20 }, { x: 0, z: 14 }, 88, []);
    expect(arc.peakAltitudeM).toBeGreaterThanOrEqual(45);
    expect(arc.peakAltitudeM).toBeLessThanOrEqual(110);
    expect(arc.sampledArc3D.length).toBe(37);
    expect(arc.flightDistanceKm).toBeGreaterThan(3);

    // Peak occurs near midpoint, endpoints close to launch/landing altitude
    const mid = arc.sampledArc3D[18];
    expect(mid.altitudeM).toBeGreaterThan(arc.sampledArc3D[0].altitudeM);
    expect(mid.altitudeM).toBeGreaterThan(arc.sampledArc3D[36].altitudeM);
  });

  it('clamps extreme requested drone altitudes to the safe 45m-110m UAV corridor', () => {
    const low = computeSafeDroneBezierArc({ x: 0, z: 0 }, { x: 14, z: 14 }, 10, []);
    const high = computeSafeDroneBezierArc({ x: 0, z: 0 }, { x: 14, z: 14 }, 350, []);
    expect(low.peakAltitudeM).toBeGreaterThanOrEqual(45);
    expect(high.peakAltitudeM).toBeLessThanOrEqual(110);
  });

  it('bends drone 3D Bezier arcs around the Tan Son Nhat Aviation No-Fly Corridor', () => {
    const nfz = HCMC_NO_FLY_ZONES[0];
    // Direct chord from (-40, -14) to (-14, -40) slices straight through (-29, -27)
    const arc = computeSafeDroneBezierArc(
      { x: -40, z: -14 },
      { x: -14, z: -40 },
      85,
      HCMC_NO_FLY_ZONES,
    );
    expect(arc.avoidedNoFlyZone).toBe(true);

    // Midpoint should be displaced outside the NFZ core
    const mid = arc.sampledArc3D[Math.floor(arc.sampledArc3D.length / 2)];
    const midDistToNfz = Math.hypot(mid.x - nfz.x, mid.z - nfz.z);
    expect(midDistToNfz).toBeGreaterThan(nfz.radiusUnits * 0.85);
  });

  it('spawns a Flood Zone via click coordinates, reroutes ground vans & activates Drone Air-Bypass', () => {
    const initial = createInitialUrbanTwin();
    const afterFlood = addHazardToUrbanTwin(initial, {
      x: 14,
      z: -14,
      kind: 'FLOOD_ZONE',
      radiusM: 950,
    });

    expect(afterFlood.hazards).toHaveLength(1);
    expect(afterFlood.hazards[0].kind).toBe('FLOOD_ZONE');
    expect(afterFlood.kpis.floodHazards).toBe(1);
    expect(afterFlood.kpis.reroutedVansCount).toBeGreaterThanOrEqual(1);
    expect(afterFlood.kpis.rerouteSolveLatencyMs).toBeLessThan(1.0);

    const bypassDrones = afterFlood.drones.filter((d) => d.status === 'FLOOD_AIR_BYPASS');
    expect(bypassDrones.length).toBeGreaterThanOrEqual(1);
    expect(bypassDrones[0].color).toBe('#C084FC');
    expect(bypassDrones[0].slaMinutesSaved).toBeGreaterThan(5);
  });

  it('spawns a Traffic Jam hazard zone cleanly and updates jam KPI counters', () => {
    const initial = createInitialUrbanTwin();
    const jammed = addHazardToUrbanTwin(initial, {
      x: 0,
      z: 0,
      kind: 'TRAFFIC_JAM',
      radiusM: 800,
    });
    expect(jammed.kpis.jamHazards).toBe(1);
    expect(jammed.kpis.floodHazards).toBe(0);
    expect(jammed.hazards[0].penaltyFactor).toBeCloseTo(6.2, 1);
  });

  it('caps simultaneous active hazards safely at 8 domes when dispatcher clicks repeatedly', () => {
    let state = createInitialUrbanTwin();
    for (let i = 0; i < 12; i++) {
      state = addHazardToUrbanTwin(state, {
        x: -30 + i * 5,
        z: -20 + i * 3,
        kind: i % 2 === 0 ? 'FLOOD_ZONE' : 'TRAFFIC_JAM',
      });
    }
    expect(state.hazards.length).toBe(8);
  });

  it('applies 1-Click Monsoon Storm Preset (3 Flood Domes) and triggers multi-van rerouting + 3 Air-Bypass drones', () => {
    const initial = createInitialUrbanTwin();
    const storm = applyMonsoonStormPreset(initial);

    expect(storm.hazards).toHaveLength(3);
    expect(storm.kpis.floodHazards).toBe(3);
    expect(storm.kpis.reroutedVansCount).toBeGreaterThanOrEqual(2);
    expect(storm.kpis.rerouteSolveLatencyMs).toBeLessThan(1.0);
    expect(storm.drones.every((d) => d.status === 'FLOOD_AIR_BYPASS')).toBe(true);
    expect(storm.kpis.totalSlaMinutesSaved).toBeGreaterThan(25);
  });

  it('clears all hazards cleanly and restores exact un-rerouted baseline ground paths', () => {
    const initial = createInitialUrbanTwin();
    const storm = applyMonsoonStormPreset(initial);
    const cleared = clearAllHazards(storm);

    expect(cleared.hazards).toHaveLength(0);
    expect(cleared.kpis.activeHazards).toBe(0);
    expect(cleared.kpis.reroutedVansCount).toBe(0);
    expect(cleared.vans.every((v) => !v.isRerouted && v.detourKm === 0)).toBe(true);
    expect(cleared.drones.every((d) => d.status === 'CRUISE_EXPRESS')).toBe(true);
  });

  it('splices an interactive Urgent Stop clicked in 3D space into the cheapest compatible ground van & dispatches a drone', () => {
    const initial = createInitialUrbanTwin();
    const { state: updated, insertedStop, assignedVehicleId } =
      insertUrgentStopIntoUrbanTwin(initial, {
        x: -13,
        z: 15,
        coldChainClass: 'CHILLED',
      });

    expect(updated.stops.length).toBe(initial.stops.length + 1);
    expect(insertedStop.priority).toBe('URGENT');
    expect(insertedStop.isCustom).toBe(true);

    const van = updated.vans.find((v) => v.vehicleId === assignedVehicleId)!;
    expect(van).toBeDefined();
    expect(van.coldChainClass).toBe('CHILLED');
    expect(van.stopIds).toContain(insertedStop.id);

    // At least one drone immediately adopts URGENT_AIR_DROP for the new custom stop
    const urgentDrone = updated.drones.find(
      (d) => d.destination.stopId === insertedStop.id,
    );
    expect(urgentDrone).toBeDefined();
    expect(urgentDrone!.status).toBe('URGENT_AIR_DROP');
  });

  it('enforces frozen cold-chain compatibility when inserting a FROZEN urgent 3D stop', () => {
    const initial = createInitialUrbanTwin();
    const { state: updated, assignedVehicleId } = insertUrgentStopIntoUrbanTwin(initial, {
      x: 26,
      z: 27,
      coldChainClass: 'FROZEN',
    });
    const assigned = updated.vans.find((v) => v.vehicleId === assignedVehicleId)!;
    expect(assigned.coldChainClass).toBe('FROZEN');
  });

  it('tracks realistic drone battery SoC (38%-96%) and cold-box payload temperatures (-18.5C to +4.0C)', () => {
    const storm = applyMonsoonStormPreset(createInitialUrbanTwin());
    for (const drone of storm.drones) {
      expect(drone.batterySocPct).toBeGreaterThanOrEqual(38);
      expect(drone.batterySocPct).toBeLessThanOrEqual(96);
      expect(drone.coldBoxTempC).toBeGreaterThanOrEqual(-19.5);
      expect(drone.coldBoxTempC).toBeLessThanOrEqual(4.5);
      expect(drone.flightDurationMin).toBeLessThan(drone.groundEtaMin);
    }
  });

  it('samples ground polyline position and heading smoothly across progress [0, 1] including wrap-around', () => {
    const poly = [
      { x: 0, z: 0 },
      { x: 10, z: 0 },
      { x: 10, z: 10 },
    ];
    const pStart = samplePolylineXZAtProgress(poly, 0);
    const pMid = samplePolylineXZAtProgress(poly, 0.5);
    const pThreeQ = samplePolylineXZAtProgress(poly, 0.75);
    const pWrap = samplePolylineXZAtProgress(poly, 1.25);

    expect(pStart.x).toBeCloseTo(0, 4);
    expect(pMid.x).toBeCloseTo(10, 4);
    expect(pMid.z).toBeCloseTo(0, 4);
    expect(pThreeQ.x).toBeCloseTo(10, 4);
    expect(pThreeQ.z).toBeCloseTo(5, 4);
    expect(pWrap.x).toBeCloseTo(5, 4);
    expect(Number.isFinite(pThreeQ.headingRad)).toBe(true);
  });

  it('samples 3D drone flight arc altitude, position & yaw heading safely including degenerate arrays', () => {
    const twin = createInitialUrbanTwin();
    const arc = twin.drones[0].sampledArc3D;
    const atQuarter = sampleDroneArcAtProgress(arc, 0.25);
    const atHalf = sampleDroneArcAtProgress(arc, 0.5);

    expect(atHalf.altitudeM).toBeGreaterThanOrEqual(atQuarter.altitudeM * 0.9);
    expect(Number.isFinite(atHalf.headingRad)).toBe(true);

    expect(sampleDroneArcAtProgress([], 0.5).altitudeM).toBe(45);
    expect(samplePolylineXZAtProgress([], 0.5).x).toBe(0);
    expect(samplePolylineXZAtProgress([{ x: 4, z: -2 }], 0.5).x).toBe(4);
  });

  it('launches Sky-Vertiport drones cleanly above the 7.4-unit rooftop landing pad without clipping', () => {
    const twin = createInitialUrbanTwin();
    const vertiportBuilding = twin.buildings.find((b) => b.landmarkKind === 'VERTIPORT_HUB')!;
    const vertiportDrones = twin.drones.filter((d) => d.origin.label.includes('Vertiport'));

    expect(vertiportDrones.length).toBeGreaterThanOrEqual(2);
    for (const drone of vertiportDrones) {
      expect(drone.sampledArc3D[0].y).toBeGreaterThan(vertiportBuilding.height);
    }
  });

  it('increases total SLA minutes saved by autonomous drones when Monsoon Storm floods arterial roads', () => {
    const clean = createInitialUrbanTwin();
    const storm = applyMonsoonStormPreset(clean);

    expect(storm.kpis.totalSlaMinutesSaved).toBeGreaterThan(clean.kpis.totalSlaMinutesSaved);
    expect(storm.drones.every((d) => d.bypassingHazardIds.length > 0)).toBe(true);
  });
});
