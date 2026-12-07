// LAST LIGHT — the screenshot stagings. Each shot plays the real rules
// forward from a fresh world, exactly as a player would, and never pastes
// a picture: the cover, the storm night, the grown logbook and the meeting
// with Tam are all reached by clicking through the four nights. After two
// paints the shot is ready.

import { LOCATIONS, SHOT_ENDING_SECONDS } from './config.js';
import { activeHotspots } from './world.js';
import { useHotspot, chooseEnding } from './story.js';

// A fixed frame-clock for staging, so night banners land deterministically.
const SHOT_NOW = 1000;

// Walk Wren to a hotspot at once (shots do not wait for the walk) and use
// it. The book closes behind him again — a player would tap it shut —
// unless the staging asks to leave it open.
function playClick(world, hotspotId, itemId, leaveBookOpen = false) {
  const h = activeHotspots(world)[hotspotId];
  if (h) world.wrenX = h.standX;
  world.walkTargetX = null;
  world.walking = false;
  world.clicks += 1;
  useHotspot(world, hotspotId, itemId ? { id: itemId, label: itemId } : null, SHOT_NOW);
  if (world.screen === 'logbook' && !leaveBookOpen) world.screen = 'play';
}

// Walk the story to another place, as one click on the travel bar does.
function travel(world, locationId) {
  world.location = locationId;
  world.wrenX = LOCATIONS[locationId].enterX;
  world.walkTargetX = null;
  world.walking = false;
  world.pendingUse = null;
}

// --- The four nights, played honestly ---

function playNight1(world) {
  travel(world, 'lamp');
  playClick(world, 'logbook', null);
  playClick(world, 'pip', 'key');
  playClick(world, 'lens', 'flint');
}

function playNight2(world) {
  travel(world, 'cottage');
  playClick(world, 'cupboard', null); // the linen cloth
  playClick(world, 'pantry', null); // the dried fish
  travel(world, 'lamp');
  playClick(world, 'lens', 'cloth'); // the lens, cleaned
  travel(world, 'gallery');
  playClick(world, 'pip', 'fish'); // Pip, fed — the storm is weathered
  travel(world, 'lamp');
}

function playNight3(world) {
  travel(world, 'shore');
  playClick(world, 'wreck', null); // the survivor
  travel(world, 'cottage');
  playClick(world, 'cupboard', null); // the brandy flask
  travel(world, 'shore');
  playClick(world, 'tam', 'flask'); // Tam, warmed
  travel(world, 'gallery');
  playClick(world, 'flarebox', null); // the red flare
  playClick(world, 'rail', 'flare'); // fired — the crew will live
  travel(world, 'lamp');
}

// --- The four frames ---

function stageCover(world) {
  // The title screen itself: the arc on show, the lamp room behind.
  world.screen = 'title';
  world.location = 'lamp';
}

function stageStorm(world) {
  // Night 2 in the lamp room: the lamp lit, the lens filmed with salt,
  // the cloth in Wren's inventory, and the night's banner still up.
  world.screen = 'play';
  playNight1(world);
  travel(world, 'cottage');
  playClick(world, 'cupboard', null);
  travel(world, 'lamp');
  playClick(world, 'lens', null); // he looks at the filmed lens
}

function stageLogbook(world) {
  // The book at the start of Night 4: three nights of log behind him, the
  // letter just read, and Pip's memories on the right-hand page.
  world.screen = 'play';
  playNight1(world);
  playNight2(world);
  playNight3(world);
  travel(world, 'lamp');
  playClick(world, 'logbook', null, true); // the letter — the book stays open
}

function stageTam(world) {
  // Night 3 on the shore: the wreck found, the brandy fetched, and Tam —
  // the game's second soul — warmed and speaking his own name, with Wren
  // standing over him and the Night 3 banner still up. The owner asked for
  // the meeting itself as a dossier frame: an NPC who is not the gull.
  world.screen = 'play';
  playNight1(world);
  playNight2(world);
  travel(world, 'shore');
  playClick(world, 'wreck', null); // the survivor, found
  travel(world, 'cottage');
  playClick(world, 'cupboard', null); // the brandy flask
  travel(world, 'shore');
  playClick(world, 'tam', 'flask'); // Tam, warmed — and talking
}

function stageEndings(world) {
  // One ending honestly earned — THE LIGHT ENDURES — and the gallery
  // showing it found, the other two still kept by the light.
  world.screen = 'play';
  playNight1(world);
  playNight2(world);
  playNight3(world);
  travel(world, 'lamp');
  playClick(world, 'logbook', null); // the letter
  travel(world, 'cottage');
  playClick(world, 'cupboard', null); // the last wick
  travel(world, 'lamp');
  playClick(world, 'lens', 'lastwick');
  playClick(world, 'lens', 'flint'); // the choice opens
  chooseEnding(world, 0);
  // A fixed, honest solve time for the deterministic shot.
  world.startedAt = world.endingAt - SHOT_ENDING_SECONDS * 1000;
  world.screen = 'gallery';
}

export function stageShot(world, name, seed) {
  void seed;
  if (name === 'cover') stageCover(world);
  else if (name === 'storm') stageStorm(world);
  else if (name === 'logbook') stageLogbook(world);
  else if (name === 'tam') stageTam(world);
  else if (name === 'endings') stageEndings(world);
  else stageCover(world);
}
