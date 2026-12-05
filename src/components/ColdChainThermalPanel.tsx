import React, { useMemo, useState } from 'react';
import {
  THERMAL_CARGO_PROFILES,
  computeNewtonBreachTimeMin,
  simulateColdChainThermalExcursion,
  type NearestColdDepotMatch,
  type SpoilageRiskLevel,
  type ThermalCargoProfileId,
  type ThermalFaultMode,
} from '../engines/coldChainThermalEngine';
import type { LanguageCode, LatLng } from '../engines/types';
import {
  AlertTriangleIcon,
  NavigationAlertIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  ThermometerIcon,
} from './Icons';

export interface ColdChainThermalPanelProps {
  lang: LanguageCode;
  nightMap: boolean;
  selectedVehiclePlate: string;
  selectedVehiclePosition: LatLng;
  onEmergencyColdDepotReroute?: (
    depot: NearestColdDepotMatch,
    profileCode: string,
    rescuedUsd: number,
  ) => void;
  onSyncFleetFault?: (faultActive: boolean) => void;
}

const PROFILE_ORDER: readonly ThermalCargoProfileId[] = [
  'FROZEN_PHARMA_SEAFOOD',
  'VACCINE_BIOLOGICS',
  'FRESH_PRODUCE',
];

function formatVndCompact(vnd: number, lang: LanguageCode): string {
  if (vnd >= 1_000_000_000) {
    return `${(vnd / 1_000_000_000).toFixed(2)} ${lang === 'vi' ? 'tỷ ₫' : 'B VND'}`;
  }
  if (vnd >= 1_000_000) {
    return `${Math.round(vnd / 1_000_000)} ${lang === 'vi' ? 'tr ₫' : 'M VND'}`;
  }
  return `${vnd.toLocaleString()} VND`;
}

export const ColdChainThermalPanel: React.FC<ColdChainThermalPanelProps> = ({
  lang,
  nightMap,
  selectedVehiclePlate,
  selectedVehiclePosition,
  onEmergencyColdDepotReroute,
  onSyncFleetFault,
}) => {
  const [profileId, setProfileId] = useState<ThermalCargoProfileId>(
    'VACCINE_BIOLOGICS',
  );
  const [ambientTempC, setAmbientTempC] = useState<number>(34);
  const [doorOpenMin, setDoorOpenMin] = useState<number>(6);
  const [faultMode, setFaultMode] = useState<ThermalFaultMode>('NONE');
  const [emergencyReroute, setEmergencyReroute] = useState<boolean>(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const sim = useMemo(
    () =>
      simulateColdChainThermalExcursion({
        profileId,
        ambientTempC,
        doorOpenMinPerStop: doorOpenMin,
        stopCount: 6,
        faultMode,
        faultStartMin: 180,
        shiftDurationMin: 540,
        stepMin: 5,
        vehiclePosition: selectedVehiclePosition,
        emergencyReroute,
      }),
    [profileId, ambientTempC, doorOpenMin, faultMode, selectedVehiclePosition, emergencyReroute],
  );

  const handleSelectFault = (nextFault: ThermalFaultMode) => {
    setFaultMode(nextFault);
    if (nextFault === 'NONE') {
      setEmergencyReroute(false);
    }
    onSyncFleetFault?.(nextFault !== 'NONE');
  };

  const handleToggleEmergencyReroute = () => {
    const next = !emergencyReroute;
    setEmergencyReroute(next);
    if (next && faultMode !== 'NONE') {
      const preview = simulateColdChainThermalExcursion({
        profileId,
        ambientTempC,
        doorOpenMinPerStop: doorOpenMin,
        stopCount: 6,
        faultMode,
        faultStartMin: 180,
        shiftDurationMin: 540,
        stepMin: 5,
        vehiclePosition: selectedVehiclePosition,
        emergencyReroute: true,
      });
      onEmergencyColdDepotReroute?.(
        preview.nearestColdDepot,
        preview.profile.code,
        preview.mitigatedValueRescuedUsd,
      );
    }
  };

  const cardBg = nightMap
    ? 'bg-[#162234] border-[#26354C]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';
  const divider = nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';

  const riskBadgeStyle = (level: SpoilageRiskLevel) => {
    switch (level) {
      case 'CRITICAL':
        return 'bg-[#DC2626] text-white border-[#B91C1C]';
      case 'HIGH':
        return 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]';
      case 'ELEVATED':
        return 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]';
      default:
        return 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]';
    }
  };

  // SVG 9-hour Chart Layout
  const width = 328;
  const height = 164;
  const padL = 36;
  const padR = 12;
  const padT = 16;
  const padB = 24;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const profile = sim.profile;
  const newtonBreachMinus15Min = useMemo(
    () =>
      computeNewtonBreachTimeMin(
        profile.setpointC,
        ambientTempC,
        profile.maxSafeC,
        profile.closedInsulationKPerMin,
      ),
    [profile.setpointC, ambientTempC, profile.maxSafeC, profile.closedInsulationKPerMin],
  );
  const allTemps = sim.points.map((p) => p.tempC);
  const rawMin = Math.min(profile.minSafeC - 3, ...allTemps);
  const rawMax = Math.max(profile.criticalBreachC + 6, ...allTemps);
  const minY = Math.floor(rawMin - 1);
  const maxY = Math.ceil(rawMax + 2);
  const spanY = Math.max(8, maxY - minY);

  const mapX = (minute: number) =>
    padL + (minute / Math.max(1, sim.shiftDurationMin)) * chartW;
  const mapY = (temp: number) => padT + ((maxY - temp) / spanY) * chartH;

  const safeTopY = mapY(Math.min(maxY, profile.maxSafeC));
  const safeBotY = mapY(Math.max(minY, profile.minSafeC));
  const critY = mapY(profile.criticalBreachC);

  const curveD = sim.points
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${mapX(pt.minute).toFixed(1)} ${mapY(pt.tempC).toFixed(1)}`,
    )
    .join(' ');

  const breachAreaSegments = useMemo(() => {
    const segs: string[] = [];
    let current: typeof sim.points = [];
    for (const pt of sim.points) {
      if (pt.tempC > profile.criticalBreachC) {
        current.push(pt);
      } else if (current.length > 0) {
        const first = current[0];
        const last = current[current.length - 1];
        const line = current
          .map((p) => `L ${mapX(p.minute).toFixed(1)} ${mapY(p.tempC).toFixed(1)}`)
          .join(' ');
        segs.push(
          `M ${mapX(first.minute).toFixed(1)} ${critY.toFixed(1)} ${line} L ${mapX(last.minute).toFixed(1)} ${critY.toFixed(1)} Z`,
        );
        current = [];
      }
    }
    if (current.length > 0) {
      const first = current[0];
      const last = current[current.length - 1];
      const line = current
        .map((p) => `L ${mapX(p.minute).toFixed(1)} ${mapY(p.tempC).toFixed(1)}`)
        .join(' ');
      segs.push(
        `M ${mapX(first.minute).toFixed(1)} ${critY.toFixed(1)} ${line} L ${mapX(last.minute).toFixed(1)} ${critY.toFixed(1)} Z`,
      );
    }
    return segs;
  }, [sim.points, profile.criticalBreachC, critY, sim.shiftDurationMin, maxY, spanY]);

  const strokeColor =
    sim.spoilageRiskLevel === 'CRITICAL'
      ? '#DC2626'
      : sim.spoilageRiskLevel === 'HIGH'
        ? '#EA580C'
        : sim.spoilageRiskLevel === 'ELEVATED'
          ? '#D97706'
          : '#0D9488';

  const inspectedPt =
    hoveredIdx !== null && sim.points[hoveredIdx]
      ? sim.points[hoveredIdx]
      : sim.points[sim.points.length - 1];

  const yTicks = [maxY - 1, (maxY + minY) / 2, minY + 1];
  const xHourTicks = [0, 180, 360, 540];

  const isVi = lang === 'vi';

  return (
    <div className="space-y-3" data-testid="cold-chain-thermal-lab">
      {/* Header & Cargo Profile Selector */}
      <div className={`p-3 rounded-xl border ${cardBg}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xs font-extrabold flex items-center gap-1.5">
              <ThermometerIcon className="w-4 h-4 text-[#0284C7]" />
              <span>
                {isVi
                  ? 'Phòng Lab Nhiệt Chuỗi Lạnh & Rủi Ro Hư Hỏng'
                  : 'Cold-Chain Thermal Excursion & Spoilage Lab'}
              </span>
            </h2>
            <p className={`text-[10px] mt-0.5 ${muted}`}>
              {isVi
                ? `Định luật làm nguội Newton · USP <1079> MKT · Xe ${selectedVehiclePlate}`
                : `Newton thermal ingress · USP <1079> MKT · Truck ${selectedVehiclePlate}`}
            </p>
          </div>
          <span
            data-testid="thermal-spoilage-badge"
            className={`font-mono-tech text-[10px] font-extrabold px-2 py-0.5 rounded-md border shrink-0 ${riskBadgeStyle(sim.spoilageRiskLevel)}`}
          >
            {sim.spoilageRiskLevel} · {sim.spoilageRiskPct.toFixed(0)}%
          </span>
        </div>

        {/* 3 Refrigerated Cargo Profiles */}
        <div className="grid grid-cols-3 gap-1 mt-2.5">
          {PROFILE_ORDER.map((id) => {
            const active = profileId === id;
            const compactLabel =
              id === 'FROZEN_PHARMA_SEAFOOD'
                ? isVi
                  ? '-18°C Đông'
                  : '-18°C Frozen'
                : id === 'VACCINE_BIOLOGICS'
                  ? isVi
                    ? '2..8°C Vắcxin'
                    : '2..8°C Vaccine'
                  : isVi
                    ? '+12°C Tươi'
                    : '+12°C Fresh';
            return (
              <button
                key={id}
                type="button"
                title={isVi ? THERMAL_CARGO_PROFILES[id].shortLabelVi : THERMAL_CARGO_PROFILES[id].shortLabelEn}
                onClick={() => setProfileId(id)}
                data-testid={`thermal-profile-${id}`}
                className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold border transition-colors cursor-pointer whitespace-nowrap text-center ${
                  active
                    ? 'bg-[#0284C7] border-[#0284C7] text-white'
                    : nightMap
                      ? 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:border-[#0284C7]'
                      : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {compactLabel}
              </button>
            );
          })}
        </div>

        {/* Ambient HCMC Heat & Door-Open Dwell Controls */}
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className={muted}>
                {isVi ? 'Nhiệt ngoài trời HCM' : 'HCMC Ambient'}
              </span>
              <span
                className="font-mono-tech font-bold text-[#D97706]"
                data-testid="thermal-ambient-value"
              >
                {ambientTempC}°C
              </span>
            </div>
            <input
              type="range"
              min={24}
              max={42}
              step={1}
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              aria-label="Ambient outside temperature in Celsius"
              data-testid="thermal-ambient-slider"
              className="w-full accent-[#D97706] cursor-pointer h-1.5"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className={muted}>
                {isVi ? 'Mở cửa mỗi điểm' : 'Door-Open / Stop'}
              </span>
              <span
                className="font-mono-tech font-bold text-[#1D4ED8]"
                data-testid="thermal-door-value"
              >
                {doorOpenMin} min
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={doorOpenMin}
              onChange={(e) => setDoorOpenMin(Number(e.target.value))}
              aria-label="Door open duration per stop in minutes"
              data-testid="thermal-door-slider"
              className="w-full accent-[#1D4ED8] cursor-pointer h-1.5"
            />
          </div>
        </div>

        {/* 1-Click Fault Injection Bar */}
        <div className="mt-3">
          <div className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${muted}`}>
            {isVi ? 'Giả Lập Sự Cố Máy Lạnh (1-Click)' : '1-Click Fault Injection (11:00 Onset)'}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['NONE', isVi ? 'Ổn Định' : 'Normal'],
                ['REEFER_FAULT', isVi ? 'Lỗi Lạnh' : 'Reefer Fault'],
                ['DOOR_AJAR', isVi ? 'Hở Cửa' : 'Door Ajar'],
              ] as const
            ).map(([mode, label]) => {
              const active = faultMode === mode;
              const isDanger = mode !== 'NONE';
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleSelectFault(mode)}
                  data-testid={`fault-mode-${mode}`}
                  className={`py-1.5 px-1 rounded-lg border font-mono-tech text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                    active
                      ? isDanger
                        ? 'bg-[#DC2626] border-[#B91C1C] text-white shadow-xs'
                        : 'bg-[#0D9488] border-[#0F766E] text-white shadow-xs'
                      : nightMap
                        ? 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:border-[#DC2626]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#FEF2F2]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Cold-Chain Physics & Risk KPI Tiles */}
      <div className="grid grid-cols-2 gap-2">
        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Nhiệt Động Học (MKT)' : 'Mean Kinetic Temp'}
          </div>
          <div
            data-testid="thermal-mkt-value"
            className={`font-mono-tech text-base font-extrabold mt-0.5 ${
              sim.meanKineticTempC > profile.maxSafeC
                ? 'text-[#DC2626]'
                : 'text-[#0D9488]'
            }`}
          >
            {sim.meanKineticTempC > 0 ? '+' : ''}
            {sim.meanKineticTempC.toFixed(1)}°C
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            Band {profile.minSafeC}°..{profile.maxSafeC}°C
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Đếm Ngược Vượt Ngưỡng' : 'Time-to-Breach'}
          </div>
          <div
            data-testid="thermal-ttb-value"
            className={`font-mono-tech text-base font-extrabold mt-0.5 ${
              sim.timeToBreachMin !== null ? 'text-[#DC2626]' : 'text-[#0D9488]'
            }`}
          >
            {sim.timeToBreachMin !== null
              ? `${sim.timeToBreachMin} min`
              : isVi
                ? 'AN TOÀN 9H'
                : 'SAFE (9h)'}
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            {sim.criticalBreachMinutes > 0
              ? `${sim.criticalBreachMinutes}m > ${profile.criticalBreachC}°C`
              : newtonBreachMinus15Min !== null
                ? `Newton ${profile.maxSafeC}°C: ${newtonBreachMinus15Min.toFixed(1)}m`
                : `Peak ${sim.peakTempC.toFixed(1)}°C`}
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Giá Trị Hàng Rủi Ro' : 'Cargo Value at Risk'}
          </div>
          <div
            data-testid="thermal-value-at-risk"
            className={`font-mono-tech text-sm font-extrabold mt-0.5 ${
              sim.cargoValueAtRiskVnd > 0 ? 'text-[#DC2626]' : 'text-[#0D9488]'
            }`}
          >
            {formatVndCompact(sim.cargoValueAtRiskVnd, lang)}
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            ${sim.cargoValueAtRiskUsd.toLocaleString()} / ${sim.cargoValueTotalUsd.toLocaleString()}
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Đỉnh Nhiệt & Lệch Ngưỡng' : 'Peak & Excursion'}
          </div>
          <div className="font-mono-tech text-sm font-extrabold mt-0.5 text-[#1D4ED8]">
            {sim.peakTempC > 0 ? '+' : ''}
            {sim.peakTempC.toFixed(1)}°C
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            {sim.excursionMinutes}m {isVi ? 'ngoài vùng chuẩn' : 'out-of-band'}
          </div>
        </div>
      </div>

      {/* Interactive SVG 9-Hour Cargo Temperature vs Threshold Band Chart */}
      <div className={`p-2.5 rounded-xl border ${cardBg}`}>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold flex items-center gap-1">
            <SnowflakeIcon className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>
              {isVi ? 'Biểu Đồ Nhiệt Ca 9 Giờ (08:00–17:00)' : '9-Hour Cargo Thermal Curve (08:00–17:00)'}
            </span>
          </span>
          {inspectedPt && (
            <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0F172A] text-white">
              {inspectedPt.clockLabel} · {inspectedPt.tempC.toFixed(1)}°C
            </span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-40 overflow-visible select-none"
          role="img"
          aria-label="9-hour cold-chain cargo temperature versus threshold band chart"
          data-testid="thermal-9h-svg"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Safe Operating Band Shading */}
          <rect
            x={padL}
            y={Math.min(safeTopY, safeBotY)}
            width={chartW}
            height={Math.max(4, Math.abs(safeBotY - safeTopY))}
            fill="#0D9488"
            fillOpacity={nightMap ? 0.2 : 0.14}
            rx={2}
          />

          {/* Horizontal Y Grid & Labels */}
          {yTicks.map((val, idx) => {
            const y = mapY(val);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={nightMap ? '#334155' : '#CBD5E1'}
                  strokeWidth={0.75}
                  strokeDasharray="2 3"
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={8.5}
                  className="font-mono-tech"
                  fill={nightMap ? '#94A3B8' : '#64748B'}
                >
                  {val.toFixed(0)}°
                </text>
              </g>
            );
          })}

          {/* X-Axis Hour Markers */}
          {xHourTicks.map((m) => {
            const x = mapX(m);
            const label =
              m === 0 ? '08:00' : m === 180 ? '11:00' : m === 360 ? '14:00' : '17:00';
            return (
              <g key={m}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={height - padB}
                  stroke={nightMap ? '#1E293B' : '#E2E8F0'}
                  strokeWidth={0.75}
                />
                <text
                  x={x}
                  y={height - 7}
                  textAnchor="middle"
                  fontSize={8.5}
                  className="font-mono-tech"
                  fill={nightMap ? '#94A3B8' : '#64748B'}
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Critical Breach Threshold Line */}
          <line
            x1={padL}
            y1={critY}
            x2={width - padR}
            y2={critY}
            stroke="#DC2626"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <text
            x={width - padR}
            y={critY - 3}
            textAnchor="end"
            fontSize={8}
            fontWeight={700}
            className="font-mono-tech"
            fill="#DC2626"
          >
            BREACH {profile.criticalBreachC}°C
          </text>

          {/* Red Shaded Excursion Area Above Critical Breach */}
          {breachAreaSegments.map((d, i) => (
            <path key={i} d={d} fill="#DC2626" fillOpacity={0.18} />
          ))}

          {/* Fault Onset Marker */}
          {faultMode !== 'NONE' && (
            <g>
              <line
                x1={mapX(sim.faultStartMin)}
                y1={padT}
                x2={mapX(sim.faultStartMin)}
                y2={height - padB}
                stroke="#D97706"
                strokeWidth={1.1}
                strokeDasharray="3 2"
              />
              <text
                x={mapX(sim.faultStartMin) + 3}
                y={padT + 9}
                fontSize={7.5}
                fontWeight={700}
                className="font-mono-tech"
                fill="#D97706"
              >
                {faultMode}
              </text>
            </g>
          )}

          {/* Emergency Cold-Depot Transfer Marker */}
          {sim.emergencyRerouted && sim.rerouteArrivalMinute !== null && (
            <g>
              <line
                x1={mapX(sim.rerouteArrivalMinute)}
                y1={padT}
                x2={mapX(sim.rerouteArrivalMinute)}
                y2={height - padB}
                stroke="#0D9488"
                strokeWidth={1.3}
                strokeDasharray="3 2"
              />
              <text
                x={Math.min(width - 58, mapX(sim.rerouteArrivalMinute) + 3)}
                y={padT + 19}
                fontSize={7.5}
                fontWeight={700}
                className="font-mono-tech"
                fill="#0D9488"
              >
                DEPOT DOCK
              </text>
            </g>
          )}

          {/* Main 9-Hour Temperature Curve */}
          <path
            d={curveD}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Hover Scrub Points (sampled every 4th point for light DOM) */}
          {sim.points.map((pt, idx) =>
            idx % 4 === 0 || idx === sim.points.length - 1 ? (
              <circle
                key={pt.minute}
                cx={mapX(pt.minute)}
                cy={mapY(pt.tempC)}
                r={hoveredIdx === idx ? 4 : 2.5}
                fill={pt.criticalBreach ? '#DC2626' : pt.reroutedToDepot ? '#0D9488' : strokeColor}
                fillOpacity={hoveredIdx === idx ? 1 : 0.01}
                stroke={hoveredIdx === idx ? '#FFFFFF' : 'none'}
                strokeWidth={1.4}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              />
            ) : null,
          )}
        </svg>

        <div className="flex items-center justify-between text-[9.5px] mt-1">
          <span className={`inline-flex items-center gap-1 ${muted}`}>
            <span className="w-2.5 h-2 rounded-xs bg-[#0D9488]/30 border border-[#0D9488]" />
            {isVi ? 'Vùng An Toàn' : 'Safe Band'} ({profile.minSafeC}°..{profile.maxSafeC}°C)
          </span>
          <span className="font-mono-tech font-semibold text-[#0284C7]">
            MKT {sim.meanKineticTempC.toFixed(1)}°C
          </span>
        </div>
      </div>

      {/* 1-Click Emergency Nearest-Cold-Depot Reroute Card */}
      <div
        className={`p-3 rounded-xl border ${
          sim.emergencyRerouted
            ? nightMap
              ? 'bg-[#0C2625] border-[#0D9488]'
              : 'bg-[#F0FDFA] border-[#0D9488]'
            : faultMode !== 'NONE'
              ? nightMap
                ? 'bg-[#2C1418] border-[#DC2626]'
                : 'bg-[#FEF2F2] border-[#FCA5A5]'
              : cardBg
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold flex items-center gap-1.5">
              {sim.emergencyRerouted ? (
                <ShieldCheckIcon className="w-4 h-4 text-[#0D9488] shrink-0" />
              ) : (
                <AlertTriangleIcon
                  className={`w-4 h-4 shrink-0 ${
                    faultMode !== 'NONE' ? 'text-[#DC2626]' : 'text-[#0284C7]'
                  }`}
                />
              )}
              <span className="truncate">
                {isVi
                  ? 'Kho Lạnh Ứng Cứu Gần Nhất'
                  : 'Nearest Emergency Cold-Hub'}
              </span>
            </div>
            <div className="text-xs font-bold mt-1 truncate">
              {isVi ? sim.nearestColdDepot.nameVi : sim.nearestColdDepot.name}
            </div>
            <div className={`font-mono-tech text-[10px] mt-0.5 ${muted}`}>
              {sim.nearestColdDepot.code} · {sim.nearestColdDepot.roadDistanceKm.toFixed(1)} km · ETA{' '}
              {sim.nearestColdDepot.etaMin} min
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleEmergencyReroute}
          disabled={faultMode === 'NONE'}
          data-testid="emergency-reroute-btn"
          className={`mt-2.5 w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            faultMode === 'NONE'
              ? nightMap
                ? 'bg-[#1E293B] text-[#64748B] cursor-not-allowed'
                : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
              : sim.emergencyRerouted
                ? 'bg-[#0D9488] hover:bg-[#0F766E] text-white cursor-pointer'
                : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white cursor-pointer shadow-xs'
          }`}
        >
          <NavigationAlertIcon className="w-3.5 h-3.5 shrink-0" />
          <span>
            {faultMode === 'NONE'
              ? isVi
                ? 'Kích hoạt sự cố để bật Chuyển Tuyến Khẩn'
                : 'Inject Fault to Arm Emergency Reroute'
              : sim.emergencyRerouted
                ? isVi
                  ? 'Đã Điều Hướng Về Kho Lạnh (Hủy)'
                  : 'Cold-Depot Reroute Active (Cancel)'
                : isVi
                  ? 'Chuyển Tuyến Khẩn Về Kho Lạnh Gần Nhất'
                  : '1-Click Emergency Cold-Depot Reroute'}
          </span>
        </button>

        {sim.emergencyRerouted && (
          <div
            data-testid="emergency-reroute-summary"
            className={`mt-2 pt-2 border-t grid grid-cols-2 gap-2 font-mono-tech text-[10.5px] ${divider}`}
          >
            <div>
              <div className={`text-[9.5px] font-sans ${muted}`}>
                {isVi ? 'Giá Trị Cứu Được' : 'Cargo Value Rescued'}
              </div>
              <div className="font-extrabold text-[#0D9488]">
                {formatVndCompact(sim.mitigatedValueRescuedVnd, lang)} (${sim.mitigatedValueRescuedUsd.toLocaleString()})
              </div>
            </div>
            <div>
              <div className={`text-[9.5px] font-sans ${muted}`}>
                {isVi ? 'Giảm Thời Gian Quá Nhiệt' : 'Breach Avoided'}
              </div>
              <div className="font-extrabold text-[#1D4ED8]">
                -{sim.mitigatedBreachMinutesAvoided} min
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ColdChainThermalPanel;
