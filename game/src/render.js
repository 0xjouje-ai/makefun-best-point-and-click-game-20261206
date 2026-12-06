// Rendering: the whole painted scene, drawn fresh every frame on one
// canvas — dusk sky, village square, Maren, Pip, the cat, the lantern's
// glow, the inventory strip, the dialogue box and the custom cursor.

import { VIEW, GROUND_Y, INVENTORY_Y, DIALOGUE_Y, HOTSPOTS, SLOTS, PALETTE } from './config.js';
import { mulberry32, range } from './random.js';
import { ITEMS } from './state.js';

// Seeded scenery, painted the same every run for a given seed.
const sceneryCache = new Map();
function scenery(seed) {
  if (sceneryCache.has(seed)) return sceneryCache.get(seed);
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({ x: rng() * VIEW.width, y: rng() * 300, r: 0.6 + rng() * 1.6, phase: rng() * Math.PI * 2, speed: 0.5 + rng() * 1.5 });
  }
  const cobbles = [];
  for (let i = 0; i < 260; i += 1) {
    cobbles.push({ x: rng() * VIEW.width, y: GROUND_Y + 30 + rng() * 180, rx: 14 + rng() * 26, ry: 6 + rng() * 8, shade: rng() });
  }
  const pines = [];
  for (let i = 0; i < 14; i += 1) {
    pines.push({ x: 20 + i * 92 + range(rng, -20, 20), h: 46 + rng() * 42, w: 26 + rng() * 14 });
  }
  const out = { stars, cobbles, pines };
  sceneryCache.set(seed, out);
  return out;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---- Sky, hills, ground -------------------------------------------------

function drawSky(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.9, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 440);

  const s = scenery(state.seed);
  for (const star of s.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * star.speed + star.phase));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon, low and amber over the rooftops, with a soft halo.
  const moonGlow = ctx.createRadialGradient(1080, 96, 20, 1080, 96, 110);
  moonGlow.addColorStop(0, 'rgba(247, 223, 158, 0.35)');
  moonGlow.addColorStop(1, 'rgba(247, 223, 158, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1080, 96, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7df9e';
  ctx.beginPath();
  ctx.arc(1080, 96, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 110, 0.55)';
  ctx.beginPath();
  ctx.arc(1066, 84, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1094, 108, 5, 0, Math.PI * 2);
  ctx.fill();

  // Far hill with pines.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.quadraticCurveTo(320, 360, 640, 420);
  ctx.quadraticCurveTo(960, 470, 1280, 400);
  ctx.lineTo(1280, 440);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20264a';
  for (const pine of s.pines) {
    const x = pine.x;
    const base = 438;
    ctx.beginPath();
    ctx.moveTo(x - pine.w / 2, base);
    ctx.lineTo(x, base - pine.h);
    ctx.lineTo(x + pine.w / 2, base);
    ctx.closePath();
    ctx.fill();
  }

  // Near hill, darker, framing the square.
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(400, 430, 1280, 470);
  ctx.lineTo(1280, 530);
  ctx.lineTo(0, 530);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, state) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  const s = scenery(state.seed);
  for (const c of s.cobbles) {
    ctx.fillStyle = c.shade > 0.5 ? PALETTE.cobble : PALETTE.cobbleDark;
    ellipse(ctx, c.x, c.y, c.rx, c.ry);
  }
  // A worn path from the well to the lantern post.
  ctx.fillStyle = 'rgba(233, 205, 160, 0.10)';
  ctx.beginPath();
  ctx.moveTo(140, 620);
  ctx.quadraticCurveTo(480, 660, 790, 640);
  ctx.lineTo(790, 690);
  ctx.quadraticCurveTo(480, 710, 140, 672);
  ctx.closePath();
  ctx.fill();
}

// ---- Buildings and props ------------------------------------------------

function drawCottage(ctx, state, t) {
  const lit = state.flags.lanternLit;
  // Wall.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(250, 350, 220, 210);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(250, 380 + i * 36, 220, 3);
  // Stone foundation.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(250, 500, 220, 60);
  // Roof.
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(232, 352);
  ctx.lineTo(360, 268);
  ctx.lineTo(488, 352);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a52';
  ctx.fillRect(340, 282, 40, 34); // chimney cap
  // Window: warm while the lantern is dark, brighter after.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(288, 398, 66, 66);
  ctx.fillStyle = lit ? '#ffe6a8' : PALETTE.windowWarm;
  ctx.fillRect(294, 404, 54, 54);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(318, 404, 4, 54);
  ctx.fillRect(294, 428, 54, 4);
  // Main door.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(396, 448, 62, 112);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(402, 454, 50, 106);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(444, 508, 4, 0, Math.PI * 2);
  ctx.fill();
  // Cellar door: small, arched, in the foundation.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(296, 580);
  ctx.lineTo(296, 516);
  ctx.quadraticCurveTo(338, 486, 380, 516);
  ctx.lineTo(380, 580);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.cellarOpen ? '#1d1426' : PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(302, 580);
  ctx.lineTo(302, 518);
  ctx.quadraticCurveTo(338, 494, 374, 518);
  ctx.lineTo(374, 580);
  ctx.closePath();
  ctx.fill();
  if (state.flags.cellarOpen) {
    // A wedge of warm dark inside, and the oilcloth's edge.
    ctx.fillStyle = '#3a2c4a';
    ctx.fillRect(322, 540, 32, 40);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(330, 556, 16, 4);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(368, 544, 4, 0, Math.PI * 2);
  ctx.fill();
  void t;
}

function drawWell(ctx, state) {
  const f = state.flags;
  // Stone base.
  ctx.fillStyle = PALETTE.stone;
  rr(ctx, 56, 520, 150, 84, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneDark;
  rr(ctx, 56, 520, 150, 18, 10);
  ctx.fill();
  // Dark mouth.
  ctx.fillStyle = '#14101f';
  ellipse(ctx, 131, 528, 62, 14);
  // Roof posts and roof.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(62, 408, 12, 116);
  ctx.fillRect(188, 408, 12, 116);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(44, 414);
  ctx.lineTo(131, 372);
  ctx.lineTo(218, 414);
  ctx.closePath();
  ctx.fill();
  // Crank + rope + bucket. The bucket rides high once cranked.
  const bucketY = f.keyFound ? 470 : 522;
  ctx.strokeStyle = '#c9b8a6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(131, 414);
  ctx.lineTo(131, bucketY);
  ctx.stroke();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(112, bucketY, 38, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(112, bucketY, 38, 6);
  // Crank handle, spun while the bucket rises.
  const spin = state.well.crankSpin;
  ctx.save();
  ctx.translate(196, 430);
  ctx.rotate(spin * 2.2);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(18, 0);
  ctx.lineTo(18, 14);
  ctx.stroke();
  ctx.restore();
  if (f.keyFound) {
    // A glint where the key was found.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(131, bucketY - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternPost(ctx, state) {
  const glow = state.lantern.glow;
  // Iron post.
  ctx.fillStyle = '#2e2a3a';
  ctx.fillRect(784, 330, 12, 296);
  ctx.fillStyle = '#3d3852';
  ctx.fillRect(776, 318, 28, 14);
  // Crossbar and hanging lantern.
  ctx.fillStyle = '#2e2a3a';
  ctx.fillRect(742, 300, 58, 10);
  ctx.strokeStyle = '#2e2a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(748, 310);
  ctx.lineTo(748, 330);
  ctx.stroke();
  // Lantern glass: dark before, gold after.
  const lampX = 748;
  const lampY = 330;
  ctx.fillStyle = '#1d1826';
  rr(ctx, lampX - 18, lampY, 36, 52, 6);
  ctx.fill();
  if (glow > 0.02) {
    const g = ctx.createRadialGradient(lampX, lampY + 26, 4, lampX, lampY + 26, 260 * glow);
    g.addColorStop(0, `rgba(255, 214, 130, ${0.85 * glow})`);
    g.addColorStop(0.4, `rgba(255, 180, 90, ${0.35 * glow})`);
    g.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lampX, lampY + 26, 260 * glow, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.lanternGlass;
    rr(ctx, lampX - 13, lampY + 6, 26, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    rr(ctx, lampX - 8, lampY + 12, 16, 26, 4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3244';
    rr(ctx, lampX - 13, lampY + 6, 26, 40, 5);
    ctx.fill();
  }
  // Cap and finial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(lampX - 20, lampY);
  ctx.lineTo(lampX + 20, lampY);
  ctx.lineTo(lampX, lampY - 12);
  ctx.closePath();
  ctx.fill();
  // Pool of light on the cobbles once lit.
  if (glow > 0.02) {
    ctx.fillStyle = `rgba(255, 205, 110, ${0.16 * glow})`;
    ellipse(ctx, 748, 640, 150 * glow + 40, 26);
  }
}

function drawBoard(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1000, 402, 12, 206);
  ctx.fillRect(1148, 402, 12, 206);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(992, 420, 176, 130);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(1004, 432, 152, 106);
  // Pinned notes.
  ctx.fillStyle = '#f4e8c8';
  ctx.fillRect(1016, 444, 58, 40);
  ctx.fillRect(1086, 444, 58, 40);
  ctx.fillRect(1016, 494, 58, 32);
  ctx.fillStyle = '#5a4a68';
  ctx.fillRect(1022, 452, 46, 3);
  ctx.fillRect(1022, 460, 46, 3);
  ctx.fillRect(1092, 452, 46, 3);
  ctx.fillRect(1092, 460, 46, 3);
  ctx.fillRect(1022, 502, 46, 3);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(1045, 444, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1115, 444, 3, 0, Math.PI * 2);
  ctx.fill();
  // A wren sketch on the big note, drawn once the player has read it.
  if (state.flags.boardRead) {
    ctx.strokeStyle = '#5a4a68';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1115, 470, 10, 0.4, Math.PI * 1.8);
    ctx.stroke();
  }
}

// ---- Characters ---------------------------------------------------------

function drawMaren(ctx, state, t) {
  const x = 444;
  const y = 606;
  const sway = Math.sin(t * 1.2) * 2;
  // Dress.
  ctx.fillStyle = '#6e4a6e';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 18, y - 96);
  ctx.lineTo(x + 18, y - 96);
  ctx.lineTo(x + 26, y);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#efe3c8';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 6);
  ctx.lineTo(x - 11, y - 88);
  ctx.lineTo(x + 11, y - 88);
  ctx.lineTo(x + 14, y - 6);
  ctx.closePath();
  ctx.fill();
  // Shawl and arms.
  ctx.fillStyle = '#8a5a7a';
  rr(ctx, x - 20, y - 118, 40, 26, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a7a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 108);
  ctx.quadraticCurveTo(x - 30, y - 80, x - 24, y - 62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 108);
  ctx.quadraticCurveTo(x + 30 + sway, y - 80, x + 24, y - 62);
  ctx.stroke();
  // Head, bun, face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 132, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc4b8';
  ctx.beginPath();
  ctx.arc(x, y - 142, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 154, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(x - 5, y - 133, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 5, y - 133, 1.8, 0, Math.PI * 2);
  ctx.fill();
  void t;
}

function drawCat(ctx, state, t) {
  const lit = state.flags.lanternLit;
  // After the lighting, the cat sits by the lantern instead of the well.
  const x = lit ? 700 : 238;
  const y = lit ? 622 : 632;
  const breathe = Math.sin(t * 2.2) * 1.5;
  ctx.fillStyle = '#d98a4a';
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, y - 14 + breathe * 0.3, 22, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears.
  ctx.beginPath();
  ctx.arc(x + 16, y - 34, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 42);
  ctx.lineTo(x + 11, y - 52);
  ctx.lineTo(x + 16, y - 43);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 44);
  ctx.lineTo(x + 23, y - 53);
  ctx.lineTo(x + 26, y - 42);
  ctx.closePath();
  ctx.fill();
  // Tail, curled.
  ctx.strokeStyle = '#d98a4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 4);
  ctx.quadraticCurveTo(x - 38, y - 10, x - 34, y - 30 + Math.sin(t * 1.6) * 3);
  ctx.stroke();
  // Stripes + eyes.
  ctx.strokeStyle = '#a8642e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 28);
  ctx.lineTo(x - 8, y - 18);
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x, y - 20);
  ctx.stroke();
  ctx.fillStyle = '#2a1c22';
  ctx.beginPath();
  ctx.arc(x + 20, y - 36, 1.8, 0, Math.PI * 2);
  ctx.fill();
  void t;
}

function drawPip(ctx, state) {
  const pip = state.pip;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 4 : 0;
  const x = pip.x;
  const y = pip.y - bob;
  const f = pip.facing;
  // Cloak.
  ctx.fillStyle = '#3f6b4f';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x - 10, y - 62);
  ctx.lineTo(x + 10, y - 62);
  ctx.lineTo(x + 16, y);
  ctx.closePath();
  ctx.fill();
  // Hood + face.
  ctx.fillStyle = '#2f5240';
  ctx.beginPath();
  ctx.arc(x, y - 70, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + f * 4, y - 68, 8, 0, Math.PI * 2);
  ctx.fill();
  // Satchel.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(x - f * 14 - 8, y - 44, 14, 16);
  // Boots, stepping while walking.
  ctx.fillStyle = '#3a2a22';
  const step = pip.walking ? Math.sin(pip.bob) * 6 : 0;
  ctx.fillRect(x - 10 + step, y - 6, 8, 6);
  ctx.fillRect(x + 2 - step, y - 6, 8, 6);
}

// ---- Fireflies, hover glow, inventory, dialogue, screens ---------------

function drawFireflies(ctx, state, t) {
  if (!state.flags.lanternLit) return;
  for (const fly of state.fireflies) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * fly.speed + fly.phase));
    const fx = fly.x + Math.sin(t * 0.7 + fly.phase) * 18;
    const fy = fly.y + Math.cos(t * 0.5 + fly.phase) * 12;
    ctx.fillStyle = `rgba(255, 230, 140, ${a})`;
    ctx.beginPath();
    ctx.arc(fx, fy, fly.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHover(ctx, ui) {
  if (!ui.hovered) return;
  const h = HOTSPOTS[ui.hovered];
  ctx.fillStyle = 'rgba(255, 214, 130, 0.08)';
  rr(ctx, h.x, h.y, h.w, h.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, h.x, h.y, h.w, h.h, 12);
  ctx.stroke();
}

function drawItemIcon(ctx, itemId, x, y, size) {
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + size * 0.32, y + size * 0.42, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.48, y + size * 0.42);
    ctx.lineTo(x + size * 0.86, y + size * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.78, y + size * 0.42);
    ctx.lineTo(x + size * 0.78, y + size * 0.62);
    ctx.moveTo(x + size * 0.86, y + size * 0.42);
    ctx.lineTo(x + size * 0.86, y + size * 0.62);
    ctx.stroke();
  } else if (itemId === 'tinderbox') {
    ctx.fillStyle = '#8a6a58';
    rr(ctx, x + size * 0.18, y + size * 0.3, size * 0.64, size * 0.44, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.3, y + size * 0.3);
    ctx.lineTo(x + size * 0.7, y + size * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x + size * 0.5, y + size * 0.24, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawInventory(ctx, state, ui) {
  ctx.fillStyle = 'rgba(20, 16, 32, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW.width, VIEW.height - INVENTORY_Y);
  ctx.fillStyle = 'rgba(255, 214, 130, 0.25)';
  ctx.fillRect(0, INVENTORY_Y, VIEW.width, 2);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 168, INVENTORY_Y + 42);
  SLOTS.forEach((slot, i) => {
    const itemId = state.inventory[i] || null;
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? 'rgba(255, 214, 130, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brass : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, slot.x, slot.y, slot.size);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '12px Georgia, serif';
      ctx.fillText(ITEMS[itemId].name, slot.x, slot.y + slot.size + 12);
    }
  });
  // Hint line on the right.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  const hints = state.flags.lanternLit
    ? 'The hollow glows. Talk to Maren — or press R to play again.'
    : 'Click a glowing thing to walk to it · Tab cycles · 1 / 2 picks an item · M music';
  ctx.fillText(hints, VIEW.width - 24, INVENTORY_Y + 42);
  ctx.textAlign = 'left';
  void ui;
}

function drawDialogue(ctx, dialogue) {
  if (!dialogue.open) return;
  const x = 40;
  const w = VIEW.width - 80;
  // The box hugs its text: one line is a slim strip just above the
  // inventory, so Pip and the scene stay visible behind it.
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, dialogue.shown || ' ', w - 48);
  const h = 62 + lines.length * 26 + 22;
  const y = INVENTORY_Y - h - 8;
  ctx.fillStyle = 'rgba(24, 18, 38, 0.94)';
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(dialogue.speaker, x + 24, y + 30);
  ctx.fillStyle = PALETTE.text;
  lines.forEach((line, i) => ctx.fillText(line, x + 24, y + 62 + i * 26));
  if (dialogue.done) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click / Enter ▸', x + w - 20, y + h - 18);
    ctx.textAlign = 'left';
  }
}

function drawCursor(ctx, ui) {
  const { mx, my } = ui;
  if (mx == null) return;
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mx, my, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (ui.hovered) {
    const h = HOTSPOTS[ui.hovered];
    ctx.font = '600 14px Georgia, serif';
    const label = `${h.verb} — ${h.label}`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(24, 18, 38, 0.92)';
    rr(ctx, mx + 14, my - 26, tw + 16, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, mx + 22, my - 9);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(16, 14, 32, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('The Last Light of', VIEW.width / 2, 250);
  ctx.fillText('Wren Hollow', VIEW.width / 2, 316);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one small keeper, one dark lantern,', VIEW.width / 2, 372);
  ctx.fillText('and the neighbours who remember what you did.', VIEW.width / 2, 402);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('— Click to begin —', VIEW.width / 2, 480);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse: walk & use · Tab: choose a hotspot · Enter: act · 1 / 2: pick an item · M: music', VIEW.width / 2, 540);
  ctx.textAlign = 'left';
  void state;
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(16, 14, 32, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, 220);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(state.banner || 'Wren Hollow glows again.', VIEW.width / 2, 108);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('You relit the great lantern. The hollow is warm, the cat is purring, and Maren is already', VIEW.width / 2, 150);
  ctx.fillText('putting the kettle on. Press R to play the tale again.', VIEW.width / 2, 180);
  ctx.textAlign = 'left';
}

// ---- Frame ----------------------------------------------------------------

/**
 * Draw one frame. `ui` carries the pointer position and hovered hotspot.
 * The title and win screens paint over the same living scene.
 */
export function draw(ctx, state, dialogue, ui) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const t = state.time;
  drawSky(ctx, state, t);
  drawGround(ctx, state);
  drawCottage(ctx, state, t);
  drawWell(ctx, state);
  drawLanternPost(ctx, state);
  drawBoard(ctx, state);
  drawCat(ctx, state, t);
  drawMaren(ctx, state, t);
  // Pip walks in front of the cottage, behind the lantern post's glow edge.
  drawPip(ctx, state);
  drawFireflies(ctx, state, t);
  if (state.screen === 'play' || state.screen === 'won') {
    drawHover(ctx, ui);
    drawInventory(ctx, state, ui);
    drawDialogue(ctx, dialogue);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'won') drawWin(ctx, state);
  if (state.screen !== 'title') drawCursor(ctx, ui);
}
