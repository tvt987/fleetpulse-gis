export interface LatLng {
  lat: number;
  lng: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface MapBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export type ColdChainClass = 'FROZEN' | 'CHILLED' | 'AMBIENT';

export interface ThermalThresholds {
  setpointC: number;
  minOptimalC: number;
  maxOptimalC: number;
  warningHighC: number;
  criticalHighC: number;
  warningLowC: number;
  criticalLowC: number;
}

export interface DepotNode {
  id: string;
  code: string;
  name: string;
  nameVi: string;
  address: string;
  position: LatLng;
}

export interface VehicleSpec {
  id: string;
  plate: string;
  driver: string;
  driverPhone: string;
  model: string;
  coldChainClass: ColdChainClass;
  maxWeightKg: number;
  maxVolumeM3: number;
  cruiseSpeedKmh: number;
  fuelLitersPer100Km: number;
  routeColor: string;
  targetTempC: number;
}

export type StopPriority = 'STANDARD' | 'HIGH' | 'RUSH';

export interface DeliveryStop {
  id: string;
  code: string;
  customerName: string;
  customerNameVi: string;
  district: string;
  position: LatLng;
  coldChainClass: ColdChainClass;
  weightKg: number;
  volumeM3: number;
  /** Minutes from midnight (e.g. 480 = 08:00) */
  timeWindowStartMin: number;
  /** Minutes from midnight (e.g. 720 = 12:00) */
  timeWindowEndMin: number;
  serviceDurationMin: number;
  priority: StopPriority;
  cargoSummary: string;
  cargoSummaryVi: string;
}

export type GeofenceGeometry =
  | {
      type: 'CIRCLE';
      center: LatLng;
      radiusKm: number;
    }
  | {
      type: 'POLYGON';
      vertices: LatLng[];
    };

export type GeofenceKind = 'DEPOT' | 'PORT' | 'RESTRICTED' | 'CORRIDOR' | 'INDUSTRIAL';

export interface GeofenceZone {
  id: string;
  code: string;
  name: string;
  nameVi: string;
  kind: GeofenceKind;
  geometry: GeofenceGeometry;
  color: string;
  /** Optional baseline polygon vertices & radius metadata for live radial editing */
  baseVertices?: LatLng[];
  baseRadiusKm?: number;
  currentRadiusKm?: number;
}

export type GeofenceEventType = 'ENTER' | 'EXIT';

export interface GeofenceEvent {
  id: string;
  simTimeSec: number;
  vehicleId: string;
  vehiclePlate: string;
  geofenceId: string;
  geofenceCode: string;
  geofenceName: string;
  geofenceNameVi: string;
  eventType: GeofenceEventType;
  position: LatLng;
  radiusKm: number;
}

export interface CustomStopInput {
  position: LatLng;
  weightKg: number;
  coldChainClass: ColdChainClass;
  customerName?: string;
  customerNameVi?: string;
  district?: string;
}

export interface CustomStopDeltaInfo {
  stopId: string;
  stopCode: string;
  assignedVehicleId: string | null;
  assignedVehiclePlate: string | null;
  previousOptimizedKm: number;
  newOptimizedKm: number;
  kmDelta: number;
  solveTimeMs: number;
}

export interface ManualOverrideSummary {
  vehicleId: string;
  manualDistanceKm: number;
  optimalDistanceKm: number;
  deltaKm: number;
  stopIds: string[];
}

export interface ShiftPlaybackSnapshot {
  progressPct: number;
  shiftMinute: number;
  simTimeSec: number;
  completedStopsCount: number;
  totalStopsCount: number;
  totalDistanceTraveledKm: number;
  totalFuelBurnedLiters: number;
  totalCo2EmittedKg: number;
  activeBreachCount: number;
  vehicles: Record<string, VehicleTelemetryState>;
  geofenceEventsUpToTime: GeofenceEvent[];
}

export interface TrafficIncident {
  id: string;
  code: string;
  title: string;
  titleVi: string;
  description: string;
  descriptionVi: string;
  center: LatLng;
  radiusKm: number;
  /** Multiplier applied to cruise speed inside zone (e.g. 0.28 = 72% slowdown) */
  speedMultiplier: number;
  severity: 'MODERATE' | 'SEVERE';
  active: boolean;
  startedAtSimSec: number;
}

export interface StopEtaEntry {
  stopId: string;
  sequence: number;
  arrivalMin: number;
  departureMin: number;
  distanceFromPrevKm: number;
  cumulativeDistanceKm: number;
  onTime: boolean;
  latenessMin: number;
}

export interface VehicleRoute {
  vehicleId: string;
  coldChainClass: ColdChainClass;
  stopIds: string[];
  stops: DeliveryStop[];
  /** Full geometric route from depot -> stops -> depot */
  polyline: LatLng[];
  totalDistanceKm: number;
  totalWeightKg: number;
  totalVolumeM3: number;
  weightUtilizationPct: number;
  volumeUtilizationPct: number;
  totalDurationMin: number;
  fuelLiters: number;
  co2Kg: number;
  costUsd: number;
  costVnd: number;
  etaEntries: StopEtaEntry[];
  onTimeStopCount: number;
  lateStopCount: number;
}

export type VrpAlgorithmMode = 'BASELINE_FIFO' | 'OPTIMIZED_CW_2OPT';

export interface VrpSolution {
  mode: VrpAlgorithmMode;
  depot: DepotNode;
  routes: VehicleRoute[];
  unassignedStopIds: string[];
  totalDistanceKm: number;
  totalFuelLiters: number;
  totalCo2Kg: number;
  totalCostUsd: number;
  totalCostVnd: number;
  activeVehicleCount: number;
  totalStopsServed: number;
  onTimePct: number;
  computeTimeMs: number;
  twoOptSwaps: number;
  savingsMerges: number;
}

export interface VrpComparison {
  baseline: VrpSolution;
  optimized: VrpSolution;
  distanceSavedKm: number;
  distanceSavedPct: number;
  fuelSavedLiters: number;
  co2SavedKg: number;
  costSavedUsd: number;
  costSavedVnd: number;
  averageWeightUtilPct: number;
  averageVolumeUtilPct: number;
}

export interface ThermalSample {
  simTimeSec: number;
  tempC: number;
  doorOpen: boolean;
  compressorFault: boolean;
}

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type AlertKind =
  | 'COLD_CHAIN_BREACH'
  | 'CONGESTION_DELAY'
  | 'RUSH_DISPATCH'
  | 'GEOFENCE_ENTRY';

export interface ColdChainAlert {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  severity: AlertSeverity;
  kind: AlertKind;
  title: string;
  titleVi: string;
  detail: string;
  detailVi: string;
  tempC?: number;
  thresholdC?: number;
  simTimeSec: number;
  acknowledged: boolean;
}

export type VehicleStatus = 'EN_ROUTE' | 'SERVICING' | 'DELAYED' | 'BREACH' | 'COMPLETED';
export type ThermalComplianceStatus = 'NOMINAL' | 'WARNING' | 'BREACH';

export interface VehicleTelemetryState {
  vehicleId: string;
  position: LatLng;
  bearingDeg: number;
  speedKmh: number;
  distanceTraveledKm: number;
  totalRouteDistanceKm: number;
  progressPct: number;
  currentSegmentIndex: number;
  nextStopId: string | null;
  nextStopEtaMin: number | null;
  completedStopIds: string[];
  servicingStopId: string | null;
  dwellRemainingSec: number;
  doorOpen: boolean;
  currentTempC: number;
  targetTempC: number;
  compressorFault: boolean;
  thermalStatus: ThermalComplianceStatus;
  status: VehicleStatus;
  activeGeofenceIds: string[];
  thermalHistory: ThermalSample[];
}

export interface DispatchEventEntry {
  id: string;
  simTimeSec: number;
  kind: AlertKind | 'OPTIMIZATION' | 'SYSTEM';
  message: string;
  messageVi: string;
}

export type ActiveRouteView = 'OPTIMIZED' | 'BASELINE';

export interface FleetSimulationState {
  /** Elapsed simulation seconds since dispatchStartMin (08:00) */
  simTimeSec: number;
  /** Dispatch shift start in minutes from midnight (480 = 08:00) */
  dispatchStartMin: number;
  running: boolean;
  speedMultiplier: 1 | 2 | 4;
  activeRouteView: ActiveRouteView;
  depot: DepotNode;
  vehicleSpecs: VehicleSpec[];
  stops: DeliveryStop[];
  geofences: GeofenceZone[];
  baselineSolution: VrpSolution;
  optimizedSolution: VrpSolution;
  /** Pure CVRP optimal solution preserved for comparing dispatcher manual stop overrides */
  cvrpOptimalSnapshot: VrpSolution;
  comparison: VrpComparison;
  vehicles: Record<string, VehicleTelemetryState>;
  incidents: TrafficIncident[];
  alerts: ColdChainAlert[];
  rushOrderInjected: boolean;
  eventLog: DispatchEventEntry[];
  /** Real-time geofence ENTER/EXIT event stream */
  geofenceLog: GeofenceEvent[];
  /** Per-vehicle dispatcher manual stop-order overrides */
  manualOverrides: Record<string, ManualOverrideSummary>;
  /** Most recent click-to-add stop optimization delta telemetry */
  lastCustomStopDelta: CustomStopDeltaInfo | null;
}

export type LanguageCode = 'en' | 'vi';

export interface A4ManifestRouteRow {
  sequence: number;
  stopCode: string;
  customerName: string;
  customerNameVi: string;
  district: string;
  cargoSummary: string;
  cargoSummaryVi: string;
  weightKg: number;
  volumeM3: number;
  timeWindow: string;
  plannedArrival: string;
  legDistanceKm: number;
  priority: StopPriority;
  onTime: boolean;
}

export interface A4ManifestVehicleSheet {
  vehicleId: string;
  plate: string;
  driver: string;
  driverPhone: string;
  model: string;
  coldChainClass: ColdChainClass;
  targetTempC: number;
  currentTempC: number;
  thermalStatus: ThermalComplianceStatus;
  totalDistanceKm: number;
  totalWeightKg: number;
  maxWeightKg: number;
  totalVolumeM3: number;
  maxVolumeM3: number;
  fuelLiters: number;
  co2Kg: number;
  rows: A4ManifestRouteRow[];
}

export interface A4DispatchManifest {
  documentId: string;
  generatedAtIso: string;
  mode: VrpAlgorithmMode;
  depot: DepotNode;
  totalDistanceKm: number;
  distanceSavedKm: number;
  distanceSavedPct: number;
  totalCo2Kg: number;
  co2SavedKg: number;
  totalCostUsd: number;
  costSavedUsd: number;
  totalStops: number;
  onTimePct: number;
  sheets: A4ManifestVehicleSheet[];
}
