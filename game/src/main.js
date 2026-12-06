// main.js: boot the game, run the frame loop, and stage screenshots.
// Open game/index.html in a desktop browser to play. Add ?shot=cover,
// ?shot=chest, ?shot=lamp or ?shot=win to freeze one staged scene —
// that is how the entry's screenshots are taken, and the same query
// always paints the same frame.

var GAME_STATE = createGameState();

function queryParam(name) {
  var match = window.location.search.match(new RegExp('[?&]' + name + '=([^&]+)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function bootGame() {
  var canvas = document.getElementById('game');
  var status = document.getElementById('status');
  var ctx = canvas.getContext('2d');
  canvas.width = KEEPER_CONFIG.canvasWidth;
  canvas.height = KEEPER_CONFIG.canvasHeight;

  var shot = queryParam('shot');
  if (shot) {
    // Screenshot mode: stage the scene, freeze the clock, paint once.
    stageShot(shot, GAME_STATE);
    renderGame(ctx, KEEPER_CONFIG, GAME_STATE, SHOT_TIME);
    if (status) status.textContent = GAME_STATE.speaker + ': ' + GAME_STATE.dialogue;
    return;
  }

  bindInput(canvas, KEEPER_CONFIG, GAME_STATE);
  var last = performance.now();
  var wasLit = false;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    GAME_STATE.time += dt;
    stepWalk(GAME_STATE, dt);
    if (GAME_STATE.lampLit && !wasLit) {
      soundWin();
      wasLit = true;
    }
    if (!GAME_STATE.lampLit) wasLit = false;
    renderGame(ctx, KEEPER_CONFIG, GAME_STATE, GAME_STATE.time);
    if (status) status.textContent = GAME_STATE.speaker + ': ' + GAME_STATE.dialogue;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
