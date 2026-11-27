// Hide & Gobble — keyboard and mouse input.
// Arrow keys / WASD move, Shift sprints, C drops a decoy,
// P pauses, R restarts, M mutes, Enter/Space starts.
// Click-to-move: the turkey walks toward the clicked point.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    keys,
    clickTarget: null, // {x, y} in canvas pixels, or null
    pressed: new Set(), // edge-triggered keys, consumed by the game each frame
  };

  function codeOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) state.pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    state.clickTarget = { x, y };
  });

  return state;
}

// Movement vector from held keys; null when no key is held.
export function keyVector(input) {
  const k = input.keys;
  let x = 0;
  let y = 0;
  if (k.has('ArrowLeft') || k.has('KeyA')) x -= 1;
  if (k.has('ArrowRight') || k.has('KeyD')) x += 1;
  if (k.has('ArrowUp') || k.has('KeyW')) y -= 1;
  if (k.has('ArrowDown') || k.has('KeyS')) y += 1;
  if (x === 0 && y === 0) return null;
  const len = Math.hypot(x, y);
  return { x: x / len, y: y / len };
}

export function wantsSprint(input) {
  return input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
}

// True once when the key was pressed since the last frame; consumes it.
export function consumePress(input, code) {
  if (input.pressed.has(code)) {
    input.pressed.delete(code);
    return true;
  }
  return false;
}

export function endFrame(input) {
  input.pressed.clear();
}
