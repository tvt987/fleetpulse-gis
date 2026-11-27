import React from 'react';
import { THERMAL_THRESHOLDS } from '../engines/fleetTelemetryEngine';
import type { ColdChainClass, ThermalSample } from '../engines/types';
import type { Translations } from '../i18n/translations';

interface ThermalChartProps {
  coldChainClass: ColdChainClass;
  samples: readonly ThermalSample[];
  currentTempC: number;
  compressorFault: boolean;
  nightMap: boolean;
  t: Translations;
}

export const ThermalChart: React.FC<ThermalChartProps> = ({
  coldChainClass,
  samples,
  currentTempC,
  compressorFault,
  nightMap,
  t,
}) => {
  const th = THERMAL_THRESHOLDS[coldChainClass];
  const width = 320;
  const height = 116;
  const padL = 34;
  const padR = 10;
  const padT = 12;
  const padB = 18;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const temps = samples.map((s) => s.tempC);
  const defaultMin =
    coldChainClass === 'FROZEN' ? -24 : coldChainClass === 'CHILLED' ? -2 : 14;
  const defaultMax =
    coldChainClass === 'FROZEN' ? -2 : coldChainClass === 'CHILLED' ? 14 : 44;

  const minY = Math.min(defaultMin, ...temps) - 1;
  const maxY = Math.max(defaultMax, ...temps) + 1;
  const spanY = Math.max(4, maxY - minY);

  const mapX = (idx: number) =>
    samples.length <= 1
      ? padL
      : padL + (idx / (samples.length - 1)) * chartW;
  const mapY = (temp: number) => padT + ((maxY - temp) / spanY) * chartH;

  const bandTopY = mapY(Math.min(maxY, th.maxOptimalC));
  const bandBotY = mapY(Math.max(minY, th.minOptimalC));
  const critY = mapY(th.criticalHighC);

  const pathD = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(idx).toFixed(1)} ${mapY(s.tempC).toFixed(1)}`)
    .join(' ');

  const isBreached =
    currentTempC > th.criticalHighC || currentTempC < th.criticalLowC;
  const lineColor = isBreached
    ? '#DC2626'
    : compressorFault
      ? '#D97706'
      : '#0D9488';

  const tickValues = [maxY - 1, (maxY + minY) / 2, minY + 1];

  return (
    <div
      className={`rounded-xl border p-2.5 ${
        nightMap
          ? 'bg-[#162234] border-[#26354C]'
          : 'bg-[#F8FAFC] border-[#E2E8F0]'
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-bold">{t.tempTelemetry}</span>
        <span
          className={`font-mono-tech text-xs font-bold px-2 py-0.5 rounded ${
            isBreached
              ? 'bg-[#DC2626] text-white'
              : 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
          }`}
        >
          {currentTempC.toFixed(1)}°C
        </span>
      </div>

      {compressorFault && (
        <div className="mb-2 px-2 py-1 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10px] font-semibold">
          {t.compressorFaultBanner}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28 overflow-visible"
        role="img"
        aria-label={t.tempTelemetry}
      >
        {/* Optimal target band shading */}
        <rect
          x={padL}
          y={Math.min(bandTopY, bandBotY)}
          width={chartW}
          height={Math.max(2, Math.abs(bandBotY - bandTopY))}
          fill="#0D9488"
          fillOpacity={nightMap ? 0.18 : 0.12}
          rx={2}
        />

        {/* Grid ticks */}
        {tickValues.map((val, idx) => {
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
                x={padL - 4}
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

        {/* Critical Breach Line */}
        {th.criticalHighC >= minY && th.criticalHighC <= maxY && (
          <g>
            <line
              x1={padL}
              y1={critY}
              x2={width - padR}
              y2={critY}
              stroke="#DC2626"
              strokeWidth={1.1}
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
              MAX {th.criticalHighC}°C
            </text>
          </g>
        )}

        {/* Temperature curve */}
        {samples.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke={lineColor}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Door-open markers */}
        {samples.map((s, idx) =>
          s.doorOpen ? (
            <circle
              key={`door-${idx}`}
              cx={mapX(idx)}
              cy={mapY(s.tempC)}
              r={2.4}
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth={0.8}
            />
          ) : null,
        )}

        {/* Latest point dot */}
        {samples.length > 0 && (
          <circle
            cx={mapX(samples.length - 1)}
            cy={mapY(samples[samples.length - 1].tempC)}
            r={3.8}
            fill={lineColor}
            stroke="#FFFFFF"
            strokeWidth={1.4}
          />
        )}
      </svg>

      <div className="flex items-center justify-between text-[10px] mt-1 text-[#64748B]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2 rounded-xs bg-[#0D9488]/30 border border-[#0D9488]" />
          {t.optimalBand}: {th.minOptimalC}°C .. {th.maxOptimalC}°C
        </span>
        <span className="inline-flex items-center gap-1 text-[#DC2626] font-mono-tech font-semibold">
          {t.breachLimit}: &gt;{th.criticalHighC}°C
        </span>
      </div>
    </div>
  );
};

export default ThermalChart;
