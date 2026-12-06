// Wren Hollow Lantern — layout and tuning constants.
// One job: every number the rest of the game agrees on lives here.

export const VIEW = { width: 1280, height: 800 };

export const GROUND_Y = 520; // where the cobbled square begins
export const INVENTORY_Y = 716; // top of the inventory strip
export const DIALOGUE_Y = 556; // top of the dialogue box

// Hotspot rectangles in scene coordinates. Each one is a thing the
// player can click; render.js draws a soft glow over the hovered one.
export const HOTSPOTS = {
  well: { x: 48, y: 408, w: 168, h: 196, label: 'Old Well', verb: 'Look' },
  maren: { x: 396, y: 412, w: 96, h: 200, label: 'Maren the baker', verb: 'Talk' },
  cellar: { x: 292, y: 492, w: 92, h: 88, label: 'Cellar door', verb: 'Open' },
  lantern: { x: 742, y: 282, w: 96, h: 344, label: 'Lantern post', verb: 'Use' },
  board: { x: 992, y: 402, w: 176, h: 206, label: 'Notice board', verb: 'Read' },
  cat: { x: 196, y: 566, w: 84, h: 74, label: 'Ginger cat', verb: 'Pet' },
};

// Where Pip stands when idle, and how fast he walks.
export const PIP = { startX: 620, startY: 606, speed: 260, scale: 1 };

// Inventory slot geometry (two slots, drawn by render.js).
export const SLOTS = [
  { x: 24, y: 728, size: 56 },
  { x: 92, y: 728, size: 56 },
];

// Palette: a dusk square, amber lamplight against indigo shade.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#3a3f6e',
  skyLow: '#c97e4a',
  horizon: '#e8a35c',
  hillFar: '#2c3358',
  hillNear: '#232947',
  ground: '#4a3a52',
  cobble: '#5d4a63',
  cobbleDark: '#46364c',
  cottageWall: '#8a6a58',
  cottageRoof: '#5b3a44',
  windowWarm: '#ffc46b',
  windowDark: '#2a2138',
  wood: '#6b4a35',
  woodDark: '#4e3427',
  stone: '#7d7468',
  stoneDark: '#5d554c',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  lanternGlass: '#ffd98a',
  text: '#f4e8d0',
  textDim: '#c9b8a6',
  ink: '#241d33',
};
