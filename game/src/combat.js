// Combat: hit detection, damage, combos, parry/counter, super meter and rounds.
// One clear job: decide what happens when an attack meets a fighter, and who wins a round.

import { MAX_HP, SPECIAL_COST } from './config.js';
import { addMeter, applyHit, applyStagger, attackActiveWindow, STATE } from './fighter.js';
import { sfxBlock, sfxHit, sfxParry, sfxSpecial } from './audio.js';

// How long after a hit a block still counts as a parry (a read, not a hold).
const PARRY_WINDOW = 0.10;

/**
 * One combat frame: check every live attack against its target.
 * Returns events for the renderer: { hit, blocked, parried, ko, damage, x, y, kind }.
 */
export function resolveCombat(attacker, defender, fx) {
  const events = [];
  const attack = attacker.attack;
  if (!attack || attack.didHit) return events;
  const win = attackActiveWindow(attack);
  if (attack.t < win.from || attack.t > win.to) return events;
  // Both fighters must be near the ground to trade blows.
  if (!attacker.onGround || !defender.onGround) return events;

  const reach = attack.move.range;
  const gap = Math.abs(defender.x - attacker.x);
  const facingRight = attacker.facing === 1;
  const defenderAhead = facingRight ? defender.x > attacker.x : defender.x < attacker.x;
  if (!defenderAhead || gap > reach + 34) return events;

  attack.didHit = true;
  const hitX = attacker.x + attacker.facing * (reach * 0.6);
  const hitY = 612 - 130;
  const move = attack.move;

  // A parry: the defender raised their block just as the blow landed.
  if (defender.blocking && defender.stateTime <= PARRY_WINDOW && defender.state === STATE.BLOCK) {
    applyStagger(attacker);
    addMeter(defender, 20);
    sfxParry();
    fx.push({ type: 'parry', x: hitX, y: hitY, t: 0 });
    events.push({ parried: true, x: hitX, y: hitY });
    return events;
  }

  if (defender.blocking) {
    // A held block: chip damage only, and the defender is pushed back a little.
    defender.hp = Math.max(0, defender.hp - 1);
    defender.x += attacker.facing * 26;
    addMeter(defender, 4);
    addMeter(attacker, move.meter * 0.5);
    sfxBlock();
    fx.push({ type: 'block', x: hitX, y: hitY, t: 0 });
    events.push({ blocked: true, x: hitX, y: hitY, damage: 1 });
    return events;
  }

  // A clean hit.
  defender.hp = Math.max(0, defender.hp - move.damage);
  addMeter(attacker, move.meter);
  addMeter(defender, 6);
  const heavy = attack.kind !== 'light';
  applyHit(defender, attacker.facing * move.knockback * 0.28, heavy);
  attacker.freeze = heavy ? 0.07 : 0.045;
  if (attack.kind === 'special') sfxSpecial();
  else sfxHit(heavy);
  fx.push({ type: 'hit', x: hitX, y: hitY, t: 0, heavy });
  events.push({ hit: true, x: hitX, y: hitY, damage: move.damage, kind: attack.kind });
  return events;
}

/** Combo bookkeeping for one attacker: consecutive hits inside the window chain. */
export function makeCombo() {
  return { count: 0, timer: 0, best: 0 };
}

export function comboHit(combo, dt) {
  combo.count += 1;
  combo.timer = 1.6;
  if (combo.count > combo.best) combo.best = combo.count;
}

export function comboTick(combo, dt) {
  if (combo.count === 0) return;
  combo.timer -= dt;
  if (combo.timer <= 0) combo.count = 0;
}

export function comboText(combo) {
  if (combo.count < 2) return '';
  return `${combo.count} HITS!`;
}

/** Who won the round: the one still standing, or the healthier one on timeout. */
export function roundWinner(a, b) {
  if (a.hp <= 0 && b.hp <= 0) return null; // double KO: replay the round
  if (a.hp <= 0) return b;
  if (b.hp <= 0) return a;
  return a.hp > b.hp ? a : b.hp > a.hp ? b : null;
}

/** Can this fighter spend meter on a special right now? */
export function canSpecial(f) {
  return f.meter >= SPECIAL_COST && f.state !== STATE.KO;
}
