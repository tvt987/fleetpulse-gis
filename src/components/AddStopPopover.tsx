import React, { useState } from 'react';
import { inferCorridorDistrict } from '../engines/fleetTelemetryEngine';
import type { ColdChainClass, CustomStopInput, LatLng } from '../engines/types';
import type { Translations } from '../i18n/translations';
import { MapPinPlusIcon, SnowflakeIcon, XIcon } from './Icons';

interface AddStopPopoverProps {
  position: LatLng;
  nightMap: boolean;
  t: Translations;
  onConfirm: (input: CustomStopInput) => void;
  onCancel: () => void;
}

export const AddStopPopover: React.FC<AddStopPopoverProps> = ({
  position,
  nightMap,
  t,
  onConfirm,
  onCancel,
}) => {
  const inferredDistrict = inferCorridorDistrict(position);
  const [customerName, setCustomerName] = useState('');
  const [weightKg, setWeightKg] = useState<number>(640);
  const [coldChainClass, setColdChainClass] = useState<ColdChainClass>('FROZEN');

  const estimatedVolumeM3 = Math.max(0.5, weightKg / 225).toFixed(1);

  const cardSurface = nightMap
    ? 'bg-[#0F172A]/95 border-[#334155] text-[#F8FAFC]'
    : 'bg-[#FFFFFF]/95 border-[#CBD5E1] text-[#0F172A]';
  const inputSurface = nightMap
    ? 'bg-[#162234] border-[#334155] text-[#F8FAFC] placeholder-[#64748B]'
    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      position,
      weightKg,
      coldChainClass,
      customerName: customerName.trim() || undefined,
      district: inferredDistrict,
    });
  };

  return (
    <div
      data-testid="add-stop-popover"
      data-interactive="true"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`absolute top-16 left-3 z-30 w-[calc(100%-24px)] max-w-[308px] p-3.5 rounded-xl border shadow-xl backdrop-blur-sm ${cardSurface}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold">
            <MapPinPlusIcon className="w-4 h-4 text-[#0D9488]" />
            <span>{t.newStopPopoverTitle}</span>
          </div>
          <div className={`font-mono-tech text-[10px] mt-0.5 ${muted}`}>
            {position.lat.toFixed(4)}°N, {position.lng.toFixed(4)}°E · {inferredDistrict}
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t.cancelAction}
          className="p-1 rounded-md hover:bg-black/10 cursor-pointer"
        >
          <XIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={t.stopLabelPlaceholder}
            maxLength={48}
            data-testid="add-stop-name-input"
            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-[#0D9488] ${inputSurface}`}
          />
        </div>

        {/* Cargo Weight Slider + Live Readout */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className={`font-semibold ${muted}`}>{t.cargoWeightKg}</span>
            <span className="font-mono-tech font-bold text-[#1D4ED8]">
              {weightKg} kg · {estimatedVolumeM3} m³
            </span>
          </div>
          <input
            type="range"
            min={120}
            max={2200}
            step={20}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            data-testid="add-stop-weight-slider"
            className="w-full accent-[#0D9488] cursor-pointer"
          />
        </div>

        {/* Cold-Chain Tier Selector */}
        <div>
          <div className={`text-[11px] font-semibold mb-1 ${muted}`}>
            {t.coldChainTier}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['FROZEN', t.classFrozen, '#0D9488'],
                ['CHILLED', t.classChilled, '#1D4ED8'],
                ['AMBIENT', t.classAmbient, '#475569'],
              ] as const
            ).map(([tier, label, accent]) => {
              const active = coldChainClass === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setColdChainClass(tier)}
                  data-testid={`add-stop-tier-${tier}`}
                  className={`py-1.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    active
                      ? 'text-white shadow-xs'
                      : nightMap
                        ? 'bg-[#162234] border-[#334155] text-[#CBD5E1] hover:border-[#64748B]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: accent, borderColor: accent }
                      : undefined
                  }
                >
                  {tier !== 'AMBIENT' && <SnowflakeIcon className="w-2.5 h-2.5 shrink-0" />}
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            data-testid="confirm-add-stop-btn"
            className="flex-1 py-2 px-3 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {t.confirmAddStop}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              nightMap
                ? 'border-[#334155] text-[#CBD5E1] hover:bg-[#1E293B]'
                : 'border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9]'
            }`}
          >
            {t.cancelAction}
          </button>
        </div>
      </form>
    </div>
  );
};
