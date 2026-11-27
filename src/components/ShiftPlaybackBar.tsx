import React from 'react';
import { formatMinutesAsClock } from '../engines/dispatchExportEngine';
import type { ShiftPlaybackSnapshot } from '../engines/types';
import type { Translations } from '../i18n/translations';
import { ClockIcon, PauseIcon, PlayIcon } from './Icons';

interface ShiftPlaybackBarProps {
  isScrubbing: boolean;
  playbackPlaying: boolean;
  progressPct: number;
  snapshot: ShiftPlaybackSnapshot | null;
  liveShiftMin: number;
  liveCompletedStops: number;
  liveTotalStops: number;
  liveFuelBurnedLiters: number;
  nightMap: boolean;
  t: Translations;
  onScrubChange: (pct: number) => void;
  onTogglePlaybackPlay: () => void;
  onReturnToLive: () => void;
}

export const ShiftPlaybackBar: React.FC<ShiftPlaybackBarProps> = ({
  isScrubbing,
  playbackPlaying,
  progressPct,
  snapshot,
  liveShiftMin,
  liveCompletedStops,
  liveTotalStops,
  liveFuelBurnedLiters,
  nightMap,
  t,
  onScrubChange,
  onTogglePlaybackPlay,
  onReturnToLive,
}) => {
  const displayClock = formatMinutesAsClock(
    isScrubbing && snapshot ? snapshot.shiftMinute : liveShiftMin,
  );
  const completedStops =
    isScrubbing && snapshot ? snapshot.completedStopsCount : liveCompletedStops;
  const totalStops =
    isScrubbing && snapshot ? snapshot.totalStopsCount : liveTotalStops;
  const fuelBurned =
    isScrubbing && snapshot
      ? snapshot.totalFuelBurnedLiters
      : liveFuelBurnedLiters;

  const barBg = nightMap
    ? 'bg-[#0F172A] border-[#1E293B] text-[#F8FAFC]'
    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A]';
  const muted = nightMap ? 'text-[#94A3B8]' : 'text-[#64748B]';
  const pillBg = nightMap
    ? 'bg-[#162234] border-[#26354C]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';

  return (
    <div
      data-testid="shift-playback-bar"
      className={`shrink-0 border-t px-3 py-2 flex flex-col gap-1.5 z-20 ${barBg}`}
    >
      {/* Top Row: Controls, Slider, and Live Clock */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onTogglePlaybackPlay}
          data-testid="playback-play-btn"
          aria-label={playbackPlaying ? t.pauseSim : t.playSim}
          title={t.shiftPlayback}
          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            playbackPlaying
              ? 'bg-[#0D9488] border-[#0D9488] text-white'
              : `${pillBg} hover:border-[#0D9488]`
          }`}
        >
          {playbackPlaying ? (
            <PauseIcon className="w-3.5 h-3.5" />
          ) : (
            <PlayIcon className="w-3.5 h-3.5 text-[#0D9488]" />
          )}
        </button>

        <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider shrink-0">
          <ClockIcon className="w-3.5 h-3.5 text-[#1D4ED8]" />
          <span className={muted}>{t.shiftPlayback}</span>
        </div>

        <span className={`font-mono-tech text-[10px] font-semibold shrink-0 ${muted}`}>
          08:00
        </span>

        <div className="flex-1 min-w-[90px] flex items-center">
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={progressPct}
            onChange={(e) => onScrubChange(Number(e.target.value))}
            data-testid="shift-playback-slider"
            aria-label="Shift Playback Timeline 08:00 to 17:00"
            className="w-full h-1.5 accent-[#0D9488] cursor-pointer"
          />
        </div>

        <span className={`font-mono-tech text-[10px] font-semibold shrink-0 ${muted}`}>
          17:00
        </span>

        <span
          data-testid="playback-clock-readout"
          className={`font-mono-tech text-xs font-extrabold px-2 py-0.5 rounded-md border shrink-0 ${
            isScrubbing
              ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
              : pillBg
          }`}
        >
          {displayClock}
        </span>

        {isScrubbing && (
          <button
            type="button"
            onClick={onReturnToLive}
            data-testid="return-to-live-btn"
            className="px-2 py-0.5 rounded-md bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold shrink-0 cursor-pointer"
          >
            {t.returnToLive}
          </button>
        )}
      </div>

      {/* Bottom Compact Telemetry Strip */}
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
        <div className="flex items-center gap-2.5 min-w-0 truncate">
          <span
            className={`px-1.5 py-0.5 rounded font-bold shrink-0 ${
              isScrubbing
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                : 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
            }`}
          >
            {isScrubbing ? `${t.scrubbingActive} ${progressPct.toFixed(0)}%` : t.simLive}
          </span>
          <span className="truncate">
            <span className={muted}>{t.stopsDelivered}: </span>
            <strong data-testid="playback-stops-count">
              {completedStops}/{totalStops}
            </strong>
          </span>
          <span className="truncate">
            <span className={muted}>{t.fuelBurned}: </span>
            <strong className="text-[#1D4ED8]" data-testid="playback-fuel-burned">
              {fuelBurned.toFixed(1)} L
            </strong>
          </span>
        </div>

        <div className={`hidden md:flex items-center gap-3 shrink-0 ${muted}`}>
          <span>08:00 Depart</span>
          <span>12:30 Mid-Shift</span>
          <span>17:00 Depot Close</span>
        </div>
      </div>
    </div>
  );
};
