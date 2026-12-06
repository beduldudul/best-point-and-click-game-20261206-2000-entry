// shots.js: the four staged scenes behind ?shot=cover|chest|lamp|win.
// Each one plays the real rules forward from a fresh state — the same
// clicks a player would make — then freezes the clock, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame. Every staged scene shows the painted room, the keeper, all
// three main hotspots, a dialogue line and two objects in the satchel.

var SHOT_TIME = 1.2;

function stageShot(name, state) {
  resetGameState(state);
  state.frozenTime = SHOT_TIME;
  if (name === 'chest') {
    // Talked to the keeper, key in the chest, wick fitted.
    talkToKeeper(state);
    state.mara.x = 430;
    openChest(state);
    return;
  }
  if (name === 'lamp') {
    // Wick fitted, oil poured, one spark from the win.
    talkToKeeper(state);
    state.mara.x = 916;
    openChest(state);
    pourOil(state);
    return;
  }
  if (name === 'win') {
    // The whole chain played through: the lamp is lit and sweeping.
    talkToKeeper(state);
    state.mara.x = 916;
    openChest(state);
    pourOil(state);
    lightLamp(state);
    return;
  }
  // Cover: the opening. Mara has just walked in; the keeper is mid-story.
  state.mara.x = 660;
  talkToKeeper(state);
}
