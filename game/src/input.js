// Keyboard input for two players on one keyboard.
// One clear job: track which keys are down and which were just pressed this frame.

const down = new Set();
const pressed = new Set();
let anyKeyHandler = null;

export function bindInput() {
  window.addEventListener('keydown', (event) => {
    // Ignore repeats: a held key is down, not newly pressed.
    if (!event.repeat) pressed.add(event.code);
    down.add(event.code);
    // Keep the page from scrolling on arrows / space while fighting.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    if (anyKeyHandler) anyKeyHandler(event.code);
  });
  window.addEventListener('keyup', (event) => {
    down.delete(event.code);
  });
  window.addEventListener('blur', () => {
    down.clear();
    pressed.clear();
  });
}

/** True while the key is held down. */
export function isDown(code) {
  return down.has(code);
}

/** True only on the frame the key went down. */
export function wasPressed(code) {
  return pressed.has(code);
}

/** Clear the just-pressed set. Call once at the end of every frame. */
export function endFrameInput() {
  pressed.clear();
}

/** A callback for any key (used by menus: press ENTER / click to start). */
export function onAnyKey(handler) {
  anyKeyHandler = handler;
}

/** True when either player pressed their light, heavy or special this frame. */
export function attackPressed(map) {
  return wasPressed(map.light) || wasPressed(map.heavy) || wasPressed(map.special);
}
