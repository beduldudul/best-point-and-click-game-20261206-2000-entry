// render.js: the painted cottage, drawn fresh every frame on one canvas.
// Every shape is code — no image files, no fonts fetched. The scene is
// deterministic for a given time, so a screenshot staged at a frozen time
// is the same picture on every run.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Wrap a line of dialogue inside the box; returns the lines to draw.
function wrapText(ctx, text, maxWidth) {
  var words = text.split(' ');
  var lines = [];
  var line = '';
  var i;
  for (i = 0; i < words.length; i += 1) {
    var test = line === '' ? words[i] : line + ' ' + words[i];
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawTopBar(ctx, cfg) {
  var P = cfg.palette;
  ctx.fillStyle = '#170f07';
  ctx.fillRect(0, 0, cfg.canvasWidth, cfg.sceneTop);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(0, cfg.sceneTop - 3, cfg.canvasWidth, 3);
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.title, 20, cfg.sceneTop / 2 + 1);
  ctx.fillStyle = P.dimInk;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(cfg.objective, cfg.canvasWidth - 20, cfg.sceneTop / 2 + 1);
}

function drawWallAndFloor(ctx, cfg, t) {
  var P = cfg.palette;
  var wall = ctx.createLinearGradient(0, cfg.sceneTop, 0, cfg.floorY);
  wall.addColorStop(0, P.wallLight);
  wall.addColorStop(1, P.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, cfg.sceneTop, cfg.canvasWidth, cfg.floorY - cfg.sceneTop);
  // Wood planks on the wall.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  var y;
  for (y = cfg.sceneTop + 46; y < cfg.floorY; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(cfg.canvasWidth, y);
    ctx.stroke();
  }
  // Floor boards.
  var floor = ctx.createLinearGradient(0, cfg.floorY, 0, cfg.sceneBottom);
  floor.addColorStop(0, P.floorLight);
  floor.addColorStop(1, P.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, cfg.floorY, cfg.canvasWidth, cfg.sceneBottom - cfg.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  var x;
  for (x = 40; x < cfg.canvasWidth; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, cfg.floorY);
    ctx.lineTo(x - 18, cfg.sceneBottom);
    ctx.stroke();
  }
  // The rug under the lamp and the keeper.
  ctx.fillStyle = P.rugRed;
  ctx.beginPath();
  ctx.ellipse(700, 548, 330, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(700, 548, 300, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(700, 548, 180, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, cfg, t) {
  var P = cfg.palette;
  var x = 58;
  var y = 88;
  var w = 204;
  var h = 216;
  // Lightning: a brief flash every seven seconds, fixed by the clock.
  var flash = (t % 7) < 0.14 ? 0.55 : 0;
  var sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0d1c30');
  sky.addColorStop(1, '#274b6e');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 34);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 34);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (flash > 0) {
    ctx.fillStyle = 'rgba(220,235,255,' + flash + ')';
    ctx.fillRect(x, y - 40, w, h + 40);
  }
  // The black sea and the rocks below it.
  ctx.fillStyle = '#0a1524';
  ctx.fillRect(x, y + 150, w, h - 150);
  ctx.fillStyle = '#0e2238';
  ctx.beginPath();
  ctx.moveTo(x, y + 168);
  ctx.quadraticCurveTo(x + 60, y + 150, x + 110, y + 172);
  ctx.quadraticCurveTo(x + 160, y + 186, x + w, y + 166);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  // Rain, seeded so the same frozen time paints the same drops.
  var rand = mulberry32(1897);
  ctx.strokeStyle = 'rgba(143,180,216,0.75)';
  ctx.lineWidth = 1.5;
  var i;
  for (i = 0; i < 42; i += 1) {
    var rx = x + rand() * w;
    var ry = y + ((rand() * h + t * 340) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 13);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame and crossbars.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 34);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 34);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 120);
  ctx.lineTo(x + w, y + 120);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x - 10, y + h, w + 20, 10);
}

function drawMap(ctx, cfg) {
  var P = cfg.palette;
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(296, 96, 128, 108);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(296, 96, 128, 108);
  // Coastline and the Widow reef.
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(306, 190);
  ctx.quadraticCurveTo(330, 150, 360, 160);
  ctx.quadraticCurveTo(390, 170, 414, 130);
  ctx.stroke();
  ctx.strokeStyle = '#a03028';
  ctx.beginPath();
  ctx.arc(392, 128, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(392, 112);
  ctx.lineTo(392, 144);
  ctx.moveTo(376, 128);
  ctx.lineTo(408, 128);
  ctx.stroke();
  ctx.fillStyle = '#7a5a30';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('the Widow', 330, 198);
}

function drawShelf(ctx, cfg) {
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(690, 168, 120, 10);
  var i;
  for (i = 0; i < 3; i += 1) {
    var jx = 700 + i * 36;
    ctx.fillStyle = i === 1 ? '#7a6a4a' : '#8a6a3a';
    rr(ctx, jx, 128, 24, 40, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,0.5)';
    ctx.fillRect(jx + 5, 136, 14, 8);
  }
}

function drawKeeper(ctx, cfg, state, t) {
  var P = cfg.palette;
  var bob = Math.sin(t * 1.2) * 1.5;
  var x = 560;
  var feet = cfg.floorY;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ellipse(ctx, x, feet + 2, 52, 8);
  ctx.fill();
  // Oilskin coat.
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 34, feet - 118 + bob);
  ctx.quadraticCurveTo(x - 44, feet - 30, x - 38, feet);
  ctx.lineTo(x + 38, feet);
  ctx.quadraticCurveTo(x + 44, feet - 30, x + 34, feet - 118 + bob);
  ctx.quadraticCurveTo(x, feet - 132 + bob, x - 34, feet - 118 + bob);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, feet - 116 + bob);
  ctx.lineTo(x, feet - 8);
  ctx.stroke();
  // Buttons.
  ctx.fillStyle = P.brassDark;
  var b;
  for (b = 0; b < 4; b += 1) {
    ellipse(ctx, x, feet - 96 + b * 22 + bob, 3, 3);
    ctx.fill();
  }
  // Arms: one rests, one holds his storm lantern.
  ctx.strokeStyle = P.keeperCoat;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, feet - 104 + bob);
  ctx.lineTo(x - 52, feet - 52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 30, feet - 104 + bob);
  ctx.lineTo(x + 56, feet - 66);
  ctx.stroke();
  // Storm lantern in his hand, always lit.
  var lx = x + 56;
  var ly = feet - 52;
  var glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  glow.addColorStop(0, 'rgba(255,217,122,0.85)');
  glow.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = glow;
  ellipse(ctx, lx, ly, 46, 46);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  rr(ctx, lx - 10, ly - 14, 20, 28, 3);
  ctx.fill();
  ctx.fillStyle = P.lampGlow;
  rr(ctx, lx - 6, ly - 9, 12, 18, 2);
  ctx.fill();
  // Head, beard, cap.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, x, feet - 148 + bob, 21, 23);
  ctx.fill();
  // Nose.
  ctx.fillStyle = '#d89a6a';
  ellipse(ctx, x, feet - 144 + bob, 4, 6);
  ctx.fill();
  // Beard: full and white, but it starts below the mouth so the face reads.
  ctx.fillStyle = P.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(x - 16, feet - 136 + bob);
  ctx.quadraticCurveTo(x - 19, feet - 110 + bob, x, feet - 108 + bob);
  ctx.quadraticCurveTo(x + 19, feet - 110 + bob, x + 16, feet - 136 + bob);
  ctx.quadraticCurveTo(x, feet - 128 + bob, x - 16, feet - 136 + bob);
  ctx.fill();
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, x - 20, feet - 150 + bob, 4, 6);
  ctx.fill();
  ellipse(ctx, x + 20, feet - 150 + bob, 4, 6);
  ctx.fill();
  // Flat cap: a high dome and a short brim, so it reads as a cap, not a band.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(x - 22, feet - 164 + bob);
  ctx.quadraticCurveTo(x, feet - 186 + bob, x + 22, feet - 164 + bob);
  ctx.lineTo(x + 20, feet - 168 + bob);
  ctx.quadraticCurveTo(x, feet - 174 + bob, x - 20, feet - 168 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 21, feet - 166 + bob, 42, 4);
  // Eyes.
  ctx.fillStyle = '#241608';
  ellipse(ctx, x - 7, feet - 152 + bob, 2, 2.5);
  ctx.fill();
  ellipse(ctx, x + 7, feet - 152 + bob, 2, 2.5);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#241608';
  rr(ctx, x - 32, feet - 10, 26, 10, 3);
  ctx.fill();
  rr(ctx, x + 6, feet - 10, 26, 10, 3);
  ctx.fill();
}

function drawChest(ctx, cfg, state, t) {
  var P = cfg.palette;
  var x = 330;
  var y = 472;
  var w = 194;
  var h = 66;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ellipse(ctx, x + w / 2, y + h + 4, w / 2, 7);
  ctx.fill();
  // Body: wood planks and brass bands.
  ctx.fillStyle = '#6b4423';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  var i;
  for (i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 16);
    ctx.lineTo(x + w, y + i * 16);
    ctx.stroke();
  }
  ctx.fillStyle = P.brass;
  ctx.fillRect(x + 18, y, 12, h);
  ctx.fillRect(x + w - 30, y, 12, h);
  // Lock plate.
  ctx.fillStyle = P.brassDark;
  rr(ctx, x + w / 2 - 14, y + 18, 28, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ellipse(ctx, x + w / 2, y + 32, 4, 6);
  ctx.fill();
  if (state.chestOpen) {
    // Lid swung open behind the chest, oilcloth glow inside.
    ctx.fillStyle = '#7a4e28';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 4);
    ctx.lineTo(x + 6, y - 52);
    ctx.lineTo(x + w - 6, y - 52);
    ctx.lineTo(x + w - 6, y + 4);
    ctx.closePath();
    ctx.fill();
    var glow = ctx.createRadialGradient(x + w / 2, y + 6, 2, x + w / 2, y + 6, 60);
    glow.addColorStop(0, 'rgba(255,217,122,0.5)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 20, y - 40, w + 40, 60);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 2);
    ctx.quadraticCurveTo(x + w / 2, y - 12, x + w - 40, y + 2);
    ctx.lineTo(x + w - 40, y + 10);
    ctx.lineTo(x + 40, y + 10);
    ctx.closePath();
    ctx.fill();
  } else {
    // Closed lid.
    ctx.fillStyle = '#7a4e28';
    rr(ctx, x - 4, y - 16, w + 8, 22, 8);
    ctx.fill();
    ctx.fillStyle = P.brass;
    ctx.fillRect(x + 18, y - 16, 12, 22);
    ctx.fillRect(x + w - 30, y - 16, 12, 22);
  }
}

function drawLamp(ctx, cfg, state, t) {
  var P = cfg.palette;
  var cx = 916;
  var baseY = 470;
  // Pedestal.
  ctx.fillStyle = '#4a3418';
  ctx.beginPath();
  ctx.moveTo(cx - 70, baseY);
  ctx.lineTo(cx - 46, baseY - 60);
  ctx.lineTo(cx + 46, baseY - 60);
  ctx.lineTo(cx + 70, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 52, baseY - 66, 104, 10);
  // Brass column.
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - 10, baseY - 170, 20, 110);
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(cx - 10, baseY - 170, 5, 110);
  // The great lens: concentric brass rings and glass.
  var ly = baseY - 250;
  var lit = state.lampLit;
  var warm = state.oilPoured && !lit;
  if (lit) {
    var glow = ctx.createRadialGradient(cx, ly, 10, cx, ly, 260);
    glow.addColorStop(0, 'rgba(255,217,122,0.9)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ellipse(ctx, cx, ly, 260, 260);
    ctx.fill();
    // The sweeping beam.
    var angle = -0.5 + (t * 0.45) % 1.6;
    ctx.save();
    ctx.translate(cx, ly);
    ctx.rotate(angle);
    var beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255,225,150,0.55)');
    beam.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(700, -90);
    ctx.lineTo(700, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Lens glass.
  var glass = ctx.createRadialGradient(cx - 18, ly - 20, 6, cx, ly, 66);
  if (lit) {
    glass.addColorStop(0, '#fff6cf');
    glass.addColorStop(0.6, P.lampGlow);
    glass.addColorStop(1, '#c9962e');
  } else if (warm) {
    glass.addColorStop(0, '#8a7a55');
    glass.addColorStop(1, '#4a3a20');
  } else {
    glass.addColorStop(0, '#5a6a7a');
    glass.addColorStop(1, '#2a3846');
  }
  ctx.fillStyle = glass;
  ellipse(ctx, cx, ly, 62, 62);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = lit ? P.brassLight : P.brassDark;
  ctx.lineWidth = 3;
  var r;
  for (r = 18; r <= 54; r += 18) {
    ctx.beginPath();
    ctx.arc(cx, ly, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass frame and cap.
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, ly, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 30, ly - 62);
  ctx.quadraticCurveTo(cx, ly - 96, cx + 30, ly - 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassLight;
  ellipse(ctx, cx, ly - 78, 5, 5);
  ctx.fill();
  // Wick and oil hints: a dark burner when empty, a wet sheen when oiled.
  ctx.fillStyle = '#241608';
  ctx.fillRect(cx - 14, ly + 62, 28, 10);
  if (state.wickFitted && !lit) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(cx - 3, ly + 52, 6, 12);
  }
  if (state.oilPoured && !lit) {
    ctx.fillStyle = 'rgba(255,217,122,0.35)';
    ellipse(ctx, cx, ly + 70, 22, 4);
    ctx.fill();
  }
}

function drawDesk(ctx, cfg, state, t) {
  var P = cfg.palette;
  var x = 1052;
  var y = 470;
  var w = 188;
  // Desk body.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(x, y, w, 70);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x - 8, y - 8, w + 16, 12);
  ctx.fillStyle = '#3a2210';
  ctx.fillRect(x + 14, y + 16, 60, 34);
  ctx.fillRect(x + 114, y + 16, 60, 34);
  // The open logbook.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x + 62, y - 34);
  ctx.quadraticCurveTo(x + 94, y - 42, x + 126, y - 34);
  ctx.lineTo(x + 126, y - 10);
  ctx.quadraticCurveTo(x + 94, y - 18, x + 62, y - 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  var i;
  for (i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 68, y - 28 + i * 7);
    ctx.lineTo(x + 90, y - 28 + i * 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 98, y - 28 + i * 7);
    ctx.lineTo(x + 120, y - 28 + i * 7);
    ctx.stroke();
  }
  // Candle with a flickering flame.
  var flick = Math.sin(t * 9) * 1.5;
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x + 150, y - 36, 10, 34, 3);
  ctx.fill();
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(x + 155, y - 52 + flick);
  ctx.quadraticCurveTo(x + 162, y - 42, x + 155, y - 36);
  ctx.quadraticCurveTo(x + 148, y - 42, x + 155, y - 52 + flick);
  ctx.fill();
  var cglow = ctx.createRadialGradient(x + 155, y - 42, 2, x + 155, y - 42, 44);
  cglow.addColorStop(0, 'rgba(255,180,80,0.5)');
  cglow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = cglow;
  ellipse(ctx, x + 155, y - 42, 44, 44);
  ctx.fill();
}

function drawMara(ctx, cfg, state, t) {
  var P = cfg.palette;
  var mara = state.mara;
  var x = mara.x;
  var feet = cfg.floorY;
  var walking = mara.walkTo !== null;
  var bob = walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 1.4) * 1;
  var dir = mara.facing;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ellipse(ctx, x, feet + 2, 34, 6);
  ctx.fill();
  // Legs, striding when she walks.
  var stride = walking ? Math.sin(t * 10) * 10 : 0;
  ctx.strokeStyle = '#2a1a12';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, feet - 52 + bob * 0.4);
  ctx.lineTo(x - 6 + stride, feet);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 4, feet - 52 + bob * 0.4);
  ctx.lineTo(x + 6 - stride, feet);
  ctx.stroke();
  // Dark red coat.
  ctx.fillStyle = P.maraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, feet - 96 - bob);
  ctx.quadraticCurveTo(x - 26, feet - 50, x - 20, feet - 48);
  ctx.lineTo(x + 20, feet - 48);
  ctx.quadraticCurveTo(x + 26, feet - 50, x + 20, feet - 96 - bob);
  ctx.quadraticCurveTo(x, feet - 106 - bob, x - 20, feet - 96 - bob);
  ctx.fill();
  // Satchel at her hip.
  ctx.fillStyle = '#5a3a1a';
  rr(ctx, x - dir * 26 - 9, feet - 62 - bob, 18, 14, 3);
  ctx.fill();
  // Head and wide-brim hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, x, feet - 116 - bob, 13, 14);
  ctx.fill();
  // Eyes, just under the hat's brim.
  ctx.fillStyle = '#241608';
  ellipse(ctx, x - 5, feet - 118 - bob, 1.8, 2.2);
  ctx.fill();
  ellipse(ctx, x + 5, feet - 118 - bob, 1.8, 2.2);
  ctx.fill();
  ctx.fillStyle = P.maraHat;
  ctx.beginPath();
  ctx.moveTo(x - 24, feet - 126 - bob);
  ctx.quadraticCurveTo(x, feet - 140 - bob, x + 24, feet - 126 - bob);
  ctx.lineTo(x + 18, feet - 124 - bob);
  ctx.quadraticCurveTo(x, feet - 130 - bob, x - 18, feet - 124 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 12, feet - 140 - bob, 24, 12);
  // Hair.
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.moveTo(x - 13, feet - 122 - bob);
  ctx.quadraticCurveTo(x - 16, feet - 100 - bob, x - 10, feet - 98 - bob);
  ctx.lineTo(x - 8, feet - 118 - bob);
  ctx.closePath();
  ctx.fill();
}

function drawHotspotGlows(ctx, cfg, state, t) {
  var pulse = 0.5 + Math.sin(t * 2.4) * 0.2;
  var i;
  for (i = 0; i < cfg.hotspots.length; i += 1) {
    var h = cfg.hotspots[i];
    var hovered = state.hoverHotspot === h.id;
    var alpha = h.main ? 0.28 + pulse * 0.22 : 0.1;
    if (hovered) alpha = 0.85;
    ctx.strokeStyle = 'rgba(242,193,78,' + alpha + ')';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hovered) {
      ctx.fillStyle = 'rgba(20,12,4,0.92)';
      ctx.font = 'bold 15px Georgia, serif';
      var label = h.label;
      var tw = ctx.measureText(label).width;
      var lx = Math.max(8, Math.min(h.x + h.w / 2 - tw / 2 - 10, cfg.canvasWidth - tw - 28));
      var ly = Math.max(cfg.sceneTop + 6, h.y - 34);
      rr(ctx, lx, ly, tw + 20, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 10, ly + 14);
    }
  }
}

// A skeleton key that fits a 44 by 40 box at (x, y).
function drawKeyIcon(ctx, x, y, selected) {
  ctx.strokeStyle = selected ? '#f2c14e' : '#c9962e';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 11, y + 15, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 15);
  ctx.lineTo(x + 42, y + 15);
  ctx.moveTo(x + 34, y + 15);
  ctx.lineTo(x + 34, y + 22);
  ctx.moveTo(x + 42, y + 15);
  ctx.lineTo(x + 42, y + 22);
  ctx.stroke();
}

// An oil can that fits a 44 by 40 box at (x, y).
function drawOilIcon(ctx, x, y, selected) {
  ctx.fillStyle = selected ? '#f2c14e' : '#c9962e';
  rr(ctx, x + 8, y + 12, 24, 20, 4);
  ctx.fill();
  ctx.strokeStyle = selected ? '#f2c14e' : '#c9962e';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 31, y + 15);
  ctx.quadraticCurveTo(x + 42, y + 8, x + 43, y + 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 18);
  ctx.quadraticCurveTo(x + 1, y + 18, x + 3, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#241608';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', x + 20, y + 26);
}

function drawInventory(ctx, cfg, state) {
  var P = cfg.palette;
  ctx.fillStyle = '#170f07';
  ctx.fillRect(0, cfg.inventoryTop, cfg.canvasWidth, cfg.inventoryBottom - cfg.inventoryTop);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(0, cfg.inventoryTop, cfg.canvasWidth, 2);
  ctx.fillStyle = P.dimInk;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', 20, (cfg.inventoryTop + cfg.inventoryBottom) / 2);
  ctx.fillStyle = P.ink;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.selectedItem ? 'Holding: ' + (state.selectedItem === 'key' ? 'Brass Key' : 'Oil Can') + ' — click a hotspot to use it' : 'Click an object, then click where to use it.', 120, (cfg.inventoryTop + cfg.inventoryBottom) / 2);
  var i;
  for (i = 0; i < cfg.inventorySlots.length; i += 1) {
    var slot = cfg.inventorySlots[i];
    var selected = state.selectedItem === slot.id;
    var hovered = state.hoverSlot === slot.id;
    ctx.fillStyle = selected ? '#3a2a10' : '#241608';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.brassLight : hovered ? P.brass : P.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (slot.id === 'key') drawKeyIcon(ctx, slot.x + 6, slot.y + 6, selected);
    else drawOilIcon(ctx, slot.x + 6, slot.y + 6, selected);
    ctx.fillStyle = selected ? P.brassLight : P.ink;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(slot.name, slot.x + 56, slot.y + 18);
    ctx.fillStyle = P.dimInk;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(slot.id === 'key' ? 'fits small locks' : 'lamp oil, half full', slot.x + 56, slot.y + 36);
  }
  // The two slots sit side by side; the strip's right edge carries the count.
  ctx.fillStyle = P.dimInk;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('2 objects', cfg.canvasWidth - 20, (cfg.inventoryTop + cfg.inventoryBottom) / 2);
}

function drawDialogue(ctx, cfg, state) {
  var P = cfg.palette;
  ctx.fillStyle = P.panel;
  ctx.fillRect(0, cfg.dialogueTop, cfg.canvasWidth, cfg.dialogueBottom - cfg.dialogueTop);
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, cfg.dialogueTop);
  ctx.lineTo(cfg.canvasWidth, cfg.dialogueTop);
  ctx.stroke();
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, 20, cfg.dialogueTop + 24);
  ctx.fillStyle = P.ink;
  ctx.font = '17px Georgia, serif';
  var lines = wrapText(ctx, state.dialogue, cfg.canvasWidth - 40);
  var i;
  for (i = 0; i < Math.min(lines.length, 2); i += 1) {
    ctx.fillText(lines[i], 20, cfg.dialogueTop + 50 + i * 22);
  }
}

function drawWinBanner(ctx, cfg, state, t) {
  if (!state.won) return;
  var pulse = 0.6 + Math.sin(t * 2) * 0.15;
  ctx.fillStyle = 'rgba(20,12,4,0.88)';
  rr(ctx, 340, 60, 600, 84, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,' + pulse + ')';
  ctx.lineWidth = 3;
  rr(ctx, 340, 60, 600, 84, 10);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', 640, 96);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('The ships are safe. Click anywhere to play again.', 640, 126);
}

function drawVignette(ctx, cfg) {
  var v = ctx.createRadialGradient(640, 320, 260, 640, 320, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, cfg.sceneTop, cfg.canvasWidth, cfg.sceneBottom - cfg.sceneTop);
}

// One full frame. `t` is seconds; in shot mode the caller freezes it.
function renderGame(ctx, cfg, state, t) {
  ctx.clearRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
  ctx.fillStyle = '#170f07';
  ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
  drawTopBar(ctx, cfg);
  drawWallAndFloor(ctx, cfg, t);
  drawWindow(ctx, cfg, t);
  drawMap(ctx, cfg);
  drawShelf(ctx, cfg);
  drawChest(ctx, cfg, state, t);
  drawLamp(ctx, cfg, state, t);
  drawDesk(ctx, cfg, state, t);
  drawKeeper(ctx, cfg, state, t);
  drawMara(ctx, cfg, state, t);
  drawHotspotGlows(ctx, cfg, state, t);
  drawVignette(ctx, cfg);
  drawDialogue(ctx, cfg, state);
  drawInventory(ctx, cfg, state);
  drawWinBanner(ctx, cfg, state, t);
}
