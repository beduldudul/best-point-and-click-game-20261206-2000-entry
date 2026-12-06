// state.js: the whole game state in one plain object, and the only way to
// make a fresh one. Nothing here draws or listens; it only remembers.

function createGameState() {
  return {
    // Puzzle flags, in the order the chain solves them.
    metKeeper: false,
    chestOpen: false,
    wickFitted: false,
    oilPoured: false,
    lampLit: false,
    won: false,

    // What Mara carries. The strip always shows exactly these two objects.
    inventory: ['key', 'oil'],
    selectedItem: null,

    // Mara, the player character: where she stands and where she is walking.
    mara: { x: 660, walkTo: null, facing: -1 },

    // Hover and click bookkeeping, filled in by input.js.
    hoverHotspot: null,
    hoverSlot: null,
    pendingAction: null,

    // The dialogue line on screen right now.
    speaker: 'Mara Voss',
    dialogue: "The cottage smells of salt and old oil. Somewhere above me, the great lamp sits dark — and the storm is already here.",

    // Seconds since the scene opened; render.js reads it for rain and light.
    time: 0,
    // In shot mode the clock is frozen so a screenshot is the same every run.
    frozenTime: null,

    // Counts for the "Play again" reset; not part of the puzzle.
    moves: 0,
  };
}

// Back to the opening state, keeping nothing from the finished game.
function resetGameState(state) {
  var fresh = createGameState();
  var key;
  for (key in fresh) state[key] = fresh[key];
}
