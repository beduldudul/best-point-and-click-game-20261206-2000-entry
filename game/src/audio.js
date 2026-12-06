// audio.js: the game's own sounds, made with the Web Audio oscillator —
// no sound files, nothing fetched. Every sound is guarded: if the browser
// has no audio yet, the game simply plays silent.

var AUDIO = { ctx: null };

function ensureAudio() {
  if (AUDIO.ctx) return AUDIO.ctx;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    AUDIO.ctx = new AC();
  } catch (e) {
    AUDIO.ctx = null;
  }
  return AUDIO.ctx;
}

function playTone(freq, seconds, type, gainValue, delay) {
  var ctx = ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var start = ctx.currentTime + (delay || 0);
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue || 0.08, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch (e) {
    // A sound that cannot play is never a reason the game stops.
  }
}

// A soft wooden click for every step Mara takes on the floorboards.
function soundClick() {
  playTone(320, 0.07, 'triangle', 0.05);
}

// A brass chime when a puzzle step lands.
function soundChime() {
  playTone(523, 0.5, 'sine', 0.07);
  playTone(784, 0.7, 'sine', 0.05, 0.12);
}

// The lamp waking: a low swell, then the bright chord of the light.
function soundWin() {
  playTone(196, 1.2, 'sine', 0.06);
  playTone(523, 1.0, 'sine', 0.06, 0.15);
  playTone(659, 1.0, 'sine', 0.06, 0.3);
  playTone(784, 1.4, 'sine', 0.07, 0.45);
}
