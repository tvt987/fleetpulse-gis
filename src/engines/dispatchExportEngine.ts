import type {
  A4DispatchManifest,
  A4ManifestVehicleSheet,
  GeofenceZone,
  LanguageCode,
  VehicleSpec,
  VehicleTelemetryState,
  VrpComparison,
  VrpSolution,
} from './types';
import {
  urbanXZToLatLng,
  type UrbanTwinState,
} from './urbanDroneTwinEngine';

export const UTF8_BOM = '\uFEFF';

const FORMULA_INJECTION_PREFIXES = new Set(['=', '+', '-', '@', '\t', '\r']);

/**
 * Neutralizes spreadsheet CSV formula injection (=, +, -, @, tab, CR)
 * and applies strict RFC-4180 quoting.
 */
export function sanitizeCsvCell(
  value: string | number | boolean | null | undefined,
): string {
  if (value === null || value === undefined) return '';
  let text = String(value);

  if (text.length > 0 && FORMULA_INJECTION_PREFIXES.has(text[0])) {
    text = `'${text}`;
  }

  if (
    text.includes(',') ||
    text.includes('"') ||
    text.includes('\n') ||
    text.includes('\r')
  ) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

/**
 * Formats minutes since midnight into 24h HH:MM string (e.g., 495 -> "08:15").
 */
export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hrs = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Generates a UTF-8 BOM, formula-injection-safe CSV route dispatch sheet.
 */
export function generateDispatchCsv(
  solution: VrpSolution,
  specs: readonly VehicleSpec[],
  telemetry: Readonly<Record<string, VehicleTelemetryState>>,
  language: LanguageCode = 'en',
): string {
  const specMap = new Map(specs.map((s) => [s.id, s]));

  const headers =
    language === 'vi'
      ? [
          'Mã Xe',
          'Biển Số',
          'Tài Xế',
          'Phân Loại Lạnh',
          'Thứ Tự',
          'Mã Điểm Giao',
          'Khách Hàng',
          'Khu Vực',
          'Vĩ Độ',
          'Kinh Độ',
          'Khối Lượng (kg)',
          'Thể Tích (m3)',
          'Khung Giờ',
          'Giờ Dự Kiến',
          'Quãng Đường Chặng (km)',
          'Nhiệt Độ Thùng (C)',
          'Trạng Thái SLA',
        ]
      : [
          'Vehicle ID',
          'License Plate',
          'Driver',
          'Cold-Chain Class',
          'Stop Seq',
          'Stop Code',
          'Customer',
          'District',
          'Latitude',
          'Longitude',
          'Weight (kg)',
          'Volume (m3)',
          'Time Window',
          'Planned ETA',
          'Leg Distance (km)',
          'Reefer Temp (C)',
          'SLA Status',
        ];

  const rows: string[] = [headers.map(sanitizeCsvCell).join(',')];

  for (const route of solution.routes) {
    const spec = specMap.get(route.vehicleId);
    const live = telemetry[route.vehicleId];
    if (!spec) continue;

    for (let idx = 0; idx < route.stops.length; idx++) {
      const stop = route.stops[idx];
      const eta = route.etaEntries[idx];
      const customer = language === 'vi' ? stop.customerNameVi : stop.customerName;
      const windowStr = `${formatMinutesAsClock(stop.timeWindowStartMin)}-${formatMinutesAsClock(stop.timeWindowEndMin)}`;
      const arrivalStr = eta ? formatMinutesAsClock(eta.arrivalMin) : '--:--';
      const slaStr = eta?.onTime
        ? language === 'vi'
          ? 'ĐÚNG GIỜ'
          : 'ON_TIME'
        : language === 'vi'
          ? 'TRỄ HẸN'
          : 'LATE';
      const tempValue = live ? live.currentTempC.toFixed(1) : spec.targetTempC.toFixed(1);

      const cells = [
        spec.id,
        spec.plate,
        spec.driver,
        spec.coldChainClass,
        idx + 1,
        stop.code,
        customer,
        stop.district,
        stop.position.lat.toFixed(5),
        stop.position.lng.toFixed(5),
        stop.weightKg,
        stop.volumeM3.toFixed(2),
        windowStr,
        arrivalStr,
        eta ? eta.distanceFromPrevKm.toFixed(2) : '0.00',
        tempValue,
        slaStr,
      ];

      rows.push(cells.map(sanitizeCsvCell).join(','));
    }
  }

  return `${UTF8_BOM}${rows.join('\r\n')}\r\n`;
}

/**
 * Generates structured JSON dispatch payload for ERP/TMS API integration.
 */
export function generateDispatchJson(
  solution: VrpSolution,
  comparison: VrpComparison,
  specs: readonly VehicleSpec[],
  telemetry: Readonly<Record<string, VehicleTelemetryState>>,
): string {
  const payload = {
    schemaVersion: '1.0.0',
    platform: 'FleetPulse GIS',
    exportedAtIso: new Date().toISOString(),
    algorithmMode: solution.mode,
    depot: solution.depot,
    kpis: {
      totalDistanceKm: solution.totalDistanceKm,
      totalFuelLiters: solution.totalFuelLiters,
      totalCo2Kg: solution.totalCo2Kg,
      totalCostUsd: solution.totalCostUsd,
      totalCostVnd: solution.totalCostVnd,
      onTimePct: solution.onTimePct,
      savingsVsBaseline: {
        distanceSavedKm: comparison.distanceSavedKm,
        distanceSavedPct: comparison.distanceSavedPct,
        fuelSavedLiters: comparison.fuelSavedLiters,
        co2SavedKg: comparison.co2SavedKg,
        costSavedUsd: comparison.costSavedUsd,
        costSavedVnd: comparison.costSavedVnd,
      },
    },
    routes: solution.routes.map((route) => {
      const spec = specs.find((s) => s.id === route.vehicleId);
      const live = telemetry[route.vehicleId];
      return {
        vehicleId: route.vehicleId,
        plate: spec?.plate ?? route.vehicleId,
        driver: spec?.driver ?? '',
        coldChainClass: route.coldChainClass,
        totalDistanceKm: route.totalDistanceKm,
        weightUtilizationPct: route.weightUtilizationPct,
        volumeUtilizationPct: route.volumeUtilizationPct,
        currentTempC: live?.currentTempC ?? spec?.targetTempC ?? 0,
        thermalStatus: live?.thermalStatus ?? 'NOMINAL',
        stops: route.stops.map((stop, idx) => ({
          sequence: idx + 1,
          stopId: stop.id,
          code: stop.code,
          customerName: stop.customerName,
          district: stop.district,
          position: stop.position,
          weightKg: stop.weightKg,
          volumeM3: stop.volumeM3,
          eta: route.etaEntries[idx] ?? null,
        })),
      };
    }),
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Generates an RFC 7946 compliant GeoJSON FeatureCollection covering the depot,
 * optimized/baseline vehicle LineStrings, delivery stop Points, Geofence Polygons,
 * and optional 3D monsoon flood hazards & autonomous drone air-bypass corridors.
 */
export function generateDispatchGeoJson(
  solution: VrpSolution,
  specs: readonly VehicleSpec[],
  telemetry: Readonly<Record<string, VehicleTelemetryState>>,
  geofences: readonly GeofenceZone[] = [],
  urbanTwin?: UrbanTwinState | null,
): string {
  const specMap = new Map(specs.map((s) => [s.id, s]));
  const features: Array<{
    type: 'Feature';
    id: string;
    geometry:
      | { type: 'Point'; coordinates: [number, number] }
      | { type: 'LineString'; coordinates: Array<[number, number] | [number, number, number]> }
      | { type: 'Polygon'; coordinates: Array<Array<[number, number]>> };
    properties: Record<string, string | number | boolean | null>;
  }> = [];

  // 1. Consolidation Cold-Hub Depot Point
  features.push({
    type: 'Feature',
    id: solution.depot.id,
    geometry: {
      type: 'Point',
      coordinates: [solution.depot.position.lng, solution.depot.position.lat],
    },
    properties: {
      featureKind: 'DEPOT',
      code: solution.depot.code,
      name: solution.depot.name,
      address: solution.depot.address,
    },
  });

  // 2. Active Vehicle Route LineStrings + Stop Points
  for (const route of solution.routes) {
    const spec = specMap.get(route.vehicleId);
    const live = telemetry[route.vehicleId];
    if (route.polyline.length >= 2) {
      features.push({
        type: 'Feature',
        id: `route-${route.vehicleId}`,
        geometry: {
          type: 'LineString',
          coordinates: route.polyline.map((p) => [p.lng, p.lat]),
        },
        properties: {
          featureKind: 'VEHICLE_ROUTE',
          vehicleId: route.vehicleId,
          plate: spec?.plate ?? route.vehicleId,
          driver: spec?.driver ?? '',
          coldChainClass: route.coldChainClass,
          algorithmMode: solution.mode,
          totalDistanceKm: route.totalDistanceKm,
          totalWeightKg: route.totalWeightKg,
          totalVolumeM3: route.totalVolumeM3,
          co2Kg: route.co2Kg,
          currentTempC: live?.currentTempC ?? spec?.targetTempC ?? 0,
        },
      });
    }

    for (let idx = 0; idx < route.stops.length; idx++) {
      const stop = route.stops[idx];
      const eta = route.etaEntries[idx];
      features.push({
        type: 'Feature',
        id: stop.id,
        geometry: {
          type: 'Point',
          coordinates: [stop.position.lng, stop.position.lat],
        },
        properties: {
          featureKind: 'DELIVERY_STOP',
          code: stop.code,
          customerName: stop.customerName,
          district: stop.district,
          vehicleId: route.vehicleId,
          sequence: idx + 1,
          coldChainClass: stop.coldChainClass,
          weightKg: stop.weightKg,
          volumeM3: stop.volumeM3,
          plannedArrivalMin: eta ? eta.arrivalMin : null,
          onTime: eta ? eta.onTime : true,
        },
      });
    }
  }

  // 3. Corridor Geofence Polygons (RFC 7946 closed linear rings)
  for (const gf of geofences) {
    let ring: Array<[number, number]> = [];
    if (gf.geometry.type === 'POLYGON') {
      ring = gf.geometry.vertices.map((v) => [v.lng, v.lat]);
    } else {
      const { center, radiusKm } = gf.geometry;
      const latDeg = radiusKm / 111.32;
      const lngDeg = radiusKm / (111.32 * Math.cos((center.lat * Math.PI) / 180));
      for (let i = 0; i < 24; i++) {
        const theta = (i / 24) * Math.PI * 2;
        ring.push([
          Number((center.lng + Math.cos(theta) * lngDeg).toFixed(5)),
          Number((center.lat + Math.sin(theta) * latDeg).toFixed(5)),
        ]);
      }
    }
    if (ring.length >= 3) {
      ring.push([ring[0][0], ring[0][1]]);
      features.push({
        type: 'Feature',
        id: gf.id,
        geometry: { type: 'Polygon', coordinates: [ring] },
        properties: {
          featureKind: 'GEOFENCE',
          code: gf.code,
          name: gf.name,
          kind: gf.kind,
        },
      });
    }
  }

  // 4. Optional 3D Urban Flood Hazards & Autonomous Drone Air-Bypass Corridors
  if (urbanTwin) {
    for (const hz of urbanTwin.hazards) {
      const center = urbanXZToLatLng({ x: hz.x, z: hz.z });
      features.push({
        type: 'Feature',
        id: hz.id,
        geometry: { type: 'Point', coordinates: [center.lng, center.lat] },
        properties: {
          featureKind: 'URBAN_HAZARD',
          hazardKind: hz.kind,
          label: hz.label,
          radiusM: hz.radiusM,
          district: hz.district,
        },
      });
    }
    for (const drone of urbanTwin.drones) {
      if (drone.sampledArc3D.length >= 2) {
        features.push({
          type: 'Feature',
          id: `drone-corridor-${drone.droneId}`,
          geometry: {
            type: 'LineString',
            coordinates: drone.sampledArc3D.map((pt) => {
              const ll = urbanXZToLatLng({ x: pt.x, z: pt.z });
              return [ll.lng, ll.lat, pt.altitudeM];
            }),
          },
          properties: {
            featureKind: 'DRONE_CORRIDOR',
            droneId: drone.droneId,
            callsign: drone.callsign,
            status: drone.status,
            peakAltitudeM: drone.peakAltitudeM,
            slaMinutesSaved: drone.slaMinutesSaved,
          },
        });
      }
    }
  }

  return JSON.stringify(
    {
      type: 'FeatureCollection',
      name: 'FleetPulse GIS Corridor Dispatch Manifest',
      metadata: {
        rfc: 'RFC 7946',
        algorithmMode: solution.mode,
        totalDistanceKm: solution.totalDistanceKm,
        totalStopsServed: solution.totalStopsServed,
      },
      features,
    },
    null,
    2,
  );
}

/**
 * Builds structured printable A4 Driver Dispatch Manifest data (rendered cleanly via React).
 */
export function buildA4ManifestData(
  solution: VrpSolution,
  comparison: VrpComparison,
  specs: readonly VehicleSpec[],
  telemetry: Readonly<Record<string, VehicleTelemetryState>>,
  generatedAtIso = new Date().toISOString(),
): A4DispatchManifest {
  const specMap = new Map(specs.map((s) => [s.id, s]));

  const sheets: A4ManifestVehicleSheet[] = solution.routes
    .filter((route) => route.stops.length > 0)
    .map((route) => {
      const spec = specMap.get(route.vehicleId)!;
      const live = telemetry[route.vehicleId];

      return {
        vehicleId: route.vehicleId,
        plate: spec.plate,
        driver: spec.driver,
        driverPhone: spec.driverPhone,
        model: spec.model,
        coldChainClass: spec.coldChainClass,
        targetTempC: spec.targetTempC,
        currentTempC: live ? live.currentTempC : spec.targetTempC,
        thermalStatus: live ? live.thermalStatus : 'NOMINAL',
        totalDistanceKm: route.totalDistanceKm,
        totalWeightKg: route.totalWeightKg,
        maxWeightKg: spec.maxWeightKg,
        totalVolumeM3: route.totalVolumeM3,
        maxVolumeM3: spec.maxVolumeM3,
        fuelLiters: route.fuelLiters,
        co2Kg: route.co2Kg,
        rows: route.stops.map((stop, idx) => {
          const eta = route.etaEntries[idx];
          return {
            sequence: idx + 1,
            stopCode: stop.code,
            customerName: stop.customerName,
            customerNameVi: stop.customerNameVi,
            district: stop.district,
            cargoSummary: stop.cargoSummary,
            cargoSummaryVi: stop.cargoSummaryVi,
            weightKg: stop.weightKg,
            volumeM3: stop.volumeM3,
            timeWindow: `${formatMinutesAsClock(stop.timeWindowStartMin)}–${formatMinutesAsClock(stop.timeWindowEndMin)}`,
            plannedArrival: eta ? formatMinutesAsClock(eta.arrivalMin) : '--:--',
            legDistanceKm: eta ? eta.distanceFromPrevKm : 0,
            priority: stop.priority,
            onTime: eta ? eta.onTime : true,
          };
        }),
      };
    });

  const dateTag = generatedAtIso.slice(0, 10).replace(/-/g, '');
  return {
    documentId: `FPG-MANIFEST-${dateTag}-${solution.mode === 'OPTIMIZED_CW_2OPT' ? 'OPT' : 'FIFO'}`,
    generatedAtIso,
    mode: solution.mode,
    depot: solution.depot,
    totalDistanceKm: solution.totalDistanceKm,
    distanceSavedKm: comparison.distanceSavedKm,
    distanceSavedPct: comparison.distanceSavedPct,
    totalCo2Kg: solution.totalCo2Kg,
    co2SavedKg: comparison.co2SavedKg,
    totalCostUsd: solution.totalCostUsd,
    costSavedUsd: comparison.costSavedUsd,
    totalStops: solution.totalStopsServed,
    onTimePct: solution.onTimePct,
    sheets,
  };
}
