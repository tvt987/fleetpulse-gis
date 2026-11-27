import React, { useState } from 'react';
import type {
  ColdChainClass,
  FleetSimulationState,
  LanguageCode,
  VehicleStatus,
  VehicleTelemetryState,
} from '../engines/types';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import type { Translations } from '../i18n/translations';
import {
  AlertTriangleIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  ThermometerIcon,
  TruckIcon,
  WrenchIcon,
  ZapIcon,
} from './Icons';

interface FleetRosterPanelProps {
  state: FleetSimulationState;
  displayVehicles?: Readonly<Record<string, VehicleTelemetryState>>;
  t: Translations;
  lang: LanguageCode;
  nightMap: boolean;
  selectedVehicleId: string | null;
  onSelectVehicle: (vehicleId: string) => void;
  onToggleCongestion: () => void;
  onInjectFault: () => void;
  onInjectRushOrder: () => void;
  onResetShift: () => void;
  onAckAlert: (alertId: string) => void;
  onRepairCompressor: (vehicleId: string) => void;
}

export const FleetRosterPanel: React.FC<FleetRosterPanelProps> = ({
  state,
  displayVehicles,
  t,
  lang,
  nightMap,
  selectedVehicleId,
  onSelectVehicle,
  onToggleCongestion,
  onInjectFault,
  onInjectRushOrder,
  onResetShift,
  onAckAlert,
  onRepairCompressor,
}) => {
  const [classFilter, setClassFilter] = useState<'ALL' | ColdChainClass>('ALL');
  const effectiveVehicles = displayVehicles ?? state.vehicles;

  const activeSolution = getActiveSolution(state);
  const routeMap = new Map(activeSolution.routes.map((r) => [r.vehicleId, r]));
  const thuThiemActive = state.incidents.some(
    (i) => i.id === 'INC-THUTHIEM' && i.active,
  );
  const activeAlerts = state.alerts.filter((a) => !a.acknowledged);

  const filteredSpecs =
    classFilter === 'ALL'
      ? state.vehicleSpecs
      : state.vehicleSpecs.filter((v) => v.coldChainClass === classFilter);

  const panelBg = nightMap
    ? 'bg-[#0F172A] border-[#1E293B] text-[#F8FAFC]'
    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A]';
  const cardBg = nightMap
    ? 'bg-[#162234] border-[#26354C]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';
  const divider = nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]';

  const statusMeta = (status: VehicleStatus) => {
    switch (status) {
      case 'BREACH':
        return {
          label: t.statusBreach,
          badge: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
          dot: 'bg-[#DC2626] animate-pulse',
        };
      case 'DELAYED':
        return {
          label: t.statusDelayed,
          badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
          dot: 'bg-[#D97706]',
        };
      case 'SERVICING':
        return {
          label: t.statusServicing,
          badge: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
          dot: 'bg-[#0D9488]',
        };
      case 'COMPLETED':
        return {
          label: t.statusCompleted,
          badge: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
          dot: 'bg-[#64748B]',
        };
      default:
        return {
          label: t.statusEnRoute,
          badge: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
          dot: 'bg-[#1D4ED8]',
        };
    }
  };

  return (
    <div className={`h-full flex flex-col overflow-hidden ${panelBg}`}>
      {/* Incident & Dispatch Injection Deck */}
      <section className={`p-3 border-b shrink-0 ${divider}`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <ZapIcon className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{t.incidentDeck}</span>
          </h2>
          <button
            type="button"
            onClick={onResetShift}
            data-testid="reset-shift-btn"
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition-colors cursor-pointer ${
              nightMap
                ? 'border-[#334155] text-[#CBD5E1] hover:bg-[#1E293B]'
                : 'border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]'
            }`}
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
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
              thuThiemActive
                ? 'bg-[#D97706] border-[#B45309] text-white'
                : nightMap
                  ? 'bg-[#1E293B] border-[#334155] text-[#FDE68A] hover:border-[#D97706]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] hover:bg-[#FEF3C7]'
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
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                nightMap
                  ? 'bg-[#2C1418] border-[#7F1D1D] text-[#FCA5A5] hover:border-[#DC2626]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]'
              }`}
            >
              <ThermometerIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.injectFault}</span>
            </button>

            <button
              type="button"
              onClick={onInjectRushOrder}
              disabled={state.rushOrderInjected}
              data-testid="inject-rush-btn"
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg border text-[11px] font-semibold transition-all ${
                state.rushOrderInjected
                  ? 'opacity-60 cursor-not-allowed bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                  : nightMap
                    ? 'bg-[#172554] border-[#1E40AF] text-[#93C5FD] hover:border-[#3B82F6] cursor-pointer'
                    : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer'
              }`}
            >
              <ZapIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {state.rushOrderInjected ? t.rushInserted : t.injectRush}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Cold-Chain & Incident Alerts */}
      <section className={`p-3 border-b shrink-0 ${divider}`} data-testid="alerts-feed">
        <div className="flex items-center justify-between mb-1.5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <ThermometerIcon className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>{t.activeAlerts}</span>
          </h2>
          <span
            className={`font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              activeAlerts.length > 0
                ? 'bg-[#DC2626] text-white'
                : 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
            }`}
            data-testid="active-alerts-count"
          >
            {activeAlerts.length}
          </span>
        </div>

        {activeAlerts.length === 0 ? (
          <div
            className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-[11px] ${
              nightMap
                ? 'bg-[#0C2625] border-[#134E4A] text-[#5EEAD4]'
                : 'bg-[#F0FDFA] border-[#CCFBF1] text-[#0F766E]'
            }`}
          >
            <ShieldCheckIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t.noActiveAlerts}</span>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto fp-scroll pr-0.5">
            {activeAlerts.map((alert) => {
              const isCrit = alert.severity === 'CRITICAL';
              const isWarn = alert.severity === 'WARNING';
              const liveV = state.vehicles[alert.vehicleId];
              return (
                <div
                  key={alert.id}
                  data-testid={`alert-item-${alert.kind}`}
                  className={`p-2 rounded-lg border text-[11px] ${
                    isCrit
                      ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
                      : isWarn
                        ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
                        : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold leading-snug">
                      {lang === 'vi' ? alert.titleVi : alert.title}
                    </div>
                    <button
                      type="button"
                      onClick={() => onAckAlert(alert.id)}
                      className="text-[10px] font-bold underline opacity-80 hover:opacity-100 shrink-0 cursor-pointer"
                    >
                      {t.acknowledge}
                    </button>
                  </div>
                  <p className="text-[10px] opacity-90 mt-0.5 leading-snug">
                    {lang === 'vi' ? alert.detailVi : alert.detail}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {liveV && (
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(alert.vehicleId)}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-[#0F172A] border border-black/10 hover:bg-white cursor-pointer"
                      >
                        {t.focusTruck}
                      </button>
                    )}
                    {liveV?.compressorFault && (
                      <button
                        type="button"
                        onClick={() => onRepairCompressor(alert.vehicleId)}
                        data-testid={`repair-btn-${alert.vehicleId}`}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0D9488] text-white hover:bg-[#0F766E] cursor-pointer"
                      >
                        <WrenchIcon className="w-2.5 h-2.5" />
                        {t.repairCompressor}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Fleet Roster Header & Class Filter Chips */}
      <div className={`px-3 pt-2.5 pb-2 border-b shrink-0 ${divider}`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <TruckIcon className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>{t.fleetRoster}</span>
          </h2>
          <span className={`font-mono-tech text-[11px] font-semibold ${muted}`}>
            {filteredSpecs.length}/{state.vehicleSpecs.length}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1">
          {(
            [
              ['ALL', t.allClasses],
              ['FROZEN', '-18°C'],
              ['CHILLED', '+4°C'],
              ['AMBIENT', 'Dry'],
            ] as const
          ).map(([key, label]) => {
            const active = classFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setClassFilter(key)}
                className={`py-1 px-1 rounded text-[10px] font-bold transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                    : nightMap
                      ? 'bg-[#162234] border-[#26354C] text-[#CBD5E1] hover:border-[#475569]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Fleet Roster Cards */}
      <div className="flex-1 overflow-y-auto fp-scroll p-2.5 space-y-2">
        {filteredSpecs.map((spec) => {
          const live = effectiveVehicles[spec.id] ?? state.vehicles[spec.id];
          const route = routeMap.get(spec.id);
          if (!live || !route) return null;

          const isSelected = selectedVehicleId === spec.id;
          const st = statusMeta(live.status);
          const tempColor =
            live.thermalStatus === 'BREACH'
              ? 'bg-[#DC2626] text-white'
              : live.thermalStatus === 'WARNING'
                ? 'bg-[#D97706] text-white'
                : spec.coldChainClass === 'FROZEN'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                  : spec.coldChainClass === 'CHILLED'
                    ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
                    : nightMap
                      ? 'bg-[#1E293B] text-[#CBD5E1] border border-[#334155]'
                      : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]';

          return (
            <button
              key={spec.id}
              type="button"
              onClick={() => onSelectVehicle(spec.id)}
              data-testid={`vehicle-card-${spec.id}`}
              className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? nightMap
                    ? 'bg-[#172A45] border-[#0D9488] ring-2 ring-[#0D9488]/30'
                    : 'bg-[#FFFFFF] border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20 shadow-sm'
                  : `${cardBg} hover:border-[#94A3B8]`
              }`}
            >
              {/* Row 1: Plate + Status + Temp */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: spec.routeColor }}
                  />
                  <span className="font-mono-tech text-xs font-bold truncate">
                    {spec.plate}
                  </span>
                </div>
                <span
                  className={`font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 inline-flex items-center gap-1 ${tempColor}`}
                  data-testid={`vehicle-temp-${spec.id}`}
                >
                  {spec.coldChainClass !== 'AMBIENT' && (
                    <SnowflakeIcon className="w-2.5 h-2.5" />
                  )}
                  {live.currentTempC.toFixed(1)}°C
                </span>
              </div>

              {/* Row 2: Driver + Live Status Pill */}
              <div className="flex items-center justify-between gap-2 mt-1">
                <span className={`text-[11px] truncate ${muted}`}>
                  {spec.driver} · <span className="font-mono-tech">{live.speedKmh.toFixed(0)} km/h</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${st.badge}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
              </div>

              {/* Row 3: Weight & Volume Utilization Bars */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <div className={`flex justify-between text-[10px] mb-0.5 ${muted}`}>
                    <span>{t.weightLoad}</span>
                    <span className="font-mono-tech font-semibold">
                      {route.weightUtilizationPct.toFixed(0)}%
                    </span>
                  </div>
                  <div
                    className={`h-1.5 rounded-full overflow-hidden ${
                      nightMap ? 'bg-[#0B1220]' : 'bg-[#E2E8F0]'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, route.weightUtilizationPct)}%`,
                        backgroundColor:
                          route.weightUtilizationPct > 92 ? '#D97706' : '#1D4ED8',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className={`flex justify-between text-[10px] mb-0.5 ${muted}`}>
                    <span>{t.volumeLoad}</span>
                    <span className="font-mono-tech font-semibold">
                      {route.volumeUtilizationPct.toFixed(0)}%
                    </span>
                  </div>
                  <div
                    className={`h-1.5 rounded-full overflow-hidden ${
                      nightMap ? 'bg-[#0B1220]' : 'bg-[#E2E8F0]'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, route.volumeUtilizationPct)}%`,
                        backgroundColor: '#0D9488',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Row 4: Route Progress Footer */}
              <div className={`flex items-center justify-between text-[10px] mt-2 pt-1.5 border-t ${divider}`}>
                <span className={muted}>
                  {t.stopsProgress}:{' '}
                  <strong className="font-mono-tech text-current">
                    {live.completedStopIds.length}/{route.stops.length}
                  </strong>
                </span>
                <span className="font-mono-tech font-semibold">
                  {route.totalDistanceKm.toFixed(1)} km
                </span>
                {live.doorOpen && (
                  <span className="font-mono-tech text-[9px] font-bold px-1 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                    {t.doorOpenTag}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
