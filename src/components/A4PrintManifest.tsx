import React, { useEffect, useMemo } from 'react';
import { buildA4ManifestData } from '../engines/dispatchExportEngine';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import type {
  A4DispatchManifest,
  FleetSimulationState,
  LanguageCode,
  VehicleTelemetryState,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import { BrandRouteIcon, PrinterIcon, XIcon } from './Icons';

interface A4PrintManifestProps {
  manifest?: A4DispatchManifest;
  simState?: FleetSimulationState;
  displayVehicles?: Readonly<Record<string, VehicleTelemetryState>>;
  t: Translations;
  lang: LanguageCode;
  isModalOpen: boolean;
  onCloseModal: () => void;
  onTriggerPrint: () => void;
}

const ManifestDocumentBody: React.FC<{
  manifest: A4DispatchManifest;
  t: Translations;
  lang: LanguageCode;
}> = ({ manifest, t, lang }) => (
  <div className="bg-white text-[#0F172A] p-6 space-y-5">
    {/* Executive A4 Header */}
    <div className="flex items-start justify-between border-b-2 border-[#0F172A] pb-3">
      <div className="flex items-center gap-3">
        <BrandRouteIcon className="w-9 h-9" />
        <div>
          <h1 className="text-lg font-extrabold tracking-tight">{t.brandTitle}</h1>
          <p className="text-xs text-[#475569]">{t.brandSubtitle}</p>
        </div>
      </div>
      <div className="text-right font-mono-tech text-[11px]">
        <div className="font-bold">
          {t.manifestDocId}: {manifest.documentId}
        </div>
        <div className="text-[#475569]">
          {t.manifestDepot}: {lang === 'vi' ? manifest.depot.nameVi : manifest.depot.name}
        </div>
        <div className="text-[#64748B]">{manifest.generatedAtIso.slice(0, 19).replace('T', ' ')} UTC</div>
      </div>
    </div>

    {/* Shift KPI Summary Bar */}
    <div className="grid grid-cols-4 gap-3 text-xs">
      <div className="p-2.5 rounded border border-[#CBD5E1]">
        <div className="text-[10px] uppercase text-[#64748B]">{t.totalDistance}</div>
        <div className="font-mono-tech text-sm font-extrabold">
          {manifest.totalDistanceKm.toFixed(1)} km
        </div>
        <div className="font-mono-tech text-[10px] text-[#0D9488] font-bold">
          -{manifest.distanceSavedPct.toFixed(1)}% vs FIFO
        </div>
      </div>
      <div className="p-2.5 rounded border border-[#CBD5E1]">
        <div className="text-[10px] uppercase text-[#64748B]">{t.stopsCol}</div>
        <div className="font-mono-tech text-sm font-extrabold">{manifest.totalStops}</div>
        <div className="font-mono-tech text-[10px] text-[#475569]">
          {manifest.sheets.length} Vehicles
        </div>
      </div>
      <div className="p-2.5 rounded border border-[#CBD5E1]">
        <div className="text-[10px] uppercase text-[#64748B]">{t.onTimeSla}</div>
        <div className="font-mono-tech text-sm font-extrabold text-[#0D9488]">
          {manifest.onTimePct.toFixed(1)}%
        </div>
        <div className="font-mono-tech text-[10px] text-[#475569]">CVRP Verified</div>
      </div>
      <div className="p-2.5 rounded border border-[#CBD5E1]">
        <div className="text-[10px] uppercase text-[#64748B]">{t.co2Avoided}</div>
        <div className="font-mono-tech text-sm font-extrabold text-[#0D9488]">
          {manifest.co2SavedKg.toFixed(1)} kg
        </div>
        <div className="font-mono-tech text-[10px] text-[#475569]">
          Save ${manifest.costSavedUsd.toFixed(0)}/shift
        </div>
      </div>
    </div>

    {/* Per-Vehicle A4 Dispatch Sheets */}
    <div className="space-y-4">
      {manifest.sheets.map((sheet) => (
        <div
          key={sheet.vehicleId}
          className="a4-page-break border border-[#CBD5E1] rounded-lg overflow-hidden"
        >
          <div className="bg-[#F8FAFC] px-3 py-2 border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono-tech font-extrabold text-sm">
                {sheet.plate}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#0F172A] text-white font-mono-tech text-[10px] font-bold">
                {sheet.coldChainClass} ({sheet.targetTempC.toFixed(1)}°C)
              </span>
              <span className="text-[#475569]">
                {sheet.driver} ({sheet.driverPhone})
              </span>
            </div>
            <div className="font-mono-tech text-[11px] font-semibold">
              {sheet.totalDistanceKm.toFixed(1)} km · {sheet.totalWeightKg}/{sheet.maxWeightKg} kg ·{' '}
              {sheet.totalVolumeM3}/{sheet.maxVolumeM3} m³
            </div>
          </div>

          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-white text-[10px] uppercase text-[#475569]">
                <th className="py-1.5 px-2 text-center w-8">#</th>
                <th className="py-1.5 px-2 text-left">Code</th>
                <th className="py-1.5 px-2 text-left">Customer & Cargo</th>
                <th className="py-1.5 px-2 text-right">Load</th>
                <th className="py-1.5 px-2 text-center">{t.windowLabel}</th>
                <th className="py-1.5 px-2 text-center">{t.etaLabel}</th>
                <th className="py-1.5 px-2 text-right">Leg km</th>
              </tr>
            </thead>
            <tbody>
              {sheet.rows.map((row) => (
                <tr key={row.stopCode} className="border-b border-[#E2E8F0] last:border-b-0">
                  <td className="py-1.5 px-2 text-center font-mono-tech font-bold">
                    {row.sequence}
                  </td>
                  <td className="py-1.5 px-2 font-mono-tech font-semibold">
                    {row.stopCode}
                  </td>
                  <td className="py-1.5 px-2">
                    <div className="font-semibold">
                      {lang === 'vi' ? row.customerNameVi : row.customerName}
                    </div>
                    <div className="text-[10px] text-[#64748B]">
                      {row.district} — {lang === 'vi' ? row.cargoSummaryVi : row.cargoSummary}
                    </div>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono-tech">
                    {row.weightKg}kg / {row.volumeM3}m³
                  </td>
                  <td className="py-1.5 px-2 text-center font-mono-tech">
                    {row.timeWindow}
                  </td>
                  <td className="py-1.5 px-2 text-center font-mono-tech font-bold">
                    {row.plannedArrival}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono-tech">
                    {row.legDistanceKm.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="px-3 py-2 bg-[#F8FAFC] border-t border-[#CBD5E1] grid grid-cols-3 gap-4 text-[10px] text-[#475569]">
            <div>{t.manifestSealCheck}: [ &nbsp;&nbsp; ] {sheet.currentTempC.toFixed(1)}°C</div>
            <div>{t.manifestDriverSign}: __________________</div>
            <div>{t.manifestDispatcherSign}: __________________</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const A4PrintManifest: React.FC<A4PrintManifestProps> = ({
  manifest: providedManifest,
  simState,
  displayVehicles,
  t,
  lang,
  isModalOpen,
  onCloseModal,
  onTriggerPrint,
}) => {
  useEffect(() => {
    if (!isModalOpen) return;
    window.dispatchEvent(
      new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: true } }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: false } }),
      );
    };
  }, [isModalOpen]);

  const manifest = useMemo(() => {
    if (providedManifest) return providedManifest;
    if (!simState) return null;
    const activeSol = getActiveSolution(simState);
    return buildA4ManifestData(
      activeSol,
      simState.comparison,
      simState.vehicleSpecs,
      displayVehicles ?? simState.vehicles,
    );
  }, [providedManifest, simState, displayVehicles]);

  if (!manifest) return null;

  return (
    <>
      {/* Dedicated Print-Only Layer (always rendered cleanly for @media print) */}
      <div className="print-only">
        <ManifestDocumentBody manifest={manifest} t={t} lang={lang} />
      </div>

      {/* Screen Preview Modal */}
      {isModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#0F172A]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          data-testid="a4-manifest-modal"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-[#CBD5E1] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-sm font-extrabold text-[#0F172A]">
                {t.manifestModalTitle}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTriggerPrint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                >
                  <PrinterIcon className="w-3.5 h-3.5" />
                  {t.printNow}
                </button>
                <button
                  type="button"
                  onClick={onCloseModal}
                  aria-label={t.closePreview}
                  className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto fp-scroll bg-[#EEF3F8] p-4">
              <div className="max-w-[794px] mx-auto shadow-md rounded-lg overflow-hidden border border-[#CBD5E1]">
                <ManifestDocumentBody manifest={manifest} t={t} lang={lang} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default A4PrintManifest;
