// render.js — everything the eye sees, drawn on one canvas with plain shapes:
// no image files, no fonts to download, so the game opens offline and looks
// the same on every machine. The beds stay the hero; panels frame them.

import {
  CROPS, CROP_ORDER, LAYOUT, SEASONS, TOOL_BUTTONS, ACTION_BUTTONS,
  bedRect, plotRect, seedCardRect,
} from './config.js';
import {
  TOOLS, dayInSeason, harvestValue, isReady, seasonOf, stageOf, yearOf,
} from './world.js';

export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.width = 1280;
  canvas.height = 800;
  canvas.style.width = `${1280 * scale}px`;
  canvas.style.height = `${800 * scale}px`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSky(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#bfe6f2');
  grad.addColorStop(0.5, '#dff3d8');
  grad.addColorStop(1, '#cfe8b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawCrop(ctx, rect, crop, stage, ready) {
  const cx = rect.x + rect.w / 2;
  const soilY = rect.y + rect.h - 14;
  if (stage === 0) {
    // Fresh seeds: three dots tucked in the soil.
    ctx.fillStyle = '#5a3a1e';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.arc(cx + dx, soilY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const stemH = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.lineTo(cx, soilY - stemH);
  ctx.stroke();
  // Leaves fan out wider as the plant grows.
  const spread = stage === 1 ? 12 : stage === 2 ? 22 : 30;
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * spread * 0.7, soilY - stemH * 0.7, 16, 7, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) {
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.ellipse(cx, soilY - stemH - 4, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    // Fruit shows while growing and turns bold at maturity.
    ctx.fillStyle = crop.fruit;
    const fruits = stage === 2 ? 2 : 4;
    for (let i = 0; i < fruits; i++) {
      const fx = cx + (i % 2 === 0 ? -14 : 14) - (i < 2 ? 0 : 6);
      const fy = soilY - stemH + 8 + Math.floor(i / 2) * 14;
      ctx.beginPath();
      ctx.arc(fx, fy, stage === 2 ? 5 : 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (ready) {
    // A golden ring says "harvest me" without a word.
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, soilY - 22, 30, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, '✦', cx + 26, soilY - 48, 18, '#e8a800');
  }
}

// ---- beds, top bar, and the season calendar ----

function drawBeds(ctx, world, hoverPlot) {
  for (let bed = 0; bed < 3; bed++) {
    const bedBox = bedRect(bed);
    ctx.fillStyle = '#8a5a2e';
    roundRect(ctx, bedBox.x - 6, bedBox.y - 6, bedBox.w + 12, bedBox.h + 12, 14);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    roundRect(ctx, bedBox.x, bedBox.y, bedBox.w, bedBox.h, 10);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const rect = plotRect(bed, i);
      const plot = world.plots[bed * 8 + i];
      const hovered = hoverPlot && hoverPlot.bed === bed && hoverPlot.index === i;
      ctx.fillStyle = plot.water > 0 ? '#5d3a1a' : '#6f4520';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffd94d' : 'rgba(0,0,0,0.25)';
      ctx.lineWidth = hovered ? 3 : 1;
      ctx.stroke();
      // Soil furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (const fy of [rect.y + 22, rect.y + 44, rect.y + 62]) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 8, fy);
        ctx.lineTo(rect.x + rect.w - 8, fy);
        ctx.stroke();
      }
      if (plot.crop) {
        drawCrop(ctx, rect, CROPS[plot.crop], stageOf(plot, world), isReady(plot, world));
        text(ctx, CROPS[plot.crop].name, rect.x + rect.w / 2, rect.y + 12, 11, '#ffe9c4', 'bold', 'center');
      }
      if (plot.water > 0 && plot.crop) {
        text(ctx, '💧', rect.x + rect.w - 18, rect.y + 14, 14, '#fff');
      }
    }
  }
}

function drawTopBar(ctx, world) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = '#2e5028';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  text(ctx, '🌻 KEBUN EMBER', 20, 30, 26, '#ffe9a8');
  const season = seasonOf(world.day);
  text(ctx, `Tahun ${yearOf(world.day)} · Hari ${world.day} · Musim ${season.name}`, 330, 30, 18, '#ffffff');
  const goalW = 220;
  const goalX = 700;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, goalX, 18, goalW, 22, 11);
  ctx.fill();
  const filled = Math.min(1, world.earnedThisSeason / 150);
  ctx.fillStyle = world.goalReached ? '#ffd94d' : '#7ec850';
  roundRect(ctx, goalX, 18, goalW * filled, 22, 11);
  ctx.fill();
  text(ctx, `Target musim: ${world.earnedThisSeason}/150 koin${world.goalReached ? ' ✓' : ''}`, goalX + goalW / 2, 29, 13, '#ffffff', 'bold', 'center');
  text(ctx, `🪙 ${world.coins} koin`, 1000, 30, 20, '#ffd94d');
  text(ctx, world.weather === 'hujan' ? '🌧 Hujan hari ini' : '☀️ Cerah hari ini', 1140, 30, 15, '#ffffff');
}

function drawCalendar(ctx, world) {
  const cal = LAYOUT.calendar;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, cal.x, cal.y, cal.w, cal.h, 10);
  ctx.fill();
  text(ctx, 'KALENDER MUSIM', cal.x + 12, cal.y + 22, 13, '#2e5028');
  let x = cal.x + 150;
  const totalDays = 20;
  for (let d = 1; d <= totalDays; d++) {
    const season = seasonOf(d);
    const isCurrent = d === world.day;
    const isPast = d < world.day;
    ctx.fillStyle = isCurrent ? season.dark : season.color;
    roundRect(ctx, x, cal.y + 7, cal.cellW, cal.cellH, 6);
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffd94d' : 'rgba(0,0,0,0.2)';
    ctx.lineWidth = isCurrent ? 3 : 1;
    ctx.stroke();
    text(ctx, isPast ? '✓' : `${d}`, x + cal.cellW / 2, cal.y + 22, 13, '#ffffff', 'bold', 'center');
    x += cal.cellW + 3;
  }
  const seasonNow = seasonOf(world.day);
  text(ctx, `★ ${CROPS[seasonNow.bonus].name} ×2`, x + 8, cal.y + 22, 12, '#2e5028');
}

// ---- side panels, the gardener with the watering can, and the frame ----

function drawSeedPanel(ctx, world) {
  const panel = LAYOUT.seedPanel;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.fill();
  text(ctx, '🌱 BENIH', panel.x + 14, panel.y + 18, 15, '#2e5028');
  text(ctx, 'klik kartu: pilih · +: beli', panel.x + 14, panel.y + 36, 10, '#6b7a5e');
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const card = seedCardRect(i);
    const selected = world.tool.kind === TOOLS.SEED && world.tool.crop === id;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4efe2';
    roundRect(ctx, card.x, card.y, card.w, card.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a800' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(card.x + 20, card.y + 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(card.x + 20, card.y + 8, 7, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    const bonus = crop.season === seasonOf(world.day).id;
    text(ctx, crop.name + (bonus ? ' ★' : ''), card.x + 38, card.y + 16, 14, '#2e3a24');
    text(ctx, `×${world.seeds[id]}  ·  ${crop.seedPrice} koin`, card.x + 38, card.y + 36, 11, bonus ? '#b57d12' : '#6b7a5e');
    ctx.fillStyle = '#2e7d32';
    roundRect(ctx, card.x + card.w - 34, card.y + 6, 28, 28, 6);
    ctx.fill();
    text(ctx, '+', card.x + card.w - 20, card.y + 21, 18, '#ffffff', 'bold', 'center');
    text(ctx, `${i + 1}`, card.x + card.w - 8, card.y + 44, 10, '#9aa58c', 'bold', 'center');
  }
  // Tool buttons: the watering can and the harvest glove.
  for (const [key, label, emoji] of [['can', 'Penyiram [W]', '🚿'], ['harvest', 'Panen [H]', '🧺']]) {
    const btn = TOOL_BUTTONS[key];
    const selected = world.tool.kind === (key === 'can' ? TOOLS.CAN : TOOLS.HARVEST);
    ctx.fillStyle = selected ? '#ffe9a8' : '#e8e2d0';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a800' : 'rgba(0,0,0,0.2)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    text(ctx, emoji, btn.x + btn.w / 2, btn.y + 18, 20, '#000', 'bold', 'center');
    text(ctx, label, btn.x + btn.w / 2, btn.y + 42, 10, '#2e3a24', 'bold', 'center');
  }
  for (const [key, label] of [['endDay', '🌙 Akhiri Hari [Spasi]'], ['sellAll', '💰 Jual Panen [J]']]) {
    const btn = ACTION_BUTTONS[key];
    ctx.fillStyle = key === 'endDay' ? '#2e5028' : '#b57d12';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 13, '#ffffff', 'bold', 'center');
  }
}

function drawHarvestPanel(ctx, world) {
  const panel = LAYOUT.harvestPanel;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.fill();
  text(ctx, '🧺 HASIL PANEN', panel.x + 14, panel.y + 18, 15, '#2e5028');
  let y = panel.y + 52;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const value = world.harvest[id] * sellValueFor(crop, world);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(panel.x + 22, y, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, panel.x + 40, y, 14, '#2e3a24');
    text(ctx, `×${world.harvest[id]}`, panel.x + 140, y, 14, '#2e3a24', 'bold');
    text(ctx, value > 0 ? `${value} koin` : '—', panel.x + 190, y, 12, '#6b7a5e');
    y += 34;
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.moveTo(panel.x + 14, y + 4);
  ctx.lineTo(panel.x + panel.w - 14, y + 4);
  ctx.stroke();
  text(ctx, `Total keranjang: ${harvestValue(world)} koin`, panel.x + 14, y + 26, 14, '#2e5028');
  text(ctx, `Dipanen: ${world.harvestedCount}  ·  Ditanam: ${world.plantedCount}`, panel.x + 14, y + 50, 12, '#6b7a5e');
  text(ctx, `Besok: ${world.weatherTomorrow === 'hujan' ? '🌧 Hujan — gratis siram!' : '☀️ Cerah — siapkan penyiram'}`, panel.x + 14, y + 76, 12, '#2e5028');
  text(ctx, 'Bonus musim ini:', panel.x + 14, y + 106, 12, '#2e5028');
  const season = seasonOf(world.day);
  const bonus = CROPS[season.bonus];
  text(ctx, `${bonus.name} matang 1 malam lebih cepat`, panel.x + 14, y + 126, 12, '#6b7a5e');
  text(ctx, `dan terjual 2× lipat (${bonus.sellPrice * 2} koin).`, panel.x + 14, y + 144, 12, '#6b7a5e');
  drawGardener(ctx, world, panel.x + 118, y + 220);
}

function sellValueFor(crop, world) {
  return crop.sellPrice * (crop.season === seasonOf(world.day).id ? 2 : 1);
}

function drawGardener(ctx, world, cx, cy) {
  // The gardener stands at the garden's edge, watering can in hand — the
  // can is the tool the player is holding whenever the can is selected.
  const holdingCan = world.tool.kind === TOOLS.CAN;
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 62, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(cx - 14, cy + 28, 10, 32);
  ctx.fillRect(cx + 4, cy + 28, 10, 32);
  // Body: green apron over a shirt.
  ctx.fillStyle = '#3f7d44';
  roundRect(ctx, cx - 20, cy - 8, 40, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#2e5d33';
  ctx.fillRect(cx - 20, cy + 8, 40, 6);
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(cx, cy - 20, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 28, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 10, cy - 40, 20, 12);
  // Arm + the watering can, tilted when it is the active tool.
  ctx.strokeStyle = '#3f7d44';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx + 14, cy + 2);
  ctx.lineTo(cx + 34, cy + (holdingCan ? 6 : 14));
  ctx.stroke();
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, cx + 28, cy + (holdingCan ? -2 : 6), 26, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#3576b8';
  ctx.fillRect(cx + 50, cy + (holdingCan ? 2 : 10), 12, 4);
  if (holdingCan) {
    // Water drops falling from the spout.
    ctx.fillStyle = '#7fc4f2';
    for (const [dx, dy] of [[58, 16], [62, 26], [56, 36]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  text(ctx, holdingCan ? 'Penyiram di tangan!' : 'Tukang kebun Ember', cx, cy + 82, 12, '#2e5028', 'bold', 'center');
}

function drawBottomBar(ctx, world, flash) {
  const bar = LAYOUT.bottomBar;
  ctx.fillStyle = '#2e5028';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  const hint = '1-6 pilih benih · W penyiram · H panen · B beli benih · P panen semua · J jual · Spasi akhiri hari · Klik petak untuk beraksi';
  text(ctx, hint, 20, bar.y + 18, 13, '#d8e8c8');
  const latest = flash || world.log[0] || '';
  text(ctx, latest, 20, bar.y + 46, 14, '#ffe9a8');
}

export function draw(ctx, world, inputState, flash) {
  drawSky(ctx);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawSeedPanel(ctx, world);
  drawBeds(ctx, world, inputState ? inputState.hoverPlot : null);
  drawHarvestPanel(ctx, world);
  drawBottomBar(ctx, world, flash);
  if (inputState && inputState.hoverPlot && world.tool.kind === TOOLS.CAN) {
    // The can follows the cursor over the beds.
    const p = inputState.hover;
    ctx.fillStyle = '#4a90d9';
    roundRect(ctx, p.x + 14, p.y - 26, 26, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#3576b8';
    ctx.fillRect(p.x + 38, p.y - 22, 12, 4);
  }
}
