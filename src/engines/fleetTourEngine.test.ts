import { describe, expect, it } from 'vitest';
import {
  FLEET_TOUR_WAYPOINTS,
  advanceFleetTourState,
  createFleetTourState,
  evaluateFleetTourPose,
  getFleetTourWaypoint,
  jumpToFleetTourStop,
  smootherstep01,
  startFleetTour,
  stepFleetTourState,
  stopFleetTour,
  toggleFleetTour,
} from './fleetTourEngine';

describe('fleetTourEngine (Wave 19C Guided Cinematic Camera Tour)', () => {
  it('defines all 4 Saigon cinematic tour waypoints with EN/VI labels and finite coordinates', () => {
    expect(FLEET_TOUR_WAYPOINTS.map((w) => w.id)).toEqual([
      'SAIGON_HIGHWAY',
      'REEFER_CONVOY',
      'DISPATCH_COMMANDER',
      'COLD_CHAIN_DEPOT',
    ]);

    FLEET_TOUR_WAYPOINTS.forEach((wp, idx) => {
      expect(wp.index).toBe(idx);
      expect(wp.labelEn.length).toBeGreaterThan(5);
      expect(wp.labelVi.length).toBeGreaterThan(5);
      expect(wp.dwellSec).toBeGreaterThanOrEqual(4);
      wp.cameraPos.forEach((n) => expect(Number.isFinite(n)).toBe(true));
      wp.lookAt.forEach((n) => expect(Number.isFinite(n)).toBe(true));
    });
  });

  it('starts inactive by default and toggles cleanly without mutating prior state', () => {
    const initial = createFleetTourState();
    expect(initial.active).toBe(false);
    expect(initial.currentIndex).toBe(0);

    const started = toggleFleetTour(initial);
    expect(started.active).toBe(true);
    expect(started.currentIndex).toBe(0);

    const stopped = toggleFleetTour(started);
    expect(stopped.active).toBe(false);
    expect(stopFleetTour(stopped)).toBe(stopped);
  });

  it('advances smoothly across all 4 stops and wraps loop counter cleanly', () => {
    let state = startFleetTour(createFleetTourState(), 0);
    expect(state.currentIndex).toBe(0);
    expect(state.completedLoops).toBe(0);

    state = advanceFleetTourState(state, FLEET_TOUR_WAYPOINTS[0].dwellSec + 0.1);
    expect(state.currentIndex).toBe(1);
    expect(state.previousIndex).toBe(0);

    state = advanceFleetTourState(state, FLEET_TOUR_WAYPOINTS[1].dwellSec);
    expect(state.currentIndex).toBe(2);

    state = advanceFleetTourState(state, FLEET_TOUR_WAYPOINTS[2].dwellSec);
    expect(state.currentIndex).toBe(3);

    state = advanceFleetTourState(state, FLEET_TOUR_WAYPOINTS[3].dwellSec);
    expect(state.currentIndex).toBe(0);
    expect(state.completedLoops).toBe(1);
  });

  it('clamps frame delta to <= 0.05s in stepFleetTourState and ignores non-positive/NaN inputs', () => {
    const started = startFleetTour(createFleetTourState(), 0);
    const spiked = stepFleetTourState(started, 5.0);
    expect(spiked.elapsedInStopSec).toBeCloseTo(0.05, 6);
    expect(spiked.totalElapsedSec).toBeCloseTo(0.05, 6);

    expect(stepFleetTourState(started, 0)).toBe(started);
    expect(stepFleetTourState(started, -0.2)).toBe(started);
    expect(stepFleetTourState(started, Number.NaN)).toBe(started);

    const paused = createFleetTourState(false);
    expect(stepFleetTourState(paused, 0.016)).toBe(paused);
  });

  it('evaluates C2-smooth quintic transition poses and orbital micro-drift cleanly', () => {
    expect(smootherstep01(-1)).toBe(0);
    expect(smootherstep01(0)).toBe(0);
    expect(smootherstep01(0.5)).toBeCloseTo(0.5, 6);
    expect(smootherstep01(1)).toBe(1);
    expect(smootherstep01(2)).toBe(1);

    const jumped = jumpToFleetTourStop(startFleetTour(createFleetTourState(), 0), 2);
    expect(jumped.previousIndex).toBe(0);
    expect(jumped.currentIndex).toBe(2);

    const poseAtStart = evaluateFleetTourPose(jumped);
    expect(poseAtStart.transitionAlpha).toBe(0);
    expect(poseAtStart.cameraX).toBeCloseTo(FLEET_TOUR_WAYPOINTS[0].cameraPos[0], 4);

    const midDwell = advanceFleetTourState(jumped, FLEET_TOUR_WAYPOINTS[2].dwellSec * 0.65);
    const poseAtMid = evaluateFleetTourPose(midDwell);
    expect(poseAtMid.transitionAlpha).toBe(1);
    expect(poseAtMid.stop.id).toBe('DISPATCH_COMMANDER');
    expect(poseAtMid.lookAtX).toBeCloseTo(FLEET_TOUR_WAYPOINTS[2].lookAt[0], 4);
    expect(poseAtMid.lookAtY).toBeCloseTo(FLEET_TOUR_WAYPOINTS[2].lookAt[1], 4);
    expect(poseAtMid.lookAtZ).toBeCloseTo(FLEET_TOUR_WAYPOINTS[2].lookAt[2], 4);
    expect(Math.abs(poseAtMid.cameraX - FLEET_TOUR_WAYPOINTS[2].cameraPos[0])).toBeLessThanOrEqual(
      FLEET_TOUR_WAYPOINTS[2].driftRadius + 0.01,
    );
  });

  it('wraps negative and out-of-range waypoint indices safely', () => {
    expect(getFleetTourWaypoint(-1).id).toBe('COLD_CHAIN_DEPOT');
    expect(getFleetTourWaypoint(4).id).toBe('SAIGON_HIGHWAY');
    expect(getFleetTourWaypoint(5).id).toBe('REEFER_CONVOY');
  });
});
