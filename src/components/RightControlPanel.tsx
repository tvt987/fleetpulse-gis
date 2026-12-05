import React, { Suspense, lazy } from 'react';
import { formatMinutesAsClock } from '../engines/dispatchExportEngine';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import type {
  ActiveRouteView,
  FleetSimulationState,
  GeofenceEvent,
  LanguageCode,
  VehicleTelemetryState,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  DownloadIcon,
  FileCodeIcon,
  LeafIcon,
  PrinterIcon,
  RadarIcon,
  RotateCcwIcon,
  RouteOptimizeIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  ThermometerIcon,
  TruckIcon,
  WrenchIcon,
  ZapIcon,
} from './Icons';

const ThermalChart = lazy(() => import('./ThermalChart'));
const ColdChainThermalPanel = lazy(() => import('./ColdChainThermalPanel'));
const EvCarbonTradeoffLab = lazy(() => import('./EvCarbonTradeoffLab'));

export type RightPanelTab = 'optimizer' | 'manifest' | 'thermal' | 'carbon';

export interface RightControlPanelProps {
  state: FleetSimulationState;
  displayVehicles: Readonly<Record<string, VehicleTelemetryState>>;
  displayGeofenceLog: readonly GeofenceEvent[];
  t: Translations;
  lang: LanguageCode;
  nightMap: boolean;
  activeTab: RightPanelTab;
  onChangeTab: (tab: RightPanelTab) => void;
  selectedVehicleId: string | null;
  onSelectVehicle: (vehicleId: string) => void;
  onOptimizeRoutes: () => void;
  onSwitchRouteView: (view: ActiveRouteView) => void;
  onReorderStop: (vehicleId: string, fromIndex: number, toIndex: number) => void;
  onRestoreOptimal: (vehicleId: string) => void;
  onToggleCongestion: () => void;
  onInjectFault: () => void;
  onInjectRushOrder: () => void;
  onResetShift: () => void;
  onAckAlert: (alertId: string) => void;
  onRepairCompressor: (vehicleId: string) => void;
  onSyncFleetFault?: (faultActive: boolean) => void;
  onEmergencyColdDepotReroute?: (
    depotName: string,
    depotCode: string,
    etaMin: number,
    profileCode: string,
    rescuedUsd: number,
  ) => void;
  onExportGeoJson: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onOpenPrintPreview: () => void;
}

export const RightControlPanel: React.FC<RightControlPanelProps> = ({
  state,
  displayVehicles,
  displayGeofenceLog,
  t,
  lang,
  nightMap,
  activeTab,
  onChangeTab,
  selectedVehicleId,
  onSelectVehicle,
  onOptimizeRoutes,
  onSwitchRouteView,
  onReorderStop,
  onRestoreOptimal,
  onToggleCongestion,
  onInjectFault,
  onInjectRushOrder,
  onResetShift,
  onAckAlert,
  onRepairCompressor,
  onSyncFleetFault,
  onEmergencyColdDepotReroute,
  onExportGeoJson,
  onExportCsv,
  onExportJson,
  onOpenPrintPreview,
}) => {
  const activeSolution = getActiveSolution(state);
  const { baseline, optimized } = state.comparison;
  const isOptimized = state.activeRouteView === 'OPTIMIZED';

  const selectedSpec =
    state.vehicleSpecs.find((v) => v.id === selectedVehicleId) ??
    state.vehicleSpecs[0];
  const selectedLive =
    displayVehicles[selectedSpec.id] ?? state.vehicles[selectedSpec.id];
  const selectedRoute = activeSolution.routes.find(
    (r) => r.vehicleId === selectedSpec.id,
  );
  const selectedOverride = state.manualOverrides[selectedSpec.id] ?? null;

  const thuThiemActive = state.incidents.some(
    (i) => i.id === 'INC-THUTHIEM' && i.active,
  );
  const activeAlerts = state.alerts.filter((a) => !a.acknowledged);

  // Cohesive Storm-Blue Monsoon Saigon tactical palette
  const panelBg = 'bg-[#081326] border-[#1E3A5F] text-[#F8FAFC]';
  const cardBg = 'bg-[#0D1C34] border-[#1E3A5F]';
  const divider = 'border-[#1E3A5F]';
  const muted = 'text-[#94A3B8]';

  const nominalCount = Object.values(state.vehicles).filter(
    (v) => v.thermalStatus === 'NOMINAL',
  ).length;
  const coldCompliancePct =
    state.vehicleSpecs.length > 0
      ? (nominalCount / state.vehicleSpecs.length) * 100
      : 100;

  const totalWeightTon =
    activeSolution.routes.reduce((sum, r) => sum + r.totalWeightKg, 0) / 1000;
  const carbonIntensityGPerTonKm =
    totalWeightTon * activeSolution.totalDistanceKm > 0
      ? (activeSolution.totalCo2Kg * 1000) /
        (totalWeightTon * activeSolution.totalDistanceKm)
      : 0;

  const annualUsdSaved = Math.round(state.comparison.costSavedUsd * 260);
  const annualTonsCo2Saved = (state.comparison.co2SavedKg * 260) / 1000;

  return (
    <div
      data-testid="right-control-panel"
      className={`h-full flex flex-col overflow-hidden ${panelBg}`}
    >
      {/* Segmented Navigation Tabs (proportional grid guarantees zero EN/VI truncation) */}
      <div className={`p-2 border-b shrink-0 ${divider}`}>
        <div className="grid grid-cols-[0.82fr_0.92fr_1.22fr_1.04fr] gap-1 p-1 rounded-xl bg-[#050C1A] border border-[#1E3A5F]/80">
          {(
            [
              ['optimizer', t.tabOptimizer],
              ['manifest', t.tabManifest],
              ['thermal', t.tabThermalLab],
              ['carbon', t.tabCarbonSla],
            ] as const
          ).map(([tabKey, label]) => {
            const active = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => onChangeTab(tabKey)}
                data-testid={`right-tab-${tabKey}`}
                className={`py-1.5 px-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  active
                    ? 'bg-[#0EA5E9] text-[#04101F] shadow-xs'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto fp-scroll p-3 space-y-3">
        {/* ================= TAB 1: CVRP OPTIMIZER ================= */}
        {activeTab === 'optimizer' && (
          <>
            <div className={`p-3 rounded-xl border ${cardBg}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xs font-extrabold flex items-center gap-1.5 text-[#F8FAFC]">
                    <RouteOptimizeIcon className="w-4 h-4 text-[#2DD4BF]" />
                    <span>{t.cvrpTitle}</span>
                  </h2>
                  <p className={`text-[10px] mt-0.5 ${muted}`}>{t.cvrpSubtitle}</p>
                </div>
                <span
                  data-testid="optimizer-savings-badge"
                  className={`font-mono-tech text-[11px] font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                    isOptimized
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-[#78350F]/60 text-[#FDE68A] border border-[#F59E0B]/50'
                  }`}
                >
                  {isOptimized
                    ? `-${state.comparison.distanceSavedPct.toFixed(1)}%`
                    : 'FIFO'}
                </span>
              </div>

              {/* Active View Toggle + Primary Optimize Action */}
              <div className="grid grid-cols-2 gap-1.5 mt-3">
                <button
                  type="button"
                  onClick={() => onSwitchRouteView('BASELINE')}
                  data-testid="view-baseline-btn"
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    !isOptimized
                      ? 'bg-[#F59E0B] border-[#FBBF24] text-[#071122]'
                      : 'bg-[#081326] border-[#1E3A5F] text-[#CBD5E1] hover:border-[#38BDF8]'
                  }`}
                >
                  {t.viewBaseline}
                </button>
                <button
                  type="button"
                  onClick={onOptimizeRoutes}
                  data-testid="panel-optimize-btn"
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    isOptimized
                      ? 'bg-[#0D9488] border-[#2DD4BF] text-white'
                      : 'bg-[#0D9488]/20 border-[#2DD4BF]/60 text-[#5EEAD4] hover:bg-[#0D9488] hover:text-white'
                  }`}
                >
                  {isOptimized ? t.viewOptimized : t.optimizeRoutes}
                </button>
              </div>

              {/* Before vs After Distance Visual Comparison */}
              <div className="mt-3 space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className={muted}>{t.beforeBaseline}</span>
                    <span
                      className="font-mono-tech font-bold text-[#E2E8F0]"
                      data-testid="baseline-km-value"
                    >
                      {baseline.totalDistanceKm.toFixed(1)} km
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-[#050C1A]">
                    <div
                      className="h-full rounded-full bg-[#64748B]"
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[#2DD4BF]">
                      {t.afterOptimized}
                    </span>
                    <span
                      className="font-mono-tech font-bold text-[#2DD4BF]"
                      data-testid="optimized-km-value"
                    >
                      {optimized.totalDistanceKm.toFixed(1)} km
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-[#050C1A]">
                    <div
                      className="h-full rounded-full bg-[#14B8A6] transition-all duration-500"
                      style={{
                        width: `${
                          baseline.totalDistanceKm > 0
                            ? Math.min(
                                100,
                                (optimized.totalDistanceKm /
                                  baseline.totalDistanceKm) *
                                  100,
                              )
                            : 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Quantified Savings KPI Tiles */}
            <div className="grid grid-cols-2 gap-2" data-testid="savings-kpi-grid">
              <div
                className={`p-2.5 rounded-xl border ${
                  isOptimized
                    ? 'bg-[#0A262A] border-[#14B8A6]/50'
                    : cardBg
                }`}
              >
                <div className={`text-[10px] font-semibold uppercase ${muted}`}>
                  {t.distanceSaved}
                </div>
                <div
                  className="font-mono-tech text-base font-extrabold text-[#2DD4BF] mt-0.5"
                  data-testid="saved-km-kpi"
                >
                  {isOptimized
                    ? `-${state.comparison.distanceSavedKm.toFixed(1)} km`
                    : '0.0 km'}
                </div>
                <div className={`font-mono-tech text-[10px] ${muted}`}>
                  {isOptimized
                    ? `-${state.comparison.distanceSavedPct.toFixed(1)}% vs FIFO`
                    : `${state.comparison.distanceSavedPct.toFixed(1)}% potential`}
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${cardBg}`}>
                <div className={`text-[10px] font-semibold uppercase ${muted}`}>
                  {t.fuelSaved}
                </div>
                <div className="font-mono-tech text-base font-extrabold text-[#38BDF8] mt-0.5">
                  {isOptimized
                    ? `${state.comparison.fuelSavedLiters.toFixed(1)} L`
                    : '0.0 L'}
                </div>
                <div className={`font-mono-tech text-[10px] ${muted}`}>
                  Diesel + Reefer
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${cardBg}`}>
                <div className={`text-[10px] font-semibold uppercase ${muted}`}>
                  {t.costSaved}
                </div>
                <div className="font-mono-tech text-base font-extrabold text-[#F8FAFC] mt-0.5">
                  {isOptimized
                    ? `$${state.comparison.costSavedUsd.toFixed(0)}`
                    : '$0'}
                </div>
                <div className={`font-mono-tech text-[10px] ${muted}`}>
                  {isOptimized
                    ? `${(state.comparison.costSavedVnd / 1000).toFixed(0)}k VND/shift`
                    : '0 VND/shift'}
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${cardBg}`}>
                <div className={`text-[10px] font-semibold uppercase ${muted}`}>
                  {t.carbonSaved}
                </div>
                <div className="font-mono-tech text-base font-extrabold text-[#34D399] mt-0.5">
                  {isOptimized
                    ? `${state.comparison.co2SavedKg.toFixed(1)} kg`
                    : '0.0 kg'}
                </div>
                <div className={`font-mono-tech text-[10px] ${muted}`}>
                  2.68 kg CO2e/L
                </div>
              </div>
            </div>

            {/* Algorithm Telemetry Strip */}
            <div className={`p-2.5 rounded-xl border ${cardBg}`}>
              <div className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${muted}`}>
                {t.solverMetrics}
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono-tech text-xs">
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>{t.computeTime}</div>
                  <div className="font-bold text-[#F8FAFC]">
                    {optimized.computeTimeMs.toFixed(2)} ms
                  </div>
                </div>
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>{t.cwMerges}</div>
                  <div className="font-bold text-[#38BDF8]">{optimized.savingsMerges}</div>
                </div>
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>{t.twoOptSwaps}</div>
                  <div className="font-bold text-[#2DD4BF]">{optimized.twoOptSwaps}</div>
                </div>
              </div>
            </div>

            {/* Fleet Route Allocation Table */}
            <div className={`rounded-xl border overflow-hidden ${cardBg}`}>
              <div className={`px-3 py-2 border-b text-[11px] font-bold text-[#E2E8F0] ${divider}`}>
                {t.fleetRouteBreakdown} ({activeSolution.totalStopsServed} stops)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className={`border-b text-[10px] uppercase ${divider} ${muted}`}>
                      <th className="text-left py-1.5 px-2.5 font-semibold">{t.vehicleCol}</th>
                      <th className="text-right py-1.5 px-2 font-semibold">{t.stopsCol}</th>
                      <th className="text-right py-1.5 px-2 font-semibold">{t.distCol}</th>
                      <th className="text-right py-1.5 px-2.5 font-semibold">{t.loadCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeSolution.routes.map((route) => {
                      const spec = state.vehicleSpecs.find(
                        (v) => v.id === route.vehicleId,
                      );
                      if (!spec) return null;
                      const active = selectedVehicleId === spec.id;
                      return (
                        <tr
                          key={route.vehicleId}
                          onClick={() => {
                            onSelectVehicle(spec.id);
                            onChangeTab('manifest');
                          }}
                          className={`border-b last:border-b-0 cursor-pointer transition-colors ${divider} ${
                            active ? 'bg-[#173255]' : 'hover:bg-[#122645]'
                          }`}
                        >
                          <td className="py-1.5 px-2.5 font-mono-tech font-bold text-[#F8FAFC]">
                            <span
                              className="inline-block w-2 h-2 rounded-full mr-1.5"
                              style={{ backgroundColor: spec.routeColor }}
                            />
                            {spec.plate}
                          </td>
                          <td className="py-1.5 px-2 text-right font-mono-tech text-[#CBD5E1]">
                            {route.stops.length}
                          </td>
                          <td className="py-1.5 px-2 text-right font-mono-tech font-semibold text-[#E2E8F0]">
                            {route.totalDistanceKm.toFixed(1)} km
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-mono-tech text-[#2DD4BF] font-semibold">
                            {route.weightUtilizationPct.toFixed(0)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 2: FLEET ROSTER, INCIDENTS & STOP MANIFEST ================= */}
        {activeTab === 'manifest' && selectedLive && selectedRoute && (
          <>
            {/* Compact Incident & Dispatch Injection Deck */}
            <div className={`p-2.5 rounded-xl border ${cardBg}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#FDE68A]">
                  <ZapIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{t.incidentDeck}</span>
                </span>
                <button
                  type="button"
                  onClick={onResetShift}
                  data-testid="reset-shift-btn"
                  className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border border-[#334155] text-[#CBD5E1] hover:bg-[#1E293B] cursor-pointer"
                >
                  <RotateCcwIcon className="w-3 h-3" />
                  {t.resetShift}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={onToggleCongestion}
                  data-testid="inject-congestion-btn"
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                    thuThiemActive
                      ? 'bg-[#D97706] border-[#FBBF24] text-white'
                      : 'bg-[#172338] border-[#334155] text-[#FDE68A] hover:border-[#F59E0B]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <AlertTriangleIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {thuThiemActive ? t.clearCongestion : t.injectCongestion}
                    </span>
                  </span>
                  <span className="font-mono-tech text-[10px] opacity-90 shrink-0">-74% SPD</span>
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onInjectFault}
                    data-testid="inject-fault-btn"
                    className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border bg-[#3B1219] border-[#EF4444]/60 text-[#FCA5A5] hover:bg-[#7F1D1D] text-[10.5px] font-bold cursor-pointer"
                  >
                    <ThermometerIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.injectFault}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onInjectRushOrder}
                    disabled={state.rushOrderInjected}
                    data-testid="inject-rush-btn"
                    className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold ${
                      state.rushOrderInjected
                        ? 'opacity-60 cursor-not-allowed bg-[#0A262A] border-[#14B8A6]/40 text-[#5EEAD4]'
                        : 'bg-[#112A52] border-[#38BDF8]/50 text-[#7DD3FC] hover:bg-[#1D4ED8] hover:text-white cursor-pointer'
                    }`}
                  >
                    <ZapIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {state.rushOrderInjected ? t.rushInserted : t.injectRush}
                    </span>
                  </button>
                </div>
              </div>

              {/* Active Alerts Compact Strip */}
              {activeAlerts.length > 0 ? (
                <div className="mt-2 space-y-1.5" data-testid="alerts-feed">
                  {activeAlerts.slice(0, 2).map((alert) => (
                    <div
                      key={alert.id}
                      data-testid={`alert-item-${alert.kind}`}
                      className="p-2 rounded-lg border bg-[#3B1219]/90 border-[#EF4444]/60 text-[#FECACA] text-[10.5px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold leading-snug">
                          {lang === 'vi' ? alert.titleVi : alert.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAckAlert(alert.id)}
                          className="text-[9.5px] font-bold underline shrink-0 cursor-pointer"
                        >
                          {t.acknowledge}
                        </button>
                      </div>
                      <p className="text-[10px] opacity-90 mt-0.5 leading-snug">
                        {lang === 'vi' ? alert.detailVi : alert.detail}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  data-testid="alerts-feed"
                  className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-lg border bg-[#0A262A] border-[#14B8A6]/40 text-[#5EEAD4] text-[10px]"
                >
                  <ShieldCheckIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.noActiveAlerts}</span>
                </div>
              )}
            </div>

            {/* Compact Fleet Unit Selector Pills */}
            <div className={`p-2.5 rounded-xl border ${cardBg}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#7DD3FC]">
                  <TruckIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{t.fleetRoster}</span>
                </span>
                <span className={`font-mono-tech text-[10px] ${muted}`}>
                  {state.vehicleSpecs.length} units
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {state.vehicleSpecs.map((spec) => {
                  const liveV = displayVehicles[spec.id] ?? state.vehicles[spec.id];
                  const active = spec.id === selectedSpec.id;
                  const breached = liveV?.thermalStatus === 'BREACH';
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => onSelectVehicle(spec.id)}
                      data-testid={`vehicle-card-${spec.id}`}
                      className={`text-left px-2 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#173255] border-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                          : 'bg-[#081326] border-[#1E3A5F] hover:border-[#38BDF8]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-tech text-[10.5px] font-bold text-[#F8FAFC] truncate">
                          <span
                            className="inline-block w-2 h-2 rounded-full mr-1"
                            style={{ backgroundColor: spec.routeColor }}
                          />
                          {spec.plate}
                        </span>
                        <span
                          data-testid={`vehicle-temp-${spec.id}`}
                          className={`font-mono-tech text-[9.5px] font-bold px-1 rounded ${
                            breached
                              ? 'bg-[#DC2626] text-white'
                              : 'bg-[#0F2942] text-[#7DD3FC]'
                          }`}
                        >
                          {liveV ? `${liveV.currentTempC.toFixed(1)}°C` : '--'}
                        </span>
                      </div>
                      <div className={`text-[9.5px] truncate mt-0.5 ${muted}`}>
                        {spec.driver} · {spec.coldChainClass}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Vehicle Header Card */}
            <div
              className={`p-3 rounded-xl border ${cardBg}`}
              data-testid="vehicle-manifest-inspector"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: selectedSpec.routeColor }}
                    />
                    <h2
                      className="font-mono-tech text-sm font-extrabold text-[#F8FAFC]"
                      data-testid="inspector-vehicle-plate"
                    >
                      {selectedSpec.plate}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0F2942] text-[#7DD3FC] border border-[#38BDF8]/40">
                      {selectedSpec.coldChainClass !== 'AMBIENT' && (
                        <SnowflakeIcon className="w-2.5 h-2.5" />
                      )}
                      {selectedSpec.coldChainClass}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-1 ${muted}`}>
                    {selectedSpec.model} · {t.driverLabel}:{' '}
                    <strong className="text-[#E2E8F0]">{selectedSpec.driver}</strong>
                  </p>
                </div>

                {selectedLive.compressorFault && (
                  <button
                    type="button"
                    onClick={() => onRepairCompressor(selectedSpec.id)}
                    data-testid={`repair-btn-${selectedSpec.id}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold cursor-pointer shrink-0"
                  >
                    <WrenchIcon className="w-3 h-3" />
                    {t.repairCompressor}
                  </button>
                )}
              </div>

              <div className={`grid grid-cols-3 gap-2 mt-2.5 pt-2.5 border-t font-mono-tech text-xs ${divider}`}>
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>Speed</div>
                  <div className="font-bold text-[#F8FAFC]">
                    {selectedLive.speedKmh.toFixed(0)} km/h
                  </div>
                </div>
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>{t.etaNext}</div>
                  <div className="font-bold text-[#38BDF8]">
                    {selectedLive.nextStopEtaMin !== null
                      ? `${selectedLive.nextStopEtaMin.toFixed(0)} min`
                      : '--'}
                  </div>
                </div>
                <div>
                  <div className={`text-[10px] font-sans ${muted}`}>{t.distCol}</div>
                  <div className="font-bold text-[#F8FAFC]">
                    {selectedRoute.totalDistanceKm.toFixed(1)} km
                  </div>
                </div>
              </div>

              {/* Active Geofence Status */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className={`text-[10px] font-semibold ${muted}`}>
                  {selectedLive.activeGeofenceIds.length > 0
                    ? `${t.geofenceInside}:`
                    : t.geofenceCorridor}
                </span>
                {selectedLive.activeGeofenceIds.map((gid) => (
                  <span
                    key={gid}
                    className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0A262A] text-[#5EEAD4] border border-[#14B8A6]/40"
                  >
                    {gid}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Cold-Chain Thermal Chart (Lazy-Loaded) */}
            <Suspense
              fallback={
                <div className={`p-3 rounded-xl border h-[160px] flex items-center justify-center text-xs ${cardBg} ${muted}`}>
                  Loading thermal telemetry...
                </div>
              }
            >
              <ThermalChart
                coldChainClass={selectedSpec.coldChainClass}
                samples={selectedLive.thermalHistory}
                currentTempC={selectedLive.currentTempC}
                compressorFault={selectedLive.compressorFault}
                nightMap={true}
                t={t}
              />
            </Suspense>

            {/* Dispatcher Manual Override vs CVRP Optimal Comparison Banner */}
            {selectedOverride && (
              <div
                data-testid="manual-override-banner"
                className="p-2.5 rounded-xl border text-xs bg-[#2C1E0B] border-[#B45309] text-[#FEF3C7]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] font-extrabold uppercase tracking-wider">
                    {t.manualOverrideBadge}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRestoreOptimal(selectedSpec.id)}
                    data-testid="restore-optimal-btn"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold cursor-pointer"
                  >
                    <RotateCcwIcon className="w-2.5 h-2.5" />
                    {t.restoreOptimal}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2 font-mono-tech text-[11px]">
                  <div>
                    <div className="text-[9.5px] opacity-75 font-sans">
                      {t.manualOverrideLabel}
                    </div>
                    <div className="font-extrabold" data-testid="manual-override-km">
                      {selectedOverride.manualDistanceKm.toFixed(1)} km
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] opacity-75 font-sans">
                      {t.cvrpOptimalLabel}
                    </div>
                    <div className="font-extrabold text-[#2DD4BF]" data-testid="cvrp-optimal-km">
                      {selectedOverride.optimalDistanceKm.toFixed(1)} km
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] opacity-75 font-sans">Delta</div>
                    <div
                      data-testid="manual-override-delta"
                      className={`font-extrabold ${
                        selectedOverride.deltaKm > 0
                          ? 'text-[#F87171]'
                          : 'text-[#2DD4BF]'
                      }`}
                    >
                      {selectedOverride.deltaKm >= 0 ? '+' : ''}
                      {selectedOverride.deltaKm.toFixed(1)} km
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Ordered Stop Manifest with Manual Up/Down Override */}
            <div className={`rounded-xl border overflow-hidden ${cardBg}`}>
              <div className={`px-3 py-2 border-b flex items-center justify-between ${divider}`}>
                <span className="text-[11px] font-bold text-[#E2E8F0]">{t.stopManifest}</span>
                <span className="font-mono-tech text-[10px] font-bold text-[#2DD4BF]">
                  {selectedLive.completedStopIds.length}/{selectedRoute.stops.length}
                </span>
              </div>
              <div className="divide-y divide-[#1E3A5F]" data-testid="stop-manifest-list">
                {selectedRoute.stops.map((stop, idx) => {
                  const eta = selectedRoute.etaEntries[idx];
                  const isDone = selectedLive.completedStopIds.includes(stop.id);
                  const isServicing = selectedLive.servicingStopId === stop.id;
                  const isRush = stop.priority === 'RUSH';
                  const canMoveUp = idx > 0;
                  const canMoveDown = idx < selectedRoute.stops.length - 1;

                  return (
                    <div
                      key={stop.id}
                      data-testid={`manifest-stop-row-${idx}`}
                      data-stop-id={stop.id}
                      className="p-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-mono-tech text-[10px] font-extrabold shrink-0 mt-0.5 ${
                              isRush
                                ? 'bg-[#DC2626] text-white'
                                : isDone
                                  ? 'bg-[#0D9488] text-white'
                                  : 'bg-[#0284C7] text-white'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold leading-snug truncate text-[#F8FAFC]">
                              {lang === 'vi' ? stop.customerNameVi : stop.customerName}
                            </div>
                            <div className={`text-[10px] truncate ${muted}`}>
                              {stop.code} · {stop.district} · {stop.weightKg} kg / {stop.volumeM3} m3
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <div className="inline-flex items-center rounded border border-[#1E3A5F] overflow-hidden">
                            <button
                              type="button"
                              disabled={!canMoveUp}
                              onClick={() => onReorderStop(selectedSpec.id, idx, idx - 1)}
                              data-testid={`move-stop-up-${idx}`}
                              aria-label={t.moveStopUp}
                              title={t.moveStopUp}
                              className={`p-1 transition-colors ${
                                canMoveUp
                                  ? 'hover:bg-[#1E3A5F] cursor-pointer text-[#CBD5E1]'
                                  : 'opacity-30 cursor-not-allowed text-[#64748B]'
                              }`}
                            >
                              <ArrowUpIcon className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={!canMoveDown}
                              onClick={() => onReorderStop(selectedSpec.id, idx, idx + 1)}
                              data-testid={`move-stop-down-${idx}`}
                              aria-label={t.moveStopDown}
                              title={t.moveStopDown}
                              className={`p-1 border-l border-[#1E3A5F] transition-colors ${
                                canMoveDown
                                  ? 'hover:bg-[#1E3A5F] cursor-pointer text-[#CBD5E1]'
                                  : 'opacity-30 cursor-not-allowed text-[#64748B]'
                              }`}
                            >
                              <ArrowDownIcon className="w-3 h-3" />
                            </button>
                          </div>

                          <span
                            className={`font-mono-tech text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                              isRush
                                ? 'bg-[#3B1219] border-[#EF4444]/60 text-[#FCA5A5]'
                                : isDone
                                  ? 'bg-[#0A262A] border-[#14B8A6]/50 text-[#5EEAD4]'
                                  : isServicing
                                    ? 'bg-[#422006] border-[#F59E0B]/50 text-[#FDE68A]'
                                    : eta?.onTime
                                      ? 'bg-[#0F2942] border-[#38BDF8]/40 text-[#7DD3FC]'
                                      : 'bg-[#3B1219] border-[#EF4444]/60 text-[#FCA5A5]'
                            }`}
                          >
                            {isRush
                              ? t.rushBadge
                              : isDone
                                ? t.doneBadge
                                : isServicing
                                  ? t.servicingBadge
                                  : eta?.onTime
                                    ? t.onTimeBadge
                                    : t.lateBadge}
                          </span>
                        </div>
                      </div>

                      <div className={`flex items-center justify-between text-[10px] font-mono-tech mt-1.5 pl-7 ${muted}`}>
                        <span>
                          {t.windowLabel}: {formatMinutesAsClock(stop.timeWindowStartMin)}–
                          {formatMinutesAsClock(stop.timeWindowEndMin)}
                        </span>
                        <span className="font-semibold text-[#E2E8F0]">
                          {t.etaLabel}: {eta ? formatMinutesAsClock(eta.arrivalMin) : '--:--'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 3: LIVE COLD-CHAIN THERMAL EXCURSION LAB ================= */}
        {activeTab === 'thermal' && (
          <Suspense
            fallback={
              <div className={`p-4 rounded-xl border h-[260px] flex items-center justify-center text-xs ${cardBg} ${muted}`}>
                Loading Cold-Chain Thermal Lab...
              </div>
            }
          >
            <ColdChainThermalPanel
              lang={lang}
              nightMap={nightMap || true}
              selectedVehiclePlate={selectedSpec.plate}
              selectedVehiclePosition={selectedLive?.position ?? state.depot.position}
              onSyncFleetFault={onSyncFleetFault}
              onEmergencyColdDepotReroute={(depot, profileCode, rescuedUsd) => {
                onEmergencyColdDepotReroute?.(
                  depot.name,
                  depot.code,
                  depot.etaMin,
                  profileCode,
                  rescuedUsd,
                );
              }}
            />
          </Suspense>
        )}

        {/* ================= TAB 4: EV ELECTRIFICATION, ESG & EXPORTS ================= */}
        {activeTab === 'carbon' && (
          <>
            <Suspense
              fallback={
                <div className={`p-4 rounded-xl border h-[260px] flex items-center justify-center text-xs ${cardBg} ${muted}`}>
                  Loading EV Fleet Electrification Lab...
                </div>
              }
            >
              <EvCarbonTradeoffLab
                lang={lang}
                nightMap={nightMap || true}
                activeCvrpTotalKm={state.optimizedSolution.totalDistanceKm}
                activeVehicleCount={state.optimizedSolution.activeVehicleCount}
              />
            </Suspense>

            <div className={`p-3 rounded-xl border ${cardBg}`}>
              <h2 className="text-xs font-extrabold flex items-center gap-1.5 mb-2.5 text-[#F8FAFC]">
                <LeafIcon className="w-4 h-4 text-[#2DD4BF]" />
                <span>{t.esgScorecard}</span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <div className={`p-2 rounded-lg border ${divider} bg-[#081326]`}>
                  <div className={`text-[10px] ${muted}`}>{t.onTimeSla}</div>
                  <div className="font-mono-tech text-base font-extrabold text-[#2DD4BF]">
                    {activeSolution.onTimePct.toFixed(1)}%
                  </div>
                </div>
                <div className={`p-2 rounded-lg border ${divider} bg-[#081326]`}>
                  <div className={`text-[10px] ${muted}`}>{t.coldChainCompliance}</div>
                  <div
                    className={`font-mono-tech text-base font-extrabold ${
                      coldCompliancePct < 100 ? 'text-[#F87171]' : 'text-[#2DD4BF]'
                    }`}
                  >
                    {coldCompliancePct.toFixed(0)}%
                  </div>
                </div>
                <div className={`p-2 rounded-lg border ${divider} bg-[#081326]`}>
                  <div className={`text-[10px] ${muted}`}>{t.totalDieselBurn}</div>
                  <div className="font-mono-tech text-base font-extrabold text-[#F8FAFC]">
                    {activeSolution.totalFuelLiters.toFixed(1)} L
                  </div>
                </div>
                <div className={`p-2 rounded-lg border ${divider} bg-[#081326]`}>
                  <div className={`text-[10px] ${muted}`}>{t.carbonIntensity}</div>
                  <div className="font-mono-tech text-base font-extrabold text-[#38BDF8]">
                    {carbonIntensityGPerTonKm.toFixed(1)} g/t·km
                  </div>
                </div>
              </div>
            </div>

            {/* Annualized Fleet ROI Card */}
            <div className="p-3 rounded-xl border bg-[#0A262A] border-[#14B8A6]/45">
              <div className="text-[11px] font-bold text-[#5EEAD4]">
                {t.annualizedSavings}
              </div>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div>
                  <div className="font-mono-tech text-lg font-extrabold text-[#2DD4BF]">
                    ${annualUsdSaved.toLocaleString()}
                  </div>
                  <div className={`text-[10px] ${muted}`}>OpEx + Fuel / Yr</div>
                </div>
                <div>
                  <div className="font-mono-tech text-lg font-extrabold text-[#2DD4BF]">
                    {annualTonsCo2Saved.toFixed(1)} t
                  </div>
                  <div className={`text-[10px] ${muted}`}>CO2e Avoided / Yr</div>
                </div>
              </div>
              <p className={`text-[10px] mt-1.5 ${muted}`}>{t.annualizedNote}</p>
            </div>

            {/* Export Controls (RFC 7946 GeoJSON + UTF-8 BOM CSV + ERP JSON + A4 Manifest) */}
            <div className={`p-3 rounded-xl border space-y-2 ${cardBg}`}>
              <div className="text-[11px] font-bold text-[#E2E8F0]">{t.exportControls}</div>

              <button
                type="button"
                onClick={onExportGeoJson}
                data-testid="panel-export-geojson-btn"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border bg-[#081326] border-[#38BDF8]/50 hover:border-[#38BDF8] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#7DD3FC]">
                    {lang === 'vi' ? 'Xuất RFC 7946 GeoJSON' : 'Export RFC 7946 GeoJSON'}
                  </div>
                  <div className={`text-[10px] ${muted}`}>
                    {lang === 'vi'
                      ? 'Tuyến CVRP, ranh giới ngập & hành lang drone 3D'
                      : 'CVRP routes, flood zones, geofences & 3D drone corridors'}
                  </div>
                </div>
                <FileCodeIcon className="w-4 h-4 text-[#38BDF8]" />
              </button>

              <button
                type="button"
                onClick={onExportCsv}
                data-testid="panel-export-csv-btn"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border bg-[#081326] border-[#1E3A5F] hover:border-[#2DD4BF] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#F8FAFC]">{t.exportCsv}</div>
                  <div className={`text-[10px] ${muted}`}>{t.csvDesc}</div>
                </div>
                <DownloadIcon className="w-4 h-4 text-[#2DD4BF]" />
              </button>

              <button
                type="button"
                onClick={onExportJson}
                data-testid="panel-export-json-btn"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border bg-[#081326] border-[#1E3A5F] hover:border-[#38BDF8] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#F8FAFC]">{t.exportJson}</div>
                  <div className={`text-[10px] ${muted}`}>{t.jsonDesc}</div>
                </div>
                <FileCodeIcon className="w-4 h-4 text-[#38BDF8]" />
              </button>

              <button
                type="button"
                onClick={onOpenPrintPreview}
                data-testid="panel-print-a4-btn"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold">{t.printManifest}</div>
                  <div className="text-[10px] text-[#CCFBF1]">{t.a4Desc}</div>
                </div>
                <PrinterIcon className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Live Geofence Entry/Exit Event Stream */}
            <div className={`p-3 rounded-xl border ${cardBg}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-bold flex items-center gap-1.5 text-[#E2E8F0]">
                  <RadarIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{t.geofenceLiveStream}</span>
                </div>
                <span className="font-mono-tech text-[10px] font-bold text-[#38BDF8]">
                  {displayGeofenceLog.length}
                </span>
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto fp-scroll">
                {displayGeofenceLog.length === 0 ? (
                  <div className={`text-[10px] ${muted}`}>{t.noGeofenceEvents}</div>
                ) : (
                  displayGeofenceLog.slice(0, 12).map((evt) => (
                    <div
                      key={evt.id}
                      className={`flex items-center justify-between gap-2 text-[10px] pb-1 border-b last:border-b-0 ${divider}`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-mono-tech text-[9px] font-bold px-1 py-0.5 rounded shrink-0 ${
                            evt.eventType === 'ENTER'
                              ? 'bg-[#0A262A] text-[#5EEAD4] border border-[#14B8A6]/40'
                              : 'bg-[#422006] text-[#FDE68A] border border-[#F59E0B]/40'
                          }`}
                        >
                          {evt.eventType === 'ENTER' ? t.eventEnter : t.eventExit}
                        </span>
                        <span className="font-mono-tech font-bold truncate text-[#F8FAFC]">
                          {evt.vehiclePlate}
                        </span>
                        <span className={`font-mono-tech truncate ${muted}`}>
                          {evt.geofenceCode}
                        </span>
                      </div>
                      <span className={`font-mono-tech shrink-0 ${muted}`}>
                        {formatMinutesAsClock(state.dispatchStartMin + evt.simTimeSec / 60)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Live Dispatch Audit Log */}
            <div className={`p-3 rounded-xl border ${cardBg}`}>
              <div className="text-[11px] font-bold mb-2 text-[#E2E8F0]">{t.dispatchAuditLog}</div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto fp-scroll">
                {state.eventLog.map((evt) => (
                  <div
                    key={evt.id}
                    className={`text-[10px] pb-1.5 border-b last:border-b-0 ${divider}`}
                  >
                    <span className="font-mono-tech font-bold text-[#2DD4BF] mr-1.5">
                      {formatMinutesAsClock(state.dispatchStartMin + evt.simTimeSec / 60)}
                    </span>
                    <span className={muted}>
                      {lang === 'vi' ? evt.messageVi : evt.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RightControlPanel;
