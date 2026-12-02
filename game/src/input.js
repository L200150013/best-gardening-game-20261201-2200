// input.js — klik mouse dan tombol keyboard untuk Kebun Ember.
// File ini hanya menerjemahkan posisi klik / tombol menjadi aksi dunia
// (tanam, siram, panen, beli, akhiri hari, jual). Tidak menggambar apa-apa.

import { BED, LAYOUT, KEYS } from './config.js';
import { buySeed, clearWeed, endDay, harvestAll, harvestPlot, plantPlot, refillCan, sellAll, waterPlot } from './world.js';

// Kotak-kotak yang bisa diklik, dihitung dari LAYOUT yang sama dengan render.
export function plotRect(bed, slot) {
  const row = Math.floor(slot / 4);
  const col = slot % 4;
  const bedY = LAYOUT.garden.y + bed * (BED.h + BED.gap);
  return {
    x: LAYOUT.garden.x + BED.padX + col * (BED.plotW + BED.plotGapX),
    y: bedY + BED.padY + row * (BED.plotH + BED.plotGapY),
    w: BED.plotW,
    h: BED.plotH,
  };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function plotIndexAt(px, py) {
  for (let bed = 0; bed < 3; bed++) {
    for (let slot = 0; slot < 8; slot++) {
      if (pointInRect(px, py, plotRect(bed, slot))) return bed * 8 + slot;
    }
  }
  return -1;
}

// Daerah panel kiri: daftar benih (6 baris) dan tombol-tombol.
export function seedRowRect(i) {
  return { x: LAYOUT.seedPanel.x + 10, y: 172 + i * 52, w: 168, h: 46 };
}
export function buyButtonRect(i) {
  return { x: LAYOUT.seedPanel.x + 138, y: 178 + i * 52, w: 34, h: 34 };
}
export function toolButtonRect(kind) {
  // kind: 'water' | 'harvest'
  const x = LAYOUT.seedPanel.x + 10 + (kind === 'harvest' ? 88 : 0);
  return { x, y: 500, w: 80, h: 56 };
}
export function endDayButtonRect() {
  return { x: LAYOUT.seedPanel.x + 10, y: 566, w: 168, h: 44 };
}
export function sellButtonRect() {
  return { x: LAYOUT.seedPanel.x + 10, y: 618, w: 168, h: 44 };
}
export function pondRect() {
  // Kolam di panel kanan bawah, tempat mengisi penyiram.
  return { x: LAYOUT.harvestPanel.x + 14, y: 668, w: 226, h: 56 };
}
export function finaleButtonRect() {
  // Sama dengan tombol yang digambar drawFinale: panel di y 170, tombol di +306.
  return { x: 1280 / 2 - 170, y: 476, w: 340, h: 52 };
}

// ---- Routing klik dan tombol ----

export function handleClick(world, px, py) {
  // Layar finale menelan klik dulu: tombol lanjut menutupnya.
  if (world.finale && pointInRect(px, py, finaleButtonRect())) {
    world.finale = false;
    world.message = 'Musim berikutnya dimulai! Tanam lagi dari awal musim.';
    return 'finale-next';
  }
  // Kolam: isi ulang penyiram.
  if (pointInRect(px, py, pondRect())) {
    refillCan(world);
    return 'pond';
  }
  // Daftar benih ditangani handleSeedClick (dipanggil lebih dulu dari main.js).
  // Petak kebun: aksi tergantung alat yang dipegang.
  const index = plotIndexAt(px, py);
  if (index >= 0) {
    const plot = world.plots[index];
    if (plot.weed) {
      clearWeed(world, index);
      return 'weed';
    }
    if (world.tool === 'harvest') {
      harvestPlot(world, index);
      return 'harvest';
    }
    if (world.tool === 'water') {
      if (plot.crop) {
        waterPlot(world, index);
        return 'water';
      }
      plantPlot(world, index);
      return 'plant';
    }
    if (plot.crop) {
      if (world.tool === null) plantPlot(world, index);
      return 'plant';
    }
    return 'plot';
  }
  return 'none';
}

// Dipanggil dari loop utama dengan daftar benih agar klik + tahu harganya.
export function handleSeedClick(world, px, py, crops) {
  for (let i = 0; i < crops.length; i++) {
    if (pointInRect(px, py, buyButtonRect(i))) {
      buySeed(world, crops[i].id);
      return true;
    }
    if (pointInRect(px, py, seedRowRect(i))) {
      world.selectedSeed = crops[i].id;
      world.message = `${crops[i].name} dipilih — klik petak kosong untuk menanam.`;
      return true;
    }
  }
  return false;
}

export function handleToolClick(world, px, py) {
  if (pointInRect(px, py, toolButtonRect('water'))) {
    world.tool = 'water';
    world.message = 'Penyiram di tangan — klik petak bertanaman untuk menyiram.';
    return true;
  }
  if (pointInRect(px, py, toolButtonRect('harvest'))) {
    world.tool = 'harvest';
    world.message = 'Keranjang panen di tangan — klik tanaman matang untuk memanen.';
    return true;
  }
  if (pointInRect(px, py, endDayButtonRect())) {
    endDay(world);
    return true;
  }
  if (pointInRect(px, py, sellButtonRect())) {
    sellAll(world);
    return true;
  }
  return false;
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '6') {
    const crops = ['wortel', 'selada', 'tomat', 'stroberi', 'jagung', 'labu'];
    world.selectedSeed = crops[Number(k) - 1];
    world.message = 'Benih dipilih — klik petak kosong untuk menanam.';
    return true;
  }
  if (k === KEYS.water) {
    world.tool = 'water';
    world.message = 'Penyiram di tangan.';
    return true;
  }
  if (k === KEYS.harvest) {
    world.tool = 'harvest';
    world.message = 'Keranjang panen di tangan.';
    return true;
  }
  if (k === KEYS.endDay || key === ' ') {
    endDay(world);
    return true;
  }
  if (k === KEYS.sell) {
    sellAll(world);
    return true;
  }
  if (k === 'p') {
    harvestAll(world);
    return true;
  }
  return false;
}
