// puzzle.js: the one puzzle chain, and nothing else.
// Talk to the keeper, open the sea-chest with the brass key, oil the lamp,
// strike the lamp. Each step only works when the step before it is done,
// and the keeper's lines remember how far Mara got.

function talkToKeeper(state) {
  state.metKeeper = true;
  say(state, pickLine(DIALOGUE.keeper, state));
}

function examineHotspot(state, id) {
  var list = DIALOGUE[id];
  if (!list) return;
  say(state, pickLine(list, state));
}

function openChest(state) {
  if (state.wickFitted) {
    say(state, DIALOGUE.chestAlreadyOpen);
    return;
  }
  state.chestOpen = true;
  state.wickFitted = true;
  soundChime();
  say(state, DIALOGUE.chestOpened);
}

function pourOil(state) {
  state.oilPoured = true;
  soundChime();
  say(state, DIALOGUE.lampOilPoured);
}

function lightLamp(state) {
  state.lampLit = true;
  state.won = true;
  say(state, DIALOGUE.lampLit);
}

// What happens when Mara reaches a hotspot she was sent to.
function useHotspot(state, id) {
  if (id === 'keeper') {
    talkToKeeper(state);
    return;
  }
  if (id === 'chest') {
    if (state.selectedItem === 'oil') {
      say(state, DIALOGUE.chestWrongItem);
    } else if (state.selectedItem === 'key' || state.wickFitted) {
      openChest(state);
    } else {
      say(state, DIALOGUE.chestLocked);
    }
    state.selectedItem = null;
    return;
  }
  if (id === 'lamp') {
    if (!state.wickFitted) {
      say(state, DIALOGUE.lampNoWick);
    } else if (!state.oilPoured) {
      if (state.selectedItem === 'oil') pourOil(state);
      else if (state.selectedItem === 'key') say(state, DIALOGUE.lampWrongItem);
      else say(state, DIALOGUE.lampDry);
    } else if (!state.lampLit) {
      lightLamp(state);
    } else {
      say(state, pickLine(DIALOGUE.keeper, state));
    }
    state.selectedItem = null;
    return;
  }
  // The quiet corners of the room: window, logbook, map.
  examineHotspot(state, id);
  state.selectedItem = null;
}

// Pick an inventory object up, or put it back down.
function toggleInventoryItem(state, itemId) {
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    return;
  }
  state.selectedItem = itemId;
  say(state, DIALOGUE.pickedUp[itemId]);
}

// One frame of Mara's walk: she strides toward walkTo, then does the job.
function stepWalk(state, dt) {
  var mara = state.mara;
  if (mara.walkTo === null) return;
  var speed = 260;
  var dx = mara.walkTo - mara.x;
  if (Math.abs(dx) <= speed * dt) {
    mara.x = mara.walkTo;
    mara.walkTo = null;
    var job = state.pendingAction;
    state.pendingAction = null;
    if (job) {
      state.moves += 1;
      useHotspot(state, job);
    }
    return;
  }
  mara.facing = dx > 0 ? 1 : -1;
  mara.x += (dx > 0 ? 1 : -1) * speed * dt;
}

// Send Mara to a hotspot; she uses it the moment she arrives.
function sendMaraTo(state, hotspot) {
  state.mara.walkTo = hotspot.walkX;
  state.pendingAction = hotspot.id;
}
