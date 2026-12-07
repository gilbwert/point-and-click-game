// main.js — The Last Light of Gull Rock, a point-and-click adventure.
// Mira, apprentice keeper of Gull Rock lighthouse, must light the great lamp
// before the fishing boat Merry Nell reaches the rocks at dawn. She walks
// where you click, talks to Biscuit the ship's cat, and uses what she finds:
// a key, a can of oil, a box of dry matches.
//
// Play: click a hotspot to walk to it and use it. Click an inventory item
// to pick it up, then click where it belongs. Tab cycles hotspots, Enter
// uses the focused one, 1-3 pick inventory items, M mutes, Esc closes.
//
// Screenshots: ?shot=start shows the title over the room, ?shot=play a
// mid-game moment, ?shot=dialogue Biscuit talking, ?shot=end the lit lamp.

import { POINTS, TYPE_MS } from './config.js';
import { LINES, Typewriter, catLine } from './dialogue.js';
import { playSound, unlockAudio } from './audio.js';
import { bindInput, cycleFocus, toCanvasCoords } from './input.js';
import { drawItemIcon, renderInventory } from './inventory.js';
import { drawScene } from './render.js';
import { PHASE, addItem, award, freshState, objectives, stepWalk, timeBonus, walkTo } from './state.js';
import { HOTSPOTS, useItemOn } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueBar = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueText = document.getElementById('dialogue-text');
const dialogueHint = document.getElementById('dialogue-hint');
const inventoryStrip = document.getElementById('inventory');
const objectivesList = document.getElementById('objectives');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const muteBtn = document.getElementById('mute');
const titleOverlay = document.getElementById('title');
const startBtn = document.getElementById('start-btn');
const endingOverlay = document.getElementById('ending');
const endingTitle = document.getElementById('ending-title');
const endingText = document.getElementById('ending-text');
const endingScore = document.getElementById('ending-score');
const againBtn = document.getElementById('again-btn');
const tooltip = document.getElementById('tooltip');
const statusEl = document.getElementById('status');

let state = freshState();
let pendingAction = null;
let lastTime = 0;
let time = 0;

const typewriter = new Typewriter(() => {
  dialogueHint.textContent = 'click to continue';
});

// --- the api the world's actions call back into -----------------------
const api = {
  say(text) {
    showDialogue({ speaker: '', text });
  },
  talk(line) {
    showDialogue(line);
  },
  sound(name) {
    playSound(name, state.muted);
  },
  refresh() {
    renderHud();
  },
  win() {
    endGame(true);
  },
};

function showDialogue(line) {
  state.dialogue = [line];
  state.dialogueOpen = true;
  state.narration = line.text;
  dialogueBar.classList.remove('hidden');
  dialogueSpeaker.textContent = line.speaker;
  dialogueSpeaker.classList.toggle('hidden', line.speaker === '');
  dialogueHint.textContent = '';
  typewriter.start(line.text, TYPE_MS, (shown) => {
    dialogueText.textContent = shown;
  });
  statusEl.textContent = line.speaker ? `${line.speaker}: ${line.text}` : line.text;
}

function closeDialogue() {
  typewriter.stop();
  state.dialogueOpen = false;
  state.dialogue = [];
  dialogueBar.classList.add('hidden');
}

function advanceDialogue() {
  if (typewriter.typing) {
    typewriter.finish((shown) => {
      dialogueText.textContent = shown;
    });
    dialogueHint.textContent = 'click to continue';
    return;
  }
  closeDialogue();
}

// --- HUD ----------------------------------------------------------------
function renderHud() {
  objectivesList.innerHTML = '';
  for (const objective of objectives(state)) {
    const li = document.createElement('li');
    li.className = objective.done ? 'done' : '';
    li.textContent = (objective.done ? '✓ ' : '○ ') + objective.label;
    objectivesList.appendChild(li);
  }
  const left = Math.max(0, Math.ceil(state.timeLeft));
  const mins = Math.floor(left / 60);
  const secs = String(left % 60).padStart(2, '0');
  timerEl.textContent = state.phase === PHASE.PLAYING ? `The Merry Nell arrives in ${mins}:${secs}` : '';
  timerEl.classList.toggle('hidden', state.phase !== PHASE.PLAYING);
  scoreEl.textContent = `Score ${state.score}`;
  renderInventory(inventoryStrip, state, (item) => {
    state.selectedItem = state.selectedItem === item ? null : item;
    playSound('click', state.muted);
    renderHud();
  });
}

function showTooltip(hotspot, x, y) {
  if (!hotspot || state.phase !== PHASE.PLAYING || state.dialogueOpen) {
    tooltip.classList.add('hidden');
    return;
  }
  const item = state.selectedItem;
  const label = hotspot.label(state);
  const verb = item ? `Use ${itemName(item)} on ${label.toLowerCase()}` : `${hotspot.verb(state)}: ${label}`;
  tooltip.textContent = verb;
  tooltip.classList.remove('hidden');
  const rect = canvas.getBoundingClientRect();
  tooltip.style.left = `${rect.left + (x / 1280) * rect.width + 14}px`;
  tooltip.style.top = `${rect.top + (y / 800) * rect.height - 12}px`;
}

function itemName(item) {
  return { key: 'brass key', oil: 'oil can', matches: 'dry matches' }[item] || item;
}

// --- walking and acting -------------------------------------------------
function goToHotspot(hotspot) {
  walkTo(state, hotspot.walkX);
  pendingAction = hotspot;
  playSound('click', state.muted);
}

function runPendingAction() {
  if (!pendingAction) return;
  const hotspot = pendingAction;
  pendingAction = null;
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    useItemOn(state, item, hotspot.id, api);
  } else {
    hotspot.action(state, api);
  }
  renderHud();
}

// --- starting, winning, losing ------------------------------------------
function startGame() {
  unlockAudio();
  state = freshState();
  state.phase = PHASE.PLAYING;
  titleOverlay.classList.add('hidden');
  endingOverlay.classList.add('hidden');
  closeDialogue();
  renderHud();
  showDialogue({
    speaker: '',
    text: 'Dusk on Gull Rock. The Merry Nell is coming in, and the great lamp is dark. Biscuit is asleep on the rug — she always knows where things are.',
  });
}

function endGame(won) {
  state.phase = won ? PHASE.WON : PHASE.LOST;
  closeDialogue();
  if (won) {
    const bonus = timeBonus(state);
    award(state, bonus);
    playSound('win', state.muted);
    state.ending = {
      title: 'The lamp is lit!',
      text: 'The beam turns over the black water, steady and gold. Out past the rocks, the Merry Nell turns toward the light — and Biscuit, professional to the last, goes back to sleep.',
      score: `Score ${state.score} (including ${bonus} for time to spare)`,
    };
  } else {
    playSound('lose', state.muted);
    state.ending = {
      title: 'Too late.',
      text: 'The Merry Nell passed in the dark, her lantern a small star fading seaward. The lamp is still dark. The night is not over — try again, keeper.',
      score: `Score ${state.score}`,
    };
  }
  endingTitle.textContent = state.ending.title;
  endingText.textContent = state.ending.text;
  endingScore.textContent = state.ending.score;
  endingOverlay.classList.remove('hidden');
  renderHud();
}

// --- input ---------------------------------------------------------------
bindInput(canvas, {
  onHover(hotspot, x, y) {
    if (state.phase !== PHASE.PLAYING) return;
    state.hovered = hotspot;
    state.focused = hotspot;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
    showTooltip(hotspot, x, y);
  },
  onHotspot(hotspot) {
    unlockAudio();
    if (state.phase !== PHASE.PLAYING) return;
    if (state.dialogueOpen) {
      advanceDialogue();
      return;
    }
    goToHotspot(hotspot);
  },
  onFloor(x) {
    unlockAudio();
    if (state.phase !== PHASE.PLAYING) return;
    if (state.dialogueOpen) {
      advanceDialogue();
      return;
    }
    state.selectedItem = null;
    walkTo(state, x);
    pendingAction = null;
    renderHud();
  },
  onDialogueAdvance() {
    advanceDialogue();
  },
  onCycle(dir) {
    if (state.phase !== PHASE.PLAYING) return;
    const focused = cycleFocus(state, dir);
    showTooltip(focused, focused.rect.x + focused.rect.w / 2, focused.rect.y - 8);
  },
  onActivate() {
    if (state.phase === PHASE.TITLE) {
      startGame();
      return;
    }
    if (state.dialogueOpen) {
      advanceDialogue();
      return;
    }
    if (state.focused && state.phase === PHASE.PLAYING) goToHotspot(state.focused);
  },
  onEscape() {
    if (state.dialogueOpen) closeDialogue();
    else state.selectedItem = null;
    renderHud();
  },
  onMute() {
    state.muted = !state.muted;
    muteBtn.textContent = state.muted ? '🔇 muted' : '🔊 sound';
  },
  onInventoryKey(index) {
    const items = ['key', 'oil', 'matches'];
    const item = items[index];
    if (state.inventory.includes(item)) {
      state.selectedItem = state.selectedItem === item ? null : item;
      renderHud();
    }
  },
});

dialogueBar.addEventListener('click', () => {
  if (state.dialogueOpen) advanceDialogue();
});
startBtn.addEventListener('click', startGame);
againBtn.addEventListener('click', startGame);
muteBtn.addEventListener('click', () => {
  state.muted = !state.muted;
  muteBtn.textContent = state.muted ? '🔇 muted' : '🔊 sound';
});
canvas.addEventListener('pointermove', (event) => {
  if (state.dialogueOpen) tooltip.classList.add('hidden');
});

// --- screenshot presets ---------------------------------------------------
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  titleOverlay.classList.add('hidden');
  state.phase = PHASE.PLAYING;
  if (shot === 'start') {
    state.phase = PHASE.TITLE;
    titleOverlay.classList.remove('hidden');
  } else if (shot === 'play') {
    state.flags.drawerOpen = true;
    state.flags.hasKey = true;
    state.flags.chestOpen = true;
    state.flags.hasOil = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    state.score = POINTS.key + POINTS.oil;
    state.mira.x = 520;
    state.mira.targetX = 875;
    state.mira.walking = true;
    state.mira.bob = 2;
    state.hovered = HOTSPOTS.find((h) => h.id === 'chest');
    state.narration = 'The key turns with a satisfying clunk. Inside, beside the coiled rope: a full can of lamp oil.';
    showDialogue({ speaker: '', text: state.narration });
    typewriter.finish((shown) => {
      dialogueText.textContent = shown;
    });
  } else if (shot === 'dialogue') {
    state.flags.drawerOpen = true;
    state.flags.hasKey = true;
    addItem(state, 'key');
    state.score = POINTS.key;
    state.flags.metCat = true;
    state.mira.x = 620;
    state.mira.targetX = 620;
    state.mira.face = 1;
    showDialogue(catLine(state));
    typewriter.finish((shown) => {
      dialogueText.textContent = shown;
    });
  } else if (shot === 'end') {
    state.flags.drawerOpen = true;
    state.flags.hasKey = true;
    state.flags.chestOpen = true;
    state.flags.hasOil = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    addItem(state, 'key');
    state.score = POINTS.key + POINTS.oil + POINTS.fill + POINTS.light + 62;
    state.timeLeft = 224;
    state.mira.x = 920;
    state.mira.targetX = 920;
    showDialogue(LINES.catAfterWin);
    typewriter.finish((shown) => {
      dialogueText.textContent = shown;
    });
  }
  renderHud();
}

// --- main loop -------------------------------------------------------------
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;
  time += dt;
  if (state.phase === PHASE.PLAYING && !state.dialogueOpen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endGame(false);
    }
  }
  if (state.phase === PHASE.PLAYING) {
    const stillWalking = stepWalk(state, dt);
    if (!stillWalking && pendingAction) runPendingAction();
  }
  drawScene(ctx, state, time);
  // The timer text ticks with the frame, cheaply.
  if (state.phase === PHASE.PLAYING) {
    const left = Math.max(0, Math.ceil(state.timeLeft));
    const mins = Math.floor(left / 60);
    const secs = String(left % 60).padStart(2, '0');
    timerEl.textContent = `The Merry Nell arrives in ${mins}:${secs}`;
  }
  requestAnimationFrame(frame);
}

renderHud();
applyShotPreset();
requestAnimationFrame(frame);
