import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_BOUNDS,
  CORRIDOR_GEOFENCES,
  SONG_THAN_DEPOT,
} from '../data/corridorData';
import {
  DEFAULT_ROAD_TORTUOSITY,
  calculateBearingDeg,
  findActiveGeofences,
  haversineDistanceKm,
  interpolateLatLng,
  isPointInCircleGeofence,
  isPointInGeofence,
  isPointInPolygonGeofence,
  kmToSvgRadius,
  polylineLengthKm,
  projectLatLngToSvg,
  roadDistanceKm,
  samplePointAlongPolyline,
  unprojectSvgToLatLng,
} from './geoMathEngine';

describe('geoMathEngine', () => {
  it('returns 0 km for identical coordinates', () => {
    const p = { lat: 10.7769, lng: 106.7009 };
    expect(haversineDistanceKm(p, p)).toBe(0);
  });

  it('computes accurate great-circle distance between Ho Chi Minh City and Hanoi (~1140 km)', () => {
    const hcmc = { lat: 10.7769, lng: 106.7009 };
    const hanoi = { lat: 21.0285, lng: 105.8542 };
    const dist = haversineDistanceKm(hcmc, hanoi);
    expect(dist).toBeGreaterThan(1135);
    expect(dist).toBeLessThan(1155);
  });

  it('matches 1 degree of longitude at the equator (~111.195 km)', () => {
    const dist = haversineDistanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 });
    expect(dist).toBeCloseTo(111.195, 2);
  });

  it('is symmetric for any pair of coordinates', () => {
    const a = { lat: 10.8935, lng: 106.7475 };
    const b = { lat: 10.7615, lng: 106.7918 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(haversineDistanceKm(b, a), 10);
  });

  it('applies default 1.28x road tortuosity factor accurately', () => {
    const a = { lat: 10.8935, lng: 106.7475 };
    const b = { lat: 10.7615, lng: 106.7918 };
    const straight = haversineDistanceKm(a, b);
    expect(roadDistanceKm(a, b)).toBeCloseTo(straight * DEFAULT_ROAD_TORTUOSITY, 8);
  });

  it('throws RangeError when road tortuosity factor is non-positive', () => {
    const a = { lat: 10.8, lng: 106.7 };
    const b = { lat: 10.9, lng: 106.8 };
    expect(() => roadDistanceKm(a, b, 0)).toThrow(RangeError);
    expect(() => roadDistanceKm(a, b, -1.2)).toThrow(RangeError);
  });

  it('computes exact cardinal bearings (N=0, E=90, S=180, W=270)', () => {
    const origin = { lat: 10.8, lng: 106.7 };
    expect(calculateBearingDeg(origin, { lat: 10.9, lng: 106.7 })).toBeCloseTo(0, 1);
    expect(calculateBearingDeg(origin, { lat: 10.8, lng: 106.8 })).toBeCloseTo(90, 0);
    expect(calculateBearingDeg(origin, { lat: 10.7, lng: 106.7 })).toBeCloseTo(180, 1);
    expect(calculateBearingDeg(origin, { lat: 10.8, lng: 106.6 })).toBeCloseTo(270, 0);
  });

  it('returns 0 bearing when from and to are equal', () => {
    const p = { lat: 10.8, lng: 106.7 };
    expect(calculateBearingDeg(p, p)).toBe(0);
  });

  it('interpolates coordinates linearly and clamps fraction to [0, 1]', () => {
    const a = { lat: 10.7, lng: 106.6 };
    const b = { lat: 10.9, lng: 106.8 };
    const mid = interpolateLatLng(a, b, 0.5);
    expect(mid.lat).toBeCloseTo(10.8, 6);
    expect(mid.lng).toBeCloseTo(106.7, 6);
    expect(interpolateLatLng(a, b, -0.5)).toEqual(a);
    expect(interpolateLatLng(a, b, 1.5)).toEqual(b);
  });

  it('detects circle geofence interior, boundary, and exterior accurately', () => {
    const center = SONG_THAN_DEPOT.position;
    expect(isPointInCircleGeofence(center, center, 1.5)).toBe(true);
    expect(
      isPointInCircleGeofence({ lat: 10.8935, lng: 106.755 }, center, 1.5),
    ).toBe(true);
    expect(
      isPointInCircleGeofence({ lat: 10.7615, lng: 106.7918 }, center, 1.5),
    ).toBe(false);
    expect(isPointInCircleGeofence(center, center, -1)).toBe(false);
  });

  it('detects polygon geofence interior, exterior, edge, and degenerate polygons', () => {
    const rect = [
      { lat: 10.79, lng: 106.68 },
      { lat: 10.79, lng: 106.71 },
      { lat: 10.76, lng: 106.71 },
      { lat: 10.76, lng: 106.68 },
    ];
    expect(isPointInPolygonGeofence({ lat: 10.775, lng: 106.695 }, rect)).toBe(true);
    expect(isPointInPolygonGeofence({ lat: 10.82, lng: 106.695 }, rect)).toBe(false);
    expect(isPointInPolygonGeofence({ lat: 10.79, lng: 106.695 }, rect)).toBe(true);
    expect(isPointInPolygonGeofence({ lat: 10.775, lng: 106.695 }, rect.slice(0, 2))).toBe(false);
  });

  it('handles concave L-shaped polygon containment properly', () => {
    const lShape = [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 10 },
      { lat: 4, lng: 10 },
      { lat: 4, lng: 4 },
      { lat: 10, lng: 4 },
      { lat: 10, lng: 0 },
    ];
    expect(isPointInPolygonGeofence({ lat: 2, lng: 8 }, lShape)).toBe(true);
    expect(isPointInPolygonGeofence({ lat: 8, lng: 2 }, lShape)).toBe(true);
    expect(isPointInPolygonGeofence({ lat: 7, lng: 7 }, lShape)).toBe(false);
  });

  it('matches corridor geofences via findActiveGeofences for depot and District 1 CBD', () => {
    const atDepot = findActiveGeofences(SONG_THAN_DEPOT.position, CORRIDOR_GEOFENCES);
    expect(atDepot.map((g) => g.id)).toContain('GF-DEPOT');

    const atBenThanh = findActiveGeofences(
      { lat: 10.7728, lng: 106.6982 },
      CORRIDOR_GEOFENCES,
    );
    expect(atBenThanh.map((g) => g.id)).toContain('GF-CBD');

    const cbdZone = CORRIDOR_GEOFENCES.find((z) => z.id === 'GF-CBD')!;
    expect(isPointInGeofence({ lat: 10.7728, lng: 106.6982 }, cbdZone)).toBe(true);
  });

  it('projects LatLng to SVG and inverts back to identical LatLng', () => {
    const coord = { lat: 10.8142, lng: 106.6638 };
    const pt = projectLatLngToSvg(coord, CORRIDOR_BOUNDS, 1000, 760, 28);
    expect(pt.x).toBeGreaterThan(28);
    expect(pt.x).toBeLessThan(972);
    expect(pt.y).toBeGreaterThan(28);
    expect(pt.y).toBeLessThan(732);

    const roundTrip = unprojectSvgToLatLng(pt, CORRIDOR_BOUNDS, 1000, 760, 28);
    expect(roundTrip.lat).toBeCloseTo(coord.lat, 6);
    expect(roundTrip.lng).toBeCloseTo(coord.lng, 6);
  });

  it('maps higher latitudes to smaller SVG Y values (North up)', () => {
    const north = projectLatLngToSvg({ lat: 10.95, lng: 106.75 }, CORRIDOR_BOUNDS, 1000, 760);
    const south = projectLatLngToSvg({ lat: 10.72, lng: 106.75 }, CORRIDOR_BOUNDS, 1000, 760);
    expect(north.y).toBeLessThan(south.y);
  });

  it('converts radius in km to positive SVG pixel radius proportionally', () => {
    const r1 = kmToSvgRadius(1.0, CORRIDOR_BOUNDS, 1000, 760);
    const r2 = kmToSvgRadius(2.0, CORRIDOR_BOUNDS, 1000, 760);
    expect(r1).toBeGreaterThan(10);
    expect(r2).toBeCloseTo(r1 * 2, 6);
    expect(kmToSvgRadius(-5, CORRIDOR_BOUNDS, 1000, 760)).toBe(0);
  });

  it('calculates polylineLengthKm accurately across multi-segment routes', () => {
    const pts = [
      { lat: 10.8935, lng: 106.7475 },
      { lat: 10.7728, lng: 106.6982 },
      { lat: 10.7615, lng: 106.7918 },
    ];
    const expected =
      roadDistanceKm(pts[0], pts[1]) + roadDistanceKm(pts[1], pts[2]);
    expect(polylineLengthKm(pts)).toBeCloseTo(expected, 8);
    expect(polylineLengthKm([])).toBe(0);
    expect(polylineLengthKm([pts[0]])).toBe(0);
  });

  it('samples start, midpoint, and end accurately along a polyline', () => {
    const pts = [
      { lat: 10.7, lng: 106.6 },
      { lat: 10.8, lng: 106.6 },
      { lat: 10.8, lng: 106.7 },
    ];
    const seg1 = roadDistanceKm(pts[0], pts[1]);
    const total = polylineLengthKm(pts);

    const atStart = samplePointAlongPolyline(pts, 0);
    expect(atStart.position).toEqual(pts[0]);
    expect(atStart.bearingDeg).toBeCloseTo(0, 1);
    expect(atStart.completed).toBe(false);

    const atSeg2Mid = samplePointAlongPolyline(pts, seg1 + (total - seg1) / 2);
    expect(atSeg2Mid.segmentIndex).toBe(1);
    expect(atSeg2Mid.bearingDeg).toBeCloseTo(90, 0);
    expect(atSeg2Mid.position.lat).toBeCloseTo(10.8, 5);
    expect(atSeg2Mid.position.lng).toBeCloseTo(106.65, 5);

    const atEnd = samplePointAlongPolyline(pts, total + 10);
    expect(atEnd.position).toEqual(pts[2]);
    expect(atEnd.completed).toBe(true);
  });

  it('handles empty and single-point polylines in samplePointAlongPolyline safely', () => {
    expect(samplePointAlongPolyline([], 5).completed).toBe(true);
    const single = samplePointAlongPolyline([{ lat: 10.8, lng: 106.7 }], 5);
    expect(single.position).toEqual({ lat: 10.8, lng: 106.7 });
    expect(single.completed).toBe(true);
  });
});
