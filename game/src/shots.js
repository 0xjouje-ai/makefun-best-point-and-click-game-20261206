// Screenshot scenes: each one plays the real rules forward from a fresh
// world to a fixed moment, so the frame is what a short game really
// looks like — never a composed picture. ?shot=cover|mid|finale&seed=N
// picks the scene; the same seed always gives the same frame.

import { interact, standPoint } from './world.js';
import { checkWin } from './world.js';

// Audio is silent while staging: screenshots need no sound.
const silent = {
  blip() {}, chime() {}, crank() {}, strike() {}, win() {}, purr() {},
};

/** Teleport Pip beside a hotspot (no walk — the frame is the point). */
function placePip(state, id) {
  const point = standPoint(id);
  state.pip.x = point.x;
  state.pip.walking = false;
  state.pip.walkTarget = null;
  state.pip.facing = id === 'well' ? -1 : 1;
}

/** Reveal the open dialogue line in full, so it reads in a still frame. */
function reveal(dialogue) {
  if (dialogue.open) {
    dialogue.shown = dialogue.full;
    dialogue.done = true;
  }
}

/** Drive the real interactions to the cover moment. */
function stageCover(state, dialogue, ui) {
  state.screen = 'play';
  state.time = 4.2;
  interact(state, dialogue, silent, 'maren'); // her first telling
  dialogue.open = false; // read and move on
  interact(state, dialogue, silent, 'well'); // crank the key up
  dialogue.open = false;
  interact(state, dialogue, silent, 'cellar'); // unlock, take the tinderbox
  dialogue.open = false;
  // Back to Maren: she remembers the key and the tinderbox, and points
  // Pip at the lantern. That line stays open in the frame.
  interact(state, dialogue, silent, 'maren');
  reveal(dialogue);
  placePip(state, 'lantern');
  ui.hovered = 'lantern';
  ui.mx = 790;
  ui.my = 330;
}

/** Drive the real interactions to the cellar moment. */
function stageMid(state, dialogue, ui) {
  state.screen = 'play';
  state.time = 6.0;
  interact(state, dialogue, silent, 'well');
  dialogue.open = false;
  interact(state, dialogue, silent, 'cellar');
  reveal(dialogue);
  placePip(state, 'cellar');
  ui.hovered = 'cellar';
  ui.mx = 338;
  ui.my = 530;
}

/** Drive the real interactions all the way to the lit lantern. */
function stageFinale(state, dialogue, ui) {
  state.screen = 'play';
  state.time = 8.0;
  interact(state, dialogue, silent, 'well');
  dialogue.open = false;
  interact(state, dialogue, silent, 'cellar');
  dialogue.open = false;
  interact(state, dialogue, silent, 'lantern');
  dialogue.open = false;
  checkWin(state, dialogue);
  placePip(state, 'lantern');
  ui.hovered = null;
  ui.mx = null;
  ui.my = null;
}

const STAGES = { cover: stageCover, mid: stageMid, finale: stageFinale };

/**
 * Stage a screenshot scene. Returns the scene name, or null when the
 * page was opened without ?shot= (normal play).
 */
export function stageShot(state, dialogue, ui) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !STAGES[name]) return null;
  const seed = Number(params.get('seed') || state.seed);
  state.seed = Number.isFinite(seed) ? seed : state.seed;
  STAGES[name](state, dialogue, ui);
  return name;
}
