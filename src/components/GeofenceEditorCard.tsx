import React from 'react';
import { formatMinutesAsClock } from '../engines/dispatchExportEngine';
import {
  MAX_GEOFENCE_RADIUS_KM,
  MIN_GEOFENCE_RADIUS_KM,
  getGeofenceEffectiveRadiusKm,
} from '../engines/geofenceLogEngine';
import type {
  GeofenceEvent,
  GeofenceZone,
  LanguageCode,
  VehicleTelemetryState,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import { RadarIcon, XIcon } from './Icons';

interface GeofenceEditorCardProps {
  geofences: readonly GeofenceZone[];
  selectedGeofenceId: string;
  vehicles: Readonly<Record<string, VehicleTelemetryState>>;
  geofenceLog: readonly GeofenceEvent[];
  dispatchStartMin: number;
  lang: LanguageCode;
  nightMap: boolean;
  t: Translations;
  onSelectGeofence: (geofenceId: string) => void;
  onChangeRadius: (geofenceId: string, radiusKm: number) => void;
  onClose: () => void;
}

const GeofenceEditorCard: React.FC<GeofenceEditorCardProps> = ({
  geofences,
  selectedGeofenceId,
  vehicles,
  geofenceLog,
  dispatchStartMin,
  lang,
  nightMap,
  t,
  onSelectGeofence,
  onChangeRadius,
  onClose,
}) => {
  const activeZone =
    geofences.find((g) => g.id === selectedGeofenceId) ?? geofences[0];
  if (!activeZone) return null;

  const currentRadiusKm = getGeofenceEffectiveRadiusKm(activeZone);
  const insideCount = Object.values(vehicles).filter((v) =>
    v.activeGeofenceIds.includes(activeZone.id),
  ).length;

  const cardSurface = nightMap
    ? 'bg-[#0F172A]/95 border-[#334155] text-[#F8FAFC]'
    : 'bg-[#FFFFFF]/95 border-[#CBD5E1] text-[#0F172A]';
  const divider = nightMap ? 'border-[#1E293B]' : 'border-[#E2E8F0]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';

  return (
    <div
      data-testid="geofence-editor-card"
      data-interactive="true"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`absolute top-16 right-14 z-30 w-[calc(100%-68px)] max-w-[304px] p-3 rounded-xl border shadow-xl backdrop-blur-sm ${cardSurface}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-extrabold">
            <RadarIcon className="w-4 h-4 text-[#0D9488] shrink-0" />
            <span className="truncate">{t.geofenceEditorTitle}</span>
          </div>
          <div className={`text-[10.5px] truncate mt-0.5 ${muted}`}>
            {lang === 'vi' ? activeZone.nameVi : activeZone.name}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closePreview}
          className="p-1 rounded hover:bg-black/10 cursor-pointer shrink-0"
        >
          <XIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Zone Selector Pills */}
      <div className="grid grid-cols-2 gap-1 mb-2.5">
        {geofences.map((zone) => {
          const selected = zone.id === activeZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectGeofence(zone.id)}
              data-testid={`geofence-chip-${zone.id}`}
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono-tech font-bold truncate text-left transition-colors cursor-pointer flex items-center gap-1.5 ${
                selected
                  ? 'text-white shadow-xs'
                  : nightMap
                    ? 'bg-[#162234] border-[#26354C] text-[#CBD5E1] hover:border-[#475569]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]'
              }`}
              style={
                selected
                  ? { backgroundColor: zone.color, borderColor: zone.color }
                  : undefined
              }
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: selected ? '#FFFFFF' : zone.color }}
              />
              <span className="truncate">{zone.code}</span>
            </button>
          );
        })}
      </div>

      {/* Live Radius Slider (1.5 km - 8.0 km) */}
      <div className={`p-2.5 rounded-lg border mb-2.5 ${divider}`}>
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className={`font-semibold ${muted}`}>{t.geofenceRadius}</span>
          <span
            className="font-mono-tech text-xs font-extrabold"
            style={{ color: activeZone.color }}
            data-testid="geofence-radius-value"
          >
            {currentRadiusKm.toFixed(1)} km
          </span>
        </div>
        <input
          type="range"
          min={MIN_GEOFENCE_RADIUS_KM}
          max={MAX_GEOFENCE_RADIUS_KM}
          step={0.1}
          value={currentRadiusKm}
          onChange={(e) => onChangeRadius(activeZone.id, Number(e.target.value))}
          data-testid="geofence-radius-slider"
          aria-label={t.geofenceRadius}
          className="w-full accent-[#0D9488] cursor-pointer"
        />
        <div className="flex items-center justify-between text-[10px] font-mono-tech mt-1">
          <span className={muted}>{MIN_GEOFENCE_RADIUS_KM.toFixed(1)} km</span>
          <span className="font-bold text-[#0D9488]" data-testid="geofence-inside-count">
            {t.vehiclesInside}: {insideCount}
          </span>
          <span className={muted}>{MAX_GEOFENCE_RADIUS_KM.toFixed(1)} km</span>
        </div>
      </div>

      {/* Live ENTER / EXIT Event Stream */}
      <div>
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-1.5">
          <span className={muted}>{t.geofenceLiveStream}</span>
          <span className="font-mono-tech text-[#1D4ED8]" data-testid="geofence-events-count">
            {geofenceLog.length}
          </span>
        </div>
        <div
          className="max-h-32 overflow-y-auto fp-scroll space-y-1 pr-0.5"
          data-testid="geofence-event-stream"
        >
          {geofenceLog.length === 0 ? (
            <div className={`text-[10.5px] py-2 ${muted}`}>{t.noGeofenceEvents}</div>
          ) : (
            geofenceLog.slice(0, 14).map((evt) => {
              const isEnter = evt.eventType === 'ENTER';
              return (
                <div
                  key={evt.id}
                  data-testid={`geofence-evt-${evt.eventType}`}
                  className={`flex items-center justify-between gap-1.5 text-[10px] px-2 py-1 rounded border ${divider}`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`font-mono-tech text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                        isEnter
                          ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
                          : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                      }`}
                    >
                      {isEnter ? t.eventEnter : t.eventExit}
                    </span>
                    <span className="font-mono-tech font-bold truncate">
                      {evt.vehiclePlate}
                    </span>
                    <span className={`font-mono-tech truncate ${muted}`}>
                      {evt.geofenceCode}
                    </span>
                  </div>
                  <span className={`font-mono-tech shrink-0 ${muted}`}>
                    {formatMinutesAsClock(dispatchStartMin + evt.simTimeSec / 60)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default GeofenceEditorCard;
