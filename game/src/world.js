// world.js — the room's hotspots and what each one does. A hotspot is a
// rectangle in the painted scene with a label, a verb, and an action that
// runs when Mira walks up to it. Puzzles chain on the flags in state.js:
// the key opens the chest, the oil fills the lamp, the matches light it.

import { LINES, catLine } from './dialogue.js';
import { addItem, award, hasItem, removeItem, setFlag } from './state.js';
import { POINTS } from './config.js';

let wrongCount = 0;

function wrongUse(api) {
  const line = LINES.wrongUse[wrongCount % LINES.wrongUse.length];
  wrongCount += 1;
  api.say(line);
  api.sound('wrong');
}

function openDrawer(state, api) {
  if (!state.flags.drawerOpen) {
    setFlag(state, 'drawerOpen');
    setFlag(state, 'hasKey');
    addItem(state, 'key');
    award(state, POINTS.key);
    api.sound('pickup');
    api.say('Inside the drawer, wrapped in oilcloth: a brass key, still warm from the fire. The sea-chest, then.');
  } else {
    api.say(LINES.drawerEmpty);
  }
  api.refresh();
}

function openChest(state, api) {
  if (!state.flags.chestOpen) {
    if (!hasItem(state, 'key')) {
      api.say(LINES.chestLocked);
      return;
    }
    setFlag(state, 'chestOpen');
    setFlag(state, 'hasOil');
    addItem(state, 'oil');
    award(state, POINTS.oil);
    api.sound('unlock');
    api.say('The key turns with a satisfying clunk. Inside, beside the coiled rope: a full can of lamp oil.');
  } else {
    api.say(LINES.chestEmpty);
  }
  api.refresh();
}

function useLamp(state, api) {
  if (state.flags.lampLit) {
    api.say(LINES.lampAlreadyLit);
    return;
  }
  if (state.flags.lampFilled) {
    api.say('The lamp is full of oil and waiting. It only needs a flame — a match, for instance.');
    return;
  }
  api.say('The great lamp, dark and cold. It needs oil first, then a flame.');
}

function takeMatches(state, api) {
  if (!state.flags.hasMatches) {
    setFlag(state, 'hasMatches');
    addItem(state, 'matches');
    api.sound('pickup');
    api.say('In the coat pocket: a box of dry matches. The old keeper always kept them here.');
  } else {
    api.say(LINES.coatEmpty);
  }
  api.refresh();
}

function talkToCat(state, api) {
  const line = catLine(state);
  setFlag(state, 'metCat');
  api.sound('meow');
  api.talk(line);
}

// Using an inventory item on a hotspot.
export function useItemOn(state, item, hotspotId, api) {
  if (hotspotId === 'chest' && item === 'key') {
    openChest(state, api);
    return;
  }
  if (hotspotId === 'lamp' && item === 'oil') {
    if (state.flags.lampFilled) {
      api.say('The lamp is already full.');
      return;
    }
    setFlag(state, 'lampFilled');
    removeItem(state, 'oil');
    award(state, POINTS.fill);
    api.sound('pour');
    api.say('Glug, glug. The lamp drinks the oil until it is full. Now — a flame.');
    api.refresh();
    return;
  }
  if (hotspotId === 'lamp' && item === 'matches') {
    if (!state.flags.lampFilled) {
      api.say(LINES.lampDry);
      api.sound('wrong');
      return;
    }
    setFlag(state, 'lampLit');
    removeItem(state, 'matches');
    award(state, POINTS.light);
    api.win();
    return;
  }
  if (hotspotId === 'drawer' && item === 'key') {
    api.say('The drawer is already open — the key came from there.');
    return;
  }
  wrongUse(api);
}

// The room's clickable things, in the order Tab cycles through them.
export const HOTSPOTS = [
  {
    id: 'window', rect: { x: 60, y: 80, w: 240, h: 320 }, walkX: 180,
    label: () => 'Window',
    verb: () => 'Look out',
    action: (state, api) => api.say(LINES.windowLook),
  },
  {
    id: 'fire', rect: { x: 90, y: 470, w: 190, h: 170 }, walkX: 185,
    label: () => 'Fireplace',
    verb: () => 'Warm hands',
    action: (state, api) => api.say(LINES.fireLook),
  },
  {
    id: 'logbook', rect: { x: 420, y: 455, w: 120, h: 55 }, walkX: 480,
    label: () => 'Logbook',
    verb: () => 'Read',
    action: (state, api) => api.say(LINES.logbook),
  },
  {
    id: 'drawer', rect: { x: 360, y: 520, w: 150, h: 95 }, walkX: 435,
    label: (state) => (state.flags.drawerOpen ? 'Open drawer' : 'Desk drawer'),
    verb: () => 'Open',
    action: openDrawer,
  },
  {
    id: 'cat', rect: { x: 620, y: 600, w: 130, h: 95 }, walkX: 685,
    label: () => 'Biscuit',
    verb: () => 'Talk',
    action: talkToCat,
  },
  {
    id: 'chest', rect: { x: 800, y: 520, w: 150, h: 120 }, walkX: 875,
    label: (state) => (state.flags.chestOpen ? 'Open sea-chest' : 'Sea-chest'),
    verb: (state) => (state.flags.chestOpen ? 'Look inside' : 'Open'),
    action: openChest,
  },
  {
    id: 'lamp', rect: { x: 1000, y: 375, w: 110, h: 125 }, walkX: 1055,
    label: (state) => (state.flags.lampLit ? 'Burning lamp' : 'The great lamp'),
    verb: (state) => (state.flags.lampLit ? 'Admire' : 'Use'),
    action: useLamp,
  },
  {
    id: 'coat', rect: { x: 1130, y: 255, w: 60, h: 125 }, walkX: 1160,
    label: () => 'Old coat',
    verb: () => 'Search pockets',
    action: takeMatches,
  },
  {
    id: 'door', rect: { x: 1180, y: 170, w: 90, h: 470 }, walkX: 1210,
    label: () => 'Stair door',
    verb: () => 'Open',
    action: (state, api) => api.say(state.flags.lampLit ? LINES.doorAfterWin : LINES.doorDark),
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const r = HOTSPOTS[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return HOTSPOTS[i];
  }
  return null;
}
