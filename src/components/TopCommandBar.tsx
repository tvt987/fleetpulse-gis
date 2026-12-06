import React from 'react';
import { formatMinutesAsClock } from '../engines/timeFormat';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import type { FleetApiMode } from '../engines/apiClient';
import type {
  ActiveRouteView,
  FleetSimulationState,
  LanguageCode,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import {
  BookOpenIcon,
  BrandRouteIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileCodeIcon,
  PauseIcon,
  PlayIcon,
  PrinterIcon,
  RouteOptimizeIcon,
} from './Icons';

interface TopCommandBarProps {
  state: FleetSimulationState;
  apiMode: FleetApiMode;
  t: Translations;
  lang: LanguageCode;
  rightCollapsed: boolean;
  onToggleRightDrawer: () => void;
  onToggleLang: () => void;
  onOptimizeRoutes: () => void;
  onToggleRun: () => void;
  onCycleSpeed: () => void;
  onExportGeoJson: () => void;
  onExportCsv: () => void;
  onOpenPrintPreview: () => void;
  shortcutsOpen: boolean;
  onToggleShortcuts: () => void;
  docsOpen: boolean;
  onOpenDocs: () => void;
  onPrefetchDocs?: () => void;
}

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  state,
  apiMode,
  t,
  lang,
  rightCollapsed,
  onToggleRightDrawer,
  onToggleLang,
  onOptimizeRoutes,
  onToggleRun,
  onCycleSpeed,
  onExportGeoJson,
  onExportCsv,
  onOpenPrintPreview,
  shortcutsOpen,
  onToggleShortcuts,
  docsOpen,
  onOpenDocs,
  onPrefetchDocs,
}) => {
  const activeSolution = getActiveSolution(state);
  const simClockMin = state.dispatchStartMin + state.simTimeSec / 60;
  const simClockStr = formatMinutesAsClock(simClockMin);
  const simSecRem = String(Math.floor(state.simTimeSec % 60)).padStart(2, '0');

  const breachCount = Object.values(state.vehicles).filter(
    (v) => v.thermalStatus === 'BREACH',
  ).length;
  const isOptimized: boolean = (state.activeRouteView as ActiveRouteView) === 'OPTIMIZED';

  return (
    <header
      data-testid="top-command-bar"
      className="no-print h-[50px] shrink-0 border-b border-[#1E3A5F] bg-[#071122] text-[#F8FAFC] px-2.5 lg:px-3.5 flex items-center justify-between gap-2 z-30"
    >
      {/* Left Brand + API Parity Pill + Mission Clock */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
        <BrandRouteIcon className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
        <div className="leading-tight shrink-0">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[12.5px] sm:text-sm font-extrabold tracking-tight whitespace-nowrap text-[#F8FAFC]">
              {t.brandTitle}
            </h1>
            <span
              data-testid="api-mode-badge"
              className={`hidden md:inline-flex items-center gap-1 text-[9.5px] font-mono-tech font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border whitespace-nowrap ${
                apiMode === 'live'
                  ? 'bg-[#064E3B] border-[#10B981]/60 text-[#6EE7B7]'
                  : 'bg-[#0F2942] border-[#38BDF8]/45 text-[#7DD3FC]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiMode === 'live' ? 'bg-[#34D399]' : 'bg-[#38BDF8]'
                }`}
              />
              {apiMode === 'live' ? 'LIVE API' : 'DETERMINISTIC TWIN'}
            </span>
          </div>
          <p className="text-[10px] text-[#94A3B8] whitespace-nowrap hidden sm:block">
            {t.corridorTag}
          </p>
        </div>

        <div
          className="hidden sm:flex items-center px-2 py-0.5 rounded border border-[#1E3A5F] bg-[#0B1B33] text-[11px] font-mono-tech font-bold text-[#E2E8F0] whitespace-nowrap"
          data-testid="sim-clock"
        >
          {simClockStr}:{simSecRem}
        </div>
      </div>

      {/* Center Compact Mission Telemetry KPIs (Desktop xl+) */}
      <div className="hidden xl:flex items-center gap-1 min-w-0">
        <div className="px-1.5 py-1 rounded-md border border-[#1E3A5F] bg-[#0B1B33] flex items-center gap-1 whitespace-nowrap">
          <span className="text-[9.5px] uppercase tracking-wider font-semibold text-[#94A3B8]">
            {t.activeFleet}
          </span>
          <span className="font-mono-tech text-[11px] font-extrabold text-[#38BDF8]">
            {activeSolution.activeVehicleCount}/{state.vehicleSpecs.length}
          </span>
        </div>

        <div
          className="px-1.5 py-1 rounded-md border border-[#1E3A5F] bg-[#0B1B33] flex items-center gap-1 whitespace-nowrap"
          data-testid="topbar-distance-kpi"
        >
          <span className="text-[9.5px] uppercase tracking-wider font-semibold text-[#94A3B8]">
            {t.totalDistance}
          </span>
          <span className="font-mono-tech text-[11px] font-extrabold text-[#F8FAFC]">
            {activeSolution.totalDistanceKm.toFixed(1)} km
          </span>
          {isOptimized && state.comparison.distanceSavedPct > 0 && (
            <span className="font-mono-tech text-[9.5px] font-extrabold px-1 py-0.5 rounded bg-[#0D9488] text-white">
              -{state.comparison.distanceSavedPct.toFixed(1)}%
            </span>
          )}
        </div>

        <div
          className={`px-1.5 py-1 rounded-md border flex items-center gap-1 whitespace-nowrap ${
            breachCount > 0
              ? 'bg-[#450A0A] border-[#EF4444]/70 text-[#FECACA]'
              : 'border-[#1E3A5F] bg-[#0B1B33]'
          }`}
          data-testid="topbar-coldchain-kpi"
        >
          <span className="text-[9.5px] uppercase tracking-wider font-semibold text-[#94A3B8]">
            {t.coldChainHealth}
          </span>
          <span
            className={`font-mono-tech text-[11px] font-extrabold ${
              breachCount > 0 ? 'text-[#F87171]' : 'text-[#34D399]'
            }`}
          >
            {breachCount > 0 ? t.breachCount(breachCount) : t.nominal}
          </span>
        </div>
      </div>

      {/* Right Control Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOptimizeRoutes}
          data-testid="optimize-routes-btn"
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            isOptimized
              ? 'bg-[#0F766E] hover:bg-[#115E59] text-white ring-1 ring-[#2DD4BF]/50'
              : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
          }`}
        >
          <RouteOptimizeIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">
            {isOptimized ? t.optimizedActive : t.optimizeRoutes}
          </span>
          <span className="sm:hidden">CVRP</span>
        </button>

        {/* Sim Play/Pause + Speed */}
        <div className="inline-flex items-center rounded-md border border-[#1E3A5F] bg-[#0B1B33] overflow-hidden">
          <button
            type="button"
            onClick={onToggleRun}
            data-testid="toggle-sim-btn"
            aria-label={state.running ? t.pauseSim : t.playSim}
            title={state.running ? t.pauseSim : t.playSim}
            className="px-2 py-1.5 hover:bg-[#162C4E] transition-colors cursor-pointer"
          >
            {state.running ? (
              <PauseIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
            ) : (
              <PlayIcon className="w-3.5 h-3.5 text-[#34D399]" />
            )}
          </button>
          <button
            type="button"
            onClick={onCycleSpeed}
            data-testid="cycle-speed-btn"
            className="px-1.5 py-1.5 border-l border-[#1E3A5F] font-mono-tech text-[10.5px] font-bold text-[#E2E8F0] hover:bg-[#162C4E] cursor-pointer"
            title="Simulation speed"
          >
            {state.speedMultiplier}x
          </button>
        </div>

        <button
          type="button"
          onClick={onExportGeoJson}
          data-testid="topbar-export-geojson-btn"
          title="RFC 7946 GeoJSON"
          className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#38BDF8] text-[10.5px] font-bold text-[#E2E8F0] cursor-pointer whitespace-nowrap"
        >
          <FileCodeIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span className="hidden 2xl:inline">GeoJSON</span>
        </button>

        <button
          type="button"
          onClick={onExportCsv}
          data-testid="topbar-export-csv-btn"
          title={t.exportCsv}
          className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#0D9488] text-[10.5px] font-bold text-[#E2E8F0] cursor-pointer whitespace-nowrap"
        >
          <DownloadIcon className="w-3.5 h-3.5 text-[#34D399]" />
          <span className="hidden 2xl:inline">{t.exportCsv}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPrintPreview}
          data-testid="topbar-print-a4-btn"
          title={t.printManifest}
          className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#38BDF8] text-[10.5px] font-bold text-[#E2E8F0] cursor-pointer whitespace-nowrap"
        >
          <PrinterIcon className="w-3.5 h-3.5 text-[#93C5FD]" />
          <span className="hidden 2xl:inline">A4</span>
        </button>

        <button
          type="button"
          onClick={onOpenDocs}
          onPointerEnter={onPrefetchDocs}
          onFocus={onPrefetchDocs}
          data-testid="project-docs-launcher"
          aria-expanded={docsOpen}
          title={
            lang === 'vi'
              ? 'Tài liệu dự án & Kiến trúc kỹ thuật'
              : 'Project engineering docs & architecture'
          }
          className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-1.5 rounded-md border text-[10.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            docsOpen
              ? 'border-[#38BDF8] bg-[#0EA5E9] text-[#04101F]'
              : 'border-[#38BDF8]/55 bg-[#0F2942] hover:bg-[#163B5E] text-[#E0F2FE]'
          }`}
        >
          <BookOpenIcon
            className={`w-3.5 h-3.5 shrink-0 ${
              docsOpen ? 'text-[#04101F]' : 'text-[#38BDF8]'
            }`}
          />
          <span className="hidden sm:inline">{lang === 'vi' ? 'Tài Liệu' : 'Docs'}</span>
          <span className="sm:hidden">Docs</span>
        </button>

        <button
          type="button"
          onClick={onToggleShortcuts}
          data-testid="toggle-shortcuts-btn"
          aria-expanded={shortcutsOpen}
          aria-label="Studio keyboard shortcuts"
          className={`hidden sm:inline-flex items-center justify-center px-2 py-1.5 rounded-md border font-mono-tech text-[10.5px] font-bold cursor-pointer ${
            shortcutsOpen
              ? 'border-[#0D9488] bg-[#0D9488]/25 text-[#5EEAD4]'
              : 'border-[#1E3A5F] bg-[#0B1B33] text-[#CBD5E1] hover:border-[#38BDF8]'
          }`}
        >
          ?
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          data-testid="toggle-lang-btn"
          className="px-2 py-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#0D9488] font-mono-tech text-[10.5px] font-bold text-[#F8FAFC] cursor-pointer"
          aria-label="Toggle language EN/VI"
        >
          {lang.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={onToggleRightDrawer}
          data-testid="toggle-drawer-btn"
          aria-label={rightCollapsed ? t.expandPanel : t.collapsePanel}
          title={rightCollapsed ? t.expandPanel : t.collapsePanel}
          className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#38BDF8] text-[#E2E8F0] cursor-pointer"
        >
          {rightCollapsed ? (
            <ChevronLeftIcon className="w-3.5 h-3.5" />
          ) : (
            <ChevronRightIcon className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </header>
  );
};
