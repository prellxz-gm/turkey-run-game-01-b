// Hide & Gobble — the farmer: patrol, chase, search.
// He walks a patrol loop with a visible vision cone. If the
// turkey is inside the cone, in range, in line of sight and
// not hidden, he chases. Lose him and he searches the last
// place he saw the turkey, then goes back to patrol.

import { TUNING } from './config.js';
import { collideWalls, isHiddenAt, losBlocked } from './world.js';

export const FARMER_STATE = { PATROL: 'patrol', CHASE: 'chase', SEARCH: 'search' };

const PATROL_POINTS = [
  { x: 250, y: 200 },
  { x: 520, y: 120 },
  { x: 560, y: 330 },
  { x: 320, y: 460 },
  { x: 130, y: 380 },
];

export function createFarmer() {
  return {
    x: 250,
    y: 200,
    angle: 0,
    state: FARMER_STATE.PATROL,
    patrolIndex: 1,
    lastSeen: null, // {x, y} where the turkey was last spotted
    searchTimer: 0,
    searchLookTimer: 0,
    lookAngle: 0,
    speedBoost: 0, // grows after each corn is collected
    markTimer: 0, // how long to show "!" or "?" above his head
    mark: '',
  };
}

export function farmerSpeed(farmer, base) {
  return base + farmer.speedBoost;
}

// Can the farmer see the turkey right now?
export function canSeeTurkey(farmer, turkey, world, gateOpen) {
  if (turkey.hidden) return false;
  if (turkey.invulnerable > 0) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > TUNING.visionRange) return false;
  const toTurkey = Math.atan2(dy, dx);
  let diff = toTurkey - farmer.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > TUNING.visionHalfAngle) return false;
  if (losBlocked(world, farmer.x, farmer.y, turkey.x, turkey.y, gateOpen)) return false;
  return true;
}

function moveToward(farmer, tx, ty, speed, dt, world, gateOpen) {
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;
  const step = Math.min(dist, speed * dt);
  const nx = farmer.x + (dx / dist) * step;
  const ny = farmer.y + (dy / dist) * step;
  farmer.angle = Math.atan2(dy, dx);
  const fixed = collideWalls(world, nx, ny, TUNING.farmerRadius, gateOpen);
  farmer.x = fixed.x;
  farmer.y = fixed.y;
  return dist <= step + 1;
}

export function updateFarmer(farmer, turkey, world, dt, gateOpen, events) {
  farmer.markTimer = Math.max(0, farmer.markTimer - dt);
  const sees = canSeeTurkey(farmer, turkey, world, gateOpen);

  if (sees) {
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    if (farmer.state !== FARMER_STATE.CHASE) {
      farmer.state = FARMER_STATE.CHASE;
      farmer.mark = '!';
      farmer.markTimer = 1.2;
      events.onSpotted();
    }
  }

  if (farmer.state === FARMER_STATE.CHASE) {
    if (sees) {
      moveToward(farmer, turkey.x, turkey.y, farmerSpeed(farmer, TUNING.farmerChase), dt, world, gateOpen);
    } else {
      // Lost sight: head for the last-seen spot, then search there.
      if (farmer.lastSeen) {
        const arrived = moveToward(
          farmer, farmer.lastSeen.x, farmer.lastSeen.y,
          farmerSpeed(farmer, TUNING.farmerSearch), dt, world, gateOpen,
        );
        if (arrived) {
          farmer.state = FARMER_STATE.SEARCH;
          farmer.searchTimer = TUNING.searchTime;
          farmer.searchLookTimer = 0;
          farmer.mark = '?';
          farmer.markTimer = 1.4;
          events.onLost();
        }
      }
    }
    return;
  }

  if (farmer.state === FARMER_STATE.SEARCH) {
    // A decoy corn trail pulls the search somewhere else.
    if (turkey.decoyPoint) {
      const arrived = moveToward(
        farmer, turkey.decoyPoint.x, turkey.decoyPoint.y,
        farmerSpeed(farmer, TUNING.farmerSearch), dt, world, gateOpen,
      );
      if (arrived) {
        turkey.decoyPoint = null;
        farmer.searchTimer = 1.2;
      }
    } else {
      farmer.searchTimer -= dt;
      farmer.searchLookTimer += dt;
      // Sweep his gaze back and forth while he looks around.
      farmer.angle = farmer.lookAngle + Math.sin(farmer.searchLookTimer * 2.2) * 1.1;
      if (farmer.searchTimer <= 0) {
        farmer.state = FARMER_STATE.PATROL;
        farmer.lookAngle = farmer.angle;
        farmer.mark = '';
      }
    }
    return;
  }

  // PATROL: walk the loop of waypoints.
  const target = PATROL_POINTS[farmer.patrolIndex];
  const arrived = moveToward(farmer, target.x, target.y, farmerSpeed(farmer, TUNING.farmerPatrol), dt, world, gateOpen);
  if (arrived) {
    farmer.patrolIndex = (farmer.patrolIndex + 1) % PATROL_POINTS.length;
  }
}

// The turkey hides inside a haystack or bush; the farmer walks past.
export function updateTurkeyHidden(turkey, world) {
  turkey.hidden = isHiddenAt(world, turkey.x, turkey.y);
}
