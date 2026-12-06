// Game state: what has happened in Wren Hollow, what Pip carries,
// and where Pip is standing. No drawing and no input here — just facts.

import { PIP } from './config.js';
import { mulberry32 } from './random.js';

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Cold, heavy, shaped like a wren.' },
  tinderbox: { id: 'tinderbox', name: 'Tinderbox', blurb: 'Flint, steel and dry tinder.' },
};

/** A fresh game: dusk, the great lantern dark, nothing found yet. */
export function createState(seed = 20261206) {
  return {
    seed,
    rng: mulberry32(seed),
    screen: 'title', // title | play | won
    pendingWin: false,
    time: 0, // seconds since the scene started (drives twinkle, flames)
    flags: {
      talkedToMaren: false,
      boardRead: false,
      keyFound: false,
      cellarOpen: false,
      tinderboxFound: false,
      lanternLit: false,
      catPetted: false,
      marenCongratulated: false,
    },
    inventory: [], // item ids, in the order found: at most key + tinderbox
    selectedItem: null, // id of the inventory item armed for use, or null
    pip: {
      x: PIP.startX,
      y: PIP.startY,
      walkTarget: null, // { x, then } — a hotspot id to use on arrival
      walking: false,
      facing: -1, // -1 left, 1 right
      bob: 0, // walk-cycle phase
    },
    well: { cranked: false, crankSpin: 0 },
    lantern: { glow: 0 }, // 0 dark … 1 fully lit (eases toward target)
    fireflies: [], // spawned when the lantern lights
    banner: null, // end-of-game banner text once lit
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function setFlag(state, name) {
  state.flags[name] = true;
}

/** Reset the run but keep the seed, so a replay paints the same sky. */
export function resetState(state) {
  const fresh = createState(state.seed);
  fresh.screen = 'play';
  return fresh;
}
