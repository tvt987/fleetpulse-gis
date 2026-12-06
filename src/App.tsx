import React, {
  Suspense,
  lazy,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LayersIcon,
  RouteOptimizeIcon,
  TruckIcon,
} from './components/Icons';
import type { RightPanelTab } from './components/RightControlPanel';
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
import { resolveFleetApiMode, type FleetApiMode } from './engines/apiClient';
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
import type { UrbanTwinState } from './engines/urbanDroneTwinEngine';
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
const RightControlPanel = lazy(() => import('./components/RightControlPanel'));
const ProjectDocsDrawer = lazy(() => import('./components/ProjectDocsDrawer'));

type MobileView = 'map' | 'fleet' | 'optimizer';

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
    initialRouteView: 'OPTIMIZED',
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
  const twinStateRef = useRef<UrbanTwinState | null>(null);
  const [twinResetToken, setTwinResetToken] = useState(0);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<RightPanelTab>('optimizer');
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [showBaselineGhost, setShowBaselineGhost] = useState(true);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>('map');
  const [playbackPct, setPlaybackPct] = useState<number | null>(null);
  const [playbackPlaying, setPlaybackPlaying] = useState(false);
  const [deltaDismissedId, setDeltaDismissedId] = useState<string | null>(null);
  const [labFaultActive, setLabFaultActive] = useState(false);
  const isDesktop = useIsDesktop();

  const apiMode: FleetApiMode = useMemo(() => resolveFleetApiMode(), []);
  const t = TRANSLATIONS[lang];
  const isScrubbing = playbackPct !== null;

  // Deterministic live fleet telemetry simulation loop (paused automatically while scrubbing shift replay)
  useEffect(() => {
    if (!simState.running || isScrubbing) return;
    const timer = window.setInterval(() => {
      setSimState((prev) =>
        stepFleetSimulation(prev, 32 * prev.speedMultiplier),
      );
    }, 1000);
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

  const deferredSimState = useDeferredValue(simState);
  const deferredDisplayVehicles = useDeferredValue(displayVehicles);
  const deferredGeofenceLog = useDeferredValue(displayGeofenceLog);

  const handleTwinStateSync = useCallback((next: UrbanTwinState) => {
    twinStateRef.current = next;
  }, []);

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

  const reeferFaultActive = useMemo(
    () =>
      labFaultActive ||
      Object.values(displayVehicles).some(
        (v) => v.compressorFault || v.thermalStatus === 'BREACH',
      ),
    [labFaultActive, displayVehicles],
  );

  const handleSelectVehicle = useCallback((vehicleId: string) => {
    startTransition(() => {
      setSelectedVehicleId(vehicleId);
      setRightCollapsed(false);
      setRightTab('manifest');
    });
  }, []);

  const handleOptimizeRoutes = useCallback(() => {
    startTransition(() => {
      setSimState((prev) => runFleetOptimization(prev));
      setRightTab('optimizer');
    });
    window.dispatchEvent(
      new CustomEvent('fleetpulse:audio-cue', { detail: { kind: 'OPTIMIZE' } }),
    );
  }, []);

  const handleSwitchRouteView = useCallback((view: ActiveRouteView) => {
    startTransition(() => {
      setSimState((prev) => setActiveRouteView(prev, view));
    });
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
    startTransition(() => {
      setSimState((prev) => toggleThuThiemCongestion(prev));
    });
    window.dispatchEvent(
      new CustomEvent('fleetpulse:audio-cue', { detail: { kind: 'FLOOD_DETOUR' } }),
    );
  }, []);

  const handleInjectFault = useCallback(() => {
    startTransition(() => {
      setSimState((prev) => injectReeferCompressorFault(prev, 'VEH-F01'));
      setSelectedVehicleId('VEH-F01');
      setLabFaultActive(true);
    });
  }, []);

  const handleSyncFleetFault = useCallback((faultActive: boolean) => {
    startTransition(() => {
      setLabFaultActive(faultActive);
      if (faultActive) {
        setSimState((prev) => injectReeferCompressorFault(prev, 'VEH-F01'));
      } else {
        setSimState((prev) => repairReeferCompressor(prev, 'VEH-F01'));
      }
    });
  }, []);

  const handleInjectRushOrder = useCallback(() => {
    startTransition(() => {
      setSimState((prev) => injectRushOrder(prev, URGENT_RUSH_ORDER));
    });
    window.dispatchEvent(
      new CustomEvent('fleetpulse:audio-cue', { detail: { kind: 'OPTIMIZE' } }),
    );
  }, []);

  const handleResetShift = useCallback(() => {
    startTransition(() => {
      setSimState(buildFreshSimulation());
      setTwinResetToken((tok) => tok + 1);
      setSelectedVehicleId(null);
      setPlaybackPct(null);
      setPlaybackPlaying(false);
      setDeltaDismissedId(null);
      setLabFaultActive(false);
      setRightTab('optimizer');
    });
  }, []);

  const handleAckAlert = useCallback((alertId: string) => {
    setSimState((prev) => acknowledgeAlert(prev, alertId));
  }, []);

  const handleRepairCompressor = useCallback((vehicleId: string) => {
    setSimState((prev) => repairReeferCompressor(prev, vehicleId));
    setLabFaultActive(false);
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
    startTransition(() => {
      setDeltaDismissedId(null);
      setSimState((prev) => addCustomStopAndReoptimize(prev, input));
    });
  }, []);

  const handleChangeGeofenceRadius = useCallback(
    (geofenceId: string, radiusKm: number) => {
      startTransition(() => {
        setSimState((prev) =>
          updateGeofenceRadiusOnState(prev, geofenceId, radiusKm),
        );
      });
    },
    [],
  );

  const handleReorderStop = useCallback(
    (vehicleId: string, fromIndex: number, toIndex: number) => {
      startTransition(() => {
        setSimState((prev) =>
          reorderVehicleStopOnState(prev, vehicleId, fromIndex, toIndex),
        );
      });
    },
    [],
  );

  const handleRestoreOptimal = useCallback((vehicleId: string) => {
    startTransition(() => {
      setSimState((prev) => restoreVehicleOptimalOrder(prev, vehicleId));
    });
  }, []);

  const handleScrubChange = useCallback((pct: number) => {
    setPlaybackPlaying(false);
    startTransition(() => {
      setPlaybackPct(pct);
    });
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

  const handleExportGeoJson = useCallback(() => {
    void import('./engines/dispatchExportEngine').then(({ generateDispatchGeoJson }) => {
      const activeSol = getActiveSolution(simState);
      const geoJson = generateDispatchGeoJson(
        activeSol,
        simState.vehicleSpecs,
        displayVehicles,
        simState.geofences,
        twinStateRef.current,
      );
      triggerBlobDownload(
        geoJson,
        'fleetpulse-saigon-dispatch.geojson',
        'application/geo+json;charset=utf-8',
      );
    });
  }, [simState, displayVehicles]);

  const handleExportCsv = useCallback(() => {
    void import('./engines/dispatchExportEngine').then(({ generateDispatchCsv }) => {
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
    });
  }, [simState, displayVehicles, lang]);

  const handleExportJson = useCallback(() => {
    void import('./engines/dispatchExportEngine').then(({ generateDispatchJson }) => {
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
    });
  }, [simState, displayVehicles]);

  const handleTriggerPrint = useCallback(() => {
    window.print();
  }, []);

  // Studio Keyboard Shortcuts (1-4 tabs, Space play/pause, R reset camera, L EN/VI, ? legend, Escape)
  useEffect(() => {
    const RIGHT_TABS: readonly RightPanelTab[] = ['optimizer', 'manifest', 'thermal', 'carbon'];
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShortcutsOpen(false);
        setPrintModalOpen(false);
        setDocsOpen(false);
        return;
      }
      if (docsOpen) return;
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
  }, [handleToggleRun, docsOpen]);

  const unackedCount = simState.alerts.filter((a) => !a.acknowledged).length;
  const visibleCustomDelta =
    simState.lastCustomStopDelta &&
    simState.lastCustomStopDelta.stopId !== deltaDismissedId
      ? simState.lastCustomStopDelta
      : null;

  const effectiveProgressPct = playbackPct ?? liveMetrics.progressPct;

  const renderRightDrawer = (mobileNav?: boolean) => (
    <Suspense
      fallback={
        <div className="w-full h-full bg-[#081326] flex items-center justify-center text-[11px] font-mono-tech text-[#7DD3FC]">
          Loading Workbench...
        </div>
      }
    >
      <RightControlPanel
        state={deferredSimState}
        displayVehicles={deferredDisplayVehicles}
        displayGeofenceLog={deferredGeofenceLog}
        t={t}
        lang={lang}
        nightMap={true}
        activeTab={mobileNav && mobileView === 'fleet' ? 'manifest' : rightTab}
        onChangeTab={(nextTab) => {
          startTransition(() => {
            setRightTab(nextTab);
            if (mobileNav) {
              setMobileView(nextTab === 'manifest' ? 'fleet' : 'optimizer');
            }
          });
        }}
        selectedVehicleId={selectedVehicleId}
        onSelectVehicle={handleSelectVehicle}
        onOptimizeRoutes={handleOptimizeRoutes}
        onSwitchRouteView={handleSwitchRouteView}
        onReorderStop={handleReorderStop}
        onRestoreOptimal={handleRestoreOptimal}
        onToggleCongestion={handleToggleCongestion}
        onInjectFault={handleInjectFault}
        onInjectRushOrder={handleInjectRushOrder}
        onResetShift={handleResetShift}
        onAckAlert={handleAckAlert}
        onRepairCompressor={handleRepairCompressor}
        onSyncFleetFault={handleSyncFleetFault}
        onEmergencyColdDepotReroute={handleEmergencyColdDepotReroute}
        onExportGeoJson={handleExportGeoJson}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        onOpenPrintPreview={() => setPrintModalOpen(true)}
      />
    </Suspense>
  );

  return (
    <>
      <div className="no-print h-screen w-full overflow-hidden flex flex-col bg-[#071122] text-[#F8FAFC]">
        {/* Sleek <= 50px Executive Command Header */}
        <TopCommandBar
          state={simState}
          apiMode={apiMode}
          t={t}
          lang={lang}
          rightCollapsed={rightCollapsed}
          onToggleRightDrawer={() => setRightCollapsed((v) => !v)}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'vi' : 'en'))}
          onOptimizeRoutes={handleOptimizeRoutes}
          onToggleRun={handleToggleRun}
          onCycleSpeed={handleCycleSpeed}
          onExportGeoJson={handleExportGeoJson}
          onExportCsv={handleExportCsv}
          onOpenPrintPreview={() => setPrintModalOpen(true)}
          shortcutsOpen={shortcutsOpen}
          onToggleShortcuts={() => setShortcutsOpen((prev) => !prev)}
          docsOpen={docsOpen}
          onPrefetchDocs={() => {
            void import('./components/ProjectDocsDrawer');
          }}
          onOpenDocs={() => {
            window.dispatchEvent(
              new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: true } }),
            );
            setShortcutsOpen(false);
            setDocsOpen(true);
          }}
        />

        {/* Desktop Single-Drawer 3D Theater (76.4% Hero Canvas + 340px Collapsible Drawer) */}
        {isDesktop ? (
          <main className="flex flex-1 min-h-0 overflow-hidden relative">
            {/* Hero 3D Saigon Monsoon Command Viewport + 52px Shift Playback Scrubber */}
            <section className="flex-1 min-w-0 h-full flex flex-col overflow-hidden relative">
              <div className="flex-1 min-h-0 relative">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center bg-[#060E1D] text-[#38BDF8] font-mono-tech text-xs font-bold">
                      Initializing Saigon Monsoon 3D Cold-Chain Theater...
                    </div>
                  }
                >
                  <UrbanCityTwin3D
                    simState={simState}
                    displayVehicles={displayVehicles}
                    displayGeofenceLog={displayGeofenceLog}
                    twinResetToken={twinResetToken}
                    docsOpen={docsOpen}
                    onTwinStateSync={handleTwinStateSync}
                    t={t}
                    lang={lang}
                    selectedVehicleId={selectedVehicleId}
                    shiftProgressPct={effectiveProgressPct}
                    reeferFaultActive={reeferFaultActive}
                    showBaselineGhost={showBaselineGhost}
                    lastCustomStopDelta={visibleCustomDelta}
                    onDismissDelta={() =>
                      setDeltaDismissedId(simState.lastCustomStopDelta?.stopId ?? null)
                    }
                    onToggleBaselineGhost={() => setShowBaselineGhost((v) => !v)}
                    onSelectVehicle={handleSelectVehicle}
                    onAddCustomStop={handleAddCustomStop}
                    onChangeGeofenceRadius={handleChangeGeofenceRadius}
                    onInjectReeferFault={handleInjectFault}
                  />
                </Suspense>
              </div>

              <ShiftPlaybackBar
                isScrubbing={isScrubbing}
                playbackPlaying={playbackPlaying}
                progressPct={effectiveProgressPct}
                snapshot={playbackSnapshot}
                liveShiftMin={liveMetrics.shiftMin}
                liveCompletedStops={liveMetrics.completedStops}
                liveTotalStops={liveMetrics.totalStops}
                liveFuelBurnedLiters={liveMetrics.fuelBurnedLiters}
                t={t}
                onScrubChange={handleScrubChange}
                onTogglePlaybackPlay={handleTogglePlaybackPlay}
                onReturnToLive={handleReturnToLive}
              />
            </section>

            {/* Right Drawer Collapse Handle */}
            <button
              type="button"
              onClick={() => setRightCollapsed((v) => !v)}
              aria-label={rightCollapsed ? t.expandPanel : t.collapsePanel}
              title={rightCollapsed ? t.expandPanel : t.collapsePanel}
              className="absolute top-1/2 -translate-y-1/2 z-20 w-5 h-12 rounded-l-lg border border-r-0 border-[#1E3A5F] bg-[#081326] text-[#CBD5E1] hover:bg-[#132645] flex items-center justify-center shadow-md transition-all cursor-pointer"
              style={{ right: rightCollapsed ? 0 : 340 }}
            >
              {rightCollapsed ? (
                <ChevronLeftIcon className="w-3.5 h-3.5" />
              ) : (
                <ChevronRightIcon className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Single Collapsible 340px Right Workbench Drawer */}
            <aside
              className={`shrink-0 border-l border-[#1E3A5F] transition-all duration-200 overflow-hidden ${
                rightCollapsed ? 'w-0 border-l-0' : 'w-[340px]'
              }`}
            >
              {!rightCollapsed && renderRightDrawer(false)}
            </aside>
          </main>
        ) : (
          /* Mobile Stacked Layout (Persistent 3D WebGL mount + Bottom Tabs) */
          <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-hidden relative">
              {/* Persistent 3D Theater Container (never unmounted on mobile tab switch) */}
              <div
                className={`absolute inset-0 flex flex-col overflow-hidden ${
                  mobileView === 'map'
                    ? 'opacity-100 pointer-events-auto z-10'
                    : 'opacity-0 pointer-events-none z-0'
                }`}
              >
                <div className="flex-1 min-h-0 relative">
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center bg-[#060E1D] text-[#38BDF8] font-mono-tech text-xs font-bold">
                        Initializing Saigon Monsoon 3D Theater...
                      </div>
                    }
                  >
                    <UrbanCityTwin3D
                      simState={simState}
                      displayVehicles={displayVehicles}
                      displayGeofenceLog={displayGeofenceLog}
                      twinResetToken={twinResetToken}
                      docsOpen={docsOpen}
                      onTwinStateSync={handleTwinStateSync}
                      t={t}
                      lang={lang}
                      selectedVehicleId={selectedVehicleId}
                      shiftProgressPct={effectiveProgressPct}
                      reeferFaultActive={reeferFaultActive}
                      showBaselineGhost={showBaselineGhost}
                      lastCustomStopDelta={visibleCustomDelta}
                      onDismissDelta={() =>
                        setDeltaDismissedId(simState.lastCustomStopDelta?.stopId ?? null)
                      }
                      onToggleBaselineGhost={() => setShowBaselineGhost((v) => !v)}
                      onSelectVehicle={(vid) => {
                        handleSelectVehicle(vid);
                        setMobileView('fleet');
                      }}
                      onAddCustomStop={handleAddCustomStop}
                      onChangeGeofenceRadius={handleChangeGeofenceRadius}
                      onInjectReeferFault={handleInjectFault}
                    />
                  </Suspense>
                </div>

                <ShiftPlaybackBar
                  isScrubbing={isScrubbing}
                  playbackPlaying={playbackPlaying}
                  progressPct={effectiveProgressPct}
                  snapshot={playbackSnapshot}
                  liveShiftMin={liveMetrics.shiftMin}
                  liveCompletedStops={liveMetrics.completedStops}
                  liveTotalStops={liveMetrics.totalStops}
                  liveFuelBurnedLiters={liveMetrics.fuelBurnedLiters}
                  t={t}
                  onScrubChange={handleScrubChange}
                  onTogglePlaybackPlay={handleTogglePlaybackPlay}
                  onReturnToLive={handleReturnToLive}
                />
              </div>

              {mobileView !== 'map' && (
                <div className="absolute inset-0 z-20 overflow-hidden">
                  {renderRightDrawer(true)}
                </div>
              )}
            </div>

            {/* Mobile Bottom Navigation */}
            <nav className="shrink-0 h-14 border-t border-[#1E3A5F] bg-[#071122] grid grid-cols-3">
              <button
                type="button"
                onClick={() => setMobileView('map')}
                data-testid="mobile-nav-map"
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'map' ? 'text-[#2DD4BF]' : 'text-[#94A3B8]'
                }`}
              >
                <LayersIcon className="w-4 h-4" />
                <span>{t.mobileMap}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRightTab('manifest');
                  setMobileView('fleet');
                }}
                data-testid="mobile-nav-fleet"
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'fleet' ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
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
                onClick={() => {
                  if (rightTab === 'manifest') setRightTab('optimizer');
                  setMobileView('optimizer');
                }}
                data-testid="mobile-nav-optimizer"
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  mobileView === 'optimizer' ? 'text-[#2DD4BF]' : 'text-[#94A3B8]'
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
          className="no-print fixed bottom-4 right-4 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-[#1E3A5F] bg-[#081326] text-[#F8FAFC] p-3.5 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b pb-2 border-[#1E3A5F]">
            <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              {lang === 'vi' ? 'Phím Tắt Điều Hành' : 'Dispatch Shortcuts'}
            </span>
            <button
              type="button"
              onClick={() => setShortcutsOpen(false)}
              className="px-1.5 py-0.5 rounded border border-[#334155] font-mono-tech text-[10px] font-bold cursor-pointer hover:border-[#2DD4BF]"
              aria-label="Close shortcuts"
            >
              ESC
            </button>
          </div>
          <div className="space-y-1.5 font-mono-tech text-[11px]">
            {[
              { k: '1-4', d: lang === 'vi' ? 'Chuyển tab CVRP / Đội Xe / Nhiệt / EV' : 'Switch CVRP / Fleet / Thermal / EV' },
              { k: 'Space', d: lang === 'vi' ? 'Chạy / Tạm dừng mô phỏng' : 'Play / Pause fleet simulation' },
              { k: 'R', d: lang === 'vi' ? 'Đặt lại góc máy 3D Saigon' : 'Reset 3D Saigon camera' },
              { k: 'L', d: lang === 'vi' ? 'Đổi ngôn ngữ EN / VI' : 'Toggle EN / VI language' },
              { k: '?', d: lang === 'vi' ? 'Hiện / Ẩn bảng phím tắt' : 'Toggle shortcuts legend' },
            ].map((row) => (
              <div key={row.k} className="flex items-center justify-between gap-2">
                <span className="text-[#CBD5E1]">{row.d}</span>
                <kbd className="rounded border border-[#334155] bg-[#0B1B33] px-1.5 py-0.5 text-[10px] font-bold shrink-0">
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
            simState={deferredSimState}
            displayVehicles={deferredDisplayVehicles}
            t={t}
            lang={lang}
            isModalOpen={printModalOpen}
            onCloseModal={() => setPrintModalOpen(false)}
            onTriggerPrint={handleTriggerPrint}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Wave 18 Interactive Engineering Dossier & Docs Reader */}
      {docsOpen && (
        <Suspense fallback={null}>
          <ProjectDocsDrawer
            isOpen={docsOpen}
            onClose={() => {
              setDocsOpen(false);
              window.dispatchEvent(
                new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: false } }),
              );
            }}
            lang={lang}
          />
        </Suspense>
      )}
    </>
  );
};

export default App;
