// Rendering: the storm cliff, the two fighters, hit effects and the HUD.
// One clear job: draw everything, on a 1280x720 canvas, from the game state.
// The fighters are drawn as large articulated vector figures so they read at thumbnail size.

import { GROUND_Y, STAGE, VIEW } from './config.js';
import { STATE } from './fighter.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/* ------------------------------------------------------------------ stage */

export function drawStage(ctx, t, flash, rain) {
  const { width, height } = VIEW;
  // Sky: deep indigo, warm glow at the horizon where the storm breaks.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.55, STAGE.skyMid);
  sky.addColorStop(0.82, STAGE.skyLow);
  sky.addColorStop(1, '#120e22');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 46; i += 1) {
    const sx = (i * 277) % width;
    const sy = (i * 131) % 260;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = 0.25 + 0.45 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon, half-hidden by a cloud.
  const mx = 1010;
  const my = 118;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  glow.addColorStop(0, 'rgba(244,234,210,0.5)');
  glow.addColorStop(1, 'rgba(244,234,210,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 150, my - 150, 300, 300);
  ctx.fillStyle = STAGE.moon;
  ctx.beginPath();
  ctx.arc(mx, my, 52, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,170,140,0.55)';
  ctx.beginPath();
  ctx.arc(mx - 16, my - 8, 10, 0, TAU);
  ctx.arc(mx + 14, my + 16, 7, 0, TAU);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(16,12,34,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 331 + t * (8 + i * 3)) % (width + 360)) - 180;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 26, 0, 0, TAU);
    ctx.ellipse(cx + 90, cy + 10, 110, 20, 0, 0, TAU);
    ctx.fill();
  }

  // Lightning: a jagged bolt plus a sky flash (kept soft so it never whites the scene out).
  if (flash > 0) {
    ctx.globalAlpha = Math.min(0.5, flash * 0.55);
    ctx.fillStyle = '#cdd8ff';
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#f4f8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    let lx = 330;
    let ly = 0;
    ctx.moveTo(lx, ly);
    while (ly < 300) {
      lx += (Math.random() - 0.5) * 70;
      ly += 34 + Math.random() * 30;
      ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,200,255,0.5)';
    ctx.lineWidth = 12;
    ctx.stroke();
  }

  // Far cliffs, jagged silhouettes.
  ctx.fillStyle = '#14102a';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(90, 380);
  ctx.lineTo(180, 440);
  ctx.lineTo(260, 360);
  ctx.lineTo(340, 460);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(width, 470);
  ctx.lineTo(width - 80, 390);
  ctx.lineTo(width - 190, 450);
  ctx.lineTo(width - 280, 370);
  ctx.lineTo(width - 360, 460);
  ctx.lineTo(width, 470);
  ctx.closePath();
  ctx.fill();

  // Rain, slanted by the wind.
  ctx.strokeStyle = 'rgba(170,200,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < STAGE.rain; i += 1) {
    const rx = (i * 97 + t * 620) % (width + 60) - 30;
    const ry = (i * 173 + t * 900) % (height + 40) - 20;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 20);
  }
  ctx.stroke();

  // The stone platform.
  ctx.fillStyle = '#2b2740';
  ctx.fillRect(0, GROUND_Y, width, height - GROUND_Y);
  ctx.fillStyle = '#3a3357';
  ctx.fillRect(0, GROUND_Y, width, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const px = 60 + i * 140;
    ctx.beginPath();
    ctx.moveTo(px, GROUND_Y + 12);
    ctx.lineTo(px + 18, GROUND_Y + 46);
    ctx.lineTo(px + 6, GROUND_Y + 84);
    ctx.stroke();
  }
  // A glowing crack down the middle, where the storm split the stone.
  ctx.strokeStyle = 'rgba(56,225,255,0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(640, GROUND_Y + 8);
  ctx.lineTo(628, GROUND_Y + 40);
  ctx.lineTo(652, GROUND_Y + 70);
  ctx.lineTo(636, GROUND_Y + 100);
  ctx.stroke();

  // Braziers at both ends, flames flickering.
  for (const tx of STAGE.torches) drawTorch(ctx, tx, GROUND_Y, t);
}

function drawTorch(ctx, x, y, t) {
  // Post.
  ctx.fillStyle = '#1a1626';
  ctx.fillRect(x - 5, y - 64, 10, 64);
  ctx.fillStyle = '#241f38';
  rr(ctx, x - 16, y - 74, 32, 14, 4);
  ctx.fill();
  // Flame.
  const flick = Math.sin(t * 9 + x) * 3 + Math.sin(t * 17 + x * 2) * 2;
  const grad = ctx.createLinearGradient(0, y - 118, 0, y - 72);
  grad.addColorStop(0, '#ffe9a8');
  grad.addColorStop(0.5, '#ff9a3d');
  grad.addColorStop(1, '#d84a12');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 72);
  ctx.quadraticCurveTo(x - 14, y - 96 + flick, x + flick * 0.5, y - 118 + flick);
  ctx.quadraticCurveTo(x + 14, y - 96 + flick, x + 11, y - 72);
  ctx.closePath();
  ctx.fill();
  // Warm light on the stone.
  const light = ctx.createRadialGradient(x, y - 90, 4, x, y - 90, 90);
  light.addColorStop(0, 'rgba(255,170,70,0.30)');
  light.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = light;
  ctx.fillRect(x - 90, y - 180, 180, 180);
}

/* --------------------------------------------------------------- fighters */

function drawBlade(ctx, f, swing) {
  // RAYN's long lightning blade, glowing at the edge. It leaves from the hand, forward.
  // The swing raises it, then brings it level at the hit.
  const def = f.def;
  ctx.save();
  ctx.rotate(-0.7 + swing * 0.47);
  ctx.shadowColor = def.colour;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = def.accent;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(86, -4);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = def.colour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(86, -4);
  ctx.stroke();
  // Hilt and guard, in the hand.
  ctx.strokeStyle = '#d8c9a8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(4, 0);
  ctx.stroke();
  ctx.fillStyle = '#c9a94a';
  ctx.fillRect(-2, -8, 6, 16);
  ctx.restore();
}

function drawHammer(ctx, f, swing) {
  // KORV's storm hammer: a big head on a long haft, held in the hand, forward.
  const def = f.def;
  ctx.save();
  ctx.rotate(-0.7 + swing * 0.47);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(58, -8);
  ctx.stroke();
  ctx.save();
  ctx.translate(64, -10);
  ctx.shadowColor = def.colour;
  ctx.shadowBlur = 14;
  ctx.fillStyle = def.dark;
  rr(ctx, -18, -26, 38, 52, 9);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = def.colour;
  rr(ctx, -18, -26, 38, 14, 7);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Draw one fighter. `t` is the running clock, for idle bob and flame flicker. */
export function drawFighter(ctx, f, t) {
  const def = f.def;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  // Bigger presence: the figure is drawn at 1.3x so it reads at thumbnail size.
  ctx.scale(1.3, 1.3);

  // Shadow on the stone.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 56, 9, 0, 0, TAU);
  ctx.fill();

  // KO: lying flat on the platform.
  if (f.state === STATE.KO) {
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.translate(10, -52);
  }

  const bob = Math.sin(f.bobPhase) * 2.5;
  const attackT = f.attack ? f.attack.t : 0;
  const move = f.attack ? f.attack.move : null;
  // How far the attack has swung: 0 at wind-up, 1 at the hit, back to 0.
  let swing = 0;
  let lunge = 0;
  if (f.attack && move) {
    const total = move.startup + move.active + move.recovery;
    const p = Math.min(1, attackT / total);
    swing = Math.sin(p * Math.PI) * 1.5;
    lunge = Math.sin(p * Math.PI) * 22;
  }
  const recoil = f.state === STATE.HIT ? -12 : f.state === STATE.STAGGER ? -7 : 0;
  const guard = f.state === STATE.BLOCK ? -9 : 0;
  const jumpLift = f.onGround ? 0 : -40;
  const walkSwing = f.state === STATE.WALK ? Math.sin(f.walkPhase) * 14 : 0;

  ctx.translate(lunge + recoil + guard, jumpLift + bob);

  // Legs: thick, wide stance. Back leg, then front leg so the front overlaps.
  const hipY = -92;
  const footY = 0;
  const legSpread = f.state === STATE.WALK ? walkSwing : 12;
  limb(ctx, -8, hipY, -26 - legSpread * 0.4, footY, 19, '#16121f');
  limb(ctx, 8, hipY, 24 + legSpread * 0.4, footY, 19, '#211a33');
  // Boots.
  ctx.fillStyle = def.dark;
  rr(ctx, -40 - legSpread * 0.4, -12, 30, 14, 6);
  ctx.fill();
  rr(ctx, 14 + legSpread * 0.4, -12, 30, 14, 6);
  ctx.fill();

  // Torso: broad, tapered fighting gi / plate.
  ctx.fillStyle = def.dark;
  ctx.beginPath();
  ctx.moveTo(-28, hipY);
  ctx.lineTo(-32, -152);
  ctx.lineTo(28, -152);
  ctx.lineTo(24, hipY);
  ctx.closePath();
  ctx.fill();
  // Chest plate in the fighter's colour.
  ctx.fillStyle = def.colour;
  ctx.beginPath();
  ctx.moveTo(-32, -152);
  ctx.lineTo(28, -152);
  ctx.lineTo(24, -126);
  ctx.lineTo(-28, -126);
  ctx.closePath();
  ctx.fill();
  // Shoulder pads.
  ctx.fillStyle = def.dark;
  ctx.beginPath();
  ctx.arc(-26, -146, 13, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(26, -146, 13, 0, TAU);
  ctx.fill();
  // Belt and sash.
  ctx.fillStyle = '#0d0a18';
  ctx.fillRect(-30, -100, 58, 11);
  ctx.fillStyle = def.colour;
  ctx.fillRect(-30, -100, 58, 4);

  // Head, bigger so the face reads.
  const headY = -172;
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(4, headY, 20, 0, TAU);
  ctx.fill();
  if (def.id === 'rayn') {
    // White headband + swept hair.
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(-14, headY - 13, 40, 8);
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.moveTo(-12, headY - 11);
    ctx.quadraticCurveTo(-30, headY - 30, -9, headY - 34);
    ctx.quadraticCurveTo(7, headY - 38, 17, headY - 24);
    ctx.closePath();
    ctx.fill();
    // Headband tails.
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.moveTo(-14, headY - 8);
    ctx.quadraticCurveTo(-34, headY + 2, -30, headY + 16);
    ctx.quadraticCurveTo(-22, headY + 4, -14, headY + 2);
    ctx.closePath();
    ctx.fill();
  } else {
    // Horned helm.
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(4, headY, 21, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-14, headY - 8);
    ctx.quadraticCurveTo(-34, headY - 32, -38, headY - 38);
    ctx.quadraticCurveTo(-20, headY - 28, -9, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(22, headY - 8);
    ctx.quadraticCurveTo(42, headY - 32, 46, headY - 38);
    ctx.quadraticCurveTo(28, headY - 28, 17, headY - 12);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes, always looking at the foe.
  ctx.fillStyle = '#14101f';
  ctx.fillRect(14, headY - 4, 5, 6);

  // Back arm.
  limb(ctx, -18, -140, -36, -104, 15, '#16121f');
  // Front arm + weapon, raised when attacking, up in guard when blocking.
  // The arm comes level at the hit, so the weapon points at the foe, not the floor.
  const armRaise = f.state === STATE.BLOCK ? -0.7 : -0.4 + swing * 0.27;
  ctx.save();
  ctx.translate(18, -140);
  ctx.rotate(armRaise);
  limb(ctx, 0, 0, 30, 20, 15, '#211a33');
  ctx.translate(30, 20);
  if (def.id === 'rayn') drawBlade(ctx, f, swing);
  else drawHammer(ctx, f, swing);
  ctx.restore();

  // Stagger stars.
  if (f.state === STATE.STAGGER) {
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 3; i += 1) {
      const a = t * 4 + (i * TAU) / 3;
      ctx.beginPath();
      ctx.arc(4 + Math.cos(a) * 30, headY - 30 + Math.sin(a) * 9, 5, 0, TAU);
      ctx.fill();
    }
  }

  ctx.restore();
}

/* --------------------------------------------------------------- effects */

export function drawEffects(ctx, fx, shake) {
  for (const e of fx) {
    if (e.type === 'hit') {
      // Star burst + flying sparks.
      const p = 1 - e.t / 0.28;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalAlpha = Math.max(0, p);
      ctx.strokeStyle = e.heavy ? '#ffb13d' : '#ffe9a8';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i += 1) {
        const a = (i * TAU) / 8 + 0.4;
        const r = 12 + (1 - p) * 30;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 7 * p + 2, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (e.type === 'block') {
      const p = 1 - e.t / 0.22;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalAlpha = Math.max(0, p);
      ctx.strokeStyle = '#bfe9ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 10 + (1 - p) * 22, 0, TAU);
      ctx.stroke();
      ctx.restore();
    } else if (e.type === 'parry') {
      const p = 1 - e.t / 0.5;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalAlpha = Math.max(0, p);
      ctx.strokeStyle = '#38e1ff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + (1 - p) * 46, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#b8f6ff';
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PARRY!', 0, -52);
      ctx.restore();
    }
  }
  if (shake > 0) {
    // Screen shake is applied by the caller through the context transform.
  }
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const fl of floaters) {
    const p = 1 - fl.t / 0.8;
    ctx.globalAlpha = Math.max(0, p);
    ctx.font = `900 ${fl.big ? 44 : 28}px system-ui, sans-serif`;
    ctx.fillStyle = fl.colour;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 5;
    ctx.strokeText(fl.text, fl.x, fl.y - fl.t * 60);
    ctx.fillText(fl.text, fl.x, fl.y - fl.t * 60);
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------- HUD */

function bar(ctx, x, y, w, h, frac, colour, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  const inner = Math.max(0, Math.min(1, frac));
  const bw = (w - 6) * inner;
  const bx = flip ? x + 3 + (w - 6 - bw) : x + 3;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#59e391');
  grad.addColorStop(0.55, '#f5d90a');
  grad.addColorStop(1, '#ff4d4d');
  ctx.fillStyle = grad;
  rr(ctx, bx, y + 3, bw, h - 6, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6);
  ctx.stroke();
}

function meterBar(ctx, x, y, w, h, frac, colour, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  const bw = (w - 4) * Math.max(0, Math.min(1, frac));
  const bx = flip ? x + 2 + (w - 4 - bw) : x + 2;
  ctx.fillStyle = frac >= 0.5 ? colour : '#7a6a9a';
  rr(ctx, bx, y + 2, bw, h - 4, 3);
  ctx.fill();
}

export function drawHUD(ctx, a, b, timeLeft, round, phase) {
  const top = 22;
  // Names.
  ctx.textAlign = 'left';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillStyle = a.def.colour;
  ctx.fillText(a.def.name, 40, top + 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = b.def.colour;
  ctx.fillText(b.def.name, 1240, top + 24);
  // Health bars.
  bar(ctx, 40, top + 34, 480, 22, a.hp / 100, a.def.colour, false);
  bar(ctx, 760, top + 34, 480, 22, b.hp / 100, b.def.colour, true);
  // Super meters.
  meterBar(ctx, 40, top + 62, 300, 10, a.meter / 100, a.def.colour, false);
  meterBar(ctx, 940, top + 62, 300, 10, b.meter / 100, b.def.colour, true);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = a.meter >= 50 ? a.def.colour : '#9a8fb8';
  ctx.fillText(a.meter >= 50 ? 'SPECIAL READY — H' : 'SUPER', 40, top + 88);
  ctx.textAlign = 'right';
  ctx.fillStyle = b.meter >= 50 ? b.def.colour : '#9a8fb8';
  ctx.fillText(b.meter >= 50 ? 'SPECIAL READY — L' : 'SUPER', 1240, top + 88);
  // Round pips.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.roundsWon ? a.def.colour : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 24, top + 104, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = i < b.roundsWon ? b.def.colour : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 24, top + 104, 7, 0, TAU);
    ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(640, top + 44, 34, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = timeLeft <= 10 ? '#ff5a5a' : '#ffffff';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), 640, top + 56);
  // Round label.
  ctx.fillStyle = '#cfc6e8';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`ROUND ${round}`, 640, top + 100);
}

/** Big centre announcement (ROUND 1 / FIGHT! / K.O.! / winner). */
export function drawAnnounce(ctx, text, sub, colour) {
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = colour || '#38e1ff';
  ctx.shadowBlur = 26;
  ctx.fillStyle = colour || '#ffffff';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.lineWidth = 10;
  ctx.strokeText(text, 640, 330);
  ctx.fillText(text, 640, 330);
  ctx.restore();
  if (sub) {
    ctx.fillStyle = '#e8e2ff';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(sub, 640, 380);
  }
}

/** Title screen: the name, both fighters facing off, controls. */
export function drawTitle(ctx, a, b, t) {
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = '#38e1ff';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#f4f8ff';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('STORMBREAK', 640, 190);
  ctx.fillText('DUEL', 640, 290);
  ctx.restore();
  ctx.fillStyle = '#ffb13d';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('TWO PLAYERS · ONE KEYBOARD · BEST OF THREE', 640, 340);
  // The two fighters, posed.
  drawFighter(ctx, a, t);
  drawFighter(ctx, b, t);
  ctx.fillStyle = '#cfc6e8';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('P1 — A/D move · W jump · S block · F light · G heavy · H special', 640, 560);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · J light · K heavy · L special', 640, 592);
  const blink = Math.sin(t * 4) > 0;
  if (blink) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 650);
  }
  ctx.fillStyle = '#8a80a8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('M — mute · R — restart a match', 640, 690);
}

/** Character select: both fighters large, with names, titles and move lists. */
export function drawSelect(ctx, a, b, pickA, pickB, t) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4f8ff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 96);
  const panels = [
    { f: a, x: 330, pick: pickA, label: 'P1 — A / D to change' },
    { f: b, x: 950, pick: pickB, label: 'P2 — ← / → to change' },
  ];
  for (const p of panels) {
    const def = p.f.def;
    ctx.fillStyle = 'rgba(10,8,24,0.72)';
    rr(ctx, p.x - 250, 140, 500, 400, 18);
    ctx.fill();
    ctx.strokeStyle = def.colour;
    ctx.lineWidth = 3;
    rr(ctx, p.x - 250, 140, 500, 400, 18);
    ctx.stroke();
    ctx.fillStyle = def.colour;
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText(def.name, p.x, 196);
    ctx.fillStyle = '#cfc6e8';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(def.title, p.x, 228);
    // The fighter, posed in the panel.
    const ghost = { ...p.f, x: p.x, y: 520, facing: p.x < 640 ? 1 : -1, state: STATE.IDLE, bobPhase: t * 2, walkPhase: 0, attack: null };
    drawFighter(ctx, ghost, t);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8e2ff';
    ctx.font = '700 19px system-ui, sans-serif';
    const moves = Object.values(def.moves);
    moves.forEach((m, i) => {
      ctx.fillText(`${m.name} — ${m.damage} dmg · range ${m.range}`, p.x - 210, 470 + i * 30);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a80a8';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText(p.label, p.x, 570);
  }
  const blink = Math.sin(t * 4) > 0;
  if (blink) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FIGHT', 640, 640);
  }
}
