import React, { useMemo, useState } from 'react';
import {
  DEFAULT_EV_ELECTRIFICATION_INPUT,
  TCO_HORIZON_MONTHS,
  evaluateEvFleetElectrification,
} from '../engines/evFleetCarbonEngine';
import type { LanguageCode } from '../engines/types';
import { BatteryBoltIcon, LeafIcon, RouteOptimizeIcon } from './Icons';

export interface EvCarbonTradeoffLabProps {
  lang: LanguageCode;
  nightMap: boolean;
  activeCvrpTotalKm: number;
  activeVehicleCount: number;
}

function formatBillionVnd(vnd: number, lang: LanguageCode): string {
  const sign = vnd < 0 ? '-' : '';
  const abs = Math.abs(vnd);
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2)} ${lang === 'vi' ? 'tỷ ₫' : 'B VND'}`;
  }
  return `${sign}${Math.round(abs / 1_000_000)} ${lang === 'vi' ? 'tr ₫' : 'M VND'}`;
}

export const EvCarbonTradeoffLab: React.FC<EvCarbonTradeoffLabProps> = ({
  lang,
  nightMap,
  activeCvrpTotalKm,
  activeVehicleCount,
}) => {
  const cvrpDerivedDailyKm = useMemo(() => {
    const perTruckShiftKm =
      activeVehicleCount > 0 ? activeCvrpTotalKm / activeVehicleCount : 45;
    // Commercial urban corridor vans execute 2–3 regional dispatches per day
    return Math.round(Math.min(280, Math.max(85, perTruckShiftKm * 3.0)));
  }, [activeCvrpTotalKm, activeVehicleCount]);

  const [fleetSize, setFleetSize] = useState<number>(
    DEFAULT_EV_ELECTRIFICATION_INPUT.fleetSize,
  );
  const [customDailyKm, setCustomDailyKm] = useState<number | null>(null);
  const [dieselVnd, setDieselVnd] = useState<number>(
    DEFAULT_EV_ELECTRIFICATION_INPUT.dieselPriceVndPerLiter,
  );
  const [evnTariffVnd, setEvnTariffVnd] = useState<number>(
    DEFAULT_EV_ELECTRIFICATION_INPUT.evnTariffVndPerKwh,
  );
  const [regenBonusPct, setRegenBonusPct] = useState<number>(
    DEFAULT_EV_ELECTRIFICATION_INPUT.urbanRegenBonusPct,
  );

  const dailyKmPerVan = customDailyKm ?? cvrpDerivedDailyKm;

  const roi = useMemo(
    () =>
      evaluateEvFleetElectrification({
        ...DEFAULT_EV_ELECTRIFICATION_INPUT,
        fleetSize,
        dailyKmPerVan,
        dieselPriceVndPerLiter: dieselVnd,
        evnTariffVndPerKwh: evnTariffVnd,
        urbanRegenBonusPct: regenBonusPct,
      }),
    [fleetSize, dailyKmPerVan, dieselVnd, evnTariffVnd, regenBonusPct],
  );

  const isVi = lang === 'vi';
  const cardBg = nightMap
    ? 'bg-[#162234] border-[#26354C]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';
  const divider = nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';

  // SVG 60-Month Cumulative TCO Crossover Chart geometry
  const width = 328;
  const height = 166;
  const padL = 42;
  const padR = 14;
  const padT = 16;
  const padB = 24;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVnd = Math.max(
    roi.fiveYearDieselTcoVnd,
    roi.fiveYearEvTcoVnd,
    1_000_000_000,
  );
  const minVnd = Math.min(
    roi.monthlySeries[0].dieselCumulativeVnd,
    roi.monthlySeries[0].evCumulativeVnd,
  ) * 0.85;
  const spanVnd = Math.max(1_000_000_000, maxVnd - minVnd);

  const mapX = (month: number) => padL + (month / TCO_HORIZON_MONTHS) * chartW;
  const mapY = (vnd: number) => padT + ((maxVnd - vnd) / spanVnd) * chartH;

  const dieselPath = roi.monthlySeries
    .map(
      (pt, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${mapX(pt.month).toFixed(1)} ${mapY(pt.dieselCumulativeVnd).toFixed(1)}`,
    )
    .join(' ');

  const evPath = roi.monthlySeries
    .map(
      (pt, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${mapX(pt.month).toFixed(1)} ${mapY(pt.evCumulativeVnd).toFixed(1)}`,
    )
    .join(' ');

  // Teal savings polygon between Diesel and EV curves after crossover month
  const savingsWedgePath = useMemo(() => {
    if (roi.breakevenMonth === null || roi.breakevenMonth >= TCO_HORIZON_MONTHS) {
      return '';
    }
    const startM = roi.breakevenMonth;
    const tail = roi.monthlySeries.slice(startM);
    if (tail.length < 2) return '';
    const upper = tail
      .map(
        (pt, i) =>
          `${i === 0 ? 'M' : 'L'} ${mapX(pt.month).toFixed(1)} ${mapY(pt.dieselCumulativeVnd).toFixed(1)}`,
      )
      .join(' ');
    const lower = [...tail]
      .reverse()
      .map(
        (pt) =>
          `L ${mapX(pt.month).toFixed(1)} ${mapY(pt.evCumulativeVnd).toFixed(1)}`,
      )
      .join(' ');
    return `${upper} ${lower} Z`;
  }, [roi.breakevenMonth, roi.monthlySeries, maxVnd, spanVnd]);

  const crossoverPoint =
    roi.breakevenMonth !== null ? roi.monthlySeries[roi.breakevenMonth] : null;

  const yTicks = [maxVnd, (maxVnd + minVnd) / 2, minVnd];
  const xMonthTicks = [0, 12, 24, 36, 48, 60];

  const scope2PctOfScope1 =
    roi.annualScope1DieselCo2eTonnes > 0
      ? Math.min(
          100,
          (roi.annualScope2EvGridCo2eTonnes / roi.annualScope1DieselCo2eTonnes) * 100,
        )
      : 0;

  return (
    <div className="space-y-3" data-testid="ev-carbon-tradeoff-lab">
      {/* Header + Live CVRP Sync Badge */}
      <div className={`p-3 rounded-xl border ${cardBg}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xs font-extrabold flex items-center gap-1.5">
              <BatteryBoltIcon className="w-4 h-4 text-[#0D9488]" />
              <span>
                {isVi
                  ? 'So Sánh Điện Hóa Đội Xe EV & Scope-1 Carbon'
                  : 'Diesel vs EV Fleet Electrification & Scope-1 Lab'}
              </span>
            </h2>
            <p className={`text-[10px] mt-0.5 ${muted}`}>
              {isVi
                ? `Liên kết CVRP (${activeCvrpTotalKm.toFixed(1)} km/ca) · Lưới điện EVN 0.6592 kg/kWh`
                : `Synced with CVRP (${activeCvrpTotalKm.toFixed(1)} km/shift) · EVN Grid 0.6592 kg/kWh`}
            </p>
          </div>
          {customDailyKm !== null && (
            <button
              type="button"
              onClick={() => setCustomDailyKm(null)}
              data-testid="ev-sync-cvrp-btn"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0D9488]/15 border border-[#0D9488]/40 text-[#0F766E] text-[9.5px] font-bold cursor-pointer shrink-0"
            >
              <RouteOptimizeIcon className="w-2.5 h-2.5" />
              CVRP
            </button>
          )}
        </div>

        {/* Fleet & Tariff Sliders */}
        <div className="space-y-2.5 mt-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className={muted}>{isVi ? 'Quy mô đội xe' : 'Fleet Size'}</span>
                <span
                  className="font-mono-tech font-bold text-[#1D4ED8]"
                  data-testid="ev-fleet-size-value"
                >
                  {fleetSize} {isVi ? 'xe' : 'vans'}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={1}
                value={fleetSize}
                onChange={(e) => setFleetSize(Number(e.target.value))}
                aria-label="Fleet size in number of cargo vans"
                data-testid="ev-fleet-size-slider"
                className="w-full accent-[#1D4ED8] cursor-pointer h-1.5"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className={muted}>{isVi ? 'Cự ly / xe / ngày' : 'Route km/day'}</span>
                <span
                  className="font-mono-tech font-bold text-[#0D9488]"
                  data-testid="ev-daily-km-value"
                >
                  {dailyKmPerVan} km
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={300}
                step={5}
                value={dailyKmPerVan}
                onChange={(e) => setCustomDailyKm(Number(e.target.value))}
                aria-label="Daily kilometers per van"
                data-testid="ev-daily-km-slider"
                className="w-full accent-[#0D9488] cursor-pointer h-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className={muted}>{isVi ? 'Giá dầu Diesel' : 'Diesel VND/L'}</span>
                <span className="font-mono-tech font-bold">
                  {(dieselVnd / 1000).toFixed(1)}k
                </span>
              </div>
              <input
                type="range"
                min={18000}
                max={30000}
                step={500}
                value={dieselVnd}
                onChange={(e) => setDieselVnd(Number(e.target.value))}
                aria-label="Diesel fuel price in VND per liter"
                data-testid="ev-diesel-slider"
                className="w-full accent-[#D97706] cursor-pointer h-1.5"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className={muted}>{isVi ? 'Giá điện EVN' : 'EVN VND/kWh'}</span>
                <span className="font-mono-tech font-bold">
                  {evnTariffVnd.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={1800}
                max={4500}
                step={50}
                value={evnTariffVnd}
                onChange={(e) => setEvnTariffVnd(Number(e.target.value))}
                aria-label="EVN electricity tariff in VND per kWh"
                data-testid="ev-tariff-slider"
                className="w-full accent-[#0284C7] cursor-pointer h-1.5"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className={muted}>
                {isVi
                  ? 'Thưởng phanh tái sinh đô thị'
                  : 'Urban Regenerative Braking Bonus'}
              </span>
              <span className="font-mono-tech font-bold text-[#0D9488]">
                +{regenBonusPct}% ({roi.effectiveEvKwhPer100Km.toFixed(1)} kWh/100km)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={regenBonusPct}
              onChange={(e) => setRegenBonusPct(Number(e.target.value))}
              aria-label="Urban regenerative braking bonus percentage"
              data-testid="ev-regen-slider"
              className="w-full accent-[#0D9488] cursor-pointer h-1.5"
            />
          </div>
        </div>
      </div>

      {/* 4 Quantified EV Electrification KPI Tiles */}
      <div className="grid grid-cols-2 gap-2">
        <div
          className={`p-2.5 rounded-xl border ${
            nightMap
              ? 'bg-[#0C2625] border-[#134E4A]'
              : 'bg-[#F0FDFA] border-[#99F6E4]'
          }`}
        >
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Tiết Kiệm Nhiên Liệu / Năm' : 'Annual Fuel Savings'}
          </div>
          <div
            data-testid="ev-annual-fuel-savings"
            className="font-mono-tech text-sm font-extrabold text-[#0D9488] mt-0.5"
          >
            {formatBillionVnd(roi.annualFuelEnergySavingsVnd, lang)}
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            ${roi.annualFuelEnergySavingsUsd.toLocaleString()} USD / yr
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'CO2e Giảm Ròng / Năm' : 'Net CO2e Avoided / Yr'}
          </div>
          <div
            data-testid="ev-co2-avoided"
            className="font-mono-tech text-sm font-extrabold text-[#0D9488] mt-0.5"
          >
            {roi.annualNetCo2eAvoidedTonnes.toFixed(1)} t
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            -{roi.co2ReductionPct.toFixed(1)}% (S1 vs S2)
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Điểm Hòa Vốn TCO 5 Năm' : '5-Yr TCO Breakeven'}
          </div>
          <div
            data-testid="ev-breakeven-month"
            className={`font-mono-tech text-sm font-extrabold mt-0.5 ${
              roi.breakevenMonth !== null ? 'text-[#1D4ED8]' : 'text-[#D97706]'
            }`}
          >
            {roi.breakevenMonth !== null
              ? `${isVi ? 'Tháng' : 'Month'} ${roi.breakevenMonth}`
              : '> 60 mo'}
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            {isVi ? 'Chênh lệch CapEx' : 'CapEx Δ'}{' '}
            {formatBillionVnd(roi.capexPremiumTotalVnd, lang)}
          </div>
        </div>

        <div className={`p-2.5 rounded-xl border ${cardBg}`}>
          <div className={`text-[10px] font-semibold uppercase ${muted}`}>
            {isVi ? 'Lợi Ích TCO 60 Tháng' : '60-Mo Net TCO Gain'}
          </div>
          <div
            data-testid="ev-5yr-net-tco"
            className={`font-mono-tech text-sm font-extrabold mt-0.5 ${
              roi.fiveYearNetTcoSavingsVnd >= 0 ? 'text-[#0D9488]' : 'text-[#DC2626]'
            }`}
          >
            {formatBillionVnd(roi.fiveYearNetTcoSavingsVnd, lang)}
          </div>
          <div className={`font-mono-tech text-[9.5px] ${muted}`}>
            ${roi.fiveYearNetTcoSavingsUsd.toLocaleString()} USD
          </div>
        </div>
      </div>

      {/* Interactive SVG 60-Month Cumulative TCO Crossover Chart */}
      <div className={`p-2.5 rounded-xl border ${cardBg}`}>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold">
            {isVi
              ? 'Biểu Đồ TCO Lũy Kế 60 Tháng (Diesel vs EV)'
              : '60-Month Cumulative TCO Crossover Chart'}
          </span>
          <span className="font-mono-tech text-[9.5px] font-bold text-[#0D9488]">
            {roi.annualFleetKm.toLocaleString()} km/yr
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-40 overflow-visible select-none"
          role="img"
          aria-label="60-month cumulative total cost of ownership crossover chart comparing diesel and electric vans"
          data-testid="ev-tco-crossover-svg"
        >
          {/* Y-Axis Gridlines */}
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
                  fontSize={8}
                  className="font-mono-tech"
                  fill={nightMap ? '#94A3B8' : '#64748B'}
                >
                  {(val / 1_000_000_000).toFixed(0)}B
                </text>
              </g>
            );
          })}

          {/* X-Axis 12-Month Ticks */}
          {xMonthTicks.map((m) => {
            const x = mapX(m);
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
                  M{m}
                </text>
              </g>
            );
          })}

          {/* Post-Breakeven EV Savings Shaded Wedge */}
          {savingsWedgePath && (
            <path d={savingsWedgePath} fill="#0D9488" fillOpacity={0.18} />
          )}

          {/* Diesel Cumulative TCO Curve */}
          <path
            d={dieselPath}
            fill="none"
            stroke="#D97706"
            strokeWidth={2.2}
            strokeDasharray="5 3"
            strokeLinecap="round"
          />

          {/* EV Cumulative TCO Curve */}
          <path
            d={evPath}
            fill="none"
            stroke="#0D9488"
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* Breakeven Crossover Marker */}
          {crossoverPoint && roi.breakevenMonth !== null && (
            <g data-testid="ev-crossover-marker">
              <line
                x1={mapX(roi.breakevenMonth)}
                y1={padT}
                x2={mapX(roi.breakevenMonth)}
                y2={height - padB}
                stroke="#1D4ED8"
                strokeWidth={1.1}
                strokeDasharray="3 2"
              />
              <circle
                cx={mapX(roi.breakevenMonth)}
                cy={mapY(crossoverPoint.evCumulativeVnd)}
                r={4.2}
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth={1.6}
              />
              <text
                x={Math.min(width - 42, Math.max(padL + 26, mapX(roi.breakevenMonth)))}
                y={padT + 9}
                textAnchor="middle"
                fontSize={8}
                fontWeight={800}
                className="font-mono-tech"
                fill="#1D4ED8"
              >
                BEP M{roi.breakevenMonth}
              </text>
            </g>
          )}
        </svg>

        <div className="flex items-center justify-between text-[9.5px] mt-1">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
            <span className="w-3 h-0.5 bg-[#D97706]" />
            Diesel TCO ({(roi.fiveYearDieselTcoVnd / 1_000_000_000).toFixed(1)}B)
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D9488]">
            <span className="w-3 h-0.5 bg-[#0D9488]" />
            EV Fleet TCO ({(roi.fiveYearEvTcoVnd / 1_000_000_000).toFixed(1)}B)
          </span>
        </div>
      </div>

      {/* Scope-1 Tailpipe vs Scope-2 EVN Grid Carbon Breakdown */}
      <div className={`p-2.5 rounded-xl border ${cardBg}`}>
        <div className="flex items-center justify-between text-[11px] font-bold mb-2">
          <span className="flex items-center gap-1.5">
            <LeafIcon className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>
              {isVi
                ? 'Phân Tách Scope-1 Ống Xả vs Scope-2 Lưới EVN'
                : 'Scope-1 Tailpipe vs Scope-2 Grid Carbon'}
            </span>
          </span>
          <span className="font-mono-tech text-[10px] text-[#0D9488]">
            5Y: -{roi.fiveYearNetCo2eAvoidedTonnes.toFixed(0)} t
          </span>
        </div>

        <div className="space-y-2 text-[10px]">
          <div>
            <div className="flex justify-between mb-0.5">
              <span className={muted}>
                Scope-1 Diesel Tailpipe (2.68 kg/L)
              </span>
              <span className="font-mono-tech font-bold text-[#D97706]">
                {roi.annualScope1DieselCo2eTonnes.toFixed(1)} t CO2e/yr
              </span>
            </div>
            <div
              className={`h-2 rounded-full overflow-hidden ${
                nightMap ? 'bg-[#0B1220]' : 'bg-[#E2E8F0]'
              }`}
            >
              <div className="h-full rounded-full bg-[#D97706]" style={{ width: '100%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-0.5">
              <span className={muted}>
                Scope-2 EVN Grid (0.6592 kg/kWh)
              </span>
              <span className="font-mono-tech font-bold text-[#0D9488]">
                {roi.annualScope2EvGridCo2eTonnes.toFixed(1)} t CO2e/yr
              </span>
            </div>
            <div
              className={`h-2 rounded-full overflow-hidden ${
                nightMap ? 'bg-[#0B1220]' : 'bg-[#E2E8F0]'
              }`}
            >
              <div
                className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                style={{ width: `${scope2PctOfScope1.toFixed(1)}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`mt-2 pt-2 border-t flex justify-between text-[10px] font-mono-tech ${divider}`}>
          <span className={muted}>
            {isVi ? 'Tiết kiệm bảo trì/năm' : 'Annual Maint. Savings'}
          </span>
          <span className="font-bold text-[#1D4ED8]">
            {formatBillionVnd(roi.annualMaintenanceSavingsVnd, lang)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default EvCarbonTradeoffLab;
