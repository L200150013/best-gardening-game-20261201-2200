// render.js — menggambar Kebun Ember di canvas 1280x800.
// Satu-satunya file yang menyentuh canvas. Semua angka posisi berasal dari
// LAYOUT di config.js; semua isi (tanaman, koin, hari) berasal dari world.

import { BED, CANVAS_H, CANVAS_W, COLORS, CROPS, LAYOUT, cropById, seasonOfDay, seasonDayIndex } from './config.js';
import { growthStage, isMature, plantedCount, targetProgress } from './world.js';

// ---- Helper gambar ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// ---- Gambar utama ----
export function drawGame(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  // Langit: warna lembut mengikuti musim.
  ctx.fillStyle = seasonOfDay(world.day).sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawSeedPanel(ctx, world);
  drawGarden(ctx, world);
  drawHarvestPanel(ctx, world);
  drawBottomBar(ctx, world);
  if (world.finale) drawFinale(ctx, world);
}

function drawTopBar(ctx, world) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = COLORS.topBar;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  circle(ctx, 34, 31, 15, COLORS.gold);
  text(ctx, '☀', 34, 32, 16, '#7a4d00', '700', 'center');
  text(ctx, 'KEBUN EMBER', 58, 32, 30, COLORS.topBarText, '800');
  const season = seasonOfDay(world.day);
  text(ctx, `Tahun 1 · Hari ${world.day} · ${season.name}`, 640, 32, 20, '#ffffff', '700', 'center');
  const prog = targetProgress(world);
  const barX = 820, barY = 20, barW = 190, barH = 24;
  rr(ctx, barX, barY, barW, barH, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fill();
  const fillW = Math.min(1, prog.got / prog.need) * barW;
  rr(ctx, barX, barY, Math.max(24, fillW), barH, 12);
  ctx.fillStyle = prog.done ? COLORS.gold : '#7dc383';
  ctx.fill();
  text(ctx, `Target musim: ${prog.got}/${prog.need} koin${prog.done ? ' ✓' : ''}`, barX + barW / 2, barY + 12, 14, '#ffffff', '700', 'center');
  text(ctx, `🪙 ${world.coins} koin`, 1030, 32, 20, COLORS.gold, '800');
  text(ctx, world.weatherToday === 'hujan' ? '🌧 Hujan' : '☀ Cerah', 1272, 32, 16, '#ffffff', '600', 'right');
}

function drawCalendar(ctx, world) {
  const c = LAYOUT.calendar;
  rr(ctx, c.x, c.y, c.w, c.h, 8);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, 'KALENDER MUSIM', c.x + 14, c.y + 20, 14, COLORS.ink, '800');
  const cellW = 46, cellH = 28, startX = c.x + 150, y = c.y + 6;
  for (let d = 1; d <= 20; d++) {
    const s = seasonOfDay(d);
    const x = startX + (d - 1) * (cellW + 4);
    rr(ctx, x, y, cellW, cellH, 6);
    ctx.fillStyle = s.tint;
    ctx.fill();
    if (d === world.day) {
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, d < world.day ? '✓' : String(d), x + cellW / 2, y + 14, 14, d < world.day ? '#ffffff' : COLORS.ink, '700', 'center');
  }
  const bonus = cropById(seasonOfDay(world.day).bonus);
  text(ctx, `★ ${bonus.name} ×2`, startX + 20 * (cellW + 4) + 8, c.y + 20, 14, COLORS.ink, '700');
}

// ---- Kebun: 3 bed, tanaman, tukang kebun ----
import { plotRect } from './input.js';

function drawGarden(ctx, world) {
  const g = LAYOUT.garden;
  for (let bed = 0; bed < 3; bed++) {
    const y = g.y + bed * (BED.h + BED.gap);
    rr(ctx, g.x, y, BED.w, BED.h, 14);
    ctx.fillStyle = COLORS.bedWood;
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(g.x, y + BED.h - 10, BED.w, 10);
    for (let slot = 0; slot < 8; slot++) {
      const r = plotRect(bed, slot);
      const plot = world.plots[bed * 8 + slot];
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fillStyle = plot.watered ? COLORS.soilWet : COLORS.soilDry;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Garis-garis tanah.
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + r.h - 16);
      ctx.lineTo(r.x + r.w - 12, r.y + r.h - 16);
      ctx.moveTo(r.x + 12, r.y + r.h - 28);
      ctx.lineTo(r.x + r.w - 12, r.y + r.h - 28);
      ctx.stroke();
      drawPlant(ctx, world, plot, r);
      if (plot.watered) text(ctx, '💧', r.x + r.w - 16, r.y + 14, 15, '#ffffff', '700', 'center');
      if (plot.weed) {
        text(ctx, '🌿', r.x + 18, r.y + 16, 18, '#ffffff', '700', 'center');
        text(ctx, '!', r.x + r.w - 14, r.y + r.h - 14, 16, '#ffd23e', '800', 'center');
      }
    }
  }
}

function drawPlant(ctx, world, plot, r) {
  if (!plot.crop) {
    // Petak kosong: tiga titik benih samar.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + dx, r.y + r.h / 2 + 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const crop = cropById(plot.crop);
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 12;
  const stage = growthStage(world, plot);
  const mature = stage === 3;

  // Cincin emas TEBAL di sekeliling petak tanaman matang (polish v2).
  if (mature) {
    rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 5;
    ctx.stroke();
    text(ctx, '✦', r.x + r.w - 18, r.y + 16, 16, COLORS.gold, '800', 'center');
  }

  if (stage === 0) {
    // Benih: tiga titik hijau kecil.
    ctx.fillStyle = crop.leaf;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, crop.name, cx, r.y + 14, 12, '#ffffff', '700', 'center');
    return;
  }

  // Batang + daun (tumbuh membesar per tahap).
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - h);
  ctx.stroke();
  leaf(ctx, cx - 8, baseY - h * 0.55, 18, -0.7, crop.leaf);
  leaf(ctx, cx + 8, baseY - h * 0.7, 18, 0.7, crop.leaf);
  if (stage >= 2) {
    leaf(ctx, cx - 10, baseY - h * 0.85, 16, -1.1, crop.leaf);
    leaf(ctx, cx + 10, baseY - h * 0.9, 16, 1.1, crop.leaf);
  }
  text(ctx, crop.name, cx, r.y + 14, 12, '#ffffff', '700', 'center');

  if (mature) {
    // Buah BESAR dan kontras (polish v2): tiga buah dengan pinggir putih.
    const fruitR = 13;
    for (const [dx, dy] of [[-26, -h - 4], [0, -h - 12], [26, -h - 4]]) {
      circle(ctx, cx + dx, baseY + dy, fruitR + 2, '#ffffff');
      circle(ctx, cx + dx, baseY + dy, fruitR, crop.fruit);
      circle(ctx, cx + dx - 4, baseY + dy - 4, 4, 'rgba(255,255,255,0.55)');
    }
  } else if (stage === 2) {
    // Kuncup kecil sebelum matang.
    circle(ctx, cx, baseY - h - 6, 6, crop.fruit);
  }
}

function drawGardener(ctx, world, x, y) {
  // Tukang kebun Ember: topi jerami, baju hijau, penyiram biru di tangan.
  circle(ctx, x, y + 108, 26, '#8a5a2b'); // tanah pijakan
  ctx.fillStyle = '#3f7d33';
  rr(ctx, x - 22, y + 42, 44, 62, 10);
  ctx.fill();
  circle(ctx, x, y + 26, 17, '#f2c89b'); // kepala
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(x - 24, y + 8, 48, 8); // topi
  ctx.fillRect(x - 12, y - 6, 24, 14);
  // Penyiram biru di tangan kanan.
  ctx.fillStyle = '#3a86d8';
  rr(ctx, x + 18, y + 58, 30, 18, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a86d8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 46, y + 64);
  ctx.lineTo(x + 62, y + 52);
  ctx.stroke();
  if (world.tool === 'water') {
    // Tetesan air saat penyiram aktif.
    ctx.fillStyle = '#5aa9e6';
    for (const [dx, dy] of [[66, 60], [72, 70], [62, 78]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---- Panel kiri (benih + alat), panel kanan (panen + kolam), bawah, finale ----

function drawSeedPanel(ctx, world) {
  const p = LAYOUT.seedPanel;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, '🌱 BENIH', p.x + 12, p.y + 22, 16, COLORS.ink, '800');
  text(ctx, 'klik kartu: pilih · +: beli', p.x + 12, p.y + 42, 11, COLORS.muted, '600');
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    const y = 172 + i * 52;
    const selected = world.selectedSeed === c.id;
    rr(ctx, p.x + 10, y, 168, 46, 8);
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.gold : '#ddd6b8';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    circle(ctx, p.x + 28, y + 23, 10, c.fruit);
    text(ctx, c.name + (seasonOfDay(world.day).bonus === c.id ? ' ★' : ''), p.x + 46, y + 16, 15, COLORS.ink, '700');
    text(ctx, `×${world.seeds[c.id]} · ${c.seed} koin`, p.x + 46, y + 33, 12, COLORS.muted, '600');
    rr(ctx, p.x + 138, y + 6, 34, 34, 8);
    ctx.fillStyle = '#3f7d33';
    ctx.fill();
    text(ctx, '+', p.x + 155, y + 24, 20, '#ffffff', '800', 'center');
  }
  // Tombol alat.
  const tools = [
    { kind: 'water', label: '💧 Penyiram [W]', active: world.tool === 'water', can: `${world.can}/${6}` },
    { kind: 'harvest', label: '🧺 Panen [H]', active: world.tool === 'harvest', can: '' },
  ];
  for (let i = 0; i < tools.length; i++) {
    const t = tools[i];
    const x = p.x + 10 + i * 88;
    rr(ctx, x, 500, 80, 56, 8);
    ctx.fillStyle = t.active ? '#ffe9a8' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = t.active ? COLORS.gold : '#ddd6b8';
    ctx.lineWidth = t.active ? 3 : 1;
    ctx.stroke();
    text(ctx, t.label, x + 40, 518, 12, COLORS.ink, '700', 'center');
    if (t.can) text(ctx, t.can, x + 40, 540, 12, COLORS.muted, '700', 'center');
  }
  rr(ctx, p.x + 10, 566, 168, 44, 8);
  ctx.fillStyle = '#1e4d1f';
  ctx.fill();
  text(ctx, '🌙 Akhiri Hari [Spasi]', p.x + 94, 588, 14, '#ffffff', '700', 'center');
  rr(ctx, p.x + 10, 618, 168, 44, 8);
  ctx.fillStyle = '#c98a1b';
  ctx.fill();
  text(ctx, '🪙 Jual Panen [J]', p.x + 94, 640, 14, '#ffffff', '700', 'center');
}

function drawHarvestPanel(ctx, world) {
  const p = LAYOUT.harvestPanel;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, '🧺 HASIL PANEN', p.x + 12, p.y + 22, 16, COLORS.ink, '800');
  let y = 56;
  let totalValue = 0;
  for (const c of CROPS) {
    const n = world.harvest[c.id];
    const price = c.sell * (seasonOfDay(world.day).bonus === c.id ? 2 : 1);
    totalValue += n * price;
    circle(ctx, p.x + 24, p.y + y, 9, c.fruit);
    text(ctx, c.name, p.x + 42, p.y + y, 15, COLORS.ink, '700');
    text(ctx, `×${n}`, p.x + 150, p.y + y, 15, COLORS.ink, '700', 'center');
    text(ctx, n > 0 ? `${n * price} koin` : '—', p.x + 226, p.y + y, 13, COLORS.muted, '600', 'right');
    y += 30;
  }
  ctx.strokeStyle = '#ddd6b8';
  ctx.beginPath();
  ctx.moveTo(p.x + 12, p.y + y + 6);
  ctx.lineTo(p.x + p.w - 12, p.y + y + 6);
  ctx.stroke();
  text(ctx, `Total keranjang: ${totalValue} koin`, p.x + 12, p.y + y + 26, 14, COLORS.ink, '700');
  text(ctx, `Dipanen: ${world.harvestedTotal} · Ditanam: ${world.plantedTotal}`, p.x + 12, p.y + y + 48, 13, COLORS.muted, '600');
  text(ctx, world.weatherTomorrow === 'hujan' ? 'Besok: 🌧 Hujan — gratis siram!' : 'Besok: ☀ Cerah — siapkan penyiram', p.x + 12, p.y + y + 70, 13, COLORS.muted, '600');
  const bonus = cropById(seasonOfDay(world.day).bonus);
  text(ctx, 'Bonus musim ini:', p.x + 12, p.y + y + 96, 13, COLORS.ink, '700');
  text(ctx, `${bonus.name} matang 1 malam lebih cepat`, p.x + 12, p.y + y + 114, 12, COLORS.muted, '600');
  text(ctx, `dan terjual 2x lipat (${bonus.sell * 2} koin).`, p.x + 12, p.y + y + 130, 12, COLORS.muted, '600');
  // Tukang kebun + kolam (kolam di bawah tukang kebun, tidak menimpanya).
  drawGardener(ctx, world, p.x + 62, p.y + 392);
  text(ctx, world.tool === 'water' ? 'Penyiram di tangan!' : 'Tukang kebun Ember', p.x + 127, p.y + 532, 13, COLORS.ink, '700', 'center');
  rr(ctx, p.x + 14, 668, 226, 56, 10);
  ctx.fillStyle = '#7cc0e8';
  ctx.fill();
  ctx.fillStyle = '#3a86d8';
  ctx.fillRect(p.x + 14, 668 + 36, 226, 20);
  text(ctx, '💧 Kolam — klik untuk isi ulang', p.x + 127, 668 + 17, 13, '#ffffff', '700', 'center');
  text(ctx, `Penyiram: ${world.can}/6 siraman`, p.x + 127, 668 + 44, 12, '#ffffff', '600', 'center');
}

function drawBottomBar(ctx, world) {
  const b = LAYOUT.bottomBar;
  ctx.fillStyle = COLORS.topBar;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, '1-6 pilih benih · W penyiram · H panen · B beli benih · P panen semua · J jual · Spasi akhiri hari · Klik petak untuk beraksi', 16, b.y + 16, 14, '#ffffff', '600');
  text(ctx, world.message, 16, b.y + 38, 14, '#ffe9a8', '700');
}

function drawFinale(ctx, world) {
  // Layar finale akhir musim (perbaikan v2): panel besar di atas kebun yang
  // diredupkan — target tercapai, total panen, tombol musim berikutnya.
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const px = 360, py = 170, pw = 560, ph = 400;
  rr(ctx, px, py, pw, ph, 18);
  ctx.fillStyle = '#fdf6d8';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.stroke();
  text(ctx, '🌻 PANEN RAYA! 🌻', 640, py + 46, 34, '#1e4d1f', '800', 'center');
  const prog = targetProgress(world);
  text(ctx, `Target tercapai ✓ ${prog.got}/${prog.need} koin`, 640, py + 104, 24, '#b97d0e', '800', 'center');
  ctx.strokeStyle = '#ddd6b8';
  ctx.beginPath();
  ctx.moveTo(px + 40, py + 140);
  ctx.lineTo(px + pw - 40, py + 140);
  ctx.stroke();
  text(ctx, `Total panen musim ini: ${world.harvestedTotal} hasil`, 640, py + 176, 20, COLORS.ink, '700', 'center');
  text(ctx, `Koin dari penjualan: ${world.soldTotal} koin`, 640, py + 210, 20, COLORS.ink, '700', 'center');
  let best = null, bestN = 0;
  for (const c of CROPS) {
    if (world.harvest[c.id] > bestN) { best = c; bestN = world.harvest[c.id]; }
  }
  if (best) text(ctx, `Panen terbanyak: ${best.name} ×${bestN}`, 640, py + 244, 20, COLORS.ink, '700', 'center');
  text(ctx, `Musim berikutnya: ${seasonOfDay(Math.min(20, world.day + 5)).name}`, 640, py + 278, 18, COLORS.muted, '600', 'center');
  rr(ctx, 640 - 170, py + 306, 340, 52, 12);
  ctx.fillStyle = '#1e4d1f';
  ctx.fill();
  text(ctx, '▶ Lanjut ke Musim Berikutnya', 640, py + 332, 18, '#ffffff', '800', 'center');
  text(ctx, '[Spasi]', 640, py + 372, 13, COLORS.muted, '600', 'center');
}
