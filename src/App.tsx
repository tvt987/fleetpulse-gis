import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { FleetRosterPanel } from './components/FleetRosterPanel';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Cube3DIcon,
  LayersIcon,
  MapVectorIcon,
  RouteOptimizeIcon,
  TruckIcon,
} from './components/Icons';
import {
  RightControlPanel,
  type RightPanelTab,
} from './components/RightControlPanel';
import { ShiftPlaybackBar } from './components/ShiftPlaybackBar';
import { TopCommandBar } from './components/TopCommandBar';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  INITIAL_TRAFFIC_INCIDENTS,
  SONG_THAN_DEPOT,
  URGENT_RUSH_ORDER,
} from './data/corridorData';
import {
  buildA4ManifestData,
  generateDispatchCsv,
  generateDispatchJson,
} from './engines/dispatchExportEngine';
import {
  acknowledgeAlert,
  addCustomStopAndReoptimize,
  createInitialSimulationState,
  getActiveSolution,
  injectReeferCompressorFault,
  injectRushOrder,
  reorderVehicleStopOnState,
  repairReeferCompressor,
  restoreVehicleOptimalOrder,
  runFleetOptimization,
  setActiveRouteView,
  stepFleetSimulation,
  toggleThuThiemCongestion,
} from './engines/fleetTelemetryEngine';
import { updateGeofenceRadiusOnState } from './engines/geofenceLogEngine';
import {
  computeShiftPlaybackSnapshot,
  shiftMinuteToProgressPct,
} from './engines/shiftPlaybackEngine';
import type {
  ActiveRouteView,
  CustomStopInput,
  FleetSimulationState,
  LanguageCode,
} from './engines/types';
import { TRANSLATIONS } from './i18n/translations';
import { isEditableKeyboardTarget } from './engines/wave9Smoothness';

const A4PrintManifest = lazy(() => import('./components/A4PrintManifest'));
const UrbanCityTwin3D = lazy(() => import('./components/UrbanCityTwin3D'));
const CorridorVectorMap = lazy(() =>
  import('./components/CorridorVectorMap').then((mod) => ({
    default: mod.CorridorVectorMap,
  })),
);

type MobileView = 'map' | 'fleet' | 'optimizer';
type MapStageMode = '3D_TWIN' | '2D_GIS';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

function buildFreshSimulation(): FleetSimulationState {
  return createInitialSimulationState({
    depot: SONG_THAN_DEPOT,
    vehicles: FLEET_VEHICLES,
    stops: CORRIDOR_STOPS,
    geofences: CORRIDOR_GEOFENCES,
    incidents: INITIAL_TRAFFIC_INCIDENTS,
    dispatchStartMin: 480,
    initialRouteView: 'BASELINE',
  });
}

function triggerBlobDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const App: React.FC = () => {
  const [simState, setSimState] = useState<FleetSimulationState>(() =>
    buildFreshSimulation(),
  );
  const [lang, setLang] = useState<LanguageCode>('en');
  const [nightMap, setNightMap] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<RightPanelTab>('optimizer');
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [showBaselineGhost, setShowBaselineGhost] = useState(true);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>('map');
  const [mapStageMode, setMapStageMode] = useState<MapStageMode>('3D_TWIN');
  const [playbackPct, setPlaybackPct] = useState<number | null>(null);
  const [playbackPlaying, setPlaybackPlaying] = useState(false);
  const [deltaDismissedId, setDeltaDismissedId] = useState<string | null>(null);
  const isDesktop = useIsDesktop();

  const t = TRANSLATIONS[lang];
  const isScrubbing = playbackPct !== null;

  // Deterministic live fleet telemetry simulation loop (paused automatically while scrubbing shift replay)
  useEffect(() => {
    if (!simState.running || isScrubbing) return;
    const timer = window.setInterval(() => {
      setSimState((prev) =>
        stepFleetSimulation(prev, 18 * prev.speedMultiplier),
      );
    }, 450);
    return () => window.clearInterval(timer);
  }, [simState.running, isScrubbing]);

  // Animated Full-Shift Playback loop (08:00 -> 17:00)
  useEffect(() => {
    if (!playbackPlaying) return;
    const timer = window.setInterval(() => {
      setPlaybackPct((prev) => {
        const curr = prev ?? 0;
        const next = curr + 1.25;
        if (next >= 100) {
          setPlaybackPlaying(false);
          return 100;
        }
        return Number(next.toFixed(1));
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [playbackPlaying]);

  const playbackSnapshot = useMemo(() => {
    if (playbackPct === null) return null;
    return computeShiftPlaybackSnapshot(simState, playbackPct);
  }, [simState, playbackPct]);

  const displayVehicles = playbackSnapshot
    ? playbackSnapshot.vehicles
    : simState.vehicles;
  const displayGeofenceLog = playbackSnapshot
    ? playbackSnapshot.geofenceEventsUpToTime
    : simState.geofenceLog;

  const liveMetrics = useMemo(() => {
    const activeSol = getActiveSolution(simState);
    let completed = 0;
    let fuel = 0;
    for (const spec of simState.vehicleSpecs) {
      const v = simState.vehicles[spec.id];
      if (!v) continue;
      completed += v.completedStopIds.length;
      fuel += (v.distanceTraveledKm * spec.fuelLitersPer100Km) / 100;
    }
    const shiftMin = simState.dispatchStartMin + simState.simTimeSec / 60;
    return {
      shiftMin,
      progressPct: shiftMinuteToProgressPct(shiftMin),
      completedStops: completed,
      totalStops: activeSol.totalStopsServed,
      fuelBurnedLiters: Number(fuel.toFixed(1)),
    };
  }, [simState]);

  const handleSelectVehicle = useCallback((vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setRightCollapsed(false);
    setRightTab('manifest');
  }, []);

  const handleOptimizeRoutes = useCallback(() => {
    setSimState((prev) => runFleetOptimization(prev));
    setRightTab('optimizer');
  }, []);

  const handleSwitchRouteView = useCallback((view: ActiveRouteView) => {
    setSimState((prev) => setActiveRouteView(prev, view));
  }, []);

  const handleToggleRun = useCallback(() => {
    setPlaybackPct(null);
    setPlaybackPlaying(false);
    setSimState((prev) => ({ ...prev, running: !prev.running }));
  }, []);

  const handleCycleSpeed = useCallback(() => {
    setSimState((prev) => ({
      ...prev,
      speedMultiplier:
        prev.speedMultiplier === 1 ? 2 : prev.speedMultiplier === 2 ? 4 : 1,
    }));
  }, []);

  const handleToggleCongestion = useCallback(() => {
    setSimState((prev) => toggleThuThiemCongestion(prev));
  }, []);

  const handleInjectFault = useCallback(() => {
    setSimState((prev) => injectReeferCompressorFault(prev, 'VEH-F01'));
    setSelectedVehicleId('VEH-F01');
  }, []);

  const handleInjectRushOrder = useCallback(() => {
    setSimState((prev) => injectRushOrder(prev, URGENT_RUSH_ORDER));
  }, []);

  const handleResetShift = useCallback(() => {
    setSimState(buildFreshSimulation());
    setSelectedVehicleId(null);
    setPlaybackPct(null);
    setPlaybackPlaying(false);
    setDeltaDismissedId(null);
    setRightTab('optimizer');
  }, []);

  const handleAckAlert = useCallback((alertId: string) => {
    setSimState((prev) => acknowledgeAlert(prev, alertId));
  }, []);

  const handleRepairCompressor = useCallback((vehicleId: string) => {
    setSimState((prev) => repairReeferCompressor(prev, vehicleId));
  }, []);

  const handleEmergencyColdDepotReroute = useCallback(
    (
      depotName: string,
      depotCode: string,
      etaMin: number,
      profileCode: string,
      rescuedUsd: number,
    ) => {
      setSimState((prev) => ({
        ...prev,
        eventLog: [
          {
            id: `evt-cold-reroute-${Math.round(prev.simTimeSec)}-${depotCode}`,
            simTimeSec: prev.simTimeSec,
            kind: 'COLD_CHAIN_BREACH' as const,
            message: `Emergency Cold-Depot Reroute (${profileCode}) -> ${depotName} (${depotCode}, ETA ${etaMin} min, ~$${rescuedUsd.toLocaleString()} cargo rescued).`,
            messageVi: `Chuyển tuyến khẩn chuỗi lạnh (${profileCode}) -> ${depotName} (${depotCode}, ETA ${etaMin} phút, cứu ~$${rescuedUsd.toLocaleString()} hàng hóa).`,
          },
          ...prev.eventLog,
        ].slice(0, 24),
      }));
    },
    [],
  );

  const handleAddCustomStop = useCallback((input: CustomStopInput) => {
    setDeltaDismissedId(null);
    setSimState((prev) => addCustomStopAndReoptimize(prev, input));
  }, []);

  const handleChangeGeofenceRadius = useCallback(
    (geofenceId: string, radiusKm: number) => {
      setSimState((prev) =>
        updateGeofenceRadiusOnState(prev, geofenceId, radiusKm),
      );
    },
    [],
  );

  const handleReorderStop = useCallback(
    (vehicleId: string, fromIndex: number, toIndex: number) => {
      setSimState((prev) =>
        reorderVehicleStopOnState(prev, vehicleId, fromIndex, toIndex),
      );
    },
    [],
  );

  const handleRestoreOptimal = useCallback((vehicleId: string) => {
    setSimState((prev) => restoreVehicleOptimalOrder(prev, vehicleId));
  }, []);

  const handleScrubChange = useCallback((pct: number) => {
    setPlaybackPlaying(false);
    setPlaybackPct(pct);
  }, []);

  const handleTogglePlaybackPlay = useCallback(() => {
    setPlaybackPlaying((wasPlaying) => {
      if (!wasPlaying) {
        setPlaybackPct((prev) => (prev === null || prev >= 99 ? 0 : prev));
      }
      return !wasPlaying;
    });
  }, []);

  const handleReturnToLive = useCallback(() => {
    setPlaybackPlaying(false);
    setPlaybackPct(null);
  }, []);

  const handleExportCsv = useCallback(() => {
    const activeSol = getActiveSolution(simState);
    const csv = generateDispatchCsv(
      activeSol,
      simState.vehicleSpecs,
      displayVehicles,
      lang,
    );
    const suffix = activeSol.mode === 'OPTIMIZED_CW_2OPT' ? 'optimized' : 'baseline';
    triggerBlobDownload(
      csv,
      `fleetpulse-dispatch-${suffix}-${lang}.csv`,
      'text/csv;charset=utf-8',
    );
  }, [simState, displayVehicles, lang]);

  const handleExportJson = useCallback(() => {
    const activeSol = getActiveSolution(simState);
    const json = generateDispatchJson(
      activeSol,
      simState.comparison,
      simState.vehicleSpecs,
      displayVehicles,
    );
    triggerBlobDownload(
      json,
      'fleetpulse-dispatch-snapshot.json',
      'application/json;charset=utf-8',
    );
  }, [simState, displayVehicles]);

  const manifestData = useMemo(() => {
    const activeSol = getActiveSolution(simState);
    return buildA4ManifestData(
      activeSol,
      simState.comparison,
      simState.vehicleSpecs,
      displayVehicles,
    );
  }, [simState, displayVehicles]);

  const handleTriggerPrint = useCallback(() => {
    window.print();
  }, []);

  // VIP Pro Studio Keyboard Shortcuts (1-4 tabs, 5/6 stage, Space play/pause, R reset camera, L EN/VI, ? legend, Escape)
  useEffect(() => {
    const RIGHT_TABS: readonly RightPanelTab[] = ['optimizer', 'manifest', 'thermal', 'carbon'];
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShortcutsOpen(false);
        setPrintModalOpen(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableKeyboardTarget(e.target)) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (e.key >= '1' && e.key <= '4') {
        const targetTab = RIGHT_TABS[Number(e.key) - 1];
        if (targetTab) {
          e.preventDefault();
          setRightCollapsed(false);
          setRightTab(targetTab);
        }
        return;
      }

      if (e.key === '5') {
        e.preventDefault();
        setMapStageMode('3D_TWIN');
        return;
      }
      if (e.key === '6') {
        e.preventDefault();
        setMapStageMode('2D_GIS');
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'l') {
        e.preventDefault();
        setLang((prev) => (prev === 'en' ? 'vi' : 'en'));
        return;
      }
      if (lower === 'r') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('fleetpulse:reset-camera'));
        return;
      }
      if (e.code === 'Space' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase();
        if (tag !== 'BUTTON' && tag !== 'A') {
          e.preventDefault();
          handleToggleRun();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleRun]);

  const unackedCount = simState.alerts.filter((a) => !a.acknowledged).length;
  const visibleCustomDelta =
    simState.lastCustomStopDelta &&
    simState.lastCustomStopDelta.stopId !== deltaDismissedId
      ? simState.lastCustomStopDelta
      : null;

  const renderMapWorkspace = (mobileSelectHook?: (vid: string) => void) => (
    <div className="flex flex-col h-full w-full min-h-0 overflow-hidden">
      {/* Primary Stage Switcher Ribbon directly atop Main Dispatch Canvas */}
      <div
        data-testid="primary-stage-switcher"
        className={`shrink-0 h-10 px-2.5 sm:px-3 border-b flex items-center justify-between gap-2 z-20 ${
          mapStageMode === '3D_TWIN' || nightMap
            ? 'bg-[#081224] border-[#1E3A5F] text-[#F8FAFC]'
            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
        }`}
      >
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#040B16]/70 border border-[#1E3A5F]/80">
          <button
            type="button"
            onClick={() => setMapStageMode('3D_TWIN')}
            data-testid="stage-switch-3d"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10.5px] sm:text-[11px] font-extrabold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
              mapStageMode === '3D_TWIN'
                ? 'bg-[#0EA5E9] text-[#04101F] shadow-sm'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            <Cube3DIcon className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'vi' ? '3D ĐÔ THỊ & DRONE' : '3D CITY & DRONE TWIN'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMapStageMode('2D_GIS')}
            data-testid="stage-switch-2d"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10.5px] sm:text-[11px] font-extrabold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
              mapStageMode === '2D_GIS'
                ? 'bg-[#0D9488] text-white shadow-sm'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            <MapVectorIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'vi' ? 'BẢN ĐỒ 2D GIS' : '2D VECTOR GIS'}</span>
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 font-mono-tech text-[10px] font-semibold opacity-80 truncate">
          <span className="px-1.5 py-0.5 rounded bg-[#0EA5E9]/15 border border-[#0EA5E9]/40 text-[#38BDF8] font-bold">
            v4.0
          </span>
          <span className="truncate">
            {mapStageMode === '3D_TWIN'
              ? 'SAIGON 3D SKYLINE · CLICK ROAD FOR FLOOD/JAM · DRONE AIR-BYPASS'
              : 'SOUTHERN CORRIDOR CVRP · CLICK-TO-ADD STOP · GEOFENCE ENGINE'}
          </span>
        </div>
      </div>

      {/* Main Dispatch Viewport (Lazy-Loaded 3D City Twin or 2D Vector GIS) */}
      <div className="flex-1 min-h-0 relative">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#060E1D] text-[#38BDF8] font-mono-tech text-xs font-bold">
              Initializing Saigon Digital Twin Engine...
            </div>
          }
        >
          {mapStageMode === '3D_TWIN' ? (
            <UrbanCityTwin3D
              simState={simState}
              lang={lang}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={mobileSelectHook ?? handleSelectVehicle}
              onAddCustomStop={handleAddCustomStop}
            />
          ) : (
            <CorridorVectorMap
              state={simState}
              displayVehicles={displayVehicles}
              displayGeofenceLog={displayGeofenceLog}
              t={t}
              lang={lang}
              nightMap={nightMap}
              selectedVehicleId={selectedVehicleId}
              showBaselineGhost={showBaselineGhost}
              onToggleBaselineGhost={() => setShowBaselineGhost((v) => !v)}
              onSelectVehicle={mobileSelectHook ?? handleSelectVehicle}
              onAddCustomStop={handleAddCustomStop}
              onChangeGeofenceRadius={handleChangeGeofenceRadius}
              lastCustomStopDelta={visibleCustomDelta}
              onDismissDelta={() =>
                setDeltaDismissedId(simState.lastCustomStopDelta?.stopId ?? null)
              }
            />
          )}
        </Suspense>
      </div>
      <ShiftPlaybackBar
        isScrubbing={isScrubbing}
        playbackPlaying={playbackPlaying}
        progressPct={playbackPct ?? liveMetrics.progressPct}
        snapshot={playbackSnapshot}
        liveShiftMin={liveMetrics.shiftMin}
        liveCompletedStops={liveMetrics.completedStops}
        liveTotalStops={liveMetrics.totalStops}
        liveFuelBurnedLiters={liveMetrics.fuelBurnedLiters}
        nightMap={nightMap || mapStageMode === '3D_TWIN'}
        t={t}
        onScrubChange={handleScrubChange}
        onTogglePlaybackPlay={handleTogglePlaybackPlay}
        onReturnToLive={handleReturnToLive}
      />
    </div>
  );

  return (
    <>
      <div
        className={`no-print h-screen w-full overflow-hidden flex flex-col ${
          nightMap ? 'bg-[#0C1829] text-[#F8FAFC]' : 'bg-[#EEF3F8] text-[#0F172A]'
        }`}
      >
        {/* Executive Top Command Bar */}
        <TopCommandBar
          state={simState}
          t={t}
          lang={lang}
          nightMap={nightMap}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'vi' : 'en'))}
          onToggleNightMap={() => setNightMap((prev) => !prev)}
          onOptimizeRoutes={handleOptimizeRoutes}
          onToggleRun={handleToggleRun}
          onCycleSpeed={handleCycleSpeed}
          onExportCsv={handleExportCsv}
          onOpenPrintPreview={() => setPrintModalOpen(true)}
          shortcutsOpen={shortcutsOpen}
          onToggleShortcuts={() => setShortcutsOpen((prev) => !prev)}
        />

        {/* Desktop 3-Zone Control Room (lg+) vs Mobile Workspace (< lg) */}
        {isDesktop ? (
          <main className="flex flex-1 min-h-0 overflow-hidden relative">
            {/* Left Collapsible Fleet Roster Panel */}
            <aside
              className={`shrink-0 border-r transition-all duration-200 overflow-hidden ${
                nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]'
              } ${leftCollapsed ? 'w-0 border-r-0' : 'w-[316px]'}`}
            >
              {!leftCollapsed && (
                <FleetRosterPanel
                  state={simState}
                  displayVehicles={displayVehicles}
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleSelectVehicle}
                  onToggleCongestion={handleToggleCongestion}
                  onInjectFault={handleInjectFault}
                  onInjectRushOrder={handleInjectRushOrder}
                  onResetShift={handleResetShift}
                  onAckAlert={handleAckAlert}
                  onRepairCompressor={handleRepairCompressor}
                />
              )}
            </aside>

            {/* Left Panel Collapse Handle */}
            <button
              type="button"
              onClick={() => setLeftCollapsed((v) => !v)}
              aria-label={leftCollapsed ? t.expandPanel : t.collapsePanel}
              title={leftCollapsed ? t.expandPanel : t.collapsePanel}
              className={`absolute top-1/2 -translate-y-1/2 z-20 w-5 h-12 rounded-r-lg border border-l-0 flex items-center justify-center shadow-sm transition-all cursor-pointer ${
                nightMap
                  ? 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:bg-[#1E293B]'
                  : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
              style={{ left: leftCollapsed ? 0 : 316 }}
            >
              {leftCollapsed ? (
                <ChevronRightIcon className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeftIcon className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Center Interactive GIS Vector Map Centerpiece + Shift Playback Bar */}
            <section className="flex-1 min-w-0 h-full relative">
              {renderMapWorkspace()}
            </section>

            {/* Right Panel Collapse Handle */}
            <button
              type="button"
              onClick={() => setRightCollapsed((v) => !v)}
              aria-label={rightCollapsed ? t.expandPanel : t.collapsePanel}
              title={rightCollapsed ? t.expandPanel : t.collapsePanel}
              className={`absolute top-1/2 -translate-y-1/2 z-20 w-5 h-12 rounded-l-lg border border-r-0 flex items-center justify-center shadow-sm transition-all cursor-pointer ${
                nightMap
                  ? 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:bg-[#1E293B]'
                  : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
              style={{ right: rightCollapsed ? 0 : 368 }}
            >
              {rightCollapsed ? (
                <ChevronLeftIcon className="w-3.5 h-3.5" />
              ) : (
                <ChevronRightIcon className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Right Collapsible Optimizer & Manifest Panel */}
            <aside
              className={`shrink-0 border-l transition-all duration-200 overflow-hidden ${
                nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]'
              } ${rightCollapsed ? 'w-0 border-l-0' : 'w-[368px]'}`}
            >
              {!rightCollapsed && (
                <RightControlPanel
                  state={simState}
                  displayVehicles={displayVehicles}
                  displayGeofenceLog={displayGeofenceLog}
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  activeTab={rightTab}
                  onChangeTab={setRightTab}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleSelectVehicle}
                  onOptimizeRoutes={handleOptimizeRoutes}
                  onSwitchRouteView={handleSwitchRouteView}
                  onReorderStop={handleReorderStop}
                  onRestoreOptimal={handleRestoreOptimal}
                  onRepairCompressor={handleRepairCompressor}
                  onEmergencyColdDepotReroute={handleEmergencyColdDepotReroute}
                  onExportCsv={handleExportCsv}
                  onExportJson={handleExportJson}
                  onOpenPrintPreview={() => setPrintModalOpen(true)}
                />
              )}
            </aside>
          </main>
        ) : (
          <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-hidden relative">
              {mobileView === 'map' &&
                renderMapWorkspace((vid) => {
                  handleSelectVehicle(vid);
                  setMobileView('optimizer');
                })}

              {mobileView === 'fleet' && (
                <FleetRosterPanel
                  state={simState}
                  displayVehicles={displayVehicles}
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={(vid) => {
                    handleSelectVehicle(vid);
                    setMobileView('optimizer');
                  }}
                  onToggleCongestion={handleToggleCongestion}
                  onInjectFault={handleInjectFault}
                  onInjectRushOrder={handleInjectRushOrder}
                  onResetShift={handleResetShift}
                  onAckAlert={handleAckAlert}
                  onRepairCompressor={handleRepairCompressor}
                />
              )}

              {mobileView === 'optimizer' && (
                <RightControlPanel
                  state={simState}
                  displayVehicles={displayVehicles}
                  displayGeofenceLog={displayGeofenceLog}
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  activeTab={rightTab}
                  onChangeTab={setRightTab}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleSelectVehicle}
                  onOptimizeRoutes={handleOptimizeRoutes}
                  onSwitchRouteView={handleSwitchRouteView}
                  onReorderStop={handleReorderStop}
                  onRestoreOptimal={handleRestoreOptimal}
                  onRepairCompressor={handleRepairCompressor}
                  onEmergencyColdDepotReroute={handleEmergencyColdDepotReroute}
                  onExportCsv={handleExportCsv}
                  onExportJson={handleExportJson}
                  onOpenPrintPreview={() => setPrintModalOpen(true)}
                />
              )}
            </div>

            {/* Mobile Bottom Navigation */}
            <nav
              className={`shrink-0 h-14 border-t grid grid-cols-3 ${
                nightMap
                  ? 'bg-[#0F172A] border-[#1E293B]'
                  : 'bg-[#FFFFFF] border-[#E2E8F0]'
              }`}
            >
              <button
                type="button"
                onClick={() => setMobileView('map')}
                data-testid="mobile-nav-map"
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'map' ? 'text-[#0D9488]' : 'text-[#64748B]'
                }`}
              >
                <LayersIcon className="w-4 h-4" />
                <span>{t.mobileMap}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileView('fleet')}
                data-testid="mobile-nav-fleet"
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'fleet' ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                }`}
              >
                <TruckIcon className="w-4 h-4" />
                <span>{t.mobileFleet}</span>
                {unackedCount > 0 && (
                  <span className="absolute top-1.5 right-7 font-mono-tech text-[9px] font-bold px-1 rounded-full bg-[#DC2626] text-white">
                    {unackedCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileView('optimizer')}
                data-testid="mobile-nav-optimizer"
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'optimizer' ? 'text-[#0D9488]' : 'text-[#64748B]'
                }`}
              >
                <RouteOptimizeIcon className="w-4 h-4" />
                <span>{t.mobileOptimizer}</span>
              </button>
            </nav>
          </main>
        )}
      </div>

      {/* Studio Keyboard Shortcuts Legend Popover (?) */}
      {shortcutsOpen && (
        <div
          data-testid="shortcuts-legend-panel"
          role="dialog"
          aria-label={lang === 'vi' ? 'Bảng phím tắt Studio' : 'Studio Keyboard Shortcuts'}
          className={`no-print fixed bottom-4 right-4 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border p-3.5 shadow-2xl ${
            nightMap
              ? 'bg-[#0B1528] border-[#1E3A5F] text-[#F8FAFC]'
              : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#0F172A]'
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b pb-2 border-current/10">
            <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-[#0D9488]">
              {lang === 'vi' ? 'Phím Tắt Điều Hành' : 'Dispatch Shortcuts'}
            </span>
            <button
              type="button"
              onClick={() => setShortcutsOpen(false)}
              className="px-1.5 py-0.5 rounded border border-current/20 font-mono-tech text-[10px] font-bold cursor-pointer hover:border-[#0D9488]"
              aria-label="Close shortcuts"
            >
              ESC
            </button>
          </div>
          <div className="space-y-1.5 font-mono-tech text-[11px]">
            {[
              { k: '1-4', d: lang === 'vi' ? 'Chuyển tab CVRP / Vận đơn / Lạnh / EV' : 'Switch Optimizer / Manifest / Cold / EV' },
              { k: '5 / 6', d: lang === 'vi' ? 'Chuyển 3D Đô thị / 2D GIS' : 'Switch 3D Twin / 2D Vector GIS' },
              { k: 'Space', d: lang === 'vi' ? 'Chạy / Tạm dừng mô phỏng' : 'Play / Pause fleet simulation' },
              { k: 'R', d: lang === 'vi' ? 'Đặt lại góc máy 3D / bản đồ' : 'Reset 3D camera / map view' },
              { k: 'L', d: lang === 'vi' ? 'Đổi ngôn ngữ EN / VI' : 'Toggle EN / VI language' },
              { k: '?', d: lang === 'vi' ? 'Hiện / Ẩn bảng phím tắt' : 'Toggle shortcuts legend' },
            ].map((row) => (
              <div key={row.k} className="flex items-center justify-between gap-2">
                <span className="opacity-80">{row.d}</span>
                <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-[10px] font-bold shrink-0">
                  {row.k}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lazy-Loaded Printable A4 Driver Dispatch Manifest + Screen Preview Modal */}
      {printModalOpen && (
        <Suspense fallback={null}>
          <A4PrintManifest
            manifest={manifestData}
            t={t}
            lang={lang}
            isModalOpen={printModalOpen}
            onCloseModal={() => setPrintModalOpen(false)}
            onTriggerPrint={handleTriggerPrint}
          />
        </Suspense>
      )}
    </>
  );
};

export default App;
