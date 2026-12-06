// LAST LIGHT — the story: every dialogue line, and the rules of the chain.
// A puzzle is solved from the story, never by combining everything with
// everything: each hotspot answers with the line its state calls for, and a
// wrong click is answered with a hint, never with silence.

import { inventoryAfterTrade, inventoryAtEnding, selectedItem } from './world.js';

export const LINES = {
  opening: 'One more night. The light must burn before the storm finds the rocks.',
  lensNoWick: 'No wick. The lamp cannot hold a flame.',
  logbook:
    "Last entry: 'Storm took the spare wick. Pip's nest, third rafter — but the gull trades only for something that shines.'",
  pipFirst: "Pip eyes your coat. 'Shiny,' he croaks.",
  pipAfterTrade: "Pip puffs his chest. 'Fair trade,' he says, as if he always knew.",
  pipAfterLight: "Pip watches the beam sweep the sea. 'Home,' he croaks, almost kindly.",
  wickSet: 'The wick is set. Strike the flint.',
  lensNoFlint: 'The wick waits. It needs a spark.',
  pipNoKey: "Pip taps the sill. 'Shiny first,' he croaks.",
  ending: 'THE LIGHT IS LIT — a ship turns home.',
};

// What the log remembers about each beat, for the survey of the night.
function remember(world, text) {
  world.log.push(text);
}

// Say one line. The dialogue box shows the speaker's name above it.
export function say(world, speaker, text) {
  world.dialog = { speaker, text };
  world.dialogShown = true;
}

// Resolve one use of a hotspot, after Wren has walked to it. `item` is the
// inventory item she holds up, or null. Returns the sound to play.
export function useHotspot(world, hotspotId, item) {
  if (hotspotId === 'lens') return useLens(world, item);
  if (hotspotId === 'logbook') return useLogbook(world);
  if (hotspotId === 'pip') return usePip(world, item);
  return 'click';
}

function useLens(world, item) {
  if (world.lit) {
    say(world, 'WREN', LINES.ending);
    return 'click';
  }
  if (!world.wickSet) {
    say(world, 'WREN', LINES.lensNoWick);
    return 'click';
  }
  if (item && item.id === 'flint') {
    world.lit = true;
    world.rainOn = true;
    world.screen = 'ending';
    world.endingAt = Date.now();
    world.endingEnteredAt = Date.now();
    inventoryAtEnding(world);
    remember(world, 'The lamp is lit — a ship turns home.');
    say(world, 'WREN', LINES.ending);
    return 'light';
  }
  say(world, 'WREN', LINES.lensNoFlint);
  return 'click';
}

function useLogbook(world) {
  if (!world.logRead) {
    world.logRead = true;
    remember(world, "The log names the spare wick — in Pip's nest.");
  }
  say(world, 'WREN', LINES.logbook);
  return 'page';
}

function usePip(world, item) {
  if (world.lit) {
    say(world, 'PIP', LINES.pipAfterLight);
    return 'chirp';
  }
  if (world.traded) {
    say(world, 'PIP', LINES.pipAfterTrade);
    return 'chirp';
  }
  if (item && item.id === 'key') {
    world.traded = true;
    world.hasKey = false;
    world.hasWick = true;
    world.wickSet = true;
    inventoryAfterTrade(world);
    remember(world, 'Pip trades the spare wick for the brass key.');
    say(world, 'PIP', LINES.pipAfterTrade);
    return 'trade';
  }
  if (item) {
    say(world, 'PIP', LINES.pipNoKey);
    return 'chirp';
  }
  say(world, 'PIP', LINES.pipFirst);
  return 'chirp';
}

// The verb the cursor shows over a hotspot, with the held item in mind.
export function verbFor(world, hotspotId) {
  const item = selectedItem(world);
  if (hotspotId === 'lens') {
    if (world.wickSet && item && item.id === 'flint') return 'Strike the flint';
    return 'Use the lens';
  }
  if (hotspotId === 'logbook') return 'Read the logbook';
  if (hotspotId === 'pip') {
    if (item && item.id === 'key' && !world.traded) return 'Give the brass key';
    return 'Talk to Pip';
  }
  return 'Look';
}
