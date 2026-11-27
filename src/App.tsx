import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { A4PrintManifest } from './components/A4PrintManifest';
import { CorridorVectorMap } from './components/CorridorVectorMap';
import { FleetRosterPanel } from './components/FleetRosterPanel';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LayersIcon,
  RouteOptimizeIcon,
  TruckIcon,
} from './components/Icons';
import {
  RightControlPanel,
  type RightPanelTab,
} from './components/RightControlPanel';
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
  createInitialSimulationState,
  getActiveSolution,
  injectReeferCompressorFault,
  injectRushOrder,
  repairReeferCompressor,
  runFleetOptimization,
  setActiveRouteView,
  stepFleetSimulation,
  toggleThuThiemCongestion,
} from './engines/fleetTelemetryEngine';
import type {
  ActiveRouteView,
  FleetSimulationState,
  LanguageCode,
} from './engines/types';
import { TRANSLATIONS } from './i18n/translations';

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
  const [mobileView, setMobileView] = useState<MobileView>('map');
  const isDesktop = useIsDesktop();

  const t = TRANSLATIONS[lang];

  // Deterministic live fleet telemetry simulation loop
  useEffect(() => {
    if (!simState.running) return;
    const timer = window.setInterval(() => {
      setSimState((prev) =>
        stepFleetSimulation(prev, 18 * prev.speedMultiplier),
      );
    }, 450);
    return () => window.clearInterval(timer);
  }, [simState.running]);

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
    setRightTab('optimizer');
  }, []);

  const handleAckAlert = useCallback((alertId: string) => {
    setSimState((prev) => acknowledgeAlert(prev, alertId));
  }, []);

  const handleRepairCompressor = useCallback((vehicleId: string) => {
    setSimState((prev) => repairReeferCompressor(prev, vehicleId));
  }, []);

  const handleExportCsv = useCallback(() => {
    const activeSol = getActiveSolution(simState);
    const csv = generateDispatchCsv(
      activeSol,
      simState.vehicleSpecs,
      simState.vehicles,
      lang,
    );
    const suffix = activeSol.mode === 'OPTIMIZED_CW_2OPT' ? 'optimized' : 'baseline';
    triggerBlobDownload(
      csv,
      `fleetpulse-dispatch-${suffix}-${lang}.csv`,
      'text/csv;charset=utf-8',
    );
  }, [simState, lang]);

  const handleExportJson = useCallback(() => {
    const activeSol = getActiveSolution(simState);
    const json = generateDispatchJson(
      activeSol,
      simState.comparison,
      simState.vehicleSpecs,
      simState.vehicles,
    );
    triggerBlobDownload(
      json,
      'fleetpulse-dispatch-snapshot.json',
      'application/json;charset=utf-8',
    );
  }, [simState]);

  const manifestData = useMemo(() => {
    const activeSol = getActiveSolution(simState);
    return buildA4ManifestData(
      activeSol,
      simState.comparison,
      simState.vehicleSpecs,
      simState.vehicles,
    );
  }, [simState]);

  const handleTriggerPrint = useCallback(() => {
    window.print();
  }, []);

  const unackedCount = simState.alerts.filter((a) => !a.acknowledged).length;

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

            {/* Center Interactive GIS Vector Map Centerpiece */}
            <section className="flex-1 min-w-0 h-full relative">
              <CorridorVectorMap
                state={simState}
                t={t}
                lang={lang}
                nightMap={nightMap}
                selectedVehicleId={selectedVehicleId}
                showBaselineGhost={showBaselineGhost}
                onToggleBaselineGhost={() => setShowBaselineGhost((v) => !v)}
                onSelectVehicle={handleSelectVehicle}
              />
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
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  activeTab={rightTab}
                  onChangeTab={setRightTab}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleSelectVehicle}
                  onOptimizeRoutes={handleOptimizeRoutes}
                  onSwitchRouteView={handleSwitchRouteView}
                  onRepairCompressor={handleRepairCompressor}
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
              {mobileView === 'map' && (
                <CorridorVectorMap
                  state={simState}
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  selectedVehicleId={selectedVehicleId}
                  showBaselineGhost={showBaselineGhost}
                  onToggleBaselineGhost={() => setShowBaselineGhost((v) => !v)}
                  onSelectVehicle={(vid) => {
                    handleSelectVehicle(vid);
                    setMobileView('optimizer');
                  }}
                />
              )}

              {mobileView === 'fleet' && (
                <FleetRosterPanel
                  state={simState}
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
                  t={t}
                  lang={lang}
                  nightMap={nightMap}
                  activeTab={rightTab}
                  onChangeTab={setRightTab}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleSelectVehicle}
                  onOptimizeRoutes={handleOptimizeRoutes}
                  onSwitchRouteView={handleSwitchRouteView}
                  onRepairCompressor={handleRepairCompressor}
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

      {/* Printable A4 Driver Dispatch Manifest + Screen Preview Modal */}
      <A4PrintManifest
        manifest={manifestData}
        t={t}
        lang={lang}
        isModalOpen={printModalOpen}
        onCloseModal={() => setPrintModalOpen(false)}
        onTriggerPrint={handleTriggerPrint}
      />
    </>
  );
};

export default App;
