// STORMBREAK DUEL — the game loop and screens.
// One clear job: run the match (title → select → rounds → winner), step the fighters,
// and hand every frame to the renderer. Combat rules live in combat.js, drawing in render.js.

import { GROUND_Y, KEYS, ROUND_TIME, ROUNDS_TO_WIN, VIEW } from './config.js';
import { bindInput, endFrameInput, isDown, onAnyKey, wasPressed } from './input.js';
import { comboHit, comboText, comboTick, makeCombo, resolveCombat, roundWinner } from './combat.js';
import { makeFighter, resetFighter, startAttack, STATE, stepFighter } from './fighter.js';
import { drawAnnounce, drawEffects, drawFighter, drawFloaters, drawHUD, drawSelect, drawStage, drawTitle } from './render.js';
import { sfxBell, sfxHit, sfxKO, sfxSelect, sfxSpecial, sfxThunder, sfxWhoosh, thunderAmbience, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const P1_START_X = 420;
const P2_START_X = 860;

// The whole match state, in one object so shots.js can stage it.
const g = {
  screen: 'title', // title | select | fight
  phase: 'intro', // intro | announce | fight | roundEnd | over
  phaseT: 0,
  timer: ROUND_TIME,
  round: 1,
  a: makeFighter('rayn', 1, P1_START_X),
  b: makeFighter('korv', -1, P2_START_X),
  pickA: 'rayn',
  pickB: 'korv',
  comboA: makeCombo(),
  comboB: makeCombo(),
  fx: [],
  floaters: [],
  flash: 0,
  shake: 0,
  winner: null,
  announce: '',
  announceSub: '',
  t: 0,
  shot: null,
};

function selectFighter(slot, id) {
  if (slot === 'a') {
    g.pickA = id;
    g.a = makeFighter(id, 1, P1_START_X);
  } else {
    g.pickB = id;
    g.b = makeFighter(id, -1, P2_START_X);
  }
  sfxSelect();
}

function startRound() {
  resetFighter(g.a, P1_START_X);
  resetFighter(g.b, P2_START_X);
  g.timer = ROUND_TIME;
  g.comboA = makeCombo();
  g.comboB = makeCombo();
  g.fx = [];
  g.floaters = [];
  g.phase = 'announce';
  g.phaseT = 0;
  g.announce = `ROUND ${g.round}`;
  g.announceSub = '';
  sfxBell();
}

function startMatch() {
  g.a.roundsWon = 0;
  g.b.roundsWon = 0;
  g.round = 1;
  g.winner = null;
  g.screen = 'fight';
  startRound();
}

function endRound(winner, byTimeout) {
  if (winner) winner.roundsWon += 1;
  g.phase = 'roundEnd';
  g.phaseT = 0;
  if (!winner) {
    g.announce = 'DRAW';
    g.announceSub = 'Round replayed';
  } else if (byTimeout) {
    g.announce = `${winner.def.name} TAKES THE ROUND`;
    g.announceSub = 'Time up — higher health wins';
  } else {
    g.announce = 'K.O.!';
    g.announceSub = `${winner.def.name} takes the round`;
  }
  sfxKO();
  g.shake = 0.5;
}

function endMatch(winner) {
  g.winner = winner;
  g.phase = 'over';
  g.phaseT = 0;
  winner.state = STATE.WIN;
  winner.stateTime = 0;
  const loser = winner === g.a ? g.b : g.a;
  loser.state = STATE.KO;
  loser.stateTime = 0;
  g.announce = `${winner.def.name} WINS!`;
  g.announceSub = 'Press R for a rematch';
}

/** Read one player's movement + block keys into a step input. */
function readMoveInput(map) {
  const move = (isDown(map.right) ? 1 : 0) - (isDown(map.left) ? 1 : 0);
  return {
    move,
    jump: wasPressed(map.jump),
    block: isDown(map.block),
  };
}

function stepFight(dt) {
  // Round announcements.
  if (g.phase === 'announce') {
    g.phaseT += dt;
    if (g.phaseT > 0.9 && g.announce !== 'FIGHT!') {
      g.announce = 'FIGHT!';
      g.announceSub = '';
      sfxBell();
    }
    if (g.phaseT > 1.6) {
      g.phase = 'fight';
      g.phaseT = 0;
      g.announce = '';
    }
    return;
  }
  if (g.phase === 'roundEnd') {
    g.phaseT += dt;
    if (g.phaseT > 2.2) {
      if (g.a.roundsWon >= ROUNDS_TO_WIN) endMatch(g.a);
      else if (g.b.roundsWon >= ROUNDS_TO_WIN) endMatch(g.b);
      else {
        g.round += 1;
        startRound();
      }
    }
    return;
  }
  if (g.phase === 'over') {
    g.phaseT += dt;
    if (wasPressed('KeyR')) startMatch();
    return;
  }

  // The fight itself.
  g.timer -= dt;
  const a = g.a;
  const b = g.b;

  // Attacks, on press.
  if (wasPressed(KEYS.p1.light) && startAttack(a, 'light')) sfxWhoosh();
  if (wasPressed(KEYS.p1.heavy) && startAttack(a, 'heavy')) sfxWhoosh();
  if (wasPressed(KEYS.p1.special) && startAttack(a, 'special')) sfxSpecial();
  if (wasPressed(KEYS.p2.light) && startAttack(b, 'light')) sfxWhoosh();
  if (wasPressed(KEYS.p2.heavy) && startAttack(b, 'heavy')) sfxWhoosh();
  if (wasPressed(KEYS.p2.special) && startAttack(b, 'special')) sfxSpecial();

  stepFighter(a, dt, readMoveInput(KEYS.p1), b.x);
  stepFighter(b, dt, readMoveInput(KEYS.p2), a.x);

  // Keep the fighters from walking through each other.
  const minGap = 64;
  if (Math.abs(b.x - a.x) < minGap && a.onGround && b.onGround) {
    const mid = (a.x + b.x) / 2;
    if (a.x < b.x) {
      a.x = mid - minGap / 2;
      b.x = mid + minGap / 2;
    } else {
      a.x = mid + minGap / 2;
      b.x = mid - minGap / 2;
    }
  }

  // Resolve hits.
  for (const ev of resolveCombat(a, b, g.fx)) {
    if (ev.hit) {
      comboHit(g.comboA, dt);
      g.floaters.push({ text: String(ev.damage), x: ev.x, y: ev.y - 20, t: 0, colour: '#ffe9a8', big: ev.kind !== 'light' });
      if (g.comboA.count >= 2) g.floaters.push({ text: comboText(g.comboA), x: ev.x, y: ev.y - 90, t: 0, colour: '#ffb13d', big: true });
      g.shake = Math.max(g.shake, ev.kind === 'light' ? 0.08 : 0.22);
    }
  }
  for (const ev of resolveCombat(b, a, g.fx)) {
    if (ev.hit) {
      comboHit(g.comboB, dt);
      g.floaters.push({ text: String(ev.damage), x: ev.x, y: ev.y - 20, t: 0, colour: '#ffe9a8', big: ev.kind !== 'light' });
      if (g.comboB.count >= 2) g.floaters.push({ text: comboText(g.comboB), x: ev.x, y: ev.y - 90, t: 0, colour: '#ffb13d', big: true });
      g.shake = Math.max(g.shake, ev.kind === 'light' ? 0.08 : 0.22);
    }
  }
  comboTick(g.comboA, dt);
  comboTick(g.comboB, dt);

  // Effects age out.
  for (const e of g.fx) e.t += dt;
  g.fx = g.fx.filter((e) => e.t < 0.5);
  for (const fl of g.floaters) fl.t += dt;
  g.floaters = g.floaters.filter((fl) => fl.t < 0.8);
  g.flash = Math.max(0, g.flash - dt * 2.2);
  g.shake = Math.max(0, g.shake - dt * 1.4);

  // A KO or the clock ends the round.
  const ko = roundWinner(a, b);
  if (a.hp <= 0 || b.hp <= 0) {
    const winner = a.hp <= 0 && b.hp <= 0 ? null : a.hp <= 0 ? b : a;
    if (winner) {
      winner.state = STATE.WIN;
      const loser = winner === a ? b : a;
      loser.state = STATE.KO;
    }
    endRound(winner, false);
  } else if (g.timer <= 0) {
    g.timer = 0;
    endRound(ko, true);
  }

  thunderAmbience(dt);
}

function stepSelect(dt) {
  // P1 swaps fighter with A/D, P2 with Left/Right. The other fighter is always the other one.
  if (wasPressed(KEYS.p1.left) || wasPressed(KEYS.p1.right)) {
    selectFighter('a', g.pickA === 'rayn' ? 'korv' : 'rayn');
    if (g.pickB === g.pickA) selectFighter('b', g.pickA === 'rayn' ? 'korv' : 'rayn');
  }
  if (wasPressed(KEYS.p2.left) || wasPressed(KEYS.p2.right)) {
    selectFighter('b', g.pickB === 'rayn' ? 'korv' : 'rayn');
    if (g.pickA === g.pickB) selectFighter('a', g.pickB === 'rayn' ? 'korv' : 'rayn');
  }
  if (wasPressed('Enter')) {
    startMatch();
  }
}

function stepTitle() {
  if (wasPressed('Enter') || wasPressed('Space')) {
    g.screen = 'select';
    sfxSelect();
  }
}

function render() {
  const shakeX = g.shake > 0 ? (Math.random() - 0.5) * g.shake * 26 : 0;
  const shakeY = g.shake > 0 ? (Math.random() - 0.5) * g.shake * 18 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawStage(ctx, g.t, g.flash, g.flash > 0 ? 1 : 0);

  if (g.screen === 'title') {
    // Title fighters pose at the sides.
    const ta = { ...g.a, x: 330, y: GROUND_Y, facing: 1, state: STATE.IDLE, bobPhase: g.t * 2, walkPhase: 0, attack: null };
    const tb = { ...g.b, x: 950, y: GROUND_Y, facing: -1, state: STATE.IDLE, bobPhase: g.t * 2 + 1, walkPhase: 0, attack: null };
    drawTitle(ctx, ta, tb, g.t);
  } else if (g.screen === 'select') {
    drawSelect(ctx, g.a, g.b, g.pickA, g.pickB, g.t);
  } else {
    drawHUD(ctx, g.a, g.b, g.timer, g.round, g.phase);
    drawFighter(ctx, g.a, g.t);
    drawFighter(ctx, g.b, g.t);
    drawEffects(ctx, g.fx, g.shake);
    drawFloaters(ctx, g.floaters);
    // Combo labels above the fighter dealing them.
    if (g.comboA.count >= 2) {
      ctx.textAlign = 'center';
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.fillStyle = '#ffb13d';
      ctx.fillText(comboText(g.comboA), g.a.x, 250);
    }
    if (g.comboB.count >= 2) {
      ctx.textAlign = 'center';
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.fillStyle = '#ffb13d';
      ctx.fillText(comboText(g.comboB), g.b.x, 250);
    }
    if (g.phase === 'announce' || g.phase === 'roundEnd') {
      drawAnnounce(ctx, g.announce, g.announceSub, g.phase === 'roundEnd' && g.announce === 'K.O.!' ? '#ff5a5a' : '#38e1ff');
    }
    if (g.phase === 'over' && g.winner) {
      drawAnnounce(ctx, g.announce, g.announceSub, g.winner.def.colour);
    }
    // Control hints, small, at the foot of the screen.
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(207,198,232,0.75)';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('P1  A/D move · W jump · S block · F light · G heavy · H special      P2  ←/→ move · ↑ jump · ↓ block · J light · K heavy · L special      M mute · R rematch', 640, 706);
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  g.t += dt;
  // Occasional lightning in the background.
  if (Math.random() < dt * 0.12 && g.flash <= 0) {
    g.flash = 0.7;
    sfxThunder();
  }
  if (wasPressed('KeyM')) toggleMute();
  if (g.screen === 'title') stepTitle();
  else if (g.screen === 'select') stepSelect(dt);
  else stepFight(dt);
  render();
  endFrameInput();
  if (!g.shot) requestAnimationFrame(frame);
}

// A screenshot scene: stage it, draw one frame, stop. The browser captures the canvas.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  g.shot = shot;
  bindInput();
  stageShot(shot, g);
  g.t = 1.4; // a fixed clock, so the frame is identical every run
  render();
  document.title = `STORMBREAK DUEL — shot ${shot}`;
} else {
  bindInput();
  onAnyKey(() => {});
  canvas.addEventListener('click', () => {
    if (g.screen === 'title') {
      g.screen = 'select';
      sfxSelect();
    }
  });
  requestAnimationFrame(frame);
}
