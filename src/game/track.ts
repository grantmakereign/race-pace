import { SEGMENT_LENGTH, RUMBLE_LENGTH, COLORS, Palette } from './constants';

export type RoadColors = Palette;

export interface Segment {
  index: number;
  p1: { world: { x: number; y: number; z: number }; screen: { x: number; y: number; w: number }; scale: number };
  p2: { world: { x: number; y: number; z: number }; screen: { x: number; y: number; w: number }; scale: number };
  curve: number;
  colors: RoadColors;
}

function easeIn(a: number, b: number, percent: number): number {
  return a + (b - a) * Math.pow(percent, 2);
}

function easeInOut(a: number, b: number, percent: number): number {
  return a + (b - a) * (-Math.cos(percent * Math.PI) / 2 + 0.5);
}

function lastY(segments: Segment[]): number {
  return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
}

function addSegment(segments: Segment[], curve: number, y: number): void {
  const n = segments.length;
  segments.push({
    index: n,
    p1: {
      world: { x: 0, y: lastY(segments), z: n * SEGMENT_LENGTH },
      screen: { x: 0, y: 0, w: 0 },
      scale: 0,
    },
    p2: {
      world: { x: 0, y, z: (n + 1) * SEGMENT_LENGTH },
      screen: { x: 0, y: 0, w: 0 },
      scale: 0,
    },
    curve,
    colors: Math.floor(n / RUMBLE_LENGTH) % 2 ? COLORS.DARK : COLORS.LIGHT,
  });
}

function addRoad(
  segments: Segment[],
  enter: number,
  hold: number,
  leave: number,
  curve: number,
  y: number,
): void {
  const startY = lastY(segments);
  const endY = startY + y * SEGMENT_LENGTH;
  const total = enter + hold + leave;
  for (let n = 0; n < enter; n++) {
    addSegment(segments, easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
  }
  for (let n = 0; n < hold; n++) {
    addSegment(segments, curve, easeInOut(startY, endY, (enter + n) / total));
  }
  for (let n = 0; n < leave; n++) {
    addSegment(segments, easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
  }
}

function addStraight(segments: Segment[], num = 50): void {
  addRoad(segments, num, num, num, 0, 0);
}

function addCurve(segments: Segment[], num = 50, curve = 2, height = 0): void {
  addRoad(segments, num, num, num, curve, height);
}

function addHill(segments: Segment[], num = 50, height = 20): void {
  addRoad(segments, num, num, num, 0, height);
}

function addSCurves(segments: Segment[]): void {
  addRoad(segments, 30, 30, 30, -2, 0);
  addRoad(segments, 30, 30, 30, 3, 0);
  addRoad(segments, 30, 30, 30, -4, 0);
  addRoad(segments, 30, 30, 30, 2, 0);
}

export function buildTrack(): Segment[] {
  const segments: Segment[] = [];

  addStraight(segments, 20);
  addCurve(segments, 60, 3, 0);
  addHill(segments, 60, 30);
  addStraight(segments, 40);
  addSCurves(segments);
  addCurve(segments, 60, -4, 0);
  addHill(segments, 60, -25);
  addStraight(segments, 40);
  addCurve(segments, 60, 2.5, 0);
  addStraight(segments, 60);

  // Mark start/finish line — first segment gets distinct coloring.
  segments[0].colors = COLORS.START;
  segments[1].colors = COLORS.START;
  segments[segments.length - 1].colors = COLORS.FINISH;
  segments[segments.length - 2].colors = COLORS.FINISH;

  return segments;
}

export function findSegment(segments: Segment[], z: number): Segment {
  return segments[Math.floor(z / SEGMENT_LENGTH) % segments.length];
}

export function trackLength(segments: Segment[]): number {
  return segments.length * SEGMENT_LENGTH;
}
