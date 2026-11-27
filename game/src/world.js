// Hide & Gobble — the farm: walls, barn, haystacks, bushes,
// golden corn, the kitchen gate, the oven, the knife lane,
// and the back-door escape point. One layout, shared by play
// and by the deterministic screenshot states.

import { VIEW } from './config.js';

export const KITCHEN_X = 660; // kitchen starts here; the wall runs x 640..660
export const GATE = { x: 640, y: 252, w: 20, h: 96 }; // gap in the dividing wall

export function buildWorld() {
  return {
    // Solid rectangles: {x, y, w, h}. The turkey and farmer cannot cross them.
    walls: [
      { x: 0, y: 0, w: VIEW.w, h: 14 }, // north fence
      { x: 0, y: VIEW.h - 14, w: VIEW.w, h: 14 }, // south fence
      { x: 0, y: 0, w: 14, h: VIEW.h }, // west fence
      { x: VIEW.w - 14, y: 0, w: 14, h: VIEW.h }, // east fence
      { x: 60, y: 60, w: 150, h: 96, label: 'barn' }, // the barn
      { x: 640, y: 14, w: 20, h: 238 }, // dividing wall, north of gate
      { x: 640, y: 348, w: 20, h: 238 }, // dividing wall, south of gate
      { x: 640, y: 14, w: 0, h: 0 }, // placeholder kept for shape clarity
    ].filter((r) => r.w > 0 && r.h > 0),
    // Haystacks: circles the turkey can hide inside. The farmer walks past.
    haystacks: [
      { x: 300, y: 130, r: 42 },
      { x: 480, y: 420, r: 46 },
      { x: 180, y: 470, r: 40 },
      { x: 540, y: 160, r: 36 },
    ],
    // Bushes: smaller hide spots.
    bushes: [
      { x: 90, y: 300, r: 30 },
      { x: 380, y: 280, r: 28 },
      { x: 560, y: 500, r: 30 },
    ],
    // Golden corn pickups. Collect all three to unlock the kitchen gate.
    corn: [
      { x: 120, y: 180, taken: false },
      { x: 420, y: 90, taken: false },
      { x: 250, y: 540, taken: false },
    ],
    // The oven: a hot zone in the kitchen. Standing in it burns.
    oven: { x: 700, y: 60, w: 130, h: 70 },
    // The carving knife patrols this lane across the kitchen floor.
    knifeLane: { x1: 700, y1: 480, x2: 920, y2: 480 },
    // The back door: reach it to escape.
    escapeDoor: { x: 900, y: 90, w: 46, h: 70 },
    // Where the turkey starts, and where it respawns.
    spawn: { x: 90, y: 520 },
    kitchenEntry: { x: 700, y: 300 },
  };
}

// Is a point inside any haystack or bush (hidden)?
export function isHiddenAt(world, x, y) {
  for (const h of world.haystacks) {
    if (Math.hypot(x - h.x, y - h.y) < h.r - 4) return true;
  }
  for (const b of world.bushes) {
    if (Math.hypot(x - b.x, y - b.y) < b.r - 4) return true;
  }
  return false;
}

// Push a circle out of solid walls; returns the corrected position.
export function collideWalls(world, x, y, radius, gateOpen) {
  let px = x;
  let py = y;
  const minX = 14 + radius;
  const maxX = VIEW.w - 14 - radius;
  const minY = 14 + radius;
  const maxY = VIEW.h - 14 - radius;
  px = Math.max(minX, Math.min(maxX, px));
  py = Math.max(minY, Math.min(maxY, py));
  for (const w of world.walls) {
    const cx = Math.max(w.x, Math.min(px, w.x + w.w));
    const cy = Math.max(w.y, Math.min(py, w.y + w.h));
    const dx = px - cx;
    const dy = py - cy;
    const d = Math.hypot(dx, dy);
    if (d < radius && d > 0.001) {
      px = cx + (dx / d) * radius;
      py = cy + (dy / d) * radius;
    } else if (d <= 0.001) {
      py = w.y - radius;
    }
  }
  // The kitchen gate: a locked gate is a solid bar across the gap.
  if (!gateOpen) {
    const g = GATE;
    if (px + radius > g.x && px - radius < g.x + g.w && py + radius > g.y && py - radius < g.y + g.h) {
      // Push back to whichever side the circle came from.
      if (px < g.x + g.w / 2) px = g.x - radius;
      else px = g.x + g.w + radius;
    }
  }
  return { x: px, y: py };
}

// Does the segment (x1,y1)-(x2,y2) cross any solid wall? Used for vision.
export function losBlocked(world, x1, y1, x2, y2, gateOpen) {
  const rects = world.walls.slice();
  if (!gateOpen) rects.push({ x: GATE.x, y: GATE.y, w: GATE.w, h: GATE.h });
  for (const r of rects) {
    if (segmentHitsRect(x1, y1, x2, y2, r)) return true;
  }
  return false;
}

function segmentHitsRect(x1, y1, x2, y2, r) {
  // Slab test: does the segment cross the rectangle?
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tmin = 0;
  let tmax = 1;
  const axes = [
    { p: x1, d: dx, lo: r.x, hi: r.x + r.w },
    { p: y1, d: dy, lo: r.y, hi: r.y + r.h },
  ];
  for (const a of axes) {
    if (Math.abs(a.d) < 1e-9) {
      if (a.p < a.lo || a.p > a.hi) return false;
    } else {
      let t1 = (a.lo - a.p) / a.d;
      let t2 = (a.hi - a.p) / a.d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
  }
  return true;
}
