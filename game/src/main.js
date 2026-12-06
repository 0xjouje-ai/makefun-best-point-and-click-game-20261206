// Boot and frame loop: build the world, wire input, paint every frame,
// and ease the lantern's glow toward lit or dark.

import { VIEW } from './config.js';
import { createState, resetState } from './state.js';
import { createDialogue, tickDialogue, advanceDialogue } from './dialogue.js';
import { createAudio } from './audio.js';
import { attachInput, createUI, tickWalk } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { checkWin } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState();
const dialogue = createDialogue();
const audio = createAudio();
const ui = createUI();

// A staged screenshot scene (?shot=cover|mid|finale) replaces normal play.
const staged = stageShot(state, dialogue, ui);

attachInput(canvas, state, dialogue, audio, ui);

window.addEventListener('wren-restart', () => {
  // Keep the same object identity: the input handlers closed over it.
  const fresh = resetState(state);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
});

// Test hook: the playtest driver reads flags through window.__wren.
window.__wren = { get state() { return state; }, get dialogue() { return dialogue; }, get ui() { return ui; }, advanceDialogue: () => advanceDialogue(dialogue) };

let last = performance.now();
function frame(now) {
  try {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!staged) state.time += dt;
    tickDialogue(dialogue, dt);
    tickWalk(state, dialogue, audio, dt);
    // The crank spins down; the lantern glow eases toward its target.
    state.well.crankSpin = Math.max(0, state.well.crankSpin - dt * 0.8);
    const targetGlow = state.flags.lanternLit ? 1 : 0;
    state.lantern.glow += (targetGlow - state.lantern.glow) * Math.min(1, dt * 1.5);
    checkWin(state, dialogue);
    draw(ctx, state, dialogue, ui);
  } catch (err) {
    // A frame must never kill the loop: report it and carry on.
    console.error('wren frame error:', err);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
