import {
  CAMERA_DEPTH,
  CAMERA_HEIGHT,
  COLORS,
  DRAW_DISTANCE,
  LANES,
  Palette,
  ROAD_WIDTH,
  SEGMENT_LENGTH,
} from './constants';
import { GameState } from './engine';
import { findSegment, Segment } from './track';

function project(
  p: Segment['p1'],
  cameraX: number,
  cameraY: number,
  cameraZ: number,
  cameraDepth: number,
  width: number,
  height: number,
  roadWidth: number,
): void {
  p.world.x = p.world.x ?? 0;
  const dz = p.world.z - cameraZ;
  p.scale = cameraDepth / dz;
  p.screen.x = Math.round(width / 2 + (p.scale * (p.world.x - cameraX) * width) / 2);
  p.screen.y = Math.round(height / 2 - (p.scale * (p.world.y - cameraY) * height) / 2);
  p.screen.w = Math.round((p.scale * roadWidth * width) / 2);
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  x3: number, y3: number,
  x4: number, y4: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function drawSegment(
  ctx: CanvasRenderingContext2D,
  width: number,
  lanes: number,
  x1: number, y1: number, w1: number,
  x2: number, y2: number, w2: number,
  colors: Palette,
): void {
  const r1 = w1 / Math.max(6, 2 * lanes);
  const r2 = w2 / Math.max(6, 2 * lanes);
  const l1 = w1 / Math.max(32, 8 * lanes);
  const l2 = w2 / Math.max(32, 8 * lanes);

  // grass
  ctx.fillStyle = colors.grass;
  ctx.fillRect(0, y2, width, y1 - y2);

  // road
  drawPolygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, colors.road);
  // rumble strips
  drawPolygon(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, colors.rumble);
  drawPolygon(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, colors.rumble);

  // lane lines
  if (colors.lane !== colors.road) {
    const laneW1 = (w1 * 2) / lanes;
    const laneW2 = (w2 * 2) / lanes;
    let lanex1 = x1 - w1 + laneW1;
    let lanex2 = x2 - w2 + laneW2;
    for (let lane = 1; lane < lanes; lanex1 += laneW1, lanex2 += laneW2, lane++) {
      drawPolygon(ctx, lanex1 - l1 / 2, y1, lanex1 + l1 / 2, y1, lanex2 + l2 / 2, y2, lanex2 - l2 / 2, y2, colors.lane);
    }
  }
}

function drawSky(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const g = ctx.createLinearGradient(0, 0, 0, height * 0.6);
  g.addColorStop(0, COLORS.SKY_TOP);
  g.addColorStop(1, COLORS.SKY_BOTTOM);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

function drawCar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  steer: number,
): void {
  // Simple top-down-ish car drawn as a rectangle with shadow + windshield.
  const carW = width * 0.18;
  const carH = height * 0.13;
  const cx = width / 2;
  const cy = height - carH * 1.05;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(steer * 0.05);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, carH * 0.55, carW * 0.55, carH * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // body
  ctx.fillStyle = '#e23b3b';
  ctx.fillRect(-carW / 2, -carH / 2, carW, carH);

  // hood stripe
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-carW * 0.06, -carH / 2, carW * 0.12, carH);

  // windshield
  ctx.fillStyle = '#1c1c2c';
  ctx.fillRect(-carW * 0.35, -carH * 0.4, carW * 0.7, carH * 0.32);

  // wheels
  ctx.fillStyle = '#111';
  ctx.fillRect(-carW / 2 - 4, -carH / 2 + 4, 6, carH - 8);
  ctx.fillRect(carW / 2 - 2, -carH / 2 + 4, 6, carH - 8);

  ctx.restore();
}

export function render(ctx: CanvasRenderingContext2D, state: GameState, width: number, height: number): void {
  drawSky(ctx, width, height);

  const baseSegment = findSegment(state.segments, state.position);
  const basePercent = (state.position % SEGMENT_LENGTH) / SEGMENT_LENGTH;
  const playerY = baseSegment.p1.world.y + (baseSegment.p2.world.y - baseSegment.p1.world.y) * basePercent;
  const cameraX = state.playerX * ROAD_WIDTH;
  const cameraY = playerY + CAMERA_HEIGHT;
  const cameraZ = state.position;

  let maxY = height;
  let x = 0;
  let dx = 0;

  for (let n = 0; n < DRAW_DISTANCE; n++) {
    const segment = state.segments[(baseSegment.index + n) % state.segments.length];
    const looped = segment.index < baseSegment.index;
    const z = looped ? state.trackLen : 0;

    project(segment.p1, cameraX - x, cameraY, cameraZ - z, CAMERA_DEPTH, width, height, ROAD_WIDTH);
    project(segment.p2, cameraX - x - dx, cameraY, cameraZ - z, CAMERA_DEPTH, width, height, ROAD_WIDTH);

    x += dx;
    dx += segment.curve;

    if (
      segment.p1.world.z <= cameraZ ||
      segment.p2.screen.y >= maxY ||
      segment.p2.screen.y >= segment.p1.screen.y
    ) {
      continue;
    }

    drawSegment(
      ctx,
      width,
      LANES,
      segment.p1.screen.x, segment.p1.screen.y, segment.p1.screen.w,
      segment.p2.screen.x, segment.p2.screen.y, segment.p2.screen.w,
      segment.colors,
    );
    maxY = segment.p2.screen.y;
  }

  // Steering "tilt" for the car visual: combine input intent + curve
  const steer = (state.playerX) * 0.4;
  drawCar(ctx, width, height, steer);
}
