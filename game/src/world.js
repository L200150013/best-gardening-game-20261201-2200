// world.js — aturan main Kebun Ember, tanpa gambar dan tanpa input.
// Semua perubahan state permainan terjadi lewat fungsi-fungsi di sini,
// supaya selftest bisa menjalankan satu siklus penuh tanpa browser.

import { CROPS, cropById, seasonOfDay } from './config.js';
import { makeRng } from './random.js';

export const BED_COUNT = 3;
export const PLOTS_PER_BED = 8;
export const TOTAL_PLOTS = BED_COUNT * PLOTS_PER_BED; // 24
export const SEASON_TARGET = 150; // koin yang harus diraih tiap musim
export const CAN_POURS = 6; // siraman per isi penyiram

export function emptyPlot() {
  return { crop: null, age: 0, watered: false, weed: false };
}

export function newWorld(seedText) {
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) {
    seeds[c.id] = 4;
    harvest[c.id] = 0;
  }
  return {
    seedText,
    day: 1,
    coins: 40,
    seeds,
    harvest,
    plots: Array.from({ length: TOTAL_PLOTS }, () => emptyPlot()),
    can: CAN_POURS,
    tool: 'water', // 'water' | 'harvest' | null
    selectedSeed: 'selada',
    weatherToday: 'cerah', // 'cerah' | 'hujan'
    weatherTomorrow: 'cerah',
    seasonCoins: 0,
    harvestedTotal: 0,
    plantedTotal: 0,
    soldTotal: 0,
    message: 'Selamat datang di Kebun Ember! Pilih benih, lalu klik petak.',
    finale: false,
  };
}

export function plotAt(world, bed, slot) {
  return world.plots[bed * PLOTS_PER_BED + slot];
}

export function isBonusCrop(world, cropId) {
  return seasonOfDay(world.day).bonus === cropId;
}

export function growthNeeded(world, crop) {
  // Tanaman bonus musim matang 1 malam lebih cepat.
  return isBonusCrop(world, crop.id) ? Math.max(1, crop.days - 1) : crop.days;
}

export function isMature(world, plot) {
  if (!plot.crop) return false;
  return plot.age >= growthNeeded(world, cropById(plot.crop));
}

export function growthStage(world, plot) {
  // 0 benih, 1 kecambah, 2 tumbuh, 3 matang.
  if (!plot.crop) return -1;
  if (isMature(world, plot)) return 3;
  const need = growthNeeded(world, cropById(plot.crop));
  if (plot.age === 0) return 0;
  return plot.age / need < 0.5 ? 1 : 2;
}

export function plantPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) return false;
  const crop = cropById(world.selectedSeed);
  if (!crop || world.seeds[crop.id] <= 0) {
    world.message = 'Benih habis — beli dulu dengan tombol +.';
    return false;
  }
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.age = 0;
  plot.watered = false;
  plot.weed = false;
  world.plantedTotal += 1;
  world.message = `${crop.name} ditanam. Siram supaya tumbuh malam ini!`;
  return true;
}

export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) return false;
  if (plot.watered) {
    world.message = 'Petak ini sudah disiram hari ini.';
    return false;
  }
  if (world.can <= 0) {
    world.message = 'Penyiram kosong — klik kolam untuk mengisi ulang!';
    return false;
  }
  world.can -= 1;
  plot.watered = true;
  world.message = 'Disiram! Tanaman tumbuh semalaman.';
  return true;
}

export function clearWeed(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  world.message = 'Gulma dicabut. Petak bersih lagi.';
  return true;
}

export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !isMature(world, plot)) return false;
  const crop = cropById(plot.crop);
  world.harvest[crop.id] += 1;
  world.harvestedTotal += 1;
  world.plots[index] = emptyPlot();
  world.message = `${crop.name} dipanen! Jual dengan tombol Jual Panen [J].`;
  return true;
}

export function harvestAll(world) {
  let n = 0;
  for (let i = 0; i < world.plots.length; i++) {
    if (harvestPlot(world, i)) n += 1;
  }
  if (n === 0) world.message = 'Belum ada tanaman yang matang.';
  return n;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (world.coins < crop.seed) {
    world.message = 'Koin tidak cukup untuk membeli benih ini.';
    return false;
  }
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  world.message = `Beli 1 benih ${crop.name} (${crop.seed} koin).`;
  return true;
}

export function refillCan(world) {
  if (world.can >= CAN_POURS) {
    world.message = 'Penyiram masih penuh.';
    return false;
  }
  world.can = CAN_POURS;
  world.message = 'Penyiram diisi penuh di kolam!';
  return true;
}

export function sellPrice(world, crop) {
  return isBonusCrop(world, crop.id) ? crop.sell * 2 : crop.sell;
}

export function sellAll(world) {
  let earned = 0;
  let count = 0;
  for (const c of CROPS) {
    const n = world.harvest[c.id];
    if (n > 0) {
      earned += n * sellPrice(world, c);
      count += n;
      world.harvest[c.id] = 0;
    }
  }
  if (count === 0) {
    world.message = 'Tidak ada panen untuk dijual.';
    return 0;
  }
  world.coins += earned;
  world.seasonCoins += earned;
  world.soldTotal += earned;
  world.message = `Terjual ${count} panen, +${earned} koin!`;
  if (world.seasonCoins >= SEASON_TARGET && !world.finale) {
    world.finale = true;
    world.message = 'Target musim tercapai! Panen raya!';
  }
  return earned;
}

// ---- Pergantian hari: tumbuh, hujan, gulma, musim ----

export function endDay(world) {
  const rng = makeRng(`${world.seedText}:day${world.day}`);
  const raining = world.weatherTomorrow === 'hujan';

  for (const plot of world.plots) {
    if (!plot.crop) {
      // Petak kosong kadang ditumbuhi gulma semalaman.
      if (!raining && rng() < 0.12) plot.weed = true;
      continue;
    }
    if (plot.weed) continue; // Gulma menahan pertumbuhan.
    const wet = plot.watered || raining;
    if (wet) {
      const crop = cropById(plot.crop);
      plot.age += isBonusCrop(world, crop.id) ? 2 : 1;
      if (plot.age > growthNeeded(world, crop)) plot.age = growthNeeded(world, crop);
    } else if (rng() < 0.25) {
      plot.weed = true; // Kekeringan mengundang gulma.
    }
    plot.watered = false;
  }

  world.day = Math.min(20, world.day + 1);
  world.weatherToday = raining ? 'hujan' : 'cerah';
  // Cuaca besok: 25% hujan, dari benih hari yang baru.
  const weatherRng = makeRng(`${world.seedText}:weather${world.day}`);
  world.weatherTomorrow = weatherRng() < 0.25 ? 'hujan' : 'cerah';
  world.can = CAN_POURS; // Penyiram terisi lagi setiap pagi.

  if (world.day > 20) world.day = 20;
  const seasonChanged = world.day === 6 || world.day === 11 || world.day === 16;
  if (seasonChanged) {
    world.seasonCoins = 0;
    world.finale = false;
    world.message = `Musim baru: ${seasonOfDay(world.day).name}! Target ${SEASON_TARGET} koin.`;
  } else if (raining) {
    world.message = 'Hujan semalam — semua petak tersiram gratis!';
  } else {
    world.message = `Hari ${world.day}. Siram tanaman sebelum malam tiba.`;
  }
  return world.day;
}

export function plantedCount(world) {
  return world.plots.filter((p) => p.crop).length;
}

export function matureCount(world) {
  return world.plots.filter((p) => isMature(world, p)).length;
}

export function targetProgress(world) {
  return { got: world.seasonCoins, need: SEASON_TARGET, done: world.seasonCoins >= SEASON_TARGET };
}
