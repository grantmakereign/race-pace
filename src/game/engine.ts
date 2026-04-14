import {
  ACCEL,
  BREAKING,
  CENTRIFUGAL,
  DECEL,
  LAPS_TO_FINISH,
  MAX_SPEED,
  OFF_ROAD_DECEL,
  OFF_ROAD_LIMIT,
  ROAD_WIDTH,
  SEGMENT_LENGTH,
  STEER_SPEED,
} from './constants';
import { buildTrack, findSegment, Segment, trackLength } from './track';
import { InputState } from './input';

export interface GameState {
  segments: Segment[];
  trackLen: number;
  position: number; // distance traveled along track (z)
  playerX: number; // -1..1 from road center (units of road half-width)
  speed: number; // units/sec
  totalElapsed: number; // ms since race start
  currentLapMs: number;
  bestLapMs: number | null;
  lapTimes: number[];
  lap: number; // 1-indexed current lap
  finished: boolean;
  finalTimeMs: number | null;
}

export function createGameState(): GameState {
  const segments = buildTrack();
  return {
    segments,
    trackLen: trackLength(segments),
    position: 0,
    playerX: 0,
    speed: 0,
    totalElapsed: 0,
    currentLapMs: 0,
    bestLapMs: null,
    lapTimes: [],
    lap: 1,
    finished: false,
    finalTimeMs: null,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function update(state: GameState, dtMs: number, input: InputState): void {
  if (state.finished) return;

  const dt = dtMs / 1000;
  state.totalElapsed += dtMs;
  state.currentLapMs += dtMs;

  const playerSegment = findSegment(state.segments, state.position);
  const speedPercent = state.speed / MAX_SPEED;
  const dx = STEER_SPEED * speedPercent * dt;

  // steering
  if (input.left) state.playerX -= dx;
  if (input.right) state.playerX += dx;

  // centrifugal force pulls outward from curves
  state.playerX -= dx * speedPercent * playerSegment.curve * CENTRIFUGAL;

  // accel / brake
  if (input.accel) state.speed += ACCEL * dt;
  else if (input.brake) state.speed += BREAKING * dt;
  else state.speed += DECEL * dt;

  // off-road penalty
  if ((state.playerX < -1 || state.playerX > 1) && state.speed > OFF_ROAD_LIMIT) {
    state.speed += OFF_ROAD_DECEL * dt;
  }

  state.playerX = clamp(state.playerX, -2, 2);
  state.speed = clamp(state.speed, 0, MAX_SPEED);

  // advance position
  const prevPosition = state.position;
  state.position += state.speed * dt;

  // lap detection: when we cross the start/finish line (position wraps)
  while (state.position >= state.trackLen) {
    state.position -= state.trackLen;
    completeLap(state);
    if (state.finished) break;
  }

  // also handle the very first time we cross from 0 — not needed because we start at 0
  void prevPosition;
}

function completeLap(state: GameState): void {
  const lapMs = state.currentLapMs;
  state.lapTimes.push(lapMs);
  if (state.bestLapMs === null || lapMs < state.bestLapMs) {
    state.bestLapMs = lapMs;
  }
  state.currentLapMs = 0;

  if (state.lap >= LAPS_TO_FINISH) {
    state.finished = true;
    state.finalTimeMs = state.bestLapMs!;
  } else {
    state.lap += 1;
  }
}

// Helpers exported for renderer
export const ROAD = {
  WIDTH: ROAD_WIDTH,
  SEGMENT_LENGTH,
};
