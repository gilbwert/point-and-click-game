// input.js — mouse and keyboard, translated into game coordinates. The
// canvas is drawn at a fixed 1280 x 800 and scaled by CSS, so every pointer
// position is mapped back through the canvas's bounding box.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { HOTSPOTS, hotspotAt } from './world.js';

export function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

// Wire the canvas and the keyboard to the game's hooks:
//   onHover(hotspot | null, x, y) — mouse moved
//   onHotspot(hotspot) — a hotspot was clicked
//   onFloor(x) — empty floor was clicked
//   onDialogueAdvance() — click/key while dialogue is showing
//   onCycle(dir) / onActivate() — Tab / Enter on a focused hotspot
//   onEscape() / onMute() / onInventoryKey(index)
export function bindInput(canvas, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);
    hooks.onHover(hotspotAt(x, y), x, y);
  });

  canvas.addEventListener('pointerleave', () => hooks.onHover(null, 0, 0));

  canvas.addEventListener('click', (event) => {
    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);
    const hotspot = hotspotAt(x, y);
    if (hotspot) hooks.onHotspot(hotspot);
    else hooks.onFloor(x);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      hooks.onCycle(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (event.target === document.body || event.target === canvas) {
        event.preventDefault();
        hooks.onActivate();
      }
    } else if (event.key === 'Escape') {
      hooks.onEscape();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    } else if (event.key >= '1' && event.key <= '3') {
      hooks.onInventoryKey(Number(event.key) - 1);
    }
  });
}

// Move the keyboard focus to the next hotspot in Tab order.
export function cycleFocus(state, dir) {
  const index = state.focused ? HOTSPOTS.indexOf(state.focused) : -1;
  const next = (index + dir + HOTSPOTS.length) % HOTSPOTS.length;
  state.focused = HOTSPOTS[next];
  state.hovered = state.focused;
  return state.focused;
}
