// The world: what each hotspot does when Pip reaches it.
// This is the puzzle: well → key → cellar → tinderbox → lantern.
// Every branch answers in dialogue lines, and the NPC remembers.

import { HOTSPOTS } from './config.js';
import { LINES, say } from './dialogue.js';
import { giveItem, hasItem, setFlag } from './state.js';

/** The hotspot under a point, or null. Checked topmost-first. */
export function hotspotAt(x, y) {
  const order = ['cat', 'maren', 'cellar', 'lantern', 'board', 'well'];
  for (const id of order) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

/** Where Pip should stand to use a hotspot (its near edge, on the ground). */
export function standPoint(id) {
  const h = HOTSPOTS[id];
  const cx = h.x + h.w / 2;
  return { x: Math.max(80, Math.min(1200, cx)), y: 606 };
}

/**
 * Run a hotspot's interaction. Called when Pip arrives (or at once for
 * keyboard activation when he is already near). `selectedItem` is the
 * armed inventory item, if any. Returns true when something happened.
 */
export function interact(state, dialogue, audio, id) {
  const f = state.flags;
  const selected = state.selectedItem;

  // A wrong tool, deliberately armed, gets a gentle refusal first.
  if (selected === 'key' && id !== 'cellar') {
    say(dialogue, LINES.wrongItem);
    audio.blip(180);
    return true;
  }
  if (selected === 'tinderbox' && id !== 'lantern') {
    say(dialogue, LINES.wrongItem);
    audio.blip(180);
    return true;
  }

  switch (id) {
    case 'well': {
      if (!f.keyFound) {
        setFlag(state, 'keyFound');
        state.well.cranked = true;
        state.well.crankSpin = 1;
        giveItem(state, 'key');
        state.selectedItem = null;
        say(dialogue, LINES.wellFirst);
        audio.crank();
        audio.chime();
      } else {
        say(dialogue, LINES.wellAgain);
        audio.blip(320);
      }
      return true;
    }
    case 'maren': {
      if (f.lanternLit) {
        if (!f.marenCongratulated) {
          setFlag(state, 'marenCongratulated');
          say(dialogue, LINES.marenAfterLit);
        } else {
          say(dialogue, [{ speaker: 'Maren', text: 'The hollow glows because of you, Pip. Supper is on me tonight.' }]);
        }
      } else if (!f.talkedToMaren) {
        setFlag(state, 'talkedToMaren');
        say(dialogue, LINES.marenFirst);
      } else if (!f.keyFound) {
        say(dialogue, LINES.marenWaitingKey);
      } else if (!f.tinderboxFound) {
        say(dialogue, LINES.marenWaitingTinder);
      } else {
        say(dialogue, LINES.marenWaitingLantern);
      }
      audio.blip(520);
      return true;
    }
    case 'cellar': {
      if (!f.cellarOpen) {
        if (!hasItem(state, 'key')) {
          say(dialogue, f.talkedToMaren ? LINES.cellarLocked : LINES.needKeyFirst);
          audio.blip(200);
        } else {
          setFlag(state, 'cellarOpen');
          setFlag(state, 'tinderboxFound');
          giveItem(state, 'tinderbox');
          state.selectedItem = null;
          say(dialogue, LINES.cellarUnlocked);
          audio.chime();
        }
      } else {
        say(dialogue, LINES.cellarOpen);
        audio.blip(320);
      }
      return true;
    }
    case 'lantern': {
      if (f.lanternLit) {
        say(dialogue, [{ speaker: 'Pip', text: 'The great lantern burns steady and gold. My work here is done.' }]);
        audio.blip(520);
        return true;
      }
      if (!hasItem(state, 'tinderbox')) {
        say(dialogue, LINES.lanternCold);
        audio.blip(200);
        return true;
      }
      setFlag(state, 'lanternLit');
      state.selectedItem = null;
      state.banner = 'Wren Hollow glows again.';
      say(dialogue, LINES.lanternLit);
      audio.strike();
      audio.win();
      spawnFireflies(state);
      // The win screen follows once the player closes the dialogue.
      state.pendingWin = true;
      return true;
    }
    case 'board': {
      if (!f.boardRead) {
        setFlag(state, 'boardRead');
        say(dialogue, LINES.boardUnread);
      } else {
        say(dialogue, LINES.boardRead);
      }
      audio.blip(420);
      return true;
    }
    case 'cat': {
      if (!f.catPetted) {
        setFlag(state, 'catPetted');
        say(dialogue, LINES.catFirst);
      } else {
        say(dialogue, LINES.catAgain);
      }
      audio.purr();
      return true;
    }
    default:
      return false;
  }
}

/** Fireflies drift out of the dark once the lantern burns. */
function spawnFireflies(state) {
  const rng = state.rng;
  state.fireflies = [];
  for (let i = 0; i < 26; i += 1) {
    state.fireflies.push({
      x: 120 + rng() * 1040,
      y: 300 + rng() * 260,
      phase: rng() * Math.PI * 2,
      speed: 0.4 + rng() * 0.8,
      size: 1.5 + rng() * 2,
    });
  }
}

/** True when the game is won and the dialogue has been read. */
export function checkWin(state, dialogue) {
  if (state.pendingWin && !dialogue.open && state.flags.lanternLit) {
    state.pendingWin = false;
    state.screen = 'won';
    return true;
  }
  return false;
}
