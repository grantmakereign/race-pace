// All tuning values for the game engine + renderer live here.

export const SEGMENT_LENGTH = 200; // world units per segment
export const RUMBLE_LENGTH = 3; // segments per rumble strip group
export const ROAD_WIDTH = 2000; // half-width of the road in world units
export const LANES = 3;

export const DRAW_DISTANCE = 220; // number of segments to draw
export const FIELD_OF_VIEW = 100; // degrees
export const CAMERA_HEIGHT = 1000;
export const CAMERA_DEPTH = 1 / Math.tan(((FIELD_OF_VIEW / 2) * Math.PI) / 180);

export const MAX_SPEED = (SEGMENT_LENGTH * 60) / 1.5; // units per second
export const ACCEL = MAX_SPEED / 4;
export const BREAKING = -MAX_SPEED;
export const DECEL = -MAX_SPEED / 5;
export const OFF_ROAD_DECEL = -MAX_SPEED / 2;
export const OFF_ROAD_LIMIT = MAX_SPEED / 4;

export const CENTRIFUGAL = 0.3;

export const STEER_SPEED = 2.2; // playerX units per second at max speed

export const LAPS_TO_FINISH = 3;

// Colors pulled from CSS vars where possible, duplicated here for canvas use.
export interface Palette {
  road: string;
  grass: string;
  rumble: string;
  lane: string;
}

export const COLORS: {
  SKY_TOP: string;
  SKY_BOTTOM: string;
  LIGHT: Palette;
  DARK: Palette;
  FINISH: Palette;
  START: Palette;
} = {
  SKY_TOP: '#1a1a3e',
  SKY_BOTTOM: '#f7a072',
  LIGHT: {
    road: '#55555d',
    grass: '#2d7a2d',
    rumble: '#f2f2f2',
    lane: '#cccccc',
  },
  DARK: {
    road: '#4a4a52',
    grass: '#26692a',
    rumble: '#d94848',
    lane: '#4a4a52',
  },
  FINISH: {
    road: '#ffffff',
    grass: '#2d7a2d',
    rumble: '#000000',
    lane: '#000000',
  },
  START: {
    road: '#000000',
    grass: '#2d7a2d',
    rumble: '#ffffff',
    lane: '#ffffff',
  },
};
