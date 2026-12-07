// LAST LIGHT — tuning numbers and the locked STORMGLASS palette.
// One file, one job: every magic number the game uses lives here.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// TEAL & CREAM palette (v3.1; v4.3 aligned to the measured europa-nova
// pairing): the banners and bars are europa-nova's deep teal #265b51 with
// page-cream #f6f0e2 text and binding teal #317565 — the teal that is
// proven to sit with cream. No sage, no green-yellow anywhere.
export const PALETTE = {
  indigoDeep: '#0a201e',
  indigo: '#0f2f2c',
  steel: '#265b51',
  steelLight: '#317565',
  amber: '#ffeec4',
  brass: '#d9a94f',
  brassDark: '#8a6a2a',
  cream: '#f6f0e2',
  stormWhite: '#d8efea',
  floor: '#241a12',
  floorLight: '#33261a',
  dialog: '#0a201e',
  teal: '#317565',
  tealBright: '#317565',
  ink: '#43331a',
};

// Where the lamp room sits (v1 geometry, unchanged).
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

// The four nights. Each night opens a new beat of the story; the night and
// its title are always visible in the HUD and on the cover.
export const NIGHTS = [
  { n: 1, title: 'THE LIGHT IS LIT' },
  { n: 2, title: 'THE STORM GLASS' },
  { n: 3, title: 'THE WRECK' },
  { n: 4, title: 'THE LAST NIGHT' },
];

// The four locations Wren can walk between, and where he arrives in each.
export const LOCATIONS = {
  lamp: { id: 'lamp', label: 'LAMP ROOM', enterX: 260 },
  gallery: { id: 'gallery', label: 'OUTER GALLERY', enterX: 590 },
  cottage: { id: 'cottage', label: "KEEPER'S COTTAGE", enterX: 300 },
  shore: { id: 'shore', label: 'THE SHORE', enterX: 240 },
};
export const LOCATION_ORDER = ['lamp', 'gallery', 'cottage', 'shore'];

// Every hotspot in the game. Each one: the location it lives in, where it
// is, how big its click circle is, where Wren stands to use it, and the
// verb the cursor shows. Pip's lamp-room perch is the v1 position; on
// Night 2 he shelters on the gallery rail instead (see PIP_GALLERY).
export const HOTSPOTS = {
  lens: {
    id: 'lens', loc: 'lamp', label: 'THE LENS',
    x: 888, y: 330, radius: 132, standX: 830,
    verb: 'Use the lens', verbWithFlint: 'Strike the flint',
  },
  logbook: {
    id: 'logbook', loc: 'lamp', label: 'THE LOGBOOK',
    x: 228, y: 612, radius: 96, standX: 300,
    verb: 'Read the logbook',
  },
  pip: {
    id: 'pip', loc: 'lamp', label: 'PIP',
    x: 1150, y: 490, radius: 84, standX: 830,
    verb: 'Talk to Pip', verbWithKey: 'Give the brass key',
  },
  flarebox: {
    id: 'flarebox', loc: 'gallery', label: 'FLARE LOCKER',
    x: 1050, y: 560, radius: 84, standX: 940,
    verb: 'Open the flare locker',
  },
  rail: {
    id: 'rail', loc: 'gallery', label: 'THE RAIL',
    x: 620, y: 470, radius: 110, standX: 590,
    verb: 'Look out to sea',
  },
  stormglass: {
    id: 'stormglass', loc: 'cottage', label: 'STORM GLASS',
    x: 1052, y: 300, radius: 84, standX: 950,
    verb: 'Read the storm glass',
  },
  cupboard: {
    id: 'cupboard', loc: 'cottage', label: 'THE CUPBOARD',
    x: 300, y: 430, radius: 110, standX: 420,
    verb: 'Open the cupboard',
  },
  pantry: {
    id: 'pantry', loc: 'cottage', label: 'THE PANTRY',
    x: 640, y: 380, radius: 92, standX: 640,
    verb: 'Search the pantry',
  },
  wreck: {
    id: 'wreck', loc: 'shore', label: 'THE WRECK',
    x: 900, y: 430, radius: 130, standX: 740,
    verb: 'Search the wreck',
  },
  tam: {
    id: 'tam', loc: 'shore', label: 'THE SURVIVOR',
    x: 430, y: 560, radius: 84, standX: 540,
    verb: 'Speak to the survivor',
  },
};

// Pip's Night 2 perch: the gallery rail, out of the storm's worst teeth.
export const PIP_GALLERY = { x: 330, y: 446, standX: 470 };

// The three endings, exactly as the cover promises them. `needs` is checked
// by the story when the choice is offered on Night 4.
export const ENDINGS = [
  { id: 'endures', title: 'THE LIGHT ENDURES', line: 'Stay. Keep the light.' },
  { id: 'remembers', title: 'THE COAST REMEMBERS', line: 'Let go. Pass the light.' },
  { id: 'dark', title: 'THE DARK WATER', line: 'Alone in the dark.' },
];

// Trust: Pip's measure of Wren, 0..100, starting at a wary 50.
export const TRUST_START = 50;
export const TRUST_ENDING_B_MIN = 60;

// Walk: about 0.6 s across the room, never instant in play.
export const WALK_SPEED_PX_PER_SEC = 620;
export const WREN_START_X = 260;
export const WREN_Y = 668;

// The ending screen only answers a tap that arrives this long after it
// appeared, so the tap that chose the ending never also restarts the game.
export const ENDING_RESTART_DELAY_MS = 400;

// How long a "NIGHT n" banner rests on the screen after a night turns.
export const NIGHT_BANNER_MS = 2600;

// --- UI geometry shared by render.js (drawing) and input.js (hit tests) ---

// The inventory slots along the bottom (v4.5: they float on the scene,
// no strip under them). Wide enough since v4.5 that the longest item
// name ("BRANDY FLASK", "THE LAST WICK" — 99px at 13px Georgia) fits
// inside its card instead of spilling past the cream.
export const STRIP_Y = VIEW_HEIGHT - 64;
export const SLOT_X0 = 24;
export const SLOT_STEP = 182;
export const SLOT_W = 168;
export const SLOT_H = 48;
export const SLOT_Y = STRIP_Y + 8;
export const MAX_SLOTS = 4;

// The travel bar just above the inventory strip: one chip per location.
export const TRAVEL_Y = VIEW_HEIGHT - 64 - 36;
export const TRAVEL_H = 28;
export const TRAVEL_X0 = 24;
export const TRAVEL_STEP = 196;
export const TRAVEL_W = 186;

// The title screen's two buttons.
export const TITLE_BEGIN = { x: 440, y: 560, w: 400, h: 54 };
export const TITLE_GALLERY = { x: 440, y: 628, w: 400, h: 42 };

// The ending screen's two buttons.
export const ENDING_AGAIN = { x: 330, y: 566, w: 290, h: 48 };
export const ENDING_GALLERY = { x: 660, y: 566, w: 290, h: 48 };

// The Night 4 choice panel: three buttons, one per ending.
export const CHOICE_X = 340;
export const CHOICE_W = 600;
export const CHOICE_H = 54;
export const CHOICE_Y0 = 300;
export const CHOICE_STEP = 68;

// Shot staging: the ending shot reports a fixed, honest solve time.
export const SHOT_ENDING_SECONDS = 71;
