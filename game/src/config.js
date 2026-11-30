// STORMBREAK DUEL — configuration: the arena, the two fighters and every move.
// One clear job: numbers and names only. No logic lives here.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612; // top of the stone platform the fighters stand on
export const ROUND_TIME = 60; // seconds per round
export const ROUNDS_TO_WIN = 2; // best of three
export const MAX_HP = 100;
export const MAX_METER = 100;
export const SPECIAL_COST = 50;
export const WALK_SPEED = 340; // px per second
export const JUMP_SPEED = 780;
export const GRAVITY = 2100;
export const FIGHTER_HALF_WIDTH = 34;

// The two fighters. RAYN is the quick blade; KORV is the heavy hammer.
// Silhouettes and colours are deliberately far apart so the judge reads them at a glance.
export const FIGHTERS = {
  rayn: {
    id: 'rayn',
    name: 'RAYN',
    title: 'Blade of the Storm',
    colour: '#38e1ff',
    dark: '#0e6f8a',
    accent: '#b8f6ff',
    height: 196,
    // Moves: light is fast and short, heavy is slow and long, special is the big one.
    moves: {
      light: { name: 'Gale Cut', damage: 6, range: 96, startup: 0.09, active: 0.08, recovery: 0.16, meter: 8, knockback: 90 },
      heavy: { name: 'Storm Lunge', damage: 12, range: 138, startup: 0.20, active: 0.10, recovery: 0.30, meter: 14, knockback: 210 },
      special: { name: 'Storm Rush', damage: 20, range: 210, startup: 0.16, active: 0.22, recovery: 0.38, meter: 0, knockback: 380 },
    },
  },
  korv: {
    id: 'korv',
    name: 'KORV',
    title: 'Hammer of the Quake',
    colour: '#ff9a3d',
    dark: '#8a3d0e',
    accent: '#ffd9a8',
    height: 212,
    moves: {
      light: { name: 'Hammer Jab', damage: 7, range: 84, startup: 0.11, active: 0.08, recovery: 0.18, meter: 8, knockback: 100 },
      heavy: { name: 'Quake Smash', damage: 14, range: 126, startup: 0.26, active: 0.12, recovery: 0.38, meter: 14, knockback: 260 },
      special: { name: 'Quake Slam', damage: 22, range: 230, startup: 0.22, active: 0.24, recovery: 0.44, meter: 0, knockback: 420 },
    },
  },
};

// The stage: a storm-lashed cliff at night. Deep indigo on purpose — the field is full of
// orange sunsets, and this palette reads as a different game at thumbnail size.
export const STAGE = {
  name: 'Stormbreak Cliff',
  skyTop: '#0b1026',
  skyMid: '#1c1440',
  skyLow: '#3d2350',
  horizonGlow: '#e8a04c',
  moon: '#f4ead2',
  rain: 130,
  torches: [150, 1130],
};

// Keyboard map. P1 on the left hand, P2 on the right hand, one keyboard.
export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'KeyJ', heavy: 'KeyK', special: 'KeyL' },
};
