// LAST LIGHT — the world: four nights, four places, one keeper, one gull,
// and the chain of flags the story turns on. No rendering here, only state.

import { HOTSPOTS, PIP_GALLERY, WREN_START_X, TRUST_START } from './config.js';

// An inventory slot: an id the story knows, and the label the strip shows.
export function makeItem(id, label) {
  return { id, label };
}

// The endings this player has reached, kept across restarts of the night so
// the gallery can show what has been found. Lives outside the world object
// on purpose: restarting a run must never un-find an ending.
export const endingsSeen = new Set();

export function freshWorld() {
  return {
    // 'title' | 'play' | 'logbook' | 'gallery' | 'ending'
    screen: 'title',
    // Where in the arc we are: night 1..4, and the place Wren stands in.
    night: 1,
    location: 'lamp',
    // Pip's trust in Wren, 0..100. Choices move it; Night 4 reads it.
    trust: TRUST_START,
    // Wren's walk: current x, target x, and the hotspot use waiting for him.
    wrenX: WREN_START_X,
    walkTargetX: null,
    pendingUse: null,
    walking: false,
    // --- Night 1 flags (the v1 chain, kept whole) ---
    hasKey: true,
    hasWick: false,
    wickSet: false,
    lit: false, // the great lamp is lit right now
    traded: false,
    logRead: false,
    // --- Night 2 flags ---
    stormRead2: false,
    clothTaken: false,
    lensCleaned: false,
    fishTaken: false,
    pipFed: false,
    // --- Night 3 flags ---
    tamMet: false,
    flaskTaken: false,
    tamFlasked: false,
    flareTaken: false,
    flareFired: false,
    // --- Night 4 flags ---
    letterRead: false,
    lastWickTaken: false,
    lastWickSet: false,
    choiceOpen: false,
    endingId: null,
    // What Pip remembers, in his own short phrases — shown in the logbook.
    pipMemory: [],
    // The inventory: two slots to begin with, room for four.
    inventory: [makeItem('key', 'BRASS KEY'), makeItem('flint', 'FLINT')],
    selectedSlot: -1,
    // One dialogue line at a time: who speaks, and what they say.
    dialog: { speaker: 'WREN', text: '' },
    dialogShown: false,
    // The log the logbook keeps: every story beat, in order.
    log: [],
    clicks: 0,
    startedAt: Date.now(),
    endingAt: 0,
    endingEnteredAt: 0,
    // Rain starts only once the lamp is lit (v1), and the Night 2 storm
    // brings its own weather on top.
    rainOn: false,
    // The "NIGHT n" banner: shown until this timestamp (ms, frame clock).
    bannerUntil: 0,
  };
}

// Give Wren an item (a pickup). Returns false if his hands are full.
export function giveItem(world, id, label) {
  if (world.inventory.some((it) => it.id === id)) return true;
  if (world.inventory.length >= 4) return false;
  world.inventory.push(makeItem(id, label));
  return true;
}

// Take an item out of the inventory (spent, given away, set in place).
export function removeItem(world, id) {
  const i = world.inventory.findIndex((it) => it.id === id);
  if (i >= 0) world.inventory.splice(i, 1);
  if (world.selectedSlot >= world.inventory.length) world.selectedSlot = -1;
}

// Does Wren carry this item right now?
export function hasItem(world, id) {
  return world.inventory.some((it) => it.id === id);
}

// The inventory after the trade: the key is gone, the wick takes its place.
export function inventoryAfterTrade(world) {
  world.inventory = [makeItem('wick', 'SPARE WICK'), makeItem('flint', 'FLINT')];
  world.selectedSlot = -1;
}

// The item Wren currently holds up, or null when none is selected.
export function selectedItem(world) {
  if (world.selectedSlot < 0) return null;
  const item = world.inventory[world.selectedSlot];
  return item && item.id !== 'empty' ? item : null;
}

// The hotspots that answer clicks in the place Wren stands now. Pip moves:
// on Night 2 he shelters on the gallery rail, so his hotspot moves with
// him — and the lamp room stands empty of gulls that night.
export function activeHotspots(world) {
  const out = {};
  for (const key of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[key];
    if (key === 'pip') {
      if (world.night === 2) {
        if (world.location === 'gallery') {
          out.pip = { ...h, loc: 'gallery', x: PIP_GALLERY.x, y: PIP_GALLERY.y, standX: PIP_GALLERY.standX };
        }
      } else if (world.location === 'lamp') {
        out.pip = h;
      }
      continue;
    }
    if (h.loc === world.location) out[key] = h;
  }
  return out;
}

// Pip's trust, moved by a choice and clamped to the meter.
export function adjustTrust(world, delta) {
  world.trust = Math.max(0, Math.min(100, world.trust + delta));
}

// The objective line the corner of the screen carries.
export function objectiveText(world) {
  if (world.screen === 'ending') return 'THE FOUR NIGHTS ARE KEPT';
  if (world.night === 1) {
    if (world.lit) return 'THE LIGHT IS LIT';
    if (world.wickSet) return 'Strike the flint on the lens.';
    if (world.traded) return 'Fit the wick, then strike the flint.';
    if (world.logRead) return 'Find the spare wick — Pip trades for something shiny.';
    return 'Light the lamp before the storm.';
  }
  if (world.night === 2) {
    if (!world.lensCleaned && !world.pipFed) return 'Clean the salt-filmed lens. Calm Pip.';
    if (!world.lensCleaned) return 'Clean the salt-filmed lens.';
    if (!world.pipFed) return 'Pip is frightened — calm him.';
    return 'The storm is weathered.';
  }
  if (world.night === 3) {
    if (!world.tamMet) return 'A wreck on the shore — someone survived.';
    if (!world.tamFlasked) return 'The survivor is cold to the bone.';
    if (!world.flareFired) return 'Fire the flare from the outer gallery.';
    return 'The sea gives back its own.';
  }
  // Night 4.
  if (!world.letterRead) return 'Read the logbook — a letter waits inside.';
  if (!world.lastWickTaken) return 'Fetch the last wick from the cottage.';
  if (!world.lastWickSet) return 'Set the last wick in the lens.';
  return 'Choose the fate of the light.';
}
