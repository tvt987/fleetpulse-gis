import React, {
  Suspense,
  lazy,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  SaigonMonsoonSceneController,
  type TwinCameraMode,
  type TwinOverlayLayers,
} from '../engines/saigonMonsoonSceneEngine';
import {
  FLEET_ACTIVITY_PHASES,
  getFleetActivityPhaseSpec,
  type FleetActivityPhaseId,
} from '../engines/fleetActivityDirector';
import {
  FleetAudioFoley,
  type DispatchChimeKind,
  type FleetAudioSnapshot,
} from '../engines/fleetAudioFoley';
import {
  FLEET_TOUR_WAYPOINTS,
  createFleetTourState,
  getFleetTourWaypoint,
  type FleetTourState,
} from '../engines/fleetTourEngine';
import {
  evaluateMonsoonAtmosphere,
  type MonsoonWeatherPreset,
} from '../graphics/saigonMonsoonAtmosphere';
import type { ProjectedCalloutPin } from '../graphics';
import {
  addHazardToUrbanTwin,
  applyMonsoonStormPreset,
  clearAllHazards,
  createInitialUrbanTwin,
  insertUrgentStopIntoUrbanTwin,
  urbanXZToLatLng,
  type UrbanHazardKind,
  type UrbanTwinState,
} from '../engines/urbanDroneTwinEngine';
import type {
  CustomStopDeltaInfo,
  CustomStopInput,
  FleetSimulationState,
  GeofenceEvent,
  LanguageCode,
  VehicleTelemetryState,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import {
  AlertTriangleIcon,
  CloudStormIcon,
  CompassTourIcon,
  CrosshairIcon,
  DroneIcon,
  LayersIcon,
  MapPinPlusIcon,
  MapVectorIcon,
  RotateCcwIcon,
  SnowflakeIcon,
  ThermometerIcon,
  TruckIcon,
  VideoCamIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  XIcon,
  ZapIcon,
} from './Icons';

const CorridorVectorMap = lazy(() =>
  import('./CorridorVectorMap').then((mod) => ({ default: mod.CorridorVectorMap })),
);

export type TwinClickTool = 'DROP_FLOOD' | 'DROP_JAM' | 'ADD_URGENT_STOP' | 'FOLLOW_UNIT';

export interface UrbanCityTwin3DProps {
  simState: FleetSimulationState;
  displayVehicles: Readonly<Record<string, VehicleTelemetryState>>;
  displayGeofenceLog: readonly GeofenceEvent[];
  twinResetToken: number;
  docsOpen: boolean;
  onTwinStateSync?: (next: UrbanTwinState) => void;
  t: Translations;
  lang: LanguageCode;
  selectedVehicleId: string | null;
  shiftProgressPct: number;
  reeferFaultActive: boolean;
  showBaselineGhost: boolean;
  lastCustomStopDelta: CustomStopDeltaInfo | null;
  onDismissDelta: () => void;
  onToggleBaselineGhost: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onAddCustomStop: (input: CustomStopInput) => void;
  onChangeGeofenceRadius: (geofenceId: string, radiusKm: number) => void;
  onInjectReeferFault: () => void;
}

const WEATHER_PRESETS: ReadonlyArray<{
  id: MonsoonWeatherPreset;
  labelEn: string;
  labelVi: string;
}> = [
  { id: 'MONSOON_SQUALL', labelEn: 'Monsoon', labelVi: 'Mưa Giông' },
  { id: 'TWILIGHT_CLEAR', labelEn: 'Twilight', labelVi: 'Chạng Vạng' },
  { id: 'STORM_MIDNIGHT', labelEn: 'Midnight', labelVi: 'Đêm Bão' },
  { id: 'DAWN_BREAK', labelEn: 'Dawn', labelVi: 'Bình Minh' },
];

export const UrbanCityTwin3D: React.FC<UrbanCityTwin3DProps> = ({
  simState,
  displayVehicles,
  displayGeofenceLog,
  twinResetToken,
  docsOpen,
  onTwinStateSync,
  t,
  lang,
  selectedVehicleId,
  shiftProgressPct,
  reeferFaultActive,
  showBaselineGhost,
  lastCustomStopDelta,
  onDismissDelta,
  onToggleBaselineGhost,
  onSelectVehicle,
  onAddCustomStop,
  onChangeGeofenceRadius,
  onInjectReeferFault,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SaigonMonsoonSceneController | null>(null);
  const audioFoleyRef = useRef<FleetAudioFoley | null>(null);
  const fpsPillRef = useRef<HTMLSpanElement | null>(null);
  const lastResetTokenRef = useRef<number>(twinResetToken);

  const [twinState, setTwinState] = useState<UrbanTwinState>(() => createInitialUrbanTwin());
  const [activeTool, setActiveTool] = useState<TwinClickTool>('DROP_FLOOD');
  const [cameraMode, setCameraMode] = useState<TwinCameraMode>('ISOMETRIC');
  const [weatherPreset, setWeatherPreset] = useState<MonsoonWeatherPreset>('MONSOON_SQUALL');
  const [overlays, setOverlays] = useState<TwinOverlayLayers>({
    cvrpRoutes: true,
    floodInundation: true,
    thermalDrift: false,
    droneGeofences: true,
  });
  const [followedUnit, setFollowedUnit] = useState<{ kind: 'DRONE' | 'VAN'; id: string }>({
    kind: 'DRONE',
    id: 'DRN-01',
  });
  const [calloutPins, setCalloutPins] = useState<ProjectedCalloutPin[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<{ altitudeM: number; headingDeg: number }>({
    altitudeM: 86,
    headingDeg: 142,
  });
  const [activityPhase, setActivityPhase] = useState<FleetActivityPhaseId>('PEAK_DISPATCH');
  const [activityAutoCycle, setActivityAutoCycle] = useState<boolean>(true);
  const [tourState, setTourState] = useState<FleetTourState>(() => createFleetTourState(false));
  const [audioSnap, setAudioSnap] = useState<FleetAudioSnapshot>({
    supported: true,
    enabled: false,
    paused: false,
    audible: false,
    rainIntensity: 0.85,
  });

  const activeToolRef = useRef<TwinClickTool>(activeTool);
  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  const onAddCustomStopRef = useRef(onAddCustomStop);
  const onSelectVehicleRef = useRef(onSelectVehicle);
  useEffect(() => {
    onAddCustomStopRef.current = onAddCustomStop;
    onSelectVehicleRef.current = onSelectVehicle;
  }, [onAddCustomStop, onSelectVehicle]);

  useEffect(() => {
    onTwinStateSync?.(twinState);
  }, [twinState, onTwinStateSync]);

  useEffect(() => {
    if (twinResetToken === lastResetTokenRef.current) return;
    lastResetTokenRef.current = twinResetToken;
    startTransition(() => {
      setTwinState(createInitialUrbanTwin());
    });
  }, [twinResetToken]);

  // Mount Opt-In Procedural Web Audio Foley (strictly muted by default until user clicks Sound: ON)
  useEffect(() => {
    const foley = new FleetAudioFoley({
      initialRainIntensity: 0.85,
      onStateChange: setAudioSnap,
    });
    audioFoleyRef.current = foley;
    setAudioSnap(foley.getSnapshot());

    const handleExternalCue = (ev: Event) => {
      const kind = (ev as CustomEvent<{ kind?: DispatchChimeKind }>).detail?.kind;
      if (kind) {
        foley.triggerDispatchChime(kind);
      }
    };
    window.addEventListener('fleetpulse:audio-cue', handleExternalCue);

    return () => {
      window.removeEventListener('fleetpulse:audio-cue', handleExternalCue);
      foley.dispose();
      audioFoleyRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioFoleyRef.current?.setExternalPaused(docsOpen);
  }, [docsOpen]);

  // Mount persistent Wave 11 AAA 3D Saigon Monsoon Stage ONCE
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let ctrl: SaigonMonsoonSceneController | null = null;
    try {
      ctrl = new SaigonMonsoonSceneController(host, twinState, {
        onUnitPicked: (kind, id) => {
          setFollowedUnit({ kind, id });
          setCameraMode(kind === 'DRONE' ? 'DRONE_FOLLOW' : 'STREET_CHASE');
          if (kind === 'VAN') {
            onSelectVehicleRef.current(id);
          }
        },
        onGroundClicked: (gx, gz) => {
          const tool = activeToolRef.current;
          if (tool === 'FOLLOW_UNIT') return;
          if (tool === 'DROP_FLOOD' || tool === 'DROP_JAM') {
            const hazardKind: UrbanHazardKind =
              tool === 'DROP_FLOOD' ? 'FLOOD_ZONE' : 'TRAFFIC_JAM';
            startTransition(() => {
              setTwinState((prev) =>
                addHazardToUrbanTwin(prev, { x: gx, z: gz, kind: hazardKind }),
              );
            });
            audioFoleyRef.current?.triggerDispatchChime('FLOOD_DETOUR');
          } else if (tool === 'ADD_URGENT_STOP') {
            startTransition(() => {
              setTwinState((prev) => {
                const { state: next, insertedStop } = insertUrgentStopIntoUrbanTwin(prev, {
                  x: gx,
                  z: gz,
                  coldChainClass: 'CHILLED',
                });
                const ll = urbanXZToLatLng({ x: insertedStop.x, z: insertedStop.z });
                onAddCustomStopRef.current({
                  position: ll,
                  weightKg: 340,
                  coldChainClass: 'CHILLED',
                  customerName: insertedStop.name,
                  customerNameVi: insertedStop.name,
                  district: insertedStop.district,
                });
                return next;
              });
            });
            audioFoleyRef.current?.triggerDispatchChime('OPTIMIZE');
          }
        },
        onHoverChanged: () => {
          // Hover pin updates cleanly inside throttled onTelemetryTick
        },
        onActivityStateChanged: (nextActivity) => {
          setActivityPhase(nextActivity.activePhase);
          setActivityAutoCycle(nextActivity.autoCycle);
        },
        onTourStateChanged: (nextTour, stopChanged) => {
          setTourState(nextTour);
          if (nextTour.active && stopChanged) {
            audioFoleyRef.current?.triggerDispatchChime('TOUR_STOP');
          }
        },
        onTelemetryTick: ({ fps, frameTimeMs, altitudeM, headingDeg, calloutPins: pins }) => {
          if (fpsPillRef.current) {
            const clampedFps = Math.min(60, Math.max(1, Math.round(fps)));
            fpsPillRef.current.textContent = `${clampedFps} FPS · ${frameTimeMs.toFixed(1)}ms`;
          }
          setLiveTelemetry((prev) =>
            Math.abs(prev.altitudeM - altitudeM) > 1.2 || Math.abs(prev.headingDeg - headingDeg) > 4
              ? { altitudeM, headingDeg }
              : prev,
          );
          setCalloutPins((prev) => {
            if (prev.length === 0 && pins.length === 0) return prev;
            if (
              prev.length === pins.length &&
              prev.every(
                (p, i) =>
                  p.id === pins[i].id &&
                  p.badge === pins[i].badge &&
                  p.subtitle === pins[i].subtitle &&
                  Math.abs(p.cardX - pins[i].cardX) < 3 &&
                  Math.abs(p.cardY - pins[i].cardY) < 3,
              )
            ) {
              return prev;
            }
            return pins;
          });
        },
      });
      controllerRef.current = ctrl;
    } catch {
      setWebglError('WebGL2 context unavailable in this browser.');
    }

    return () => {
      ctrl?.dispose();
      controllerRef.current = null;
    };
    // Intentionally mount once so the WebGL canvas NEVER unmounts across drawer/tab switches!
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push reactive state deltas into the running 3D controller without re-creating WebGL
  useEffect(() => {
    controllerRef.current?.updateTwinState(twinState);
  }, [twinState]);

  useEffect(() => {
    controllerRef.current?.setWeatherPreset(weatherPreset);
    const rainIntensity = evaluateMonsoonAtmosphere(weatherPreset, shiftProgressPct).rainIntensity;
    audioFoleyRef.current?.setRainIntensity(rainIntensity);
  }, [weatherPreset, shiftProgressPct]);

  useEffect(() => {
    controllerRef.current?.setShiftProgressPct(shiftProgressPct);
  }, [shiftProgressPct]);

  useEffect(() => {
    controllerRef.current?.setCameraMode(cameraMode);
  }, [cameraMode]);

  useEffect(() => {
    controllerRef.current?.setFollowedUnit(followedUnit.kind, followedUnit.id);
  }, [followedUnit]);

  useEffect(() => {
    controllerRef.current?.setOverlays(overlays);
  }, [overlays]);

  useEffect(() => {
    controllerRef.current?.setReeferFaultActive(reeferFaultActive);
    if (reeferFaultActive) {
      setOverlays((prev) => (prev.thermalDrift ? prev : { ...prev, thermalDrift: true }));
    }
  }, [reeferFaultActive]);

  useEffect(() => {
    controllerRef.current?.setSimulationMotion(simState.running, simState.speedMultiplier);
  }, [simState.running, simState.speedMultiplier]);

  useEffect(() => {
    if (!selectedVehicleId) return;
    const match = twinState.vans.find((v) => v.vehicleId === selectedVehicleId);
    if (match) {
      setFollowedUnit({ kind: 'VAN', id: match.vehicleId });
    }
  }, [selectedVehicleId, twinState.vans]);

  const handleResetCamera = useCallback(() => {
    controllerRef.current?.resetCamera();
    setCameraMode('ISOMETRIC');
  }, []);

  useEffect(() => {
    const onReset = () => handleResetCamera();
    window.addEventListener('fleetpulse:reset-camera', onReset);
    return () => window.removeEventListener('fleetpulse:reset-camera', onReset);
  }, [handleResetCamera]);

  const handleSimulateMonsoon = useCallback(() => {
    startTransition(() => {
      setTwinState((prev) => applyMonsoonStormPreset(prev));
      setOverlays((prev) => ({ ...prev, floodInundation: true }));
    });
    audioFoleyRef.current?.triggerDispatchChime('FLOOD_DETOUR');
  }, []);

  const handleClearHazards = useCallback(() => {
    startTransition(() => {
      setTwinState((prev) => clearAllHazards(prev));
    });
  }, []);

  const toggleOverlay = useCallback((key: keyof TwinOverlayLayers) => {
    startTransition(() => {
      setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
    });
  }, []);

  const handleSelectActivityPhase = useCallback((phaseId: FleetActivityPhaseId) => {
    setActivityPhase(phaseId);
    setActivityAutoCycle(false);
    controllerRef.current?.setActivityPhase(phaseId);
    if (phaseId === 'MONSOON_REROUTE') {
      audioFoleyRef.current?.triggerDispatchChime('FLOOD_DETOUR');
    } else {
      audioFoleyRef.current?.triggerDispatchChime('OPTIMIZE');
    }
    if (cameraMode === 'GIS_SYNC') {
      setCameraMode('ISOMETRIC');
    }
  }, [cameraMode]);

  const handleToggleAutoCycle = useCallback(() => {
    controllerRef.current?.toggleActivityAutoCycle();
    setActivityAutoCycle((prev) => !prev);
  }, []);

  const handleToggleTour = useCallback(() => {
    setCameraMode('ISOMETRIC');
    const next = controllerRef.current?.toggleTour();
    if (next) {
      setTourState(next);
    } else {
      setTourState((prev) => ({ ...prev, active: !prev.active }));
    }
  }, []);

  const handleJumpTourStop = useCallback((stopIdx: number) => {
    setCameraMode('ISOMETRIC');
    const next = controllerRef.current?.jumpToTourStop(stopIdx);
    if (next) {
      setTourState(next);
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    const snap = audioFoleyRef.current?.toggle();
    if (snap) {
      setAudioSnap(snap);
    }
  }, []);

  const activeTourWaypoint = useMemo(
    () => getFleetTourWaypoint(tourState.currentIndex),
    [tourState.currentIndex],
  );

  const activePhaseSpec = useMemo(
    () => getFleetActivityPhaseSpec(activityPhase),
    [activityPhase],
  );

  const handleSelectTarget = useCallback(
    (kind: 'DRONE' | 'VAN', id: string) => {
      setFollowedUnit({ kind, id });
      setCameraMode(kind === 'DRONE' ? 'DRONE_FOLLOW' : 'STREET_CHASE');
      if (kind === 'VAN') {
        onSelectVehicle(id);
      }
    },
    [onSelectVehicle],
  );

  const activeTargetHud = useMemo(() => {
    if (cameraMode !== 'DRONE_FOLLOW' && cameraMode !== 'STREET_CHASE') return null;

    if (cameraMode === 'DRONE_FOLLOW') {
      const drone =
        twinState.drones.find((d) => followedUnit.kind === 'DRONE' && d.droneId === followedUnit.id) ??
        twinState.drones[0];
      if (!drone) return null;
      const isBypass = drone.status === 'FLOOD_AIR_BYPASS';
      const displayAlt = Math.max(48, Math.min(drone.peakAltitudeM, liveTelemetry.altitudeM));
      return {
        title: `${drone.droneId} · ${drone.callsign}`,
        subtitle: `${drone.origin.label} -> ${drone.destination.stopCode}`,
        tempLabel: `${drone.coldBoxTempC.toFixed(1)}°C`,
        midLabel: `ALT ${displayAlt.toFixed(0)}m`,
        rightLabel: `BAT ${drone.batterySocPct}%`,
        extraLabel: isBypass
          ? `Air-Bypass Active · -${drone.slaMinutesSaved.toFixed(0)}m SLA`
          : `Express Air · -${drone.slaMinutesSaved.toFixed(0)}m SLA`,
        badge: isBypass ? 'FLOOD AIR-BYPASS' : 'AIRSPACE CRUISE',
        accent: isBypass ? '#10B981' : '#38BDF8',
      };
    }

    const van =
      twinState.vans.find((v) => followedUnit.kind === 'VAN' && v.vehicleId === followedUnit.id) ??
      twinState.vans[0];
    if (!van) return null;
    return {
      title: `${van.plate} · ${van.driver}`,
      subtitle: `${van.coldChainClass} REEFER · ${van.stopIds.length} stops · ${van.activeDistanceKm.toFixed(1)} km`,
      tempLabel: `${reeferFaultActive && van.vehicleId === 'VEH-F01' ? '-4.0' : van.currentTempC.toFixed(1)}°C`,
      midLabel: `${van.speedKmh} km/h`,
      rightLabel: van.isRerouted ? `+${van.detourKm.toFixed(1)} km` : `A* ${van.solveLatencyMs.toFixed(2)}ms`,
      extraLabel: van.isRerouted
        ? `A* Flood Avoidance (0 flooded edges)`
        : `Wet-Asphalt Express Corridor`,
      badge: van.isRerouted ? 'A* REROUTED' : 'NOMINAL',
      accent: van.isRerouted ? '#F59E0B' : '#2DD4BF',
    };
  }, [cameraMode, followedUnit, twinState.drones, twinState.vans, liveTelemetry.altitudeM, reeferFaultActive]);

  const { kpis } = twinState;
  const cursorClass = activeTool === 'FOLLOW_UNIT' ? 'cursor-grab' : 'cursor-crosshair';
  const show2dSync = cameraMode === 'GIS_SYNC';

  return (
    <div
      data-testid="urban-city-twin-3d"
      className="relative w-full h-full overflow-hidden bg-[#0B1628] select-none"
    >
      {/* Persistent Full-Bleed WebGL2 3D Monsoon Saigon Stage */}
      <div
        ref={hostRef}
        data-testid="urban-twin-canvas-host"
        className={`w-full h-full ${cursorClass}`}
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B1628] text-[#F1F5F9] p-6 text-center">
          <div className="max-w-sm rounded-xl border border-[#334155] bg-[#0F172A] p-4">
            <p className="text-sm font-bold text-[#38BDF8]">3D WebGL Stage Unavailable</p>
            <p className="text-xs text-[#94A3B8] mt-1">{webglError}</p>
          </div>
        </div>
      )}

      {/* Hover/Selected-Only Precision 3D Callout Pins (ZERO billboard label soup) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {calloutPins.map((pin) => (
          <div
            key={pin.id}
            style={{
              transform: `translate3d(${Math.round(pin.cardX)}px, ${Math.round(pin.cardY)}px, 0)`,
              minWidth: Math.max(pin.widthPx, 208),
            }}
            className="absolute top-0 left-0 px-2.5 py-1.5 rounded-lg bg-[#071224]/95 border border-[#38BDF8]/65 shadow-xl text-[#F8FAFC] whitespace-nowrap"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10.5px] font-extrabold">
                {pin.title}
              </span>
              {pin.badge && (
                <span className="font-mono-tech text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-[#0EA5E9]/25 text-[#7DD3FC] shrink-0">
                  {pin.badge}
                </span>
              )}
            </div>
            {pin.subtitle && (
              <div className="font-mono-tech text-[9.5px] text-[#CBD5E1] mt-0.5">
                {pin.subtitle}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* TOP FLOATING TACTICAL HUD (High-Contrast >= 10:1, Zero Software WebGL Blur Stalls) */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-start justify-between gap-2">
        {/* Top-Left: Click-to-Drop Tools + Scenario Triggers + Saigon Fleet Living Ops Bar */}
        <div className="flex flex-col items-start gap-1.5 min-w-0 max-w-full">
          <div className="flex flex-wrap items-center gap-1.5 max-w-full">
            <div
              data-testid="twin-tool-toolbar"
              className="pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#071224]/92 border border-[#334155]/95 shadow-lg max-w-full overflow-x-auto"
            >
            {(
              [
                ['DROP_FLOOD', lang === 'vi' ? 'Thả Ngập' : 'Drop Flood', CloudStormIcon, 'bg-[#DC2626]'],
                ['DROP_JAM', lang === 'vi' ? 'Kẹt Xe' : 'Jam', AlertTriangleIcon, 'bg-[#D97706]'],
                ['ADD_URGENT_STOP', lang === 'vi' ? 'Hỏa Tốc' : 'Urgent Stop', MapPinPlusIcon, 'bg-[#059669]'],
                ['FOLLOW_UNIT', lang === 'vi' ? 'Theo Dõi' : 'Follow', CrosshairIcon, 'bg-[#0284C7]'],
              ] as const
            ).map(([toolKey, label, IconComp, activeColor]) => (
              <button
                key={toolKey}
                type="button"
                onClick={() => setActiveTool(toolKey)}
                data-testid={`tool-${toolKey.toLowerCase().replace(/_/g, '-')}`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTool === toolKey
                    ? `${activeColor} text-white shadow-xs`
                    : 'text-[#E2E8F0] hover:bg-[#1E293B]'
                }`}
              >
                <IconComp className="w-3 h-3 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="pointer-events-auto inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handleSimulateMonsoon}
              data-testid="simulate-monsoon-btn"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#991B1B]/95 hover:bg-[#B91C1C] border border-[#F87171]/60 text-white text-[10.5px] font-extrabold whitespace-nowrap shadow-lg cursor-pointer"
            >
              <CloudStormIcon className="w-3 h-3 text-[#FECACA] shrink-0" />
              <span>{lang === 'vi' ? 'Bão Ngập (3)' : 'Monsoon Storm (3)'}</span>
            </button>

            <button
              type="button"
              onClick={onInjectReeferFault}
              data-testid="hud-reefer-fault-btn"
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold whitespace-nowrap shadow-lg cursor-pointer ${
                reeferFaultActive
                  ? 'bg-[#DC2626] border-[#FCA5A5] text-white'
                  : 'bg-[#0B1628]/88 border-[#334155]/90 text-[#FCA5A5] hover:border-[#EF4444]'
              }`}
            >
              <ThermometerIcon className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'Lỗi Lạnh -4°C' : 'Reefer -4°C'}</span>
            </button>

            {kpis.activeHazards > 0 && (
              <button
                type="button"
                onClick={handleClearHazards}
                data-testid="clear-hazards-btn"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#0B1628]/90 hover:bg-[#1E293B] border border-[#475569] text-[#F1F5F9] text-[10.5px] font-bold whitespace-nowrap shadow-lg cursor-pointer"
              >
                <RotateCcwIcon className="w-3 h-3 shrink-0" />
                <span>{lang === 'vi' ? 'Xóa' : 'Clear'}</span>
              </button>
            )}
          </div>
          </div>

          {/* Saigon Fleet Living Ops Bar (Wave 18 Interactive Activity Director) */}
          <div
            data-testid="saigon-living-ops-bar"
            role="group"
            aria-label={lang === 'vi' ? 'Thanh Điều Phối Sống Sài Gòn' : 'Saigon Fleet Living Ops Director'}
            className="pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#071224]/92 border border-[#1E3A5F] shadow-lg max-w-full overflow-x-auto"
          >
            <span className="hidden lg:inline-flex items-center gap-1.5 px-1.5 py-0.5 font-mono-tech text-[9px] font-extrabold uppercase tracking-wider text-[#7DD3FC] whitespace-nowrap shrink-0">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: activePhaseSpec.accentHex }}
              />
              <span>{lang === 'vi' ? 'VẬN HÀNH' : 'LIVING OPS'}</span>
            </span>

            {FLEET_ACTIVITY_PHASES.map((phase) => {
              const active = phase.id === activityPhase;
              const IconComp =
                phase.id === 'PEAK_DISPATCH'
                  ? TruckIcon
                  : phase.id === 'MONSOON_REROUTE'
                    ? CloudStormIcon
                    : phase.id === 'GREEN_WAVE'
                      ? ZapIcon
                      : DroneIcon;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => handleSelectActivityPhase(phase.id)}
                  aria-pressed={active}
                  data-testid={`living-phase-${phase.id.toLowerCase().replace(/_/g, '-')}`}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-extrabold whitespace-nowrap cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#38BDF8] text-[#04101F] shadow-xs'
                      : 'text-[#E2E8F0] hover:bg-[#1E293B]'
                  }`}
                >
                  <IconComp className="w-3 h-3 shrink-0" />
                  <span>{lang === 'vi' ? phase.labelVi : phase.labelEn}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleToggleAutoCycle}
              aria-pressed={activityAutoCycle}
              data-testid="living-ops-auto-btn"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-mono-tech text-[9.5px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                activityAutoCycle
                  ? 'bg-[#064E3B]/90 border-[#10B981]/70 text-[#6EE7B7]'
                  : 'bg-[#0B1B33] border-[#334155] text-[#94A3B8] hover:text-white'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  activityAutoCycle ? 'bg-[#34D399]' : 'bg-[#64748B]'
                }`}
              />
              <span>{lang === 'vi' ? 'Tự Động' : 'Auto'}</span>
            </button>
          </div>

          <div
            data-testid="saigon-living-ops-readout"
            className="pointer-events-auto hidden md:inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#071224]/88 border border-[#1E3A5F]/90 shadow-md max-w-[min(100%,540px)]"
          >
            <span
              className="font-mono-tech text-[9.5px] font-extrabold px-1.5 py-0.5 rounded bg-[#0F2942] whitespace-nowrap shrink-0"
              style={{ color: activePhaseSpec.accentHex }}
            >
              {lang === 'vi' ? activePhaseSpec.badgeVi : activePhaseSpec.badgeEn}
            </span>
            <span className="text-[10px] text-[#CBD5E1] font-medium truncate">
              {lang === 'vi' ? activePhaseSpec.captionVi : activePhaseSpec.captionEn}
            </span>
          </div>
        </div>

        {/* Top-Right: Weather/Lighting Switcher + 4 Multi-Layer 3D Overlays */}
        <div className="flex flex-col items-end gap-1.5">
          {/* Weather / Atmospheric Lighting Presets */}
          <div
            data-testid="weather-preset-bar"
            className="pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#0B1628]/88 border border-[#334155]/90 shadow-lg"
          >
            {WEATHER_PRESETS.map((wp) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => startTransition(() => setWeatherPreset(wp.id))}
                data-testid={`weather-${wp.id.toLowerCase()}`}
                className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  weatherPreset === wp.id
                    ? 'bg-[#0EA5E9] text-[#04101F]'
                    : 'text-[#E2E8F0] hover:bg-[#1E293B]'
                }`}
              >
                {lang === 'vi' ? wp.labelVi : wp.labelEn}
              </button>
            ))}
          </div>

          {/* 4 Multi-Layer 3D Overlays */}
          <div
            data-testid="overlay-layers-bar"
            className="pointer-events-auto hidden md:inline-flex items-center gap-1 p-1 rounded-lg bg-[#0B1628]/86 border border-[#334155]/90 shadow-lg"
          >
            <LayersIcon className="w-3 h-3 text-[#7DD3FC] ml-1 shrink-0" />
            {(
              [
                ['cvrpRoutes', lang === 'vi' ? 'Tuyến' : 'CVRP'],
                ['floodInundation', lang === 'vi' ? 'Ngập' : 'Flood'],
                ['thermalDrift', lang === 'vi' ? 'Nhiệt -18°C' : 'Thermal'],
                ['droneGeofences', lang === 'vi' ? 'Vùng Cấm' : 'Geofence'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleOverlay(key)}
                data-testid={`overlay-${key}`}
                className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  overlays[key]
                    ? 'bg-[#0D9488]/30 text-[#5EEAD4] border border-[#14B8A6]/60'
                    : 'text-[#94A3B8] hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {kpis.activeHazards > 0 && (
            <div
              data-testid="twin-hazard-alert-pill"
              className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#450A0A]/92 border border-[#EF4444]/80 text-[#FECACA] shadow-lg font-mono-tech text-[10px] font-bold whitespace-nowrap"
            >
              <AlertTriangleIcon className="w-3.5 h-3.5 text-[#F87171] shrink-0" />
              <span>
                {kpis.activeHazards} HAZARDS · {kpis.reroutedVansCount} A* REROUTED · -
                {kpis.totalSlaMinutesSaved.toFixed(0)}m DRONE SLA
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SYNCHRONIZED 2D VECTOR GIS OVERLAY DRAWER (Keeps 3D Canvas 100% Mounted!) */}
      {show2dSync && (
        <div
          data-testid="synced-2d-gis-overlay"
          className="absolute top-24 right-3 bottom-14 z-30 w-[min(92%,520px)] rounded-xl overflow-hidden border border-[#38BDF8]/65 bg-[#0B1628]/95 shadow-2xl flex flex-col"
        >
          <div className="h-9 shrink-0 px-3 border-b border-[#1E3A5F] bg-[#071122] flex items-center justify-between text-[#F8FAFC]">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold text-[#7DD3FC]">
              <MapVectorIcon className="w-3.5 h-3.5" />
              <span>
                {lang === 'vi'
                  ? 'BẢN ĐỒ 2D VECTOR GIS ĐỒNG BỘ 1:1'
                  : '2D VECTOR GIS · LIVE 1:1 CORRIDOR SYNC'}
              </span>
            </span>
            <button
              type="button"
              onClick={handleResetCamera}
              data-testid="close-2d-gis-sync-btn"
              className="p-1 rounded hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white cursor-pointer"
              aria-label="Close 2D Vector GIS Sync"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 relative">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-xs text-[#7DD3FC] font-mono-tech">
                  Syncing 2D Vector GIS...
                </div>
              }
            >
              <CorridorVectorMap
                state={simState}
                displayVehicles={displayVehicles}
                displayGeofenceLog={displayGeofenceLog}
                t={t}
                lang={lang}
                nightMap={true}
                selectedVehicleId={selectedVehicleId}
                showBaselineGhost={showBaselineGhost}
                onToggleBaselineGhost={onToggleBaselineGhost}
                onSelectVehicle={onSelectVehicle}
                onAddCustomStop={onAddCustomStop}
                onChangeGeofenceRadius={onChangeGeofenceRadius}
                lastCustomStopDelta={lastCustomStopDelta}
                onDismissDelta={onDismissDelta}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* FLOATING LIVE TARGET TELEMETRY HUD (Drone Follow / Reefer Street Chase) */}
      {activeTargetHud && (
        <div
          data-testid="follow-target-hud"
          className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 w-[min(92%,420px)] rounded-xl bg-[#0B1628]/92 border shadow-2xl px-3.5 py-2.5 text-[#F8FAFC]"
          style={{ borderColor: activeTargetHud.accent }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tech text-xs font-extrabold truncate">
              {activeTargetHud.title}
            </span>
            <span
              className="font-mono-tech text-[9.5px] font-extrabold px-2 py-0.5 rounded-full shrink-0 text-[#04101F]"
              style={{ backgroundColor: activeTargetHud.accent }}
            >
              {activeTargetHud.badge}
            </span>
          </div>
          <p className="text-[10.5px] text-[#CBD5E1] font-mono-tech truncate mt-0.5">
            {activeTargetHud.subtitle}
          </p>
          <div className="grid grid-cols-3 gap-1.5 mt-2 pt-1.5 border-t border-[#334155] font-mono-tech text-[10.5px]">
            <div className="flex items-center gap-1 text-[#67E8F9] font-bold">
              <SnowflakeIcon className="w-3 h-3 shrink-0" />
              <span>{activeTargetHud.tempLabel}</span>
            </div>
            <div className="text-center text-[#F8FAFC] font-bold">{activeTargetHud.midLabel}</div>
            <div className="text-right text-[#34D399] font-bold truncate">
              {activeTargetHud.rightLabel}
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono-tech">
            <span className="text-[#5EEAD4] font-semibold truncate">{activeTargetHud.extraLabel}</span>
            <button
              type="button"
              onClick={handleResetCamera}
              data-testid="exit-follow-cam-btn"
              className="text-[#CBD5E1] hover:text-white underline cursor-pointer shrink-0 ml-2"
            >
              {lang === 'vi' ? 'Toàn cảnh' : 'Overview'}
            </button>
          </div>
        </div>
      )}

      {/* GUIDED CINEMATIC TOUR BANNER (Visible only when Tour is ON, zero clutter in default view) */}
      {tourState.active && !activeTargetHud && (
        <div
          data-testid="guided-tour-banner"
          className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 w-[min(94%,470px)] rounded-xl bg-[#071224]/95 border border-[#38BDF8]/75 shadow-2xl px-3 py-2 text-[#F8FAFC]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[9.5px] font-extrabold px-1.5 py-0.5 rounded bg-[#0F2942] text-[#7DD3FC] whitespace-nowrap shrink-0">
              {lang === 'vi' ? activeTourWaypoint.badgeVi : activeTourWaypoint.badgeEn}
            </span>
            <div className="flex items-center gap-1">
              {FLEET_TOUR_WAYPOINTS.map((wp) => {
                const isCurrent = wp.index === activeTourWaypoint.index;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => handleJumpTourStop(wp.index)}
                    data-testid={`tour-stop-${wp.index}`}
                    aria-label={lang === 'vi' ? wp.labelVi : wp.labelEn}
                    className={`w-5 h-5 rounded font-mono-tech text-[9.5px] font-extrabold cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-[#38BDF8] text-[#04101F]'
                        : 'bg-[#0F2942] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {wp.index + 1}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleToggleTour}
                data-testid="guided-tour-stop-btn"
                aria-label={lang === 'vi' ? 'Dừng tham quan' : 'Stop guided tour'}
                className="ml-1 px-1.5 py-0.5 rounded border border-[#334155] text-[9.5px] font-bold text-[#CBD5E1] hover:border-[#F87171] hover:text-white cursor-pointer"
              >
                {lang === 'vi' ? 'Dừng' : 'Stop'}
              </button>
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-xs font-extrabold text-[#F8FAFC] truncate">
              {lang === 'vi' ? activeTourWaypoint.labelVi : activeTourWaypoint.labelEn}
            </span>
          </div>
          <p className="text-[10px] text-[#CBD5E1] truncate mt-0.5">
            {lang === 'vi' ? activeTourWaypoint.subtitleVi : activeTourWaypoint.subtitleEn}
          </p>
        </div>
      )}

      {/* BOTTOM FLOATING CAMERA & FLEET LOCK DOCK */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
        {/* Camera Mode Presets + Guided Tour & Procedural Sound Foley Pills */}
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1.5 max-w-full">
          <div
            data-testid="camera-mode-bar"
            className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#071224]/92 border border-[#334155]/90 shadow-lg max-w-full overflow-x-auto"
          >
            <VideoCamIcon className="w-3 h-3 text-[#7DD3FC] mx-1 hidden sm:block shrink-0" />
            {(
              [
                ['ISOMETRIC', lang === 'vi' ? 'Toàn Cảnh' : 'Monsoon Iso'],
                ['DRONE_FOLLOW', lang === 'vi' ? 'Drone Cam' : 'Drone Cam'],
                ['STREET_CHASE', lang === 'vi' ? 'Theo Xe' : 'Reefer Chase'],
                ['GIS_SYNC', lang === 'vi' ? '2D GIS' : '2D GIS Sync'],
              ] as const
            ).map(([modeKey, label]) => (
              <button
                key={modeKey}
                type="button"
                onClick={() => {
                  if (modeKey === 'DRONE_FOLLOW' && followedUnit.kind !== 'DRONE') {
                    setFollowedUnit({ kind: 'DRONE', id: 'DRN-01' });
                  } else if (modeKey === 'STREET_CHASE' && followedUnit.kind !== 'VAN') {
                    setFollowedUnit({ kind: 'VAN', id: 'VEH-F01' });
                  }
                  setCameraMode(modeKey);
                }}
                data-testid={`cam-mode-${modeKey.toLowerCase()}`}
                className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  cameraMode === modeKey && !tourState.active
                    ? 'bg-[#0EA5E9] text-[#04101F]'
                    : 'text-[#E2E8F0] hover:bg-[#1E293B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            data-testid="stage-tour-audio-bar"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#071224]/92 border border-[#334155]/90 shadow-lg"
          >
            <button
              type="button"
              onClick={handleToggleTour}
              aria-pressed={tourState.active}
              data-testid="guided-tour-btn"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-extrabold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                tourState.active
                  ? 'bg-[#38BDF8] text-[#04101F]'
                  : 'text-[#E2E8F0] hover:bg-[#1E293B]'
              }`}
            >
              <CompassTourIcon className="w-3 h-3 shrink-0" />
              <span>
                {tourState.active
                  ? lang === 'vi'
                    ? `Tham Quan ${activeTourWaypoint.index + 1}/4`
                    : `Tour ${activeTourWaypoint.index + 1}/4`
                  : lang === 'vi'
                    ? 'Tham Quan'
                    : 'Tour'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={audioSnap.enabled}
              data-testid="sound-foley-btn"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-mono-tech text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                audioSnap.enabled
                  ? 'bg-[#064E3B] border-[#10B981]/70 text-[#6EE7B7]'
                  : 'bg-[#0B1B33] border-[#334155] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-white'
              }`}
            >
              {audioSnap.enabled ? (
                <VolumeOnIcon className="w-3 h-3 shrink-0 text-[#34D399]" />
              ) : (
                <VolumeOffIcon className="w-3 h-3 shrink-0 text-[#94A3B8]" />
              )}
              <span>
                {audioSnap.enabled
                  ? lang === 'vi'
                    ? 'Âm Thanh: BẬT'
                    : 'Sound: ON'
                  : lang === 'vi'
                    ? 'Âm Thanh: TẮT'
                    : 'Sound: OFF'}
              </span>
            </button>
          </div>
        </div>

        {/* Clickable Drone/Van Quick-Lock + Throttled FPS Pill */}
        <div
          data-testid="twin-fleet-strip"
          className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-[#071224]/92 border border-[#334155]/90 shadow-lg overflow-x-auto max-w-full"
        >
          {twinState.drones.map((drone) => {
            const locked =
              cameraMode === 'DRONE_FOLLOW' &&
              followedUnit.kind === 'DRONE' &&
              followedUnit.id === drone.droneId;
            return (
              <button
                key={drone.droneId}
                type="button"
                onClick={() => handleSelectTarget('DRONE', drone.droneId)}
                data-testid={`follow-chip-${drone.droneId}`}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono-tech text-[9.5px] font-bold whitespace-nowrap cursor-pointer border ${
                  locked
                    ? 'bg-[#065F46] border-[#34D399] text-white'
                    : 'bg-[#132238] border-[#334155] text-[#E2E8F0] hover:border-[#38BDF8]'
                }`}
              >
                <DroneIcon className="w-3 h-3 text-[#34D399] shrink-0" />
                <span>{drone.droneId}</span>
              </button>
            );
          })}

          {twinState.vans.slice(0, 1).map((van) => {
            const locked =
              cameraMode === 'STREET_CHASE' &&
              followedUnit.kind === 'VAN' &&
              followedUnit.id === van.vehicleId;
            return (
              <button
                key={van.vehicleId}
                type="button"
                onClick={() => handleSelectTarget('VAN', van.vehicleId)}
                data-testid={`follow-chip-${van.vehicleId}`}
                className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono-tech text-[9.5px] font-bold whitespace-nowrap cursor-pointer border ${
                  locked
                    ? 'bg-[#0F4C5C] border-[#2DD4BF] text-white'
                    : 'bg-[#132238] border-[#334155] text-[#E2E8F0] hover:border-[#2DD4BF]'
                }`}
              >
                <TruckIcon className="w-3 h-3 text-[#2DD4BF] shrink-0" />
                <span>{van.plate.replace('VN-', '')}</span>
              </button>
            );
          })}

          <span className="hidden md:inline text-[#475569]">|</span>
          <span
            data-testid="twin-fps-pill"
            className="hidden md:inline-flex items-center gap-1 px-1 font-mono-tech text-[9.5px] font-bold text-[#34D399] whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] shrink-0" />
            <span ref={fpsPillRef}>60 FPS · 16.7ms</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default UrbanCityTwin3D;
