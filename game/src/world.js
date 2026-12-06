// LAST LIGHT — the world: one room, one keeper, one gull, and the chain of
// flags the story turns on. No rendering here, only state.

import { WREN_START_X } from './config.js';

// An inventory slot: an id the story knows, and the label the strip shows.
export function makeItem(id, label) {
  return { id, label };
}

export function freshWorld() {
  return {
    // 'title' | 'play' | 'ending'
    screen: 'title',
    // Wren's walk: current x, target x, and the hotspot use waiting for her.
    wrenX: WREN_START_X,
    walkTargetX: null,
    pendingUse: null,
    walking: false,
    // The story flags. Pip's memory lives in `traded` and `lit`.
    hasKey: true,
    hasWick: false,
    wickSet: false,
    lit: false,
    traded: false,
    logRead: false,
    // Two slots, exactly as the concept stages them.
    inventory: [makeItem('key', 'BRASS KEY'), makeItem('flint', 'FLINT')],
    selectedSlot: -1,
    // One dialogue line at a time: who speaks, and what they say.
    dialog: { speaker: 'WREN', text: '' },
    dialogShown: false,
    // The log Pip remembers: every story beat, in order.
    log: [],
    clicks: 0,
    startedAt: Date.now(),
    endingAt: 0,
    endingEnteredAt: 0,
    // Rain starts only once the lamp is lit.
    rainOn: false,
  };
}

// The inventory after the trade: the key is gone, the wick takes its place.
export function inventoryAfterTrade(world) {
  world.inventory = [makeItem('wick', 'SPARE WICK'), makeItem('flint', 'FLINT')];
  world.selectedSlot = -1;
}

// The inventory at the ending: the wick is spent, its slot stands empty.
export function inventoryAtEnding(world) {
  world.inventory = [makeItem('flint', 'FLINT'), makeItem('empty', '')];
  world.selectedSlot = -1;
}

// The item Wren currently holds up, or null when none is selected.
export function selectedItem(world) {
  if (world.selectedSlot < 0) return null;
  const item = world.inventory[world.selectedSlot];
  return item && item.id !== 'empty' ? item : null;
}

// The objective line the corner of the screen carries.
export function objectiveText(world) {
  if (world.lit) return 'THE LIGHT IS LIT';
  if (world.wickSet) return 'Strike the flint on the lens.';
  if (world.traded) return 'Fit the wick, then strike the flint.';
  if (world.logRead) return 'Find the spare wick — Pip trades for something shiny.';
  return 'Light the lamp before the storm.';
}
