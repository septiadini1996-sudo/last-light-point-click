// LAST LIGHT — tuning numbers and the locked STORMGLASS palette.
// One file, one job: every magic number the game uses lives here.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// STORMGLASS palette (locked by the concept).
export const PALETTE = {
  indigoDeep: '#141b2e',
  indigo: '#1c2942',
  steel: '#2a3a55',
  steelLight: '#3d5170',
  amber: '#f2b544',
  brass: '#c9973f',
  brassDark: '#8a6a2a',
  cream: '#f5e6c8',
  stormWhite: '#dfe8f2',
  floor: '#241a12',
  floorLight: '#33261a',
  dialog: '#10182b',
};

// Where the room sits.
export const ROOM = {
  floorY: 648,
  windowX: 150,
  windowY: 88,
  windowW: 980,
  windowH: 500,
  horizonY: 300,
  seaTop: 300,
  seaBottom: 560,
};

// The three hotspots. Each one: where it is, how big its click circle is,
// where Wren stands to use it, and the verb the cursor shows.
export const HOTSPOTS = {
  lens: {
    id: 'lens',
    label: 'THE LENS',
    x: 888,
    y: 330,
    radius: 132,
    standX: 760,
    verb: 'Use the lens',
    verbWithFlint: 'Strike the flint',
  },
  logbook: {
    id: 'logbook',
    label: 'THE LOGBOOK',
    x: 228,
    y: 612,
    radius: 96,
    standX: 300,
    verb: 'Read the logbook',
  },
  pip: {
    id: 'pip',
    label: 'PIP',
    x: 1088,
    y: 468,
    radius: 74,
    standX: 960,
    verb: 'Talk to Pip',
    verbWithKey: 'Give the brass key',
  },
};

// Walk: about 0.6 s across the room, never instant in play.
export const WALK_SPEED_PX_PER_SEC = 620;
export const WREN_START_X = 260;
export const WREN_Y = 668;

// The ending screen only restarts on a tap that arrives this long after it
// appeared, so the tap that lit the lamp never also restarts the game.
export const ENDING_RESTART_DELAY_MS = 400;

// Shot staging: the ending shot reports a fixed, honest solve time.
export const SHOT_ENDING_SECONDS = 71;
