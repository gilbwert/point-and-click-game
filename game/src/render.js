// render.js — paints the whole room on the canvas, frame by frame: the
// dusk wall, the window with the approaching boat, the fireplace, the desk,
// the rug where Biscuit sleeps, the sea-chest, the great lamp, and Mira
// herself walking between them. All art is drawn in code; no image files.

import { FLOOR_Y, MIRA_HEIGHT, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { boatProgress } from './state.js';
import { HOTSPOTS } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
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

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawScene(ctx, state, time) {
  const p = PALETTE;
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // --- wall and floor -------------------------------------------------
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, p.wallTop);
  wall.addColorStop(1, p.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
  ctx.fillStyle = p.wainscot;
  ctx.fillRect(0, 560, VIEW_WIDTH, 88);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 556, VIEW_WIDTH, 4);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_HEIGHT);
  floor.addColorStop(0, p.floor);
  floor.addColorStop(1, p.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 60; x < VIEW_WIDTH; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 24, VIEW_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 712);
  ctx.lineTo(VIEW_WIDTH, 700);
  ctx.stroke();

  drawWindow(ctx, state, time);
  drawFireplace(ctx, time);
  drawDesk(ctx, state);
  drawRugAndCat(ctx, state, time);
  drawChest(ctx, state);
  drawLampTable(ctx, state, time);
  drawCoatAndDoor(ctx, state);
  drawMira(ctx, state, time);
  drawHoverGlow(ctx, state, time);

  // --- the lamp's light, once it burns --------------------------------
  if (state.flags.lampLit) {
    const lampX = 1055;
    const lampY = 430;
    const glow = ctx.createRadialGradient(lampX, lampY, 10, lampX, lampY, 420);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.34)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    // The beam, sweeping out over the sea through the window.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(180, 200);
    ctx.lineTo(60, 120);
    ctx.lineTo(60, 300);
    ctx.lineTo(180, 260);
    ctx.closePath();
    ctx.clip();
    const beam = ctx.createLinearGradient(180, 210, 60, 210);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(40, 100, 160, 220);
    ctx.restore();
  }

  // --- vignette --------------------------------------------------------
  const vig = ctx.createRadialGradient(640, 400, 320, 640, 400, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function drawWindow(ctx, state, time) {
  const p = PALETTE;
  // Arched frame.
  ctx.fillStyle = p.woodDark;
  roundRect(ctx, 52, 72, 256, 336, 24);
  ctx.fill();
  ctx.fillStyle = p.wood;
  roundRect(ctx, 60, 80, 240, 320, 18);
  ctx.fill();
  // Night sky.
  const sky = ctx.createLinearGradient(0, 88, 0, 392);
  sky.addColorStop(0, p.windowNight);
  sky.addColorStop(0.7, p.windowSea);
  sky.addColorStop(1, '#0a2038');
  ctx.fillStyle = sky;
  roundRect(ctx, 70, 90, 220, 300, 14);
  ctx.fill();
  ctx.save();
  roundRect(ctx, 70, 90, 220, 300, 14);
  ctx.clip();
  // Stars.
  ctx.fillStyle = '#f4ead0';
  const stars = [[95, 110, 2.2], [150, 100, 1.6], [210, 130, 2.4], [250, 105, 1.5], [120, 150, 1.8], [265, 170, 2], [90, 190, 1.5], [190, 165, 1.4]];
  for (const [x, y, r] of stars) star(ctx, x, y, r);
  ctx.fill();
  // Moon.
  ctx.fillStyle = p.moon;
  ctx.beginPath();
  ctx.arc(235, 130, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(13,27,51,0.35)';
  ctx.beginPath();
  ctx.arc(226, 124, 6, 0, Math.PI * 2);
  ctx.arc(242, 138, 4, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#0f2c4a';
  ctx.fillRect(70, 300, 220, 90);
  ctx.strokeStyle = 'rgba(244,234,208,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const y = 312 + i * 20;
    ctx.beginPath();
    ctx.moveTo(78, y + Math.sin(time * 1.3 + i) * 3);
    ctx.quadraticCurveTo(140, y - 5, 200, y + Math.sin(time + i * 2) * 3);
    ctx.quadraticCurveTo(250, y - 3, 282, y);
    ctx.stroke();
  }
  // The Merry Nell, sailing in as the clock runs down.
  const prog = boatProgress(state);
  const boatX = 90 + prog * 150;
  const bob = Math.sin(time * 1.8) * 3;
  ctx.fillStyle = '#0a1626';
  ctx.beginPath();
  ctx.moveTo(boatX - 26, 330 + bob);
  ctx.lineTo(boatX + 26, 330 + bob);
  ctx.lineTo(boatX + 18, 344 + bob);
  ctx.lineTo(boatX - 18, 344 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(boatX - 2, 300 + bob, 3, 30);
  ctx.beginPath();
  ctx.moveTo(boatX + 1, 302 + bob);
  ctx.lineTo(boatX + 20, 326 + bob);
  ctx.lineTo(boatX + 1, 326 + bob);
  ctx.closePath();
  ctx.fill();
  // Her lantern: a small warm star on black water.
  ctx.fillStyle = p.lampCore;
  ctx.beginPath();
  ctx.arc(boatX - 18, 322 + bob, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = p.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(180, 90);
  ctx.lineTo(180, 390);
  ctx.moveTo(70, 240);
  ctx.lineTo(290, 240);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = p.wood;
  roundRect(ctx, 48, 392, 264, 18, 6);
  ctx.fill();
}

function drawFireplace(ctx, time) {
  const p = PALETTE;
  const flick = 0.75 + Math.sin(time * 7) * 0.12 + Math.sin(time * 13.7) * 0.08;
  // Stone surround.
  ctx.fillStyle = '#5d5648';
  roundRect(ctx, 84, 462, 202, 178, 10);
  ctx.fill();
  ctx.fillStyle = '#6e6656';
  roundRect(ctx, 96, 474, 178, 166, 8);
  ctx.fill();
  // Firebox.
  ctx.fillStyle = '#1a1210';
  roundRect(ctx, 118, 512, 134, 128, 8);
  ctx.fill();
  // Fire glow and flames.
  const glow = ctx.createRadialGradient(185, 580, 8, 185, 580, 110);
  glow.addColorStop(0, `rgba(255, 122, 47, ${0.5 * flick})`);
  glow.addColorStop(1, 'rgba(255, 122, 47, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(90, 480, 190, 160);
  ctx.fillStyle = p.fire;
  ctx.beginPath();
  ctx.moveTo(150, 632);
  ctx.quadraticCurveTo(150, 580 - 22 * flick, 168, 556 - 26 * flick);
  ctx.quadraticCurveTo(178, 590, 185, 632);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffc23d';
  ctx.beginPath();
  ctx.moveTo(168, 632);
  ctx.quadraticCurveTo(168, 596 - 16 * flick, 180, 580 - 18 * flick);
  ctx.quadraticCurveTo(188, 606, 190, 632);
  ctx.closePath();
  ctx.fill();
  // Logs.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(140, 622, 90, 10);
  ctx.fillRect(148, 612, 76, 9);
  // Mantel with a tiny ship in a bottle.
  ctx.fillStyle = p.woodDark;
  roundRect(ctx, 78, 448, 214, 18, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,208,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(150, 420, 70, 26);
  ctx.beginPath();
  ctx.moveTo(158, 440);
  ctx.lineTo(212, 440);
  ctx.moveTo(185, 440);
  ctx.lineTo(185, 424);
  ctx.stroke();
}

function drawDesk(ctx, state) {
  const p = PALETTE;
  // Top and legs.
  ctx.fillStyle = p.wood;
  roundRect(ctx, 330, 470, 220, 22, 6);
  ctx.fill();
  ctx.fillStyle = p.woodDark;
  ctx.fillRect(340, 492, 14, 148);
  ctx.fillRect(526, 492, 14, 148);
  // Drawer front.
  ctx.fillStyle = state.flags.drawerOpen ? '#3a2718' : p.wood;
  roundRect(ctx, 360, 520, 150, 80, 6);
  ctx.fill();
  ctx.strokeStyle = p.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(360, 520, 150, 80);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#241608';
    roundRect(ctx, 368, 528, 134, 64, 4);
    ctx.fill();
    ctx.fillStyle = p.brass;
    ctx.beginPath();
    ctx.arc(435, 560, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = p.brass;
    ctx.beginPath();
    ctx.arc(435, 560, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.arc(435, 560, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The logbook, open.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(420, 470);
  ctx.lineTo(540, 462);
  ctx.lineTo(540, 470);
  ctx.lineTo(420, 478);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(432, 466 + i * 3);
    ctx.lineTo(530, 460 + i * 3);
    ctx.stroke();
  }
  // Inkwell and quill.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(392, 462, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(392, 462);
  ctx.quadraticCurveTo(404, 440, 420, 436);
  ctx.stroke();
}

function drawRugAndCat(ctx, state, time) {
  const p = PALETTE;
  // Rug.
  ctx.fillStyle = p.rug;
  ellipse(ctx, 685, 690, 165, 42);
  ctx.fill();
  ctx.strokeStyle = p.rugTrim;
  ctx.lineWidth = 4;
  ellipse(ctx, 685, 690, 150, 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,39,0.5)';
  ctx.lineWidth = 2;
  ellipse(ctx, 685, 690, 105, 22);
  ctx.stroke();
  // Biscuit, asleep in a curl, breathing slowly.
  const breathe = 1 + Math.sin(time * 1.6) * 0.03;
  ctx.save();
  ctx.translate(685, 672);
  ctx.scale(breathe, breathe);
  ctx.fillStyle = p.cat;
  ellipse(ctx, 0, 0, 52, 26);
  ctx.fill();
  // Head, tucked against the body.
  ctx.beginPath();
  ctx.arc(38, -8, 17, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = p.catDark;
  ctx.beginPath();
  ctx.moveTo(26, -20);
  ctx.lineTo(30, -32);
  ctx.lineTo(38, -22);
  ctx.closePath();
  ctx.moveTo(42, -24);
  ctx.lineTo(50, -34);
  ctx.lineTo(54, -22);
  ctx.closePath();
  ctx.fill();
  // Tail curled around.
  ctx.strokeStyle = p.catDark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 6, 34, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  // Stripes.
  ctx.strokeStyle = 'rgba(165,87,31,0.8)';
  ctx.lineWidth = 3;
  for (const sx of [-30, -12, 6]) {
    ctx.beginPath();
    ctx.moveTo(sx, -22);
    ctx.lineTo(sx - 4, -6);
    ctx.stroke();
  }
  ctx.restore();
  // A soft "Z" when she is asleep and unmet.
  if (!state.flags.metCat) {
    ctx.fillStyle = 'rgba(239,230,208,0.85)';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('z', 748, 630 - Math.sin(time * 1.6) * 4);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('z', 762, 612 - Math.sin(time * 1.6 + 1) * 4);
  }
}

function drawChest(ctx, state) {
  const p = PALETTE;
  const x = 800;
  const y = 520;
  // Body.
  ctx.fillStyle = p.woodDark;
  roundRect(ctx, x, y, 150, 110, 8);
  ctx.fill();
  ctx.fillStyle = p.wood;
  roundRect(ctx, x + 6, y + 6, 138, 98, 6);
  ctx.fill();
  // Lid.
  ctx.fillStyle = state.flags.chestOpen ? '#5b4128' : p.wood;
  roundRect(ctx, x, y - (state.flags.chestOpen ? 26 : 0), 150, 30, 10);
  ctx.fill();
  // Brass bands.
  ctx.fillStyle = p.brass;
  ctx.fillRect(x + 18, y, 10, 110);
  ctx.fillRect(x + 122, y, 10, 110);
  // Padlock.
  if (!state.flags.chestOpen) {
    ctx.fillStyle = p.brass;
    ctx.beginPath();
    ctx.arc(875, y + 18, 9, Math.PI, 0);
    ctx.stroke();
    ctx.lineWidth = 4;
    roundRect(ctx, 862, y + 16, 26, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.arc(875, y + 27, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Open: the oil can is gone; a coil of rope and a sailor's cap remain.
    ctx.strokeStyle = '#c9b18a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(838, y + 58, 15, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(838, y + 58, 9, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(823, y + 58);
    ctx.lineTo(853, y + 58);
    ctx.stroke();
    ctx.fillStyle = '#2f4a6b';
    ctx.beginPath();
    ctx.arc(912, y + 52, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(897, y + 50, 30, 6);
  }
}

function drawLampTable(ctx, state, time) {
  const p = PALETTE;
  // Table.
  ctx.fillStyle = p.wood;
  roundRect(ctx, 968, 500, 172, 18, 6);
  ctx.fill();
  ctx.fillStyle = p.woodDark;
  ctx.fillRect(978, 518, 12, 122);
  ctx.fillRect(1118, 518, 12, 122);
  // The great lamp: brass base, glass chimney, and a flame when lit.
  const lx = 1054;
  const ly = 470;
  ctx.fillStyle = p.brass;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly + 30);
  ctx.lineTo(lx + 26, ly + 30);
  ctx.lineTo(lx + 18, ly + 12);
  ctx.lineTo(lx - 18, ly + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(200,230,240,0.35)';
  roundRect(ctx, lx - 14, ly - 46, 28, 58, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,230,240,0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, lx - 14, ly - 46, 28, 58, 10);
  ctx.stroke();
  if (state.flags.lampLit) {
    const fl = 1 + Math.sin(time * 9) * 0.15 + Math.sin(time * 17.3) * 0.08;
    const glow = ctx.createRadialGradient(lx, ly - 16, 4, lx, ly - 16, 90);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.75)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, ly - 110, 180, 180);
    ctx.fillStyle = p.fire;
    ctx.beginPath();
    ctx.moveTo(lx - 7, ly - 6);
    ctx.quadraticCurveTo(lx - 8, ly - 30 * fl, lx, ly - 38 * fl);
    ctx.quadraticCurveTo(lx + 8, ly - 30 * fl, lx + 7, ly - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.lampCore;
    ctx.beginPath();
    ctx.moveTo(lx - 4, ly - 6);
    ctx.quadraticCurveTo(lx - 4, ly - 20 * fl, lx, ly - 26 * fl);
    ctx.quadraticCurveTo(lx + 4, ly - 20 * fl, lx + 4, ly - 6);
    ctx.closePath();
    ctx.fill();
  } else if (state.flags.lampFilled) {
    // Oil visible in the glass, dark and waiting.
    ctx.fillStyle = 'rgba(60,40,10,0.75)';
    roundRect(ctx, lx - 11, ly - 18, 22, 28, 6);
    ctx.fill();
  }
  // A small sign on the table, so the lamp reads as the goal.
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('THE GREAT LAMP', 990, 545);
}

function drawCoatAndDoor(ctx, state) {
  const p = PALETTE;
  // Coat hook and coat.
  ctx.fillStyle = p.brass;
  ctx.beginPath();
  ctx.arc(1158, 258, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d4a3a';
  ctx.beginPath();
  ctx.moveTo(1158, 264);
  ctx.lineTo(1132, 300);
  ctx.lineTo(1128, 372);
  ctx.lineTo(1188, 372);
  ctx.lineTo(1184, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c362b';
  ctx.beginPath();
  ctx.moveTo(1158, 264);
  ctx.lineTo(1144, 292);
  ctx.lineTo(1172, 292);
  ctx.closePath();
  ctx.fill();
  // The stair door.
  ctx.fillStyle = '#3a2a1c';
  roundRect(ctx, 1184, 168, 92, 472, 8);
  ctx.fill();
  ctx.fillStyle = '#4a3624';
  roundRect(ctx, 1192, 176, 76, 456, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1204, 200, 52, 180);
  ctx.strokeRect(1204, 404, 52, 180);
  ctx.fillStyle = p.brass;
  ctx.beginPath();
  ctx.arc(1206, 420, 6, 0, Math.PI * 2);
  ctx.fill();
  // A sliver of dark stairwell light above the door.
  ctx.fillStyle = 'rgba(255,233,168,0.12)';
  ctx.fillRect(1192, 176, 76, 20);
}

function drawMira(ctx, state, time) {
  const p = PALETTE;
  const m = state.mira;
  const bob = m.walking ? Math.abs(Math.sin(m.bob)) * 5 : Math.sin(time * 1.6) * 1.5;
  const x = m.x;
  const feet = FLOOR_Y - bob * 0.4;
  const h = MIRA_HEIGHT;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, FLOOR_Y + 4, 34, 7);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = p.miraCloak;
  ctx.beginPath();
  ctx.moveTo(x, feet - h + 18);
  ctx.quadraticCurveTo(x - 26, feet - h + 40, x - 24, feet - 6);
  ctx.lineTo(x + 24, feet - 6);
  ctx.quadraticCurveTo(x + 26, feet - h + 40, x, feet - h + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.miraCloakDark;
  ctx.beginPath();
  ctx.moveTo(x - 24, feet - 6);
  ctx.lineTo(x + 24, feet - 6);
  ctx.lineTo(x + 18, feet - 22);
  ctx.lineTo(x - 18, feet - 22);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = p.miraCloakDark;
  ctx.beginPath();
  ctx.arc(x, feet - h + 14, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.miraSkin;
  ctx.beginPath();
  ctx.arc(x + m.face * 4, feet - h + 16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.arc(x + m.face * 7, feet - h + 14, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Her hand-lantern, swinging gently as she walks.
  const swing = m.walking ? Math.sin(m.bob) * 6 : Math.sin(time * 1.6) * 2;
  const lx = x + m.face * 26;
  const ly = feet - 52 + swing;
  ctx.strokeStyle = p.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + m.face * 16, feet - 62);
  ctx.lineTo(lx, ly - 8);
  ctx.stroke();
  ctx.fillStyle = p.brass;
  roundRect(ctx, lx - 7, ly - 8, 14, 18, 3);
  ctx.fill();
  const lglow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
  lglow.addColorStop(0, 'rgba(255, 210, 120, 0.5)');
  lglow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = lglow;
  ctx.fillRect(lx - 34, ly - 34, 68, 68);
  ctx.fillStyle = p.lampCore;
  ctx.beginPath();
  ctx.arc(lx, ly + 1, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawHoverGlow(ctx, state, time) {
  const target = state.hovered || state.focused;
  if (!target || state.phase !== 'playing') return;
  const r = target.rect;
  const pulse = 0.35 + Math.sin(time * 4) * 0.15;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 233, 168, ${pulse + 0.25})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -time * 24;
  roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
  ctx.stroke();
  ctx.restore();
  // Sparkles on the corners, so a hotspot reads as usable at a glance.
  ctx.fillStyle = '#ffe9a8';
  for (const [sx, sy] of [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]]) {
    star(ctx, sx, sy, 5 + Math.sin(time * 5 + sx) * 1.5);
    ctx.fill();
  }
}
