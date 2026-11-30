// Screenshot scenes behind ?shot=clash|select|special|ko.
// One clear job: set the fight to a fixed, dramatic state and say which screen to draw,
// so every screenshot is a real render of the game's own code, the same every run.

import { STATE } from './fighter.js';

/**
 * Stage a shot. `g` is the game object from main.js (fighters, timer, combos, fx, floaters).
 * Returns the screen to draw ('fight' | 'select' | 'title').
 */
export function stageShot(name, g) {
  const { a, b } = g;
  if (name === 'select') {
    g.screen = 'select';
    return 'select';
  }
  if (name === 'special') {
    // RAYN mid Storm Rush: lightning out, KORV reeling from the hit.
    g.screen = 'fight';
    g.phase = 'fight';
    g.timer = 41;
    g.round = 2;
    a.x = 450;
    b.x = 650;
    a.hp = 82;
    b.hp = 47;
    a.meter = 12;
    b.meter = 88;
    a.roundsWon = 1;
    b.roundsWon = 0;
    a.state = STATE.ATTACK;
    a.stateTime = 0;
    a.attack = { move: a.def.moves.special, kind: 'special', t: 0.24, didHit: true };
    b.state = STATE.HIT;
    b.stateTime = 0.1;
    g.flash = 0.5;
    g.fx.push({ type: 'hit', x: 640, y: 470, t: 0.05, heavy: true });
    g.floaters.push({ text: '20', x: 712, y: 372, t: 0.15, colour: '#ffe9a8', big: false });
    g.floaters.push({ text: 'STORM RUSH!', x: 560, y: 300, t: 0.1, colour: '#38e1ff', big: true });
    g.comboA.count = 3;
    g.comboA.timer = 1.2;
    return 'fight';
  }
  if (name === 'ko') {
    // The end of round 2: KORV is down, RAYN stands victorious, K.O. on the screen.
    g.screen = 'fight';
    g.phase = 'over';
    g.phaseT = 0.6;
    g.timer = 0;
    g.round = 2;
    a.x = 520;
    b.x = 760;
    a.hp = 64;
    b.hp = 0;
    a.meter = 100;
    b.meter = 30;
    a.roundsWon = 2;
    b.roundsWon = 0;
    a.state = STATE.WIN;
    a.stateTime = 0;
    b.state = STATE.KO;
    b.stateTime = 0;
    g.winner = a;
    return 'fight';
  }
  // Default: the cover. RAYN lands a counter heavy on KORV, mid-clash.
  g.screen = 'fight';
  g.phase = 'fight';
  g.timer = 42;
  g.round = 2;
  a.x = 490;
  b.x = 700;
  a.hp = 78;
  b.hp = 61;
  a.meter = 92;
  b.meter = 68;
  a.roundsWon = 1;
  b.roundsWon = 0;
  a.state = STATE.ATTACK;
  a.stateTime = 0;
  a.attack = { move: a.def.moves.heavy, kind: 'heavy', t: 0.26, didHit: true };
  b.state = STATE.HIT;
  b.stateTime = 0.06;
  g.fx.push({ type: 'hit', x: 640, y: 480, t: 0.04, heavy: true });
  g.floaters.push({ text: '12', x: 748, y: 368, t: 0.12, colour: '#ffe9a8', big: false });
  g.floaters.push({ text: 'COUNTER!', x: 640, y: 300, t: 0.08, colour: '#ffb13d', big: true });
  g.comboA.count = 3;
  g.comboA.timer = 1.2;
  return 'fight';
}
