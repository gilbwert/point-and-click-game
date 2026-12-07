// dialogue.js — every line anyone says, and the typewriter that shows it.
// Biscuit the cat remembers what Mira has done: her greeting changes after
// each milestone, which is the game's memory.

export const LINES = {
  catFirst: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'Mrrp. The lamp is dark, the boat is coming, and you are standing there like a spare anchor. The oil is in the sea-chest. The key is in the desk drawer. I would fetch them myself, but I have paws and priorities.',
  },
  catAfterKey: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'A key! You learn fast, keeper. The chest is by the fire — mind the mice, they pay rent in crumbs.',
  },
  catAfterOil: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'Oil! Now pour it into the lamp before the Nell finds the rocks the hard way. I shall supervise from this rug.',
  },
  catAfterFill: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'The lamp is full and you smell of paraffin. Matches are in the coat by the door. Dry ones. I checked. Twice.',
  },
  catAfterWin: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'There she burns! The Nell will see us from a mile off. You did well, keeper. Now — fish for supper?',
  },
  catIdle: {
    speaker: 'Biscuit, the ship\u2019s cat',
    text: 'Mrrp. (She has said all she has to say, and is now professionally asleep.)',
  },
  wrongUse: [
    'That does nothing useful, and Biscuit looks quietly disappointed.',
    'No. The lamp, the chest, the drawer — those are the tools. That is not.',
    'Mira tries it, thinks better of it, and puts it back.',
  ],
  lampDry: 'The lamp is bone dry. It needs oil before any match will matter.',
  lampAlreadyLit: 'The lamp is burning bright. The beam is already turning.',
  doorDark: 'The stairs are pitch dark. Light the lamp first — the stairs can wait, the boat cannot.',
  doorAfterWin: 'Up the stairs the beam turns, steady and gold. The Merry Nell is safe tonight.',
  windowLook: 'Out past the rocks, the Merry Nell is coming in — her lantern a small star on black water.',
  drawerLocked: 'The drawer is shut tight. Something small and brass-shaped would open it.',
  drawerEmpty: 'The drawer is empty now, except for a dried sprig of lavender and one of Biscuit\u2019s whiskers.',
  chestLocked: 'The sea-chest is locked with a brass padlock. It wants its key.',
  chestEmpty: 'The chest holds only coiled rope and a sailor\u2019s cap now. The oil can is yours.',
  coatEmpty: 'The coat smells of rain and pipe smoke. Nothing left in its pockets.',
  fireLook: 'The fire crackles low. It keeps the room warm, but it cannot light the great lamp — that is Mira\u2019s job.',
  logbook: 'The logbook, in the old keeper\u2019s hand: “Oil in the chest. Key in the drawer. Matches in the coat. The boat comes at dawn. Do not dally.”',
};

export function catLine(state) {
  const f = state.flags;
  if (f.lampLit) return LINES.catAfterWin;
  if (f.lampFilled) return LINES.catAfterFill;
  if (f.hasOil) return LINES.catAfterOil;
  if (f.hasKey) return LINES.catAfterKey;
  if (f.metCat) return LINES.catIdle;
  return LINES.catFirst;
}

// A tiny typewriter: reveals text a few characters at a time, and finishes
// instantly when the player clicks while it is still typing.
export class Typewriter {
  constructor(onDone) {
    this.full = '';
    this.shown = 0;
    this.timer = null;
    this.onDone = onDone;
  }

  start(text, typeMs, render) {
    this.stop();
    this.full = text;
    this.shown = 0;
    this.timer = window.setInterval(() => {
      this.shown = Math.min(this.full.length, this.shown + 2);
      render(this.full.slice(0, this.shown));
      if (this.shown >= this.full.length) {
        this.stop();
        if (this.onDone) this.onDone();
      }
    }, typeMs);
  }

  finish(render) {
    this.stop();
    this.shown = this.full.length;
    render(this.full);
    if (this.onDone) this.onDone();
  }

  get typing() {
    return this.timer !== null;
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}
