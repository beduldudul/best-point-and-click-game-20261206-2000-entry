// input.js: mouse and touch for the cottage.
// Hover names the hotspot and changes the cursor; a click sends Mara
// walking, and she uses the hotspot the moment she arrives — walk and use
// answer at once, never one after the other.

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function hotspotAt(cfg, x, y) {
  var i;
  for (i = cfg.hotspots.length - 1; i >= 0; i -= 1) {
    if (pointInRect(x, y, cfg.hotspots[i])) return cfg.hotspots[i];
  }
  return null;
}

function slotAt(cfg, x, y) {
  var i;
  for (i = 0; i < cfg.inventorySlots.length; i += 1) {
    if (pointInRect(x, y, cfg.inventorySlots[i])) return cfg.inventorySlots[i];
  }
  return null;
}

// Canvas pixels from a pointer event, whatever the canvas's display size.
function canvasPoint(canvas, event) {
  var rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function refreshHover(canvas, cfg, state, event) {
  var p = canvasPoint(canvas, event);
  var hot = hotspotAt(cfg, p.x, p.y);
  var slot = p.y >= cfg.inventoryTop ? slotAt(cfg, p.x, p.y) : null;
  state.hoverHotspot = hot ? hot.id : null;
  state.hoverSlot = slot ? slot.id : null;
  // The cursor says what answers back: a hand on a hotspot, a grab on an
  // object, a pointer everywhere else.
  if (state.selectedItem && hot) canvas.style.cursor = 'copy';
  else if (hot || slot) canvas.style.cursor = 'pointer';
  else canvas.style.cursor = 'default';
}

function handleClick(canvas, cfg, state, event) {
  ensureAudio();
  var p = canvasPoint(canvas, event);
  // After the win, any click starts the story over.
  if (state.won) {
    resetGameState(state);
    soundClick();
    return;
  }
  // Inventory first: picking an object up (or putting it down).
  if (p.y >= cfg.inventoryTop) {
    var slot = slotAt(cfg, p.x, p.y);
    if (slot) {
      toggleInventoryItem(state, slot.id);
      soundClick();
    }
    return;
  }
  var hot = hotspotAt(cfg, p.x, p.y);
  if (!hot) {
    // A click on bare floor just walks Mara there.
    state.mara.walkTo = Math.max(60, Math.min(cfg.canvasWidth - 60, p.x));
    state.pendingAction = null;
    soundClick();
    return;
  }
  soundClick();
  sendMaraTo(state, hot);
}

function bindInput(canvas, cfg, state) {
  canvas.addEventListener('mousemove', function (event) {
    refreshHover(canvas, cfg, state, event);
  });
  canvas.addEventListener('mouseleave', function () {
    state.hoverHotspot = null;
    state.hoverSlot = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', function (event) {
    handleClick(canvas, cfg, state, event);
  });
  // Touch: the same walk-and-use, one tap at a time.
  canvas.addEventListener('touchstart', function (event) {
    event.preventDefault();
    var touch = event.changedTouches[0];
    handleClick(canvas, cfg, state, touch);
  }, { passive: false });
}
