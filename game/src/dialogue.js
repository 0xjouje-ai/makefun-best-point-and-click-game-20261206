// Dialogue: a queue of spoken lines with a typewriter reveal.
// render.js draws the box; this file only owns the words and the queue.

export function createDialogue() {
  return {
    open: false,
    speaker: '',
    lines: [], // remaining { speaker, text } lines
    shown: '', // characters revealed so far of the current line
    full: '', // the current line's whole text
    done: false, // current line fully revealed
  };
}

/** Open the box with a list of lines. The first line shows at once. */
export function say(dialogue, lines) {
  if (!lines || lines.length === 0) return;
  dialogue.lines = lines.slice(1).map((l) => ({ ...l }));
  dialogue.speaker = lines[0].speaker;
  dialogue.full = lines[0].text;
  dialogue.shown = '';
  dialogue.done = false;
  dialogue.open = true;
}

/** Reveal a few more characters (called every frame). */
export function tickDialogue(dialogue, dt) {
  if (!dialogue.open || dialogue.done) return;
  const speed = 55; // characters per second
  const next = dialogue.shown.length + speed * dt;
  dialogue.shown = dialogue.full.slice(0, Math.floor(next));
  if (dialogue.shown.length >= dialogue.full.length) {
    dialogue.shown = dialogue.full;
    dialogue.done = true;
  }
}

/** Advance: finish the line, or move to the next, or close the box. */
export function advanceDialogue(dialogue) {
  if (!dialogue.open) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.full;
    dialogue.done = true;
    return true;
  }
  if (dialogue.lines.length > 0) {
    const line = dialogue.lines.shift();
    dialogue.speaker = line.speaker;
    dialogue.full = line.text;
    dialogue.shown = '';
    dialogue.done = false;
    return true;
  }
  dialogue.open = false;
  dialogue.shown = '';
  dialogue.full = '';
  return true;
}

export function closeDialogue(dialogue) {
  dialogue.open = false;
  dialogue.lines = [];
  dialogue.shown = '';
  dialogue.full = '';
}

// ---- The words --------------------------------------------------------
// Maren remembers what Pip has done: her greeting changes with the flags,
// and the cat, the board and the well each tell a piece of the story.

export const LINES = {
  marenFirst: [
    { speaker: 'Maren', text: 'Pip! Thank the stars — the great lantern went dark at dusk, and the whole hollow is holding its breath.' },
    { speaker: 'Pip', text: 'I can relight it. What do I need?' },
    { speaker: 'Maren', text: 'A tinderbox, kept in my cellar. But the cellar key slipped from my apron into the old well this morning.' },
    { speaker: 'Pip', text: 'Then I start at the well. Wish me luck, Maren.' },
  ],
  marenWaitingKey: [
    { speaker: 'Maren', text: 'The well, Pip. Crank the bucket up slow — the key is brass, it will catch the light.' },
  ],
  marenWaitingTinder: [
    { speaker: 'Maren', text: 'You found the key! The cellar door is under the blue shutter. Mind the step — it sticks.' },
  ],
  marenWaitingLantern: [
    { speaker: 'Maren', text: 'Tinderbox in hand! Now climb to the lantern post and strike a light. The hollow is counting on you.' },
  ],
  marenAfterLit: [
    { speaker: 'Maren', text: 'Look at that glow, Pip! Wren Hollow shines again — and it was your hands that did it.' },
    { speaker: 'Pip', text: 'It was your tinderbox, Maren. I only carried the spark.' },
  ],
  wellFirst: [
    { speaker: 'Pip', text: 'The bucket comes up dripping… and there — a brass key, cold as river water!' },
    { speaker: 'Narrator', text: 'Brass Key added to your satchel.' },
  ],
  wellAgain: [
    { speaker: 'Pip', text: 'Just dark water now, and my own face looking back. The well has given all it had.' },
  ],
  cellarLocked: [
    { speaker: 'Pip', text: 'Locked tight. The keyhole is shaped like a little wren — Maren’s mark.' },
  ],
  cellarUnlocked: [
    { speaker: 'Pip', text: 'The brass key turns with a soft click. Inside, wrapped in oilcloth — a tinderbox!' },
    { speaker: 'Narrator', text: 'Tinderbox added to your satchel.' },
  ],
  cellarOpen: [
    { speaker: 'Pip', text: 'The cellar smells of apples and old rain. Nothing left to take — the tinderbox was the treasure.' },
  ],
  lanternCold: [
    { speaker: 'Pip', text: 'The wick is cold and dark. I need fire — a tinderbox, flint and patience.' },
  ],
  lanternLit: [
    { speaker: 'Pip', text: 'Flint kisses steel — a spark catches! The wick blooms gold, and the light rolls down the hill like sunrise.' },
    { speaker: 'Narrator', text: 'The great lantern burns again. Wren Hollow glows.' },
  ],
  boardUnread: [
    { speaker: 'Notice board', text: '“LANTERN-KEEPER’S NOTE: the great lantern wakes only for a kindled wick. The tinderbox rests in Maren’s cellar. The cellar key sleeps in the well.”' },
  ],
  boardRead: [
    { speaker: 'Notice board', text: '“LANTERN-KEEPER’S NOTE: the great lantern wakes only for a kindled wick…” — you know this one by heart now.' },
  ],
  catFirst: [
    { speaker: 'Pip', text: 'The ginger cat butts its head against my hand, purring like a tiny mill. It follows lamplight, they say.' },
  ],
  catAgain: [
    { speaker: 'Pip', text: 'Purr, purr. The cat has decided I am its person now. Fair enough.' },
  ],
  wrongItem: [
    { speaker: 'Pip', text: 'That won’t work here. Some things need the right moment, not just the right tool.' },
  ],
  needKeyFirst: [
    { speaker: 'Pip', text: 'Locked, and I have no key yet. Maren said something about the well…' },
  ],
};
