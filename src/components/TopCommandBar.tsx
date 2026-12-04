import React from 'react';
import { formatMinutesAsClock } from '../engines/dispatchExportEngine';
import type {
  ActiveRouteView,
  FleetSimulationState,
  LanguageCode,
} from '../engines/types';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import type { Translations } from '../i18n/translations';
import {
  BrandRouteIcon,
  DownloadIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  PrinterIcon,
  RouteOptimizeIcon,
  SunIcon,
} from './Icons';

interface TopCommandBarProps {
  state: FleetSimulationState;
  t: Translations;
  lang: LanguageCode;
  nightMap: boolean;
  onToggleLang: () => void;
  onToggleNightMap: () => void;
  onOptimizeRoutes: () => void;
  onToggleRun: () => void;
  onCycleSpeed: () => void;
  onExportCsv: () => void;
  onOpenPrintPreview: () => void;
  shortcutsOpen: boolean;
  onToggleShortcuts: () => void;
}

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  state,
  t,
  lang,
  nightMap,
  onToggleLang,
  onToggleNightMap,
  onOptimizeRoutes,
  onToggleRun,
  onCycleSpeed,
  onExportCsv,
  onOpenPrintPreview,
  shortcutsOpen,
  onToggleShortcuts,
}) => {
  const activeSolution = getActiveSolution(state);
  const simClockMin = state.dispatchStartMin + state.simTimeSec / 60;
  const simClockStr = formatMinutesAsClock(simClockMin);
  const simSecRem = String(Math.floor(state.simTimeSec % 60)).padStart(2, '0');

  const breachCount = Object.values(state.vehicles).filter(
    (v) => v.thermalStatus === 'BREACH',
  ).length;
  const isOptimized: boolean = (state.activeRouteView as ActiveRouteView) === 'OPTIMIZED';

  const headerBg = nightMap
    ? 'bg-[#0F172A] border-[#1E293B] text-[#F8FAFC]'
    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A]';
  const subtlePill = nightMap
    ? 'bg-[#1E293B] border-[#334155] text-[#CBD5E1]'
    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155]';
  const mutedText = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';

  return (
    <header
      className={`no-print h-14 shrink-0 border-b px-3 lg:px-4 flex items-center justify-between gap-2 z-30 transition-colors ${headerBg}`}
    >
      {/* Left Brand + Live Clock */}
      <div className="flex items-center gap-2.5 shrink-0">
        <BrandRouteIcon className="w-8 h-8 shrink-0" />
        <div className="leading-tight shrink-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-[15px] font-extrabold tracking-tight whitespace-nowrap">
              {t.brandTitle}
            </h1>
            <span
              className={`hidden md:inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border whitespace-nowrap ${
                state.running
                  ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
              }`}
              data-testid="sim-status-pill"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  state.running ? 'bg-[#0D9488] animate-pulse' : 'bg-[#D97706]'
                }`}
              />
              {state.running ? t.simLive : t.simPaused}
            </span>
          </div>
          <p className={`text-[10.5px] whitespace-nowrap hidden sm:block ${mutedText}`}>
            {t.corridorTag}
          </p>
        </div>

        {/* Live Telemetry Clock */}
        <div
          className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-mono-tech font-semibold whitespace-nowrap ${subtlePill}`}
          data-testid="sim-clock"
        >
          <span>
            {simClockStr}:{simSecRem}
          </span>
        </div>
      </div>

      {/* Center Live KPI Strip (Desktop) */}
      <div className="hidden xl:flex items-center gap-1.5 min-w-0">
        <div className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 whitespace-nowrap ${subtlePill}`}>
          <span className={`text-[10px] uppercase tracking-wide font-semibold ${mutedText}`}>
            {t.activeFleet}
          </span>
          <span className="font-mono-tech text-xs font-bold text-[#1D4ED8]">
            {activeSolution.activeVehicleCount}/{state.vehicleSpecs.length}
          </span>
        </div>

        <div
          className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 whitespace-nowrap ${subtlePill}`}
          data-testid="topbar-distance-kpi"
        >
          <span className={`text-[10px] uppercase tracking-wide font-semibold ${mutedText}`}>
            {t.totalDistance}
          </span>
          <span className="font-mono-tech text-xs font-bold">
            {activeSolution.totalDistanceKm.toFixed(1)} km
          </span>
          {isOptimized && state.comparison.distanceSavedPct > 0 && (
            <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0D9488] text-white">
              -{state.comparison.distanceSavedPct.toFixed(1)}%
            </span>
          )}
        </div>

        <div
          className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 whitespace-nowrap ${
            breachCount > 0
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
              : subtlePill
          }`}
          data-testid="topbar-coldchain-kpi"
        >
          <span className="text-[10px] uppercase tracking-wide font-semibold opacity-80">
            {t.coldChainHealth}
          </span>
          <span
            className={`font-mono-tech text-xs font-bold ${
              breachCount > 0 ? 'text-[#DC2626]' : 'text-[#0D9488]'
            }`}
          >
            {breachCount > 0 ? t.breachCount(breachCount) : t.nominal}
          </span>
        </div>

        <div className={`hidden 2xl:flex px-2 py-1 rounded-lg border items-center gap-1.5 whitespace-nowrap ${subtlePill}`}>
          <span className={`text-[10px] uppercase tracking-wide font-semibold ${mutedText}`}>
            {t.co2Avoided}
          </span>
          <span className="font-mono-tech text-xs font-bold text-[#0D9488]">
            {isOptimized ? `${state.comparison.co2SavedKg.toFixed(1)} kg` : '0.0 kg'}
          </span>
        </div>
      </div>

      {/* Right Control Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Primary CTA: Optimize Fleet Routes */}
        <button
          type="button"
          onClick={onOptimizeRoutes}
          data-testid="optimize-routes-btn"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs ${
            isOptimized
              ? 'bg-[#0F766E] hover:bg-[#115E59] text-white ring-2 ring-[#0D9488]/30'
              : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
          }`}
        >
          <RouteOptimizeIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">
            {isOptimized ? t.optimizedActive : t.optimizeRoutes}
          </span>
          <span className="sm:hidden">{isOptimized ? 'CVRP' : 'Optimize'}</span>
        </button>

        {/* Sim Play / Pause + Speed */}
        <div className={`inline-flex items-center rounded-lg border overflow-hidden ${subtlePill}`}>
          <button
            type="button"
            onClick={onToggleRun}
            data-testid="toggle-sim-btn"
            aria-label={state.running ? t.pauseSim : t.playSim}
            title={state.running ? t.pauseSim : t.playSim}
            className="px-2 py-1.5 hover:bg-black/5 transition-colors cursor-pointer"
          >
            {state.running ? (
              <PauseIcon className="w-3.5 h-3.5 text-[#1D4ED8]" />
            ) : (
              <PlayIcon className="w-3.5 h-3.5 text-[#0D9488]" />
            )}
          </button>
          <button
            type="button"
            onClick={onCycleSpeed}
            data-testid="cycle-speed-btn"
            className={`px-2 py-1.5 border-l font-mono-tech text-[11px] font-bold hover:bg-black/5 transition-colors cursor-pointer ${
              nightMap ? 'border-[#334155]' : 'border-[#E2E8F0]'
            }`}
            title="Simulation speed"
          >
            {state.speedMultiplier}x
          </button>
        </div>

        {/* Export Buttons (Desktop/Tablet) */}
        <button
          type="button"
          onClick={onExportCsv}
          data-testid="topbar-export-csv-btn"
          title={t.exportCsv}
          className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer hover:border-[#0D9488] ${subtlePill}`}
        >
          <DownloadIcon className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.exportCsv}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPrintPreview}
          data-testid="topbar-print-a4-btn"
          title={t.printManifest}
          className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer hover:border-[#1D4ED8] ${subtlePill}`}
        >
          <PrinterIcon className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.printManifest}</span>
        </button>

        {/* Night Map Toggle */}
        <button
          type="button"
          onClick={onToggleNightMap}
          data-testid="toggle-night-map-btn"
          aria-label={nightMap ? t.daylightMap : t.nightMap}
          title={nightMap ? t.daylightMap : t.nightMap}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer hover:border-[#1D4ED8] ${subtlePill}`}
        >
          {nightMap ? (
            <SunIcon className="w-4 h-4 text-[#FBBF24]" />
          ) : (
            <MoonIcon className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {/* Studio Shortcuts Legend Trigger (?) */}
        <button
          type="button"
          onClick={onToggleShortcuts}
          data-testid="toggle-shortcuts-btn"
          aria-expanded={shortcutsOpen}
          aria-label={lang === 'vi' ? 'Bảng phím tắt Studio' : 'Studio keyboard shortcuts'}
          title={lang === 'vi' ? 'Phím tắt (?)' : 'Shortcuts (?)'}
          className={`hidden sm:inline-flex items-center justify-center px-2 py-1.5 rounded-lg border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
            shortcutsOpen
              ? 'border-[#0D9488] bg-[#0D9488]/15 text-[#0D9488]'
              : `${subtlePill} hover:border-[#0D9488]`
          }`}
        >
          ?
        </button>

        {/* EN / VI Toggle */}
        <button
          type="button"
          onClick={onToggleLang}
          data-testid="toggle-lang-btn"
          className={`px-2 py-1.5 rounded-lg border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer hover:border-[#0D9488] ${subtlePill}`}
          aria-label="Toggle language EN/VI"
        >
          {lang.toUpperCase()}
        </button>
      </div>
    </header>
  );
};
