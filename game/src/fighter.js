// A fighter: position, physics and the state machine (idle, walk, jump, attack, block,
// hit, stagger, KO). One clear job: how a fighter moves and what state it is in.
// Damage, combos and rounds live in combat.js; drawing lives in render.js.

import { FIGHTERS, GRAVITY, GROUND_Y, JUMP_SPEED, MAX_HP, MAX_METER, WALK_SPEED } from './config.js';

export const STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  ATTACK: 'attack',
  BLOCK: 'block',
  HIT: 'hit',
  STAGGER: 'stagger',
  KO: 'ko',
  WIN: 'win',
};

/** Make a fighter from a fighter id ('rayn' | 'korv'), on a side (1 = left, -1 = right). */
export function makeFighter(fighterId, side, x) {
  const def = FIGHTERS[fighterId];
  return {
    def,
    side, // 1 faces right, -1 faces left; set every frame toward the opponent
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    onGround: true,
    state: STATE.IDLE,
    stateTime: 0,
    hp: MAX_HP,
    meter: 0,
    roundsWon: 0,
    blocking: false,
    // The attack currently running, or null: { move, kind, t, didHit }
    attack: null,
    // Frames left of hit-stop (the freeze that sells a hit).
    freeze: 0,
    // Facing for the draw: 1 right, -1 left.
    facing: side,
    // Walk-cycle phase and idle bob, for the renderer.
    walkPhase: 0,
    bobPhase: Math.random() * Math.PI * 2,
  };
}

/** Put a fighter back at its start spot for a new round. */
export function resetFighter(f, x) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.onGround = true;
  f.state = STATE.IDLE;
  f.stateTime = 0;
  f.hp = MAX_HP;
  f.meter = 0;
  f.attack = null;
  f.freeze = 0;
  f.blocking = false;
}

/** Start an attack of `kind` ('light' | 'heavy' | 'special'). Returns false when it cannot. */
export function startAttack(f, kind) {
  if (f.state === STATE.KO || f.state === STATE.HIT || f.state === STATE.STAGGER) return false;
  if (f.state === STATE.ATTACK) return false;
  const move = f.def.moves[kind];
  if (!move) return false;
  if (kind === 'special' && f.meter < 50) return false;
  if (kind === 'special') f.meter -= 50;
  f.attack = { move, kind, t: 0, didHit: false };
  f.state = STATE.ATTACK;
  f.stateTime = 0;
  // A special lunges forward; a heavy steps in a little.
  if (kind === 'special') f.vx = f.facing * 520;
  else if (kind === 'heavy') f.vx = f.facing * 120;
  else f.vx = 0;
  return true;
}

/** The attack's active window (when it can land), in seconds since it started. */
export function attackActiveWindow(attack) {
  const m = attack.move;
  return { from: m.startup, to: m.startup + m.active };
}

/** Step one fighter for `dt` seconds. `input` is { move, jump, block } for this frame. */
export function stepFighter(f, dt, input, foeX) {
  f.stateTime += dt;
  f.bobPhase += dt * 3;
  if (f.freeze > 0) {
    f.freeze -= dt;
    return;
  }
  // Always face the opponent.
  f.facing = foeX >= f.x ? 1 : -1;

  if (f.state === STATE.KO || f.state === STATE.WIN) return;

  // Hit and stagger lock the fighter out until their timer ends.
  if (f.state === STATE.HIT && f.stateTime >= 0.28) {
    f.state = STATE.IDLE;
    f.stateTime = 0;
  }
  if (f.state === STATE.STAGGER && f.stateTime >= 0.55) {
    f.state = STATE.IDLE;
    f.stateTime = 0;
  }
  if (f.state === STATE.HIT || f.state === STATE.STAGGER) return;

  // An attack runs its clock, then ends.
  if (f.state === STATE.ATTACK && f.attack) {
    f.attack.t += dt;
    const total = f.attack.move.startup + f.attack.move.active + f.attack.move.recovery;
    if (f.attack.t >= total) {
      f.attack = null;
      f.state = STATE.IDLE;
      f.stateTime = 0;
      f.vx = 0;
    }
    return;
  }

  // Blocking: hold the block key, on the ground, not attacking.
  // Entering the block resets the clock, so a parry is a block raised just now.
  f.blocking = !!input.block && f.onGround && f.state !== STATE.ATTACK;
  if (f.blocking) {
    if (f.state !== STATE.BLOCK) {
      f.state = STATE.BLOCK;
      f.stateTime = 0;
    }
    f.vx = 0;
  } else if (f.state === STATE.BLOCK) {
    f.state = STATE.IDLE;
    f.stateTime = 0;
  }

  // Jump.
  if (input.jump && f.onGround && !f.blocking) {
    f.vy = -JUMP_SPEED;
    f.onGround = false;
    f.state = STATE.JUMP;
    f.stateTime = 0;
  }

  // Walk.
  if (f.onGround && !f.blocking) {
    f.vx = input.move * WALK_SPEED;
    if (input.move !== 0) {
      f.state = STATE.WALK;
      f.walkPhase += dt * 11;
    } else if (f.state === STATE.WALK || f.state === STATE.IDLE) {
      f.state = STATE.IDLE;
    }
  } else if (!f.onGround) {
    f.vx = input.move * WALK_SPEED * 0.7;
    f.state = STATE.JUMP;
  }

  // Gravity and the floor.
  f.vy += GRAVITY * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    if (!f.onGround) {
      f.onGround = true;
      if (f.state === STATE.JUMP) {
        f.state = STATE.IDLE;
        f.stateTime = 0;
      }
    }
  }
  // Keep fighters on the platform.
  f.x = Math.max(70, Math.min(1210, f.x));
}

/** Push a fighter back by `px` (knockback), and mark it hit for a moment. */
export function applyHit(f, knockback, heavy) {
  f.state = STATE.HIT;
  f.stateTime = 0;
  f.attack = null;
  f.vx = 0;
  f.x += knockback;
  f.x = Math.max(70, Math.min(1210, f.x));
  f.freeze = heavy ? 0.09 : 0.05;
}

/** A parry staggers the attacker: they stand open for a counter. */
export function applyStagger(f) {
  f.state = STATE.STAGGER;
  f.stateTime = 0;
  f.attack = null;
  f.vx = 0;
}

/** Add meter, clamped to the max. */
export function addMeter(f, amount) {
  f.meter = Math.max(0, Math.min(MAX_METER, f.meter + amount));
}
