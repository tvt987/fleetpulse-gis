import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_GEOFENCES,
  CORRIDOR_STOPS,
  FLEET_VEHICLES,
  INITIAL_TRAFFIC_INCIDENTS,
  SONG_THAN_DEPOT,
} from '../data/corridorData';
import {
  UTF8_BOM,
  buildA4ManifestData,
  formatMinutesAsClock,
  generateDispatchCsv,
  generateDispatchJson,
  sanitizeCsvCell,
} from './dispatchExportEngine';
import {
  createInitialSimulationState,
  runFleetOptimization,
} from './fleetTelemetryEngine';
import type { DeliveryStop } from './types';
import { solveCvrpClarkeWright2Opt } from './vrpSolverEngine';

describe('dispatchExportEngine', () => {
  it('neutralizes CSV formula injection prefixes (=, +, -, @, tab, CR)', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
    expect(sanitizeCsvCell('+1+1')).toBe(`'+1+1`);
    expect(sanitizeCsvCell('-18.5')).toBe(`'-18.5`);
    expect(sanitizeCsvCell('@SUM(A1:A5)')).toBe(`'@SUM(A1:A5)`);
    expect(sanitizeCsvCell('\tmalicious')).toBe(`'\tmalicious`);
  });

  it('properly RFC-4180 quotes commas, quotes, and newlines without breaking safe text', () => {
    expect(sanitizeCsvCell('Song Than, Binh Duong')).toBe('"Song Than, Binh Duong"');
    expect(sanitizeCsvCell('Depot "A"')).toBe('"Depot ""A"""');
    expect(sanitizeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(sanitizeCsvCell('51C-804.12')).toBe('51C-804.12');
    expect(sanitizeCsvCell(null)).toBe('');
    expect(sanitizeCsvCell(undefined)).toBe('');
    expect(sanitizeCsvCell(true)).toBe('true');
  });

  it('formats minutes since midnight cleanly as 24-hour HH:MM strings', () => {
    expect(formatMinutesAsClock(0)).toBe('00:00');
    expect(formatMinutesAsClock(480)).toBe('08:00');
    expect(formatMinutesAsClock(515)).toBe('08:35');
    expect(formatMinutesAsClock(1439)).toBe('23:59');
    expect(formatMinutesAsClock(1440)).toBe('00:00');
  });

  it('prepends UTF-8 BOM and outputs header + exact served stop row count in EN', () => {
    const state = runFleetOptimization(
      createInitialSimulationState({
        depot: SONG_THAN_DEPOT,
        vehicles: FLEET_VEHICLES,
        stops: CORRIDOR_STOPS,
        geofences: CORRIDOR_GEOFENCES,
        incidents: INITIAL_TRAFFIC_INCIDENTS,
      }),
    );

    const csv = generateDispatchCsv(
      state.optimizedSolution,
      FLEET_VEHICLES,
      state.vehicles,
      'en',
    );
    expect(csv.startsWith(UTF8_BOM)).toBe(true);
    const lines = csv.slice(1).trim().split('\r\n');
    expect(lines[0]).toContain('Vehicle ID,License Plate,Driver');
    expect(lines.length).toBe(CORRIDOR_STOPS.length + 1);
  });

  it('supports Vietnamese localized headers and SLA statuses in CSV export', () => {
    const state = runFleetOptimization(
      createInitialSimulationState({
        depot: SONG_THAN_DEPOT,
        vehicles: FLEET_VEHICLES,
        stops: CORRIDOR_STOPS,
        geofences: CORRIDOR_GEOFENCES,
        incidents: INITIAL_TRAFFIC_INCIDENTS,
      }),
    );

    const csv = generateDispatchCsv(
      state.optimizedSolution,
      FLEET_VEHICLES,
      state.vehicles,
      'vi',
    );
    expect(csv.startsWith(UTF8_BOM)).toBe(true);
    expect(csv).toContain('Mã Xe,Biển Số,Tài Xế');
    expect(csv).toContain('ĐÚNG GIỜ');
  });

  it('neutralizes formula-injection payload embedded inside a customer name in CSV', () => {
    const injectedStop: DeliveryStop = {
      ...CORRIDOR_STOPS[0],
      customerName: '=HYPERLINK("http://evil.test","Click")',
    };
    const sol = solveCvrpClarkeWright2Opt(SONG_THAN_DEPOT, FLEET_VEHICLES, [
      injectedStop,
    ]);
    const csv = generateDispatchCsv(sol, FLEET_VEHICLES, {}, 'en');
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.test"",""Click"")"`);
  });

  it('generates valid ERP JSON export matching fleet metrics and route sequences', () => {
    const state = runFleetOptimization(
      createInitialSimulationState({
        depot: SONG_THAN_DEPOT,
        vehicles: FLEET_VEHICLES,
        stops: CORRIDOR_STOPS,
        geofences: CORRIDOR_GEOFENCES,
        incidents: INITIAL_TRAFFIC_INCIDENTS,
      }),
    );
    const jsonStr = generateDispatchJson(
      state.optimizedSolution,
      state.comparison,
      FLEET_VEHICLES,
      state.vehicles,
    );
    const parsed = JSON.parse(jsonStr);
    expect(parsed.platform).toBe('FleetPulse GIS');
    expect(parsed.algorithmMode).toBe('OPTIMIZED_CW_2OPT');
    expect(parsed.kpis.totalDistanceKm).toBe(
      state.optimizedSolution.totalDistanceKm,
    );
    expect(parsed.kpis.savingsVsBaseline.distanceSavedKm).toBe(
      state.comparison.distanceSavedKm,
    );
    expect(parsed.routes).toHaveLength(FLEET_VEHICLES.length);
  });

  it('builds complete printable A4 Dispatch Manifest sheets for all active vehicles', () => {
    const state = runFleetOptimization(
      createInitialSimulationState({
        depot: SONG_THAN_DEPOT,
        vehicles: FLEET_VEHICLES,
        stops: CORRIDOR_STOPS,
        geofences: CORRIDOR_GEOFENCES,
        incidents: INITIAL_TRAFFIC_INCIDENTS,
      }),
    );
    const manifest = buildA4ManifestData(
      state.optimizedSolution,
      state.comparison,
      FLEET_VEHICLES,
      state.vehicles,
      '2026-11-27T08:00:00.000Z',
    );

    expect(manifest.documentId).toBe('FPG-MANIFEST-20261127-OPT');
    expect(manifest.totalStops).toBe(CORRIDOR_STOPS.length);
    expect(manifest.sheets.length).toBeGreaterThan(0);
    const rowSum = manifest.sheets.reduce((sum, s) => sum + s.rows.length, 0);
    expect(rowSum).toBe(CORRIDOR_STOPS.length);
    expect(manifest.distanceSavedPct).toBeGreaterThanOrEqual(22);
  });

  it('generates FIFO tag in A4 documentId when baseline solution is exported', () => {
    const state = createInitialSimulationState({
      depot: SONG_THAN_DEPOT,
      vehicles: FLEET_VEHICLES,
      stops: CORRIDOR_STOPS,
      geofences: CORRIDOR_GEOFENCES,
      incidents: INITIAL_TRAFFIC_INCIDENTS,
      initialRouteView: 'BASELINE',
    });
    const manifest = buildA4ManifestData(
      state.baselineSolution,
      state.comparison,
      FLEET_VEHICLES,
      state.vehicles,
      '2026-11-27T08:00:00.000Z',
    );
    expect(manifest.documentId).toBe('FPG-MANIFEST-20261127-FIFO');
  });

  it('escapes leading carriage-return and multi-formula cells in sanitizeCsvCell', () => {
    expect(sanitizeCsvCell('\r=1+1')).toBe(`"'\r=1+1"`);
    expect(sanitizeCsvCell('-2+3*cmd|\' /C calc\'!A0')).toBe(`'-2+3*cmd|' /C calc'!A0`);
  });

  it('wraps negative formatted minutes cleanly in formatMinutesAsClock', () => {
    expect(formatMinutesAsClock(-60)).toBe('23:00');
    expect(formatMinutesAsClock(1500)).toBe('01:00');
  });

  it('preserves live breached temperature values inside A4 manifest and CSV export', () => {
    const state = runFleetOptimization(
      createInitialSimulationState({
        depot: SONG_THAN_DEPOT,
        vehicles: FLEET_VEHICLES,
        stops: CORRIDOR_STOPS,
        geofences: CORRIDOR_GEOFENCES,
        incidents: INITIAL_TRAFFIC_INCIDENTS,
      }),
    );
    state.vehicles['VEH-F01'] = {
      ...state.vehicles['VEH-F01'],
      currentTempC: -4.2,
      thermalStatus: 'BREACH',
    };

    const manifest = buildA4ManifestData(
      state.optimizedSolution,
      state.comparison,
      FLEET_VEHICLES,
      state.vehicles,
    );
    const f01Sheet = manifest.sheets.find((s) => s.vehicleId === 'VEH-F01')!;
    expect(f01Sheet.currentTempC).toBe(-4.2);
    expect(f01Sheet.thermalStatus).toBe('BREACH');

    const csv = generateDispatchCsv(
      state.optimizedSolution,
      FLEET_VEHICLES,
      state.vehicles,
      'en',
    );
    expect(csv).toContain(`'-4.2`);
  });

  it('exports valid empty CSV with only BOM + header when solution has zero stops', () => {
    const emptySol = solveCvrpClarkeWright2Opt(SONG_THAN_DEPOT, FLEET_VEHICLES, []);
    const csv = generateDispatchCsv(emptySol, FLEET_VEHICLES, {}, 'en');
    expect(csv.startsWith(UTF8_BOM)).toBe(true);
    const lines = csv.slice(1).trim().split('\r\n');
    expect(lines).toHaveLength(1);
  });
});
