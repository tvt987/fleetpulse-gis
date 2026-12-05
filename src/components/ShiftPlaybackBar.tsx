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

  return (
    <div
      data-testid="shift-playback-bar"
      className="h-[52px] shrink-0 border-t border-[#1E3A5F] bg-[#071122] text-[#F8FAFC] px-3 flex items-center gap-2.5 z-20"
    >
      <button
        type="button"
        onClick={onTogglePlaybackPlay}
        data-testid="playback-play-btn"
        aria-label={playbackPlaying ? t.pauseSim : t.playSim}
        title={t.shiftPlayback}
        className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
          playbackPlaying
            ? 'bg-[#0D9488] border-[#2DD4BF] text-white'
            : 'bg-[#0B1B33] border-[#1E3A5F] hover:border-[#0D9488] text-[#34D399]'
        }`}
      >
        {playbackPlaying ? (
          <PauseIcon className="w-3.5 h-3.5" />
        ) : (
          <PlayIcon className="w-3.5 h-3.5" />
        )}
      </button>

      <div className="hidden md:flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider shrink-0 text-[#94A3B8]">
        <ClockIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
        <span>{t.shiftPlayback}</span>
      </div>

      <span className="font-mono-tech text-[10px] font-semibold text-[#94A3B8] shrink-0">
        08:00
      </span>

      <div className="flex-1 min-w-[70px] flex items-center">
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={progressPct}
          onChange={(e) => onScrubChange(Number(e.target.value))}
          data-testid="shift-playback-slider"
          aria-label="Shift Playback Timeline 08:00 to 17:00"
          className="w-full h-1.5 accent-[#0EA5E9] cursor-pointer"
        />
      </div>

      <span className="font-mono-tech text-[10px] font-semibold text-[#94A3B8] shrink-0">
        17:00
      </span>

      <span
        data-testid="playback-clock-readout"
        className={`font-mono-tech text-[11px] font-extrabold px-2 py-0.5 rounded border shrink-0 ${
          isScrubbing
            ? 'bg-[#0F2942] border-[#38BDF8] text-[#7DD3FC]'
            : 'bg-[#0B1B33] border-[#1E3A5F] text-[#F8FAFC]'
        }`}
      >
        {displayClock}
      </span>

      <div className="hidden lg:flex items-center gap-2.5 text-[10.5px] font-mono-tech shrink-0">
        <span className="text-[#94A3B8]">
          {t.stopsDelivered}:{' '}
          <strong className="text-[#F8FAFC]" data-testid="playback-stops-count">
            {completedStops}/{totalStops}
          </strong>
        </span>
        <span className="text-[#94A3B8]">
          {t.fuelBurned}:{' '}
          <strong className="text-[#38BDF8]" data-testid="playback-fuel-burned">
            {fuelBurned.toFixed(1)} L
          </strong>
        </span>
      </div>

      {isScrubbing ? (
        <button
          type="button"
          onClick={onReturnToLive}
          data-testid="return-to-live-btn"
          className="px-2 py-1 rounded bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
        >
          {t.returnToLive}
        </button>
      ) : (
        <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-[#064E3B] border border-[#10B981]/50 text-[#6EE7B7] font-mono-tech text-[9.5px] font-bold shrink-0 whitespace-nowrap">
          {t.simLive}
        </span>
      )}
    </div>
  );
};
