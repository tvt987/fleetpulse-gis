import type { GeofenceZone, LatLng, MapBounds, Point2D } from './types';

export const EARTH_RADIUS_KM = 6371.0088;
export const DEFAULT_ROAD_TORTUOSITY = 1.28;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Great-circle distance between two WGS84 coordinates in kilometers
 * using the Haversine formula.
 */
export function haversineDistanceKm(a: LatLng, b: LatLng): number {
  if (a.lat === b.lat && a.lng === b.lng) {
    return 0;
  }

  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const clampedH = Math.min(1, Math.max(0, h));
  const c = 2 * Math.atan2(Math.sqrt(clampedH), Math.sqrt(1 - clampedH));
  return EARTH_RADIUS_KM * c;
}

/**
 * Estimates real road-network distance from great-circle distance using
 * regional road tortuosity factor (default 1.28x for HCMC / Binh Duong / Dong Nai).
 */
export function roadDistanceKm(
  a: LatLng,
  b: LatLng,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): number {
  if (tortuosityFactor <= 0) {
    throw new RangeError('tortuosityFactor must be positive');
  }
  return haversineDistanceKm(a, b) * tortuosityFactor;
}

/**
 * Initial forward azimuth (bearing) from `from` to `to` in degrees [0, 360),
 * where 0 = North, 90 = East, 180 = South, 270 = West.
 */
export function calculateBearingDeg(from: LatLng, to: LatLng): number {
  if (from.lat === to.lat && from.lng === to.lng) {
    return 0;
  }

  const lat1 = from.lat * DEG_TO_RAD;
  const lat2 = to.lat * DEG_TO_RAD;
  const dLng = (to.lng - from.lng) * DEG_TO_RAD;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  const rawDeg = Math.atan2(y, x) * RAD_TO_DEG;
  return (rawDeg + 360) % 360;
}

/**
 * Linearly interpolates between two coordinates with fraction clamped to [0, 1].
 */
export function interpolateLatLng(from: LatLng, to: LatLng, fraction: number): LatLng {
  const t = Math.min(1, Math.max(0, fraction));
  return {
    lat: from.lat + (to.lat - from.lat) * t,
    lng: from.lng + (to.lng - from.lng) * t,
  };
}

/**
 * Checks whether a point lies inside (or on the boundary of) a circular geofence.
 */
export function isPointInCircleGeofence(
  point: LatLng,
  center: LatLng,
  radiusKm: number,
): boolean {
  if (radiusKm < 0) return false;
  return haversineDistanceKm(point, center) <= radiusKm;
}

/**
 * Checks if point C sits on line segment AB within numeric epsilon.
 */
function isPointOnSegment(p: LatLng, a: LatLng, b: LatLng, eps = 1e-9): boolean {
  const cross =
    (p.lat - a.lat) * (b.lng - a.lng) - (p.lng - a.lng) * (b.lat - a.lat);
  if (Math.abs(cross) > eps) return false;

  const dot =
    (p.lng - a.lng) * (b.lng - a.lng) + (p.lat - a.lat) * (b.lat - a.lat);
  if (dot < -eps) return false;

  const sqLen =
    (b.lng - a.lng) * (b.lng - a.lng) + (b.lat - a.lat) * (b.lat - a.lat);
  return dot <= sqLen + eps;
}

/**
 * Ray-casting point-in-polygon check (inclusive of boundary edges).
 * Coordinates treated locally as planar over metropolitan scale (< 50 km).
 */
export function isPointInPolygonGeofence(
  point: LatLng,
  vertices: readonly LatLng[],
): boolean {
  if (vertices.length < 3) return false;

  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const vi = vertices[i];
    const vj = vertices[j];

    if (isPointOnSegment(point, vj, vi)) {
      return true;
    }

    const intersect =
      vi.lat > point.lat !== vj.lat > point.lat &&
      point.lng <
        ((vj.lng - vi.lng) * (point.lat - vi.lat)) / (vj.lat - vi.lat) + vi.lng;

    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Unified geofence containment check supporting CIRCLE and POLYGON zones.
 */
export function isPointInGeofence(point: LatLng, zone: GeofenceZone): boolean {
  if (zone.geometry.type === 'CIRCLE') {
    return isPointInCircleGeofence(point, zone.geometry.center, zone.geometry.radiusKm);
  }
  return isPointInPolygonGeofence(point, zone.geometry.vertices);
}

/**
 * Returns all geofence zones currently containing `point`.
 */
export function findActiveGeofences(
  point: LatLng,
  zones: readonly GeofenceZone[],
): GeofenceZone[] {
  return zones.filter((zone) => isPointInGeofence(point, zone));
}

interface ProjectionMetrics {
  scale: number;
  offsetX: number;
  offsetY: number;
  cosMidLat: number;
}

function computeProjectionMetrics(
  bounds: MapBounds,
  width: number,
  height: number,
  padding: number,
): ProjectionMetrics {
  const usableW = Math.max(1, width - padding * 2);
  const usableH = Math.max(1, height - padding * 2);
  const midLat = ((bounds.minLat + bounds.maxLat) / 2) * DEG_TO_RAD;
  const cosMidLat = Math.cos(midLat);

  const geoWidth = Math.max(1e-9, (bounds.maxLng - bounds.minLng) * cosMidLat);
  const geoHeight = Math.max(1e-9, bounds.maxLat - bounds.minLat);

  const scale = Math.min(usableW / geoWidth, usableH / geoHeight);
  const projectedW = geoWidth * scale;
  const projectedH = geoHeight * scale;

  const offsetX = padding + (usableW - projectedW) / 2;
  const offsetY = padding + (usableH - projectedH) / 2;

  return { scale, offsetX, offsetY, cosMidLat };
}

/**
 * Projects a WGS84 coordinate onto an SVG viewport using cosine-corrected
 * aspect-preserving equirectangular projection so angles and distances stay true.
 */
export function projectLatLngToSvg(
  coord: LatLng,
  bounds: MapBounds,
  width: number,
  height: number,
  padding = 24,
): Point2D {
  const { scale, offsetX, offsetY, cosMidLat } = computeProjectionMetrics(
    bounds,
    width,
    height,
    padding,
  );
  const x = offsetX + (coord.lng - bounds.minLng) * cosMidLat * scale;
  const y = offsetY + (bounds.maxLat - coord.lat) * scale;
  return { x, y };
}

/**
 * Exact inverse of `projectLatLngToSvg`, converting SVG viewport coordinates
 * back into WGS84 LatLng for live cursor readouts.
 */
export function unprojectSvgToLatLng(
  pt: Point2D,
  bounds: MapBounds,
  width: number,
  height: number,
  padding = 24,
): LatLng {
  const { scale, offsetX, offsetY, cosMidLat } = computeProjectionMetrics(
    bounds,
    width,
    height,
    padding,
  );
  const lng = bounds.minLng + (pt.x - offsetX) / (scale * cosMidLat);
  const lat = bounds.maxLat - (pt.y - offsetY) / scale;
  return { lat, lng };
}

/**
 * Projects a radius in km into SVG pixel units at the map's midpoint latitude.
 */
export function kmToSvgRadius(
  radiusKm: number,
  bounds: MapBounds,
  width: number,
  height: number,
  padding = 24,
): number {
  const { scale } = computeProjectionMetrics(bounds, width, height, padding);
  const degPerKm = 1 / 111.32;
  return Math.max(0, radiusKm * degPerKm * scale);
}

/**
 * Computes total polyline road length in kilometers.
 */
export function polylineLengthKm(
  points: readonly LatLng[],
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += roadDistanceKm(points[i], points[i + 1], tortuosityFactor);
  }
  return total;
}

export interface PolylineSample {
  position: LatLng;
  bearingDeg: number;
  segmentIndex: number;
  completed: boolean;
}

/**
 * Samples position and heading along a route polyline at a given cumulative road distance.
 */
export function samplePointAlongPolyline(
  points: readonly LatLng[],
  distanceKm: number,
  tortuosityFactor = DEFAULT_ROAD_TORTUOSITY,
): PolylineSample {
  if (points.length === 0) {
    return {
      position: { lat: 0, lng: 0 },
      bearingDeg: 0,
      segmentIndex: 0,
      completed: true,
    };
  }
  if (points.length === 1) {
    return {
      position: points[0],
      bearingDeg: 0,
      segmentIndex: 0,
      completed: true,
    };
  }

  const clampedDist = Math.max(0, distanceKm);
  let traversed = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const segLen = roadDistanceKm(start, end, tortuosityFactor);

    if (segLen <= 1e-9) {
      continue;
    }

    if (clampedDist <= traversed + segLen) {
      const frac = (clampedDist - traversed) / segLen;
      return {
        position: interpolateLatLng(start, end, frac),
        bearingDeg: calculateBearingDeg(start, end),
        segmentIndex: i,
        completed: false,
      };
    }

    traversed += segLen;
  }

  const lastIdx = points.length - 1;
  return {
    position: points[lastIdx],
    bearingDeg: calculateBearingDeg(points[lastIdx - 1], points[lastIdx]),
    segmentIndex: lastIdx - 1,
    completed: true,
  };
}
