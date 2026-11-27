// Hide & Gobble — the game itself: state machine, loop,
// turkey movement, pickups, the kitchen hazards, lives,
// scoring, pause, and the deterministic screenshot states.

import { BEST_KEY, STAGES, TUNING, VIEW } from './config.js';
import { createInput, consumePress, endFrame, keyVector, wantsSprint } from './input.js';
import { buildWorld, collideWalls, GATE } from './world.js';
import { createFarmer, updateFarmer, updateTurkeyHidden, FARMER_STATE } from './farmer.js';
import { drawWorld, drawHud, drawTitle, drawEnd, drawPaused } from './render.js';
import { sfx, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch (e) {
    // Storage unavailable; the best score just does not persist.
  }
}

function freshGame() {
  const world = buildWorld();
  return {
    stage: STAGES.TITLE,
    world,
    farmer: createFarmer(),
    turkey: {
      x: world.spawn.x,
      y: world.spawn.y,
      hidden: false,
      moving: false,
      invulnerable: 0,
      decoyPoint: null,
    },
    knife: { x: world.knifeLane.x1, y: world.knifeLane.y1, dir: 1, angle: 0 },
    decoy: null,
    lives: TUNING.lives,
    stamina: TUNING.staminaMax,
    decoys: TUNING.decoys,
    cornCollected: 0,
    gateOpen: false,
    score: 0,
    time: 0,
    best: loadBest(),
    paused: false,
    ovenHeat: 0, // seconds of exposure accumulated; 2s costs a life
    knifeCooldown: 0,
    stepTimer: 0,
    lastHay: { x: world.spawn.x, y: world.spawn.y },
    muted: false,
  };
}

let game = freshGame();

function startRun() {
  const best = game.best;
  game = freshGame();
  game.best = best;
  game.stage = STAGES.PLAY;
  ensureAudio();
  sfx.click();
}

function loseLife(reason) {
  if (game.turkey.invulnerable > 0 || game.stage !== STAGES.PLAY) return;
  game.lives -= 1;
  game.score = Math.max(0, game.score - 50);
  sfx.caught();
  if (game.lives <= 0) {
    endRun(false);
    return;
  }
  // Respawn at the last haystack visited (or the spawn / kitchen entry).
  game.turkey.x = game.lastHay.x;
  game.turkey.y = game.lastHay.y;
  game.turkey.invulnerable = TUNING.respawnInvulnerable;
  game.farmer.state = FARMER_STATE.PATROL;
  game.farmer.lastSeen = null;
  game.ovenHeat = 0;
}

function endRun(escaped) {
  game.stage = escaped ? STAGES.ESCAPED : STAGES.CAUGHT;
  if (escaped) {
    game.score += 500 + game.lives * 100 + Math.max(0, 300 - Math.floor(game.time));
    sfx.escape();
  }
  if (game.score > game.best) {
    game.best = game.score;
    saveBest(game.score);
  }
}

function collectCorn(c) {
  c.taken = true;
  game.cornCollected += 1;
  game.score += 100;
  game.farmer.speedBoost += 9; // the farmer gets quicker after every corn
  sfx.pickup();
  if (game.cornCollected >= TUNING.cornNeeded && !game.gateOpen) {
    game.gateOpen = true;
    sfx.gate();
  }
}

function dropDecoy() {
  if (game.decoys <= 0 || game.stage !== STAGES.PLAY) return;
  game.decoys -= 1;
  game.decoy = { x: game.turkey.x, y: game.turkey.y, ttl: 6 };
  game.turkey.decoyPoint = { x: game.turkey.x, y: game.turkey.y };
  game.farmer.state = FARMER_STATE.SEARCH;
  game.farmer.searchTimer = TUNING.searchTime;
  game.farmer.mark = '?';
  game.farmer.markTimer = 1.2;
  sfx.decoy();
}

function updateTurkey(dt, input) {
  const t = game.turkey;
  t.invulnerable = Math.max(0, t.invulnerable - dt);
  const vec = keyVector(input);
  let dir = vec;
  if (!dir && input.clickTarget) {
    const dx = input.clickTarget.x - t.x;
    const dy = input.clickTarget.y - t.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) {
      input.clickTarget = null;
    } else {
      dir = { x: dx / dist, y: dy / dist };
    }
  }
  const sprinting = dir && wantsSprint(input) && game.stamina > 1;
  const speed = sprinting ? TUNING.turkeySprint : TUNING.turkeyWalk;
  t.moving = Boolean(dir);
  if (dir) {
    const nx = t.x + dir.x * speed * dt;
    const ny = t.y + dir.y * speed * dt;
    const fixed = collideWalls(game.world, nx, ny, TUNING.turkeyRadius, game.gateOpen);
    t.x = fixed.x;
    t.y = fixed.y;
    if (sprinting) {
      game.stamina = Math.max(0, game.stamina - TUNING.staminaDrain * dt);
    }
    game.stepTimer -= dt;
    if (game.stepTimer <= 0) {
      game.stepTimer = sprinting ? 0.22 : 0.34;
      sfx.step();
    }
  }
  if (!sprinting) {
    game.stamina = Math.min(TUNING.staminaMax, game.stamina + TUNING.staminaRegen * dt);
  }
  updateTurkeyHidden(t, game.world);
  // Remember the last haystack as the respawn point.
  for (const h of game.world.haystacks) {
    if (Math.hypot(t.x - h.x, t.y - h.y) < h.r) {
      game.lastHay = { x: h.x, y: h.y };
    }
  }
  if (t.x > 660) game.lastHay = { x: game.world.kitchenEntry.x, y: game.world.kitchenEntry.y };
}

function updateKnife(dt) {
  const lane = game.world.knifeLane;
  const k = game.knife;
  k.x += k.dir * TUNING.knifeSpeed * dt;
  k.angle = k.dir > 0 ? 0 : Math.PI;
  if (k.x >= lane.x2) { k.x = lane.x2; k.dir = -1; }
  if (k.x <= lane.x1) { k.x = lane.x1; k.dir = 1; }
  game.knifeCooldown = Math.max(0, game.knifeCooldown - dt);
  const t = game.turkey;
  if (game.knifeCooldown <= 0 && Math.hypot(t.x - k.x, t.y - k.y) < TUNING.knifeRadius + TUNING.turkeyRadius - 4) {
    game.knifeCooldown = TUNING.knifeTouchCooldown;
    sfx.hurt();
    loseLife('knife');
  }
}

function updateOven(dt) {
  const o = game.world.oven;
  const t = game.turkey;
  const inside =
    t.x > o.x - 6 && t.x < o.x + o.w + 6 && t.y > o.y - 6 && t.y < o.y + o.h + 26;
  if (inside) {
    game.ovenHeat += dt;
    if (game.ovenHeat >= 2) {
      game.ovenHeat = 0;
      sfx.hurt();
      loseLife('oven');
    }
  } else {
    game.ovenHeat = Math.max(0, game.ovenHeat - dt * 2);
  }
}

function updatePlay(dt, input) {
  game.time += dt;
  updateTurkey(dt, input);
  updateFarmer(game.farmer, game.turkey, game.world, dt, game.gateOpen, {
    onSpotted: () => sfx.alert(),
    onLost: () => sfx.lost(),
  });
  updateKnife(dt);
  updateOven(dt);

  // Pickups.
  for (const c of game.world.corn) {
    if (!c.taken && Math.hypot(game.turkey.x - c.x, game.turkey.y - c.y) < 30) {
      collectCorn(c);
    }
  }
  // Caught by the farmer.
  if (
    game.turkey.invulnerable <= 0 &&
    !game.turkey.hidden &&
    Math.hypot(game.turkey.x - game.farmer.x, game.turkey.y - game.farmer.y) < TUNING.catchDistance
  ) {
    loseLife('farmer');
  }
  // Decoy fades.
  if (game.decoy) {
    game.decoy.ttl -= dt;
    if (game.decoy.ttl <= 0) game.decoy = null;
  }
  // Escape: reach the back door once the gate is open.
  const d = game.world.escapeDoor;
  if (
    game.gateOpen &&
    game.turkey.x > d.x - 10 && game.turkey.x < d.x + d.w + 10 &&
    game.turkey.y > d.y - 10 && game.turkey.y < d.y + d.h + 10
  ) {
    endRun(true);
  }
  if (consumePress(input, 'KeyC')) dropDecoy();
}

// Deterministic scenes for screenshots: ?shot=title|play|kitchen|end
function applyShot(shot) {
  if (shot === 'title') {
    game.stage = STAGES.TITLE;
    return;
  }
  if (shot === 'play') {
    game.stage = STAGES.PLAY;
    game.turkey.x = 385;
    game.turkey.y = 205;
    game.turkey.hidden = false;
    game.farmer.x = 520;
    game.farmer.y = 280;
    game.farmer.angle = Math.atan2(game.turkey.y - game.farmer.y, game.turkey.x - game.farmer.x);
    game.farmer.state = FARMER_STATE.CHASE;
    game.farmer.mark = '!';
    game.farmer.markTimer = 99;
    game.cornCollected = 1;
    game.world.corn[0].taken = true;
    game.score = 120;
    game.time = 23;
    game.stamina = 62;
    return;
  }
  if (shot === 'kitchen') {
    game.stage = STAGES.PLAY;
    game.gateOpen = true;
    game.cornCollected = 3;
    game.world.corn.forEach((c) => { c.taken = true; });
    game.turkey.x = 800;
    game.turkey.y = 380;
    game.farmer.x = 300;
    game.farmer.y = 300;
    game.farmer.state = FARMER_STATE.PATROL;
    game.knife.x = 810;
    game.knife.y = 480;
    game.score = 340;
    game.time = 61;
    game.stamina = 80;
    return;
  }
  if (shot === 'end') {
    game.stage = STAGES.ESCAPED;
    game.cornCollected = 3;
    game.score = 1240;
    game.time = 96;
    game.best = 1240;
    return;
  }
}

const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
// In a staged screenshot state the scene is frozen: the farmer holds
// his pose and the turkey stays put, so the render is reproducible.
const shotFrozen = Boolean(shot);
if (shot) applyShot(shot);

// Read-only handle for automated playtesting (state inspection only).
window.__hideGobble = {
  get stage() { return game.stage; },
  get lives() { return game.lives; },
  get stamina() { return Math.round(game.stamina); },
  get corn() { return game.cornCollected; },
  get score() { return game.score; },
  get gateOpen() { return game.gateOpen; },
  get farmerState() { return game.farmer.state; },
  get turkey() { return { x: Math.round(game.turkey.x), y: Math.round(game.turkey.y), hidden: game.turkey.hidden }; },
  get farmer() { return { x: Math.round(game.farmer.x), y: Math.round(game.farmer.y) }; },
  get time() { return Math.round(game.time); },
  get paused() { return game.paused; },
  teleport(x, y) { game.turkey.x = x; game.turkey.y = y; },
  setFarmer(x, y) { game.farmer.x = x; game.farmer.y = y; },
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.stage === STAGES.PLAY) game.paused = true;
});
window.addEventListener('blur', () => {
  if (game.stage === STAGES.PLAY) game.paused = true;
});

canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (game.stage === STAGES.TITLE) startRun();
  else if (game.stage === STAGES.CAUGHT || game.stage === STAGES.ESCAPED) startRun();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  if (consumePress(input, 'KeyM')) {
    game.muted = !game.muted;
  }
  if (game.stage === STAGES.TITLE) {
    if (consumePress(input, 'Enter') || consumePress(input, 'Space')) startRun();
  } else if (game.stage === STAGES.CAUGHT || game.stage === STAGES.ESCAPED) {
    if (consumePress(input, 'KeyR') || consumePress(input, 'Enter') || consumePress(input, 'Space')) startRun();
  } else if (game.stage === STAGES.PLAY) {
    if (consumePress(input, 'KeyP')) game.paused = !game.paused;
    if (consumePress(input, 'KeyR')) startRun();
    if (!game.paused && !shotFrozen) updatePlay(dt, input);
  }

  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (game.stage === STAGES.TITLE) {
    drawTitle(ctx, game.best);
  } else {
    drawWorld(ctx, game, time);
    drawHud(ctx, game);
    if (game.stage === STAGES.CAUGHT || game.stage === STAGES.ESCAPED) drawEnd(ctx, game);
    else if (game.paused) drawPaused(ctx);
  }
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
