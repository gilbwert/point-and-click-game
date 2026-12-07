// state.js — the whole game state in one small object, plus the helpers
// that move it forward. Nothing in here touches the canvas or the DOM;
// render.js reads this, input.js writes to it through the actions in
// world.js.

import { BOAT_SECONDS, FLOOR_Y } from './config.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
};

export function freshState() {
  return {
    phase: PHASE.TITLE,
    // What Mira has done. The puzzles chain on these flags.
    flags: {
      metCat: false,
      drawerOpen: false,
      hasKey: false,
      chestOpen: false,
      hasOil: false,
      lampFilled: false,
      hasMatches: false,
      lampLit: false,
    },
    // Inventory items, in the order they were picked up.
    inventory: [],
    selectedItem: null,
    // Mira's walk: x position, target, and whether she is moving.
    mira: { x: 640, targetX: 640, walking: false, bob: 0, face: 1 },
    // The boat's clock. Counts down only while playing with no dialogue up.
    timeLeft: BOAT_SECONDS,
    score: 0,
    // Dialogue queue: [{ speaker, text }]. Empty means no dialogue showing.
    dialogue: [],
    dialogueOpen: false,
    // One-line narration shown under the room ("The drawer is locked.").
    narration: '',
    // Which hotspot the mouse is over, for the cursor and tooltip.
    hovered: null,
    // Which hotspot Tab has focused, for keyboard play.
    focused: null,
    // Win/lose summary, filled when the game ends.
    ending: null,
    muted: false,
  };
}

export function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function removeItem(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function award(state, points) {
  state.score += points;
}

// Move Mira toward her target. Returns true while she is still walking.
export function stepWalk(state, dt) {
  const m = state.mira;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) < 4) {
    m.x = m.targetX;
    m.walking = false;
    return false;
  }
  const speed = 300 * dt;
  m.x += Math.sign(dx) * Math.min(speed, Math.abs(dx));
  m.face = dx > 0 ? 1 : -1;
  m.walking = true;
  m.bob += dt * 14;
  return true;
}

export function walkTo(state, x) {
  const clamped = Math.max(90, Math.min(1190, x));
  state.mira.targetX = clamped;
  state.mira.walking = true;
}

export function miraFeetY() {
  return FLOOR_Y;
}

// The boat's progress across the window, 0 (far out) to 1 (at the rocks).
export function boatProgress(state) {
  return 1 - state.timeLeft / BOAT_SECONDS;
}

export function timeBonus(state) {
  return Math.round((state.timeLeft / BOAT_SECONDS) * 100);
}

export function objectives(state) {
  const f = state.flags;
  return [
    { label: 'Find the brass key', done: f.hasKey },
    { label: 'Open the sea-chest, take the oil', done: f.hasOil },
    { label: 'Fill the great lamp', done: f.lampFilled },
    { label: 'Light the lamp', done: f.lampLit },
  ];
}
