// Flint & Frost — keyboard input. One job: which keys are held, and which
// were just pressed this frame (edge-triggered, so a tap is one attack).

const held = new Set();
const justPressed = new Set();

export function initInput() {
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) justPressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    justPressed.clear();
  });
}

export function isDown(code) {
  return held.has(code);
}

export function wasPressed(code) {
  return justPressed.has(code);
}

// Call once per frame, after the update, so a press counts for one frame only.
export function endInputFrame() {
  justPressed.clear();
}
