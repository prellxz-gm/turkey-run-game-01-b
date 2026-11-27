// Hide & Gobble — every drawing: the farmyard, the kitchen,
// the turkey, the farmer and his vision cone, the HUD, and
// the title and end screens. All art is drawn in code.

import { PALETTE, TUNING, VIEW } from './config.js';
import { FARMER_STATE } from './farmer.js';
import { GATE, KITCHEN_X } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGround(ctx, world, time) {
  // Farmyard grass with a dirt path.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, KITCHEN_X, VIEW.h);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 97) % KITCHEN_X;
    const gy = (i * 61) % VIEW.h;
    ctx.fillRect(gx, gy, 26, 5);
  }
  ctx.fillStyle = PALETTE.dirt;
  ctx.fillRect(60, 470, 560, 44);
  ctx.fillRect(300, 60, 44, 480);
  ctx.fillStyle = PALETTE.dirtDark;
  for (let i = 0; i < 12; i++) ctx.fillRect(80 + i * 46, 488, 18, 6);

  // Kitchen: checkerboard tiles.
  const tile = 40;
  for (let ty = 0; ty < VIEW.h / tile; ty++) {
    for (let tx = 0; tx < (VIEW.w - KITCHEN_X) / tile; tx++) {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? PALETTE.kitchenFloor : PALETTE.kitchenTile;
      ctx.fillRect(KITCHEN_X + tx * tile, ty * tile, tile, tile);
    }
  }

  // Dividing wall with the gate gap.
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(640, 14, 20, 238);
  ctx.fillRect(640, 348, 20, 238);
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(640, 14, 20, 8);
  ctx.fillRect(640, 348, 20, 8);
}

function drawBarn(ctx) {
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(60, 60, 150, 96);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(50, 62);
  ctx.lineTo(135, 14);
  ctx.lineTo(220, 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d1f16';
  ctx.lineWidth = 4;
  ctx.strokeRect(118, 104, 34, 52);
  ctx.beginPath();
  ctx.moveTo(118, 104);
  ctx.lineTo(152, 156);
  ctx.moveTo(152, 104);
  ctx.lineTo(118, 156);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('BARN', 96, 88);
}

function drawHaystack(ctx, h, time) {
  ctx.fillStyle = PALETTE.hayDark;
  ctx.beginPath();
  ctx.arc(h.x, h.y + 4, h.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8871f';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(h.x, h.y + 2, h.r - 8, 0.4 + i * 0.5, 0.9 + i * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c5a10';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE', h.x, h.y - h.r - 6);
  ctx.textAlign = 'left';
}

function drawBush(ctx, b) {
  ctx.fillStyle = '#2c5a20';
  ctx.beginPath();
  ctx.arc(b.x, b.y + 3, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bush;
  ctx.beginPath();
  ctx.arc(b.x - 8, b.y - 4, b.r * 0.7, 0, Math.PI * 2);
  ctx.arc(b.x + 9, b.y - 6, b.r * 0.65, 0, Math.PI * 2);
  ctx.arc(b.x, b.y + 6, b.r * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawCorn(ctx, c, time) {
  const bob = Math.sin(time * 3 + c.x) * 3;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = '#2f7a1e';
  ctx.beginPath();
  ctx.ellipse(0, 12, 5, 12, 0.5, 0, Math.PI * 2);
  ctx.ellipse(0, 12, 5, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-8, i * 7);
    ctx.lineTo(8, i * 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGate(ctx, gateOpen) {
  ctx.fillStyle = gateOpen ? '#4a7a2e' : '#8a5a2b';
  ctx.fillRect(GATE.x - 2, GATE.y, GATE.w + 4, GATE.h);
  // Label on a dark chip so it reads over both the wall and the tiles.
  ctx.fillStyle = 'rgba(30, 20, 8, 0.85)';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  const label = gateOpen ? 'OPEN' : 'LOCKED';
  const lw = ctx.measureText(label).width + 12;
  roundRect(ctx, GATE.x + GATE.w / 2 - lw / 2, GATE.y - 22, lw, 18, 4);
  ctx.fill();
  ctx.fillStyle = gateOpen ? '#7dff8a' : '#ffd21f';
  ctx.fillText(label, GATE.x + GATE.w / 2, GATE.y - 9);
  ctx.textAlign = 'left';
}

function drawOven(ctx, world, time) {
  const o = world.oven;
  const flicker = 0.6 + Math.sin(time * 6) * 0.25;
  ctx.save();
  ctx.globalAlpha = flicker * 0.45;
  ctx.fillStyle = PALETTE.ovenGlow;
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h + 14, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.oven;
  roundRect(ctx, o.x, o.y, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenGlow;
  roundRect(ctx, o.x + 18, o.y + 14, o.w - 36, o.h - 30, 6);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(o.x + 34, o.y + o.h - 18);
  ctx.quadraticCurveTo(o.x + 55, o.y + 4, o.x + 76, o.y + o.h - 18);
  ctx.quadraticCurveTo(o.x + 96, o.y + 10, o.x + 112, o.y + o.h - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN — HOT!', o.x + o.w / 2, o.y + o.h + 30);
  ctx.textAlign = 'left';
}

function drawKnife(ctx, knife, time) {
  const glint = (Math.sin(time * 5) + 1) / 2;
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.angle);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-26, -4, 20, 8);
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(-6, -7);
  ctx.lineTo(30, 0);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${0.4 + glint * 0.6})`;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.lineTo(20, 0);
  ctx.lineTo(4, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CARVING KNIFE', knife.x, knife.y - 24);
  ctx.textAlign = 'left';
}

function drawEscapeDoor(ctx, world, time) {
  const d = world.escapeDoor;
  const glow = 0.5 + Math.sin(time * 3) * 0.3;
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#7dff8a';
  ctx.fillRect(d.x - 6, d.y - 6, d.w + 12, d.h + 12);
  ctx.restore();
  ctx.fillStyle = '#3f7a2e';
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = '#c9f7c9';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', d.x + d.w / 2, d.y + d.h / 2 + 5);
  ctx.fillText('→', d.x + d.w / 2, d.y + d.h / 2 + 22);
  ctx.textAlign = 'left';
}

function drawTurkey(ctx, turkey, time) {
  const bob = turkey.moving ? Math.sin(time * 14) * 2 : Math.sin(time * 2) * 1;
  ctx.save();
  ctx.translate(turkey.x, turkey.y + bob);
  if (turkey.invulnerable > 0 && Math.floor(time * 8) % 2 === 0) ctx.globalAlpha = 0.4;
  // Tail feathers.
  ctx.fillStyle = '#b56a1f';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.35 + Math.PI);
    ctx.beginPath();
    ctx.ellipse(0, -22, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a34d16';
  ctx.beginPath();
  ctx.ellipse(-4, 4, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(12, -12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(20, -13);
  ctx.lineTo(28, -10);
  ctx.lineTo(20, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(15, -4, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(14, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (turkey.hidden) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.95)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', turkey.x, turkey.y - 30);
    ctx.textAlign = 'left';
  }
}

function drawFarmer(ctx, farmer, time) {
  // Vision cone.
  const coneColor =
    farmer.state === FARMER_STATE.CHASE
      ? PALETTE.coneChase
      : farmer.state === FARMER_STATE.SEARCH
        ? PALETTE.coneSuspicious
        : PALETTE.coneCalm;
  ctx.fillStyle = coneColor;
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  ctx.arc(
    farmer.x, farmer.y, 235,
    farmer.angle - 0.62, farmer.angle + 0.62,
  );
  ctx.closePath();
  ctx.fill();

  const walk = Math.sin(time * 8) * 3;
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  // Legs.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-5, 6);
  ctx.lineTo(-5 + walk, 18);
  ctx.moveTo(5, 6);
  ctx.lineTo(5 - walk, 18);
  ctx.stroke();
  // Body: blue shirt, overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -13, -8, 26, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#2e4a6e';
  ctx.fillRect(-13, 6, 26, 8);
  // Arms.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(-19, 8);
  ctx.moveTo(12, -2);
  ctx.lineTo(19, 8);
  ctx.stroke();
  // Head.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -16, 10, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -22, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -23, 8, Math.PI, 0);
  ctx.fill();
  // Eyes look along facing.
  ctx.fillStyle = '#222';
  const ex = Math.cos(farmer.angle) * 3;
  const ey = Math.sin(farmer.angle) * 3;
  ctx.beginPath();
  ctx.arc(-3 + ex, -16 + ey, 1.6, 0, Math.PI * 2);
  ctx.arc(4 + ex, -16 + ey, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (farmer.mark && farmer.markTimer > 0) {
    ctx.fillStyle = farmer.mark === '!' ? '#ff2e1f' : '#ffb347';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.strokeText(farmer.mark, farmer.x, farmer.y - 40);
    ctx.fillText(farmer.mark, farmer.x, farmer.y - 40);
    ctx.textAlign = 'left';
  }
}

function drawDecoy(ctx, decoy) {
  if (!decoy) return;
  ctx.fillStyle = PALETTE.corn;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(decoy.x - 16 + i * 8, decoy.y + Math.sin(i * 2) * 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWorld(ctx, game, time) {
  drawGround(ctx, game.world, time);
  drawBarn(ctx);
  for (const h of game.world.haystacks) drawHaystack(ctx, h, time);
  for (const b of game.world.bushes) drawBush(ctx, b);
  for (const c of game.world.corn) if (!c.taken) drawCorn(ctx, c, time);
  drawGate(ctx, game.gateOpen);
  drawOven(ctx, game.world, time);
  drawKnife(ctx, game.knife, time);
  drawEscapeDoor(ctx, game.world, time);
  drawDecoy(ctx, game.decoy);
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);
}

export function drawHud(ctx, game) {
  const g = game;
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 8, 8, 944, 40, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 16px sans-serif';
  // Lives as hearts.
  ctx.fillText('Lives:', 22, 34);
  let lx = 82;
  for (let i = 0; i < TUNING.lives; i++) {
    ctx.fillStyle = i < g.lives ? '#ff4d6d' : '#5a4a3a';
    ctx.beginPath();
    ctx.arc(lx, 28, 7, 0, Math.PI * 2);
    ctx.fill();
    lx += 20;
  }
  // Stamina bar.
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText('Stamina', 158, 34);
  ctx.fillStyle = '#3a2f1e';
  ctx.fillRect(232, 20, 90, 14);
  ctx.fillStyle = g.stamina > 30 ? '#7dff8a' : '#ffb347';
  ctx.fillRect(232, 20, 90 * (g.stamina / TUNING.staminaMax), 14);
  // Corn, decoys, time, score — fixed slots so nothing overlaps.
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(`Corn ${g.cornCollected}/${TUNING.cornNeeded}`, 340, 34);
  ctx.fillText(`Decoys ${g.decoys}`, 452, 34);
  ctx.fillText(`${Math.floor(g.time)}s`, 556, 34);
  ctx.fillText(`Score ${g.score}`, 614, 34);
  // Alert state chip on the right.
  const alertText =
    g.farmer.state === FARMER_STATE.CHASE ? 'SPOTTED — RUN!' :
    g.farmer.state === FARMER_STATE.SEARCH ? 'SEARCHING…' : 'HIDDEN / SAFE';
  const alertColor =
    g.farmer.state === FARMER_STATE.CHASE ? '#ff2e1f' :
    g.farmer.state === FARMER_STATE.SEARCH ? '#ffb347' : '#7dff8a';
  ctx.fillStyle = alertColor;
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(alertText).width;
  ctx.fillText(alertText, VIEW.w - 24 - w, 34);

  // Hint line at the bottom.
  ctx.fillStyle = 'rgba(30, 20, 8, 0.72)';
  ctx.fillRect(8, VIEW.h - 30, 944, 22);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '13px sans-serif';
  ctx.fillText(
    'Move: WASD / Arrows / Click  •  Sprint: Shift  •  Decoy: C  •  Pause: P  •  Mute: M  •  Restart: R',
    16, VIEW.h - 14,
  );
  if (g.turkey.hidden) {
    ctx.fillStyle = '#7dff8a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('You are HIDDEN in the hay — the farmer walks past.', 560, VIEW.h - 14);
  }
}

function drawPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 210, 90, 540, 420, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 4;
  roundRect(ctx, 210, 90, 540, 420, 14);
  ctx.stroke();
  ctx.fillStyle = accent || '#8a5a2b';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.w / 2, 160);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '17px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.w / 2, 210 + i * 32);
  });
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = '#c97b2e';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(60 + i * 130, 560, 40, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE & GOBBLE', VIEW.w / 2, 130);
  ctx.fillStyle = '#7a2a10';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('A turkey stealth escape — Thanksgiving is coming. Do not get caught.', VIEW.w / 2, 170);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '18px sans-serif';
  const lines = [
    'Sneak past the farmer — stay out of his vision cone.',
    'Hide in haystacks and bushes. Sprint with Shift (watch stamina).',
    'Drop a corn decoy with C to lure him away.',
    'Collect 3 golden corn to unlock the kitchen gate.',
    'Dash past the hot oven and the patrolling carving knife,',
    'then reach the green EXIT door to escape!',
    '',
    'Move: WASD / Arrows / Click-to-move   •   Pause: P   •   Mute: M',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, 220 + i * 30));
  ctx.fillStyle = '#a33b2e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press ENTER or CLICK to start', VIEW.w / 2, 500);
  if (best > 0) {
    ctx.fillStyle = '#3a2a18';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Best score: ${best}`, VIEW.w / 2, 536);
  }
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game) {
  const escaped = game.stage === 'escaped';
  const title = escaped ? 'ESCAPED!' : 'CAUGHT!';
  const accent = escaped ? '#2e7a1e' : '#a33b2e';
  const lines = [
    escaped
      ? 'You slipped out the back door — no Thanksgiving dinner today!'
      : 'The farmer got you. The oven was already warm…',
    '',
    `Score: ${game.score}    Corn: ${game.cornCollected}/${TUNING.cornNeeded}`,
    `Time: ${Math.floor(game.time)}s    Escapes: ${escaped ? 1 : 0}`,
    `Best score: ${game.best}`,
    '',
    'Press R or CLICK to play again',
  ];
  drawPanel(ctx, title, lines, accent);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW.w / 2, VIEW.h / 2);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to resume', VIEW.w / 2, VIEW.h / 2 + 36);
  ctx.textAlign = 'left';
}
