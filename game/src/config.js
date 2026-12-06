// The Keeper's Last Light — a point-and-click mystery in one room.
// config.js: the one place that names the canvas size, the palette, the
// layout of the keeper's cottage and every hotspot's rectangle.

var KEEPER_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,

  // The scene lives between the top bar and the dialogue box.
  sceneTop: 44,
  sceneBottom: 560,
  floorY: 540,

  // Dialogue box and inventory strip, always on screen.
  dialogueTop: 566,
  dialogueBottom: 648,
  inventoryTop: 652,
  inventoryBottom: 716,

  palette: {
    wallDark: '#2b1d12',
    wallLight: '#4a2f1c',
    floorDark: '#1d130b',
    floorLight: '#3a2415',
    brass: '#c9962e',
    brassDark: '#8a6414',
    brassLight: '#f2c14e',
    lampGlow: '#ffd97a',
    stormBlue: '#16283d',
    stormLight: '#2e4a6b',
    rain: '#8fb4d8',
    keeperCoat: '#d8a419',
    keeperBeard: '#e8e0d0',
    maraCoat: '#7a2e2e',
    maraHat: '#4a2a1a',
    rugRed: '#8a2f2a',
    rugGold: '#c9962e',
    ink: '#f2e8d5',
    dimInk: '#c9b896',
    panel: '#241608',
    panelEdge: '#6b4a22',
  },

  // Hotspots: id, label, rect (x, y, w, h), floor x Mara walks to, main or minor.
  // Listed back to front: later entries win where rectangles overlap.
  hotspots: [
    { id: 'chest', label: 'The old sea-chest', x: 322, y: 452, w: 210, h: 92, walkX: 430, main: true },
    { id: 'lamp', label: 'The great lamp', x: 812, y: 132, w: 208, h: 330, walkX: 916, main: true },
    { id: 'window', label: 'The storm window', x: 58, y: 88, w: 204, h: 216, walkX: 160, main: false },
    { id: 'logbook', label: "The keeper's logbook", x: 1052, y: 372, w: 188, h: 168, walkX: 1146, main: false },
    { id: 'map', label: 'A chart of the coast', x: 296, y: 96, w: 128, h: 108, walkX: 360, main: false },
    { id: 'keeper', label: 'Elias Crowe, the keeper', x: 498, y: 272, w: 128, h: 268, walkX: 560, main: true },
  ],

  // Inventory slots, left to right, in the strip at the bottom.
  inventorySlots: [
    { id: 'key', name: 'Brass Key', x: 800, y: 660, w: 150, h: 48 },
    { id: 'oil', name: 'Oil Can', x: 960, y: 660, w: 150, h: 48 },
  ],

  title: "The Keeper's Last Light",
  objective: 'Relight the great lamp before the storm takes the ships.',
};
