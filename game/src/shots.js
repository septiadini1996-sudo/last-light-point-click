// LAST LIGHT — the screenshot stagings. Each shot plays the real rules
// forward from a fresh world, exactly as a player would, and never pastes a
// picture: the cover, the logbook, the trade and the ending are all reached
// by clicking through the chain. After two paints the shot is ready.

import { HOTSPOTS, SHOT_ENDING_SECONDS } from './config.js';
import { LINES, say, useHotspot } from './story.js';

// Walk Wren to a hotspot at once (shots do not wait for the walk) and use it.
function playClick(world, hotspotId, item) {
  const h = HOTSPOTS[hotspotId];
  world.wrenX = h.standX;
  world.walkTargetX = null;
  world.walking = false;
  world.clicks += 1;
  useHotspot(world, hotspotId, item || null);
}

function stageCover(world) {
  world.screen = 'play';
  say(world, 'WREN', LINES.opening);
}

function stageLogbook(world) {
  world.screen = 'play';
  playClick(world, 'logbook', null);
}

function stageTrade(world) {
  world.screen = 'play';
  playClick(world, 'logbook', null);
  playClick(world, 'pip', { id: 'key', label: 'BRASS KEY' });
}

function stageEnding(world) {
  world.screen = 'play';
  playClick(world, 'lens', null);
  playClick(world, 'logbook', null);
  playClick(world, 'pip', { id: 'key', label: 'BRASS KEY' });
  playClick(world, 'lens', { id: 'flint', label: 'FLINT' });
  // A fixed, honest solve time for the deterministic shot.
  world.startedAt = world.endingAt - SHOT_ENDING_SECONDS * 1000;
}

export function stageShot(world, name, seed) {
  void seed;
  if (name === 'cover') stageCover(world);
  else if (name === 'logbook') stageLogbook(world);
  else if (name === 'trade') stageTrade(world);
  else if (name === 'ending') stageEnding(world);
  else stageCover(world);
}
