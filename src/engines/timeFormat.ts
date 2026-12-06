/**
 * Formats minutes since midnight into 24h HH:MM string (e.g., 495 -> "08:15").
 * Isolated into a zero-dependency module so lightweight HUD chrome never pulls
 * heavy export/urban-twin modules into the T=0 entry bundle.
 */
export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hrs = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}
