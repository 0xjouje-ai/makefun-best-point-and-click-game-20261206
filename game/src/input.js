// Input: mouse and keyboard. Clicking a hotspot sends Pip walking to
// it; the interaction runs when he arrives. Tab cycles hotspots, Enter
// acts, 1/2 arm an inventory item, Esc closes dialogue, M toggles music.

import { HOTSPOTS, SLOTS } from './config.js';
import { advanceDialogue, closeDialogue, tickDialogue } from './dialogue.js';
import { interact, standPoint } from './world.js';
import { hotspotAt } from './world.js';
import { PIP } from './config.js';
import { toggleMusic, startMusic } from './audio.js';

export const HOTSPOT_ORDER = ['well', 'maren', 'cellar', 'lantern', 'board', 'cat'];

export function createUI() {
  return {
    mx: null,
    my: null,
    hovered: null,
    focusIndex: -1, // Tab-cycled hotspot, -1 = none
  };
}

/** Convert a pointer event to canvas coordinates (canvas is 1280×800). */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

/** Send Pip walking toward a hotspot; interact on arrival. */
export function walkTo(state, id) {
  const point = standPoint(id);
  state.pip.walkTarget = { x: point.x, then: id };
  state.pip.walking = true;
  state.pip.facing = point.x >= state.pip.x ? 1 : -1;
}

/** Step Pip's walk; run the queued interaction when he arrives. */
export function tickWalk(state, dialogue, audio, dt) {
  const pip = state.pip;
  if (!pip.walking || !pip.walkTarget) return;
  const dx = pip.walkTarget.x - pip.x;
  const step = PIP.speed * dt;
  pip.bob += dt * 9;
  if (Math.abs(dx) <= step) {
    pip.x = pip.walkTarget.x;
    pip.walking = false;
    const then = pip.walkTarget.then;
    pip.walkTarget = null;
    if (then) interact(state, dialogue, audio, then);
    return;
  }
  pip.x += Math.sign(dx) * step;
  pip.facing = Math.sign(dx);
}

function slotAt(x, y) {
  for (let i = 0; i < SLOTS.length; i += 1) {
    const s = SLOTS[i];
    if (x >= s.x && x <= s.x + s.size && y >= s.y && y <= s.y + s.size) return i;
  }
  return -1;
}

export function attachInput(canvas, state, dialogue, audio, ui) {
  const pointer = (event) => canvasPoint(canvas, event);

  canvas.addEventListener('pointermove', (event) => {
    const p = pointer(event);
    ui.mx = p.x;
    ui.my = p.y;
    ui.hovered = state.screen === 'play' && !dialogue.open ? hotspotAt(p.x, p.y) : null;
  });

  canvas.addEventListener('pointerleave', () => {
    ui.mx = null;
    ui.my = null;
    ui.hovered = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    // First gesture: wake the audio and start the music.
    startMusic(audio);
    const p = pointer(event);
    if (state.screen === 'title') {
      state.screen = 'play';
      audio.blip(520);
      return;
    }
    if (state.screen === 'won') return; // R restarts; clicks do nothing.
    if (dialogue.open) {
      advanceDialogue(dialogue);
      return;
    }
    const slot = slotAt(p.x, p.y);
    if (slot >= 0 && state.inventory[slot]) {
      const id = state.inventory[slot];
      state.selectedItem = state.selectedItem === id ? null : id;
      audio.blip(state.selectedItem ? 660 : 330);
      return;
    }
    const id = hotspotAt(p.x, p.y);
    if (id) {
      ui.focusIndex = HOTSPOT_ORDER.indexOf(id);
      walkTo(state, id);
      audio.blip(440);
    } else {
      // A plain click on the ground: Pip strolls there, nothing more.
      state.pip.walkTarget = { x: Math.max(80, Math.min(1200, p.x)), then: null };
      state.pip.walking = true;
      state.pip.facing = p.x >= state.pip.x ? 1 : -1;
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'm' || key === 'M') {
      toggleMusic(audio);
      return;
    }
    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        startMusic(audio);
        state.screen = 'play';
        event.preventDefault();
      }
      return;
    }
    if (state.screen === 'won') {
      if (key === 'r' || key === 'R') {
        window.dispatchEvent(new CustomEvent('wren-restart'));
      }
      return;
    }
    if (key === 'Escape') {
      if (dialogue.open) closeDialogue(dialogue);
      state.selectedItem = null;
      return;
    }
    if (dialogue.open) {
      if (key === 'Enter' || key === ' ') {
        advanceDialogue(dialogue);
        event.preventDefault();
      }
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      const dir = event.shiftKey ? -1 : 1;
      ui.focusIndex = (ui.focusIndex + dir + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
      ui.hovered = HOTSPOT_ORDER[ui.focusIndex];
      return;
    }
    if (key === 'Enter' || key === ' ') {
      const id = ui.focusIndex >= 0 ? HOTSPOT_ORDER[ui.focusIndex] : ui.hovered;
      if (id) walkTo(state, id);
      event.preventDefault();
      return;
    }
    if (key === '1' || key === '2') {
      const i = Number(key) - 1;
      const id = state.inventory[i];
      if (id) {
        state.selectedItem = state.selectedItem === id ? null : id;
        audio.blip(state.selectedItem ? 660 : 330);
      }
    }
  });

  return ui;
}

export { tickDialogue };
