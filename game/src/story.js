// LAST LIGHT — the story: every dialogue line, and the rules of the chain.
// A puzzle is solved from the story, never by combining everything with
// everything: each hotspot answers with the line its state calls for, and a
// wrong click is answered with a hint, never with silence.
//
// The arc: Night 1 lights the lamp (the v1 chain, kept whole). Night 2 is
// the storm — clean the lens, calm Pip. Night 3 is the wreck — warm the
// survivor, fire the flare. Night 4 is the last night — read the letter,
// set the last wick, and choose which of the three endings the light gets.

import { ENDINGS, TRUST_ENDING_B_MIN, NIGHT_BANNER_MS } from './config.js';
import {
  inventoryAfterTrade, selectedItem, giveItem, removeItem, hasItem,
  adjustTrust, endingsSeen,
} from './world.js';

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
  // Night 2.
  stormGlass2: "The storm glass falls fast. 'The worst of it comes tonight,' Wren says. 'The lens will film with salt.'",
  lensFilmed: 'Salt films the great lens. The beam comes out smeared and weak. It needs a clean cloth.',
  lensCleanedLine: 'Wren wipes the lens in slow circles until the glass sings. The beam stands straight again.',
  lensCleanAlready: 'The lens is clean. The beam stands straight.',
  cupboardCloth: 'In the cupboard: lamp oil, rags — and a clean linen cloth. Wren takes the cloth.',
  cupboardPlain: 'Oil, rags, a coil of good rope. Nothing the night asks for.',
  pantryFish: 'Salt fish, hardtack, one dried fish with Wren’s name on it — Pip’s favourite. She takes the fish.',
  pantryPlain: 'Salt fish and hardtack. The keeper’s wealth.',
  pipStorm: "Pip huddles on the rail, feathers up against the storm. 'Hungry,' he croaks, miserable.",
  pipFedLine: "Pip tears into the fish like a king at a feast. He sidles closer along the rail. He remembers who fed him.",
  pipNoFish: "Pip snaps at the air. Food first — something from the pantry, perhaps.",
  pipAfterStorm: "Pip shakes the rain off, fed and fearless again. 'Storm,' he says, unimpressed.",
  // Night 3.
  wreckLine: 'A brig lies broken on the rocks, her back snapped. Crates, rope — and a man, breathing, half in the surf.',
  wreckAfter: 'The wreck groans on the rocks. What the sea wanted from her, it took last night.',
  tamFirst: "The survivor's lips are blue. 'Cold,' he whispers. 'So cold.' He needs warmth — brandy, from the cottage.",
  tamNoFlask: "Tam shivers too hard to speak. Warmth first — the brandy flask in the cottage cupboard.",
  cupboardFlask: 'Behind the oil jars: the brandy flask, kept for shipwreck weather. Wren takes it.',
  tamFlaskedLine: "Tam drinks, coughs, and colour crawls back into his face. 'Tam,' he says. 'Of the brig Osprey. My crew — still out there. Fire the flare, keeper. The red one. From the gallery.'",
  tamAfter: "Tam watches the sea, wrapped in Wren's spare coat. 'You keep a kind light,' he says.",
  flareTake: 'Wren lifts the red flare from its locker. Heavy. One shot, no more.',
  flareLockerEmpty: 'The flare locker stands empty. Its one flare is spent — or in her hand.',
  flareFire: 'The flare climbs red over the water. Far out, an answering light swings toward the rocks. The crew of the Osprey will live.',
  railLine: 'Open sea below, and the rocks like teeth. This is where a flare is fired from.',
  railNoFlare: 'Nothing to fire. The flare locker holds the red flare — if the night needs it.',
  pipRemembersRescue: "Pip stares at the sky where the flare burned. 'Red,' he croaks. 'Man lived.' He remembers.",
  // Night 4.
  letterLine: "Tucked in the logbook, a letter: 'Grey Gull is to be automated. No keeper after tonight. Keep the light — or let it go — as you see fit.'",
  cupboardWick: 'In the cupboard, wrapped in oilcloth: the last wick. The very last one Grey Gull will ever hold. Wren takes it.',
  lastWickSetLine: 'The last wick is set. Flint to light it — or close the lamp room door and let the dark have the coast.',
  choicePrompt: 'The flint is in her hand. What does the last night ask of its keeper?',
  pipLastNight: "Pip is very quiet. 'Last,' he croaks. Whatever she chooses, he will remember it.",
  stormGlassCalm: 'The storm glass stands steady and high. Fair weather coming, for whoever sails under it.',
  stormGlassGeneric: 'The storm glass holds its level. The sea is deciding.',
};

// What the log remembers about each beat, for the survey of the nights.
function remember(world, text) {
  world.log.push(text);
}

// What Pip remembers, in his own short phrases. Pip's memory is the game's
// second logbook: it grows across all four nights and feeds the endings.
function pipRemembers(world, text) {
  if (!world.pipMemory.includes(text)) world.pipMemory.push(text);
}

// Say one line. The dialogue box shows the speaker's name above it.
export function say(world, speaker, text) {
  world.dialog = { speaker, text };
  world.dialogShown = true;
}

// The frame clock: rAF timestamps in play, fixed values in the shots.
function clock() {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}

// Turn the night: log the new night's header, raise its banner, and set
// the weather the night brings with it.
export function advanceNight(world, nowMs = 0) {
  world.night += 1;
  world.bannerUntil = (nowMs || clock()) + NIGHT_BANNER_MS;
  if (world.night === 2) {
    remember(world, '— Night 2: The Storm Glass —');
    say(world, 'WREN', 'The storm glass is falling. Tonight the sea comes to argue.');
  } else if (world.night === 3) {
    remember(world, '— Night 3: The Wreck —');
    say(world, 'WREN', 'A wreck on the rocks. Someone down there is still breathing.');
  } else if (world.night === 4) {
    remember(world, '— Night 4: The Last Night —');
    say(world, 'WREN', 'The last night. The lamp has burned down to nothing — one wick remains.');
  }
}

// Is ending `index` open to Wren, given the nights behind her?
export function endingAvailable(world, index) {
  const e = ENDINGS[index];
  if (!e) return false;
  if (e.id === 'remembers') return world.trust >= TRUST_ENDING_B_MIN && world.flareFired;
  return true;
}

// Why an ending is closed, in one honest line for the choice panel.
export function endingLockedReason(world, index) {
  const e = ENDINGS[index];
  if (!e || e.id !== 'remembers') return '';
  if (!world.flareFired) return 'No flare was fired — no one out there knows her name.';
  return 'Pip’s trust is not yet hers to spend.';
}

// Resolve the Night 4 choice. Returns the sound to play.
export function chooseEnding(world, index) {
  const e = ENDINGS[index];
  if (!e || !endingAvailable(world, index)) return 'click';
  world.choiceOpen = false;
  world.endingId = e.id;
  endingsSeen.add(e.id);
  pipRemembers(world, 'the last night');
  world.screen = 'ending';
  world.endingAt = Date.now();
  world.endingEnteredAt = Date.now();
  if (e.id === 'dark') {
    world.lit = false;
    world.rainOn = true;
    remember(world, 'The light goes out. The dark water keeps the coast.');
    say(world, 'WREN', 'Let it go dark, then. The sea will have to learn the way alone.');
    return 'click';
  }
  world.lit = true;
  world.rainOn = true;
  if (e.id === 'endures') {
    remember(world, 'The light endures — Wren stays, and keeps it.');
    say(world, 'PIP', LINES.pipAfterLight);
  } else {
    remember(world, 'The light is passed on — the coast remembers its keeper.');
    say(world, 'PIP', "'Go,' Pip croaks, and stays by the light. He will tell the next keeper.");
  }
  return 'light';
}

// Resolve one use of a hotspot, after Wren has walked to it. `item` is the
// inventory item she holds up, or null. Returns the sound to play.
export function useHotspot(world, hotspotId, item, nowMs = 0) {
  if (hotspotId === 'lens') return useLens(world, item, nowMs);
  if (hotspotId === 'logbook') return useLogbook(world);
  if (hotspotId === 'pip') return usePip(world, item, nowMs);
  if (hotspotId === 'stormglass') return useStormGlass(world);
  if (hotspotId === 'cupboard') return useCupboard(world);
  if (hotspotId === 'pantry') return usePantry(world);
  if (hotspotId === 'flarebox') return useFlarebox(world);
  if (hotspotId === 'rail') return useRail(world, item);
  if (hotspotId === 'wreck') return useWreck(world);
  if (hotspotId === 'tam') return useTam(world, item, nowMs);
  return 'click';
}

function useLens(world, item, nowMs) {
  // Night 4: the last wick and the choice.
  if (world.night === 4) {
    if (world.endingId) {
      say(world, 'WREN', 'It is decided. The night will keep what she chose.');
      return 'click';
    }
    if (!world.lastWickSet) {
      if (item && item.id === 'lastwick') {
        removeItem(world, 'lastwick');
        world.lastWickSet = true;
        remember(world, 'The last wick is set in the great lens.');
        say(world, 'WREN', LINES.lastWickSetLine);
        return 'click';
      }
      if (!world.lastWickTaken) {
        say(world, 'WREN', 'The lamp is dark and cold. One wick remains — in the cottage cupboard.');
        return 'click';
      }
      say(world, 'WREN', 'The last wick waits in her hand. Set it in the lens.');
      return 'click';
    }
    if (item && item.id === 'flint') {
      world.choiceOpen = true;
      say(world, 'WREN', LINES.choicePrompt);
      return 'click';
    }
    say(world, 'WREN', LINES.lastWickSetLine);
    return 'click';
  }
  // Night 2: the filmed lens.
  if (world.night === 2 && !world.lensCleaned) {
    if (item && item.id === 'cloth') {
      removeItem(world, 'cloth');
      world.lensCleaned = true;
      remember(world, 'Wren cleans the salt-filmed lens by hand.');
      say(world, 'WREN', LINES.lensCleanedLine);
      maybeAdvance(world, nowMs);
      return 'page';
    }
    say(world, 'WREN', LINES.lensFilmed);
    return 'click';
  }
  if (world.night === 2) {
    say(world, 'WREN', LINES.lensCleanAlready);
    return 'click';
  }
  if (world.night === 3) {
    say(world, 'WREN', 'The beam sweeps the rocks. Somewhere below, a man is glad of it.');
    return 'click';
  }
  // Night 1: the v1 chain, word for word.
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
    removeItem(world, 'wick');
    remember(world, 'The lamp is lit — a ship turns home.');
    say(world, 'WREN', LINES.ending);
    advanceNight(world, nowMs);
    return 'light';
  }
  say(world, 'WREN', LINES.lensNoFlint);
  return 'click';
}

function useLogbook(world) {
  // Night 4: the letter waits inside the book.
  if (world.night === 4 && !world.letterRead) {
    world.letterRead = true;
    remember(world, 'The letter: Grey Gull is to be automated. No keeper after tonight.');
    say(world, 'WREN', LINES.letterLine);
    world.screen = 'logbook';
    return 'page';
  }
  if (!world.logRead) {
    world.logRead = true;
    remember(world, "The log names the spare wick — in Pip's nest.");
  }
  say(world, 'WREN', LINES.logbook);
  // Reading the book opens it: the grown log is there to be surveyed.
  world.screen = 'logbook';
  return 'page';
}

function usePip(world, item, nowMs) {
  if (world.night === 2) {
    // Pip shelters on the gallery rail, frightened and hungry.
    if (world.pipFed) {
      say(world, 'PIP', LINES.pipAfterStorm);
      return 'chirp';
    }
    if (item && item.id === 'fish') {
      removeItem(world, 'fish');
      world.pipFed = true;
      adjustTrust(world, 15);
      pipRemembers(world, 'a fish in the storm');
      remember(world, 'Wren feeds Pip through the storm. He stays.');
      say(world, 'PIP', LINES.pipFedLine);
      maybeAdvance(world, nowMs);
      return 'trade';
    }
    if (item) {
      say(world, 'PIP', LINES.pipNoFish);
      return 'chirp';
    }
    say(world, 'PIP', LINES.pipStorm);
    return 'chirp';
  }
  if (world.night === 4) {
    say(world, 'PIP', LINES.pipLastNight);
    return 'chirp';
  }
  if (world.night === 3) {
    if (world.flareFired) {
      say(world, 'PIP', LINES.pipRemembersRescue);
      return 'chirp';
    }
    say(world, 'PIP', "Pip keeps looking at the shore. 'Man,' he croaks. 'Wet man.'");
    return 'chirp';
  }
  // Night 1: the v1 trade, word for word — and now it moves the meter.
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
    adjustTrust(world, 10);
    pipRemembers(world, 'the brass key trade');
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

function useStormGlass(world) {
  if (world.night === 2 && !world.stormRead2) {
    world.stormRead2 = true;
    remember(world, 'The storm glass falls fast — the worst comes tonight.');
    say(world, 'WREN', LINES.stormGlass2);
    return 'page';
  }
  if (world.night >= 3) {
    say(world, 'WREN', LINES.stormGlassCalm);
    return 'page';
  }
  say(world, 'WREN', LINES.stormGlassGeneric);
  return 'page';
}

function useCupboard(world) {
  if (world.night === 2 && !world.clothTaken) {
    if (giveItem(world, 'cloth', 'LINEN CLOTH')) {
      world.clothTaken = true;
      say(world, 'WREN', LINES.cupboardCloth);
      return 'page';
    }
  }
  if (world.night === 3 && !world.flaskTaken) {
    if (giveItem(world, 'flask', 'BRANDY FLASK')) {
      world.flaskTaken = true;
      say(world, 'WREN', LINES.cupboardFlask);
      return 'page';
    }
  }
  if (world.night === 4 && world.letterRead && !world.lastWickTaken) {
    if (giveItem(world, 'lastwick', 'THE LAST WICK')) {
      world.lastWickTaken = true;
      say(world, 'WREN', LINES.cupboardWick);
      return 'page';
    }
  }
  if (world.night === 4 && !world.letterRead) {
    say(world, 'WREN', 'Oil, rags, one wick wrapped in oilcloth. Nothing to take — until she knows what the night asks.');
    return 'click';
  }
  say(world, 'WREN', LINES.cupboardPlain);
  return 'click';
}

function usePantry(world) {
  if (world.night === 2 && !world.fishTaken) {
    if (giveItem(world, 'fish', 'DRIED FISH')) {
      world.fishTaken = true;
      say(world, 'WREN', LINES.pantryFish);
      return 'page';
    }
  }
  say(world, 'WREN', LINES.pantryPlain);
  return 'click';
}

function useFlarebox(world) {
  if (world.flareFired) {
    say(world, 'WREN', LINES.flareLockerEmpty);
    return 'click';
  }
  if (world.night === 3 && !world.flareTaken) {
    if (giveItem(world, 'flare', 'RED FLARE')) {
      world.flareTaken = true;
      say(world, 'WREN', LINES.flareTake);
      return 'page';
    }
  }
  if (world.flareTaken) {
    say(world, 'WREN', 'The red flare is in her hand. The rail is where it is fired from.');
    return 'click';
  }
  say(world, 'WREN', 'One red flare, oiled and ready, waiting for a night that needs it.');
  return 'click';
}

function useRail(world, item) {
  if (item && item.id === 'flare') {
    if (world.night === 3 && world.tamFlasked && !world.flareFired) {
      removeItem(world, 'flare');
      world.flareFired = true;
      adjustTrust(world, 15);
      pipRemembers(world, 'the red flare — a man lived');
      remember(world, 'The red flare goes up. A rescue light answers.');
      say(world, 'WREN', LINES.flareFire);
      maybeAdvance(world);
      return 'light';
    }
    say(world, 'WREN', 'Not yet. A flare fired for nothing saves no one.');
    return 'click';
  }
  if (world.flareTaken && !world.flareFired) {
    say(world, 'WREN', LINES.railNoFlare);
    return 'click';
  }
  say(world, 'WREN', LINES.railLine);
  return 'click';
}

function useWreck(world) {
  if (world.night < 3) {
    say(world, 'WREN', 'Only rocks and white water below. The sea keeps what it has.');
    return 'click';
  }
  if (!world.tamMet) {
    world.tamMet = true;
    remember(world, 'A survivor crawls from the wreck of the Osprey.');
    say(world, 'WREN', LINES.wreckLine);
    return 'click';
  }
  say(world, 'WREN', LINES.wreckAfter);
  return 'click';
}

function useTam(world, item, nowMs) {
  if (world.night < 3) {
    say(world, 'WREN', 'No one here. Only gulls, and the tide coming in.');
    return 'click';
  }
  if (!world.tamMet) world.tamMet = true;
  if (world.tamFlasked) {
    say(world, 'TAM', LINES.tamAfter);
    return 'click';
  }
  if (item && item.id === 'flask') {
    removeItem(world, 'flask');
    world.tamFlasked = true;
    adjustTrust(world, 5);
    remember(world, 'Brandy brings Tam of the Osprey back from the cold.');
    say(world, 'TAM', LINES.tamFlaskedLine);
    void nowMs;
    return 'trade';
  }
  if (item) {
    say(world, 'TAM', LINES.tamNoFlask);
    return 'chirp';
  }
  say(world, 'TAM', LINES.tamFirst);
  return 'click';
}

// Nights 2 and 3 end when their work is done — from wherever Wren stands.
function maybeAdvance(world, nowMs = 0) {
  if (world.night === 2 && world.lensCleaned && world.pipFed) {
    remember(world, 'The storm spends itself against a clean, bright lens.');
    advanceNight(world, nowMs);
  } else if (world.night === 3 && world.tamFlasked && world.flareFired) {
    remember(world, 'Tam sleeps by the cottage fire. His crew is safe.');
    advanceNight(world, nowMs);
  }
}

// The verb the cursor shows over a hotspot, with the held item in mind.
export function verbFor(world, hotspotId) {
  const item = selectedItem(world);
  if (hotspotId === 'lens') {
    if (world.night === 4 && world.lastWickSet && item && item.id === 'flint') return 'Strike the flint — choose';
    if (world.night === 4 && item && item.id === 'lastwick') return 'Set the last wick';
    if (world.night === 2 && !world.lensCleaned && item && item.id === 'cloth') return 'Clean the lens';
    if (world.wickSet && item && item.id === 'flint') return 'Strike the flint';
    return 'Use the lens';
  }
  if (hotspotId === 'logbook') return 'Read the logbook';
  if (hotspotId === 'pip') {
    if (world.night === 2 && item && item.id === 'fish' && !world.pipFed) return 'Give Pip the fish';
    if (item && item.id === 'key' && !world.traded) return 'Give the brass key';
    return 'Talk to Pip';
  }
  if (hotspotId === 'tam') {
    if (item && item.id === 'flask' && !world.tamFlasked) return 'Give Tam the brandy';
    return 'Speak to the survivor';
  }
  if (hotspotId === 'rail') {
    if (item && item.id === 'flare') return 'Fire the flare';
    return 'Look out to sea';
  }
  if (hotspotId === 'stormglass') return 'Read the storm glass';
  if (hotspotId === 'cupboard') return 'Open the cupboard';
  if (hotspotId === 'pantry') return 'Search the pantry';
  if (hotspotId === 'flarebox') return 'Open the flare locker';
  if (hotspotId === 'wreck') return 'Search the wreck';
  return 'Look';
}
