// world.js — the garden itself: plots, seasons, water, coins. No DOM here,
// no canvas, no sound: pure state plus the rules that change it, so the same
// file can be driven by the browser game, by a screenshot scene, and by a
// Node test that plays a whole plant-water-harvest cycle.

import {
  BEDS, CROPS, CROP_ORDER, DAYS_PER_SEASON, PLOTS_PER_BED,
  RAIN_CHANCE, SEASONS, SEASON_GOAL_COINS, START_COINS, START_SEEDS,
} from './config.js';
import { chance, makeRandom } from './random.js';

export const TOOLS = { SEED: 'seed', CAN: 'can', HARVEST: 'harvest' };

export function seasonOf(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

export function nightsToRipen(crop, day) {
  // The season's favourite ripens one watered night sooner.
  return crop.growth + (crop.season === seasonOf(day).id ? 0 : 1);
}

export function sellValue(crop, day) {
  // The season's favourite sells for double while its season lasts.
  return crop.sellPrice * (crop.season === seasonOf(day).id ? 2 : 1);
}

export function createWorld(seed = 20261202) {
  const plots = [];
  for (let bed = 0; bed < BEDS; bed++) {
    for (let i = 0; i < PLOTS_PER_BED; i++) {
      plots.push({ bed, index: i, crop: null, progress: 0, water: 0, dryNights: 0 });
    }
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = START_SEEDS;
    harvest[id] = 0;
  }
  return {
    seed,
    rng: makeRandom(seed),
    day: 1,
    coins: START_COINS,
    earnedThisSeason: 0,
    totalEarned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    plots,
    seeds,
    harvest,
    tool: { kind: TOOLS.SEED, crop: 'selada' },
    weather: 'cerah',
    weatherTomorrow: 'cerah',
    log: ['Selamat datang di Kebun Ember — pilih benih, tanam, siram, panen!'],
    goalReached: false,
  };
}

function say(world, text) {
  world.log.unshift(text);
  if (world.log.length > 4) world.log.length = 4;
}

export function plotAt(world, bed, index) {
  return world.plots[bed * PLOTS_PER_BED + index];
}

export function stageOf(plot, world) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const need = nightsToRipen(crop, world.day);
  if (plot.progress >= need) return 3;
  if (plot.progress >= Math.ceil(need * 0.66)) return 2;
  if (plot.progress >= 1) return 1;
  return 0;
}

export function isReady(plot, world) {
  return plot.crop !== null && stageOf(plot, world) === 3;
}

export function plantPlot(world, bed, index) {
  const plot = plotAt(world, bed, index);
  const cropId = world.tool.crop;
  if (world.tool.kind !== TOOLS.SEED) return { ok: false, why: 'pilih benih dulu' };
  if (plot.crop) return { ok: false, why: 'petak sudah ditanami' };
  if (world.seeds[cropId] <= 0) return { ok: false, why: `benih ${CROPS[cropId].name} habis — beli dulu` };
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.water = 0;
  plot.dryNights = 0;
  world.plantedCount += 1;
  say(world, `Menanam ${CROPS[cropId].name} di bedeng ${bed + 1}.`);
  return { ok: true };
}

// ---- water, harvest, and the seed shop ----

export function waterPlot(world, bed, index) {
  const plot = plotAt(world, bed, index);
  if (world.tool.kind !== TOOLS.CAN) return { ok: false, why: 'pegang penyiram dulu' };
  if (!plot.crop) return { ok: false, why: 'tidak ada tanaman untuk disiram' };
  if (plot.water > 0) return { ok: false, why: 'tanah ini masih basah' };
  plot.water = 1;
  say(world, `Menyiram ${CROPS[plot.crop].name} — tanah basah untuk malam ini.`);
  return { ok: true };
}

export function harvestPlot(world, bed, index) {
  const plot = plotAt(world, bed, index);
  if (world.tool.kind !== TOOLS.HARVEST) return { ok: false, why: 'pilih alat panen dulu' };
  if (!plot.crop) return { ok: false, why: 'petak ini kosong' };
  if (!isReady(plot, world)) return { ok: false, why: `${CROPS[plot.crop].name} belum matang` };
  const crop = CROPS[plot.crop];
  world.harvest[plot.crop] += 1;
  world.harvestedCount += 1;
  say(world, `Panen ${crop.name}! Masuk keranjang hasil panen.`);
  plot.crop = null;
  plot.progress = 0;
  plot.water = 0;
  plot.dryNights = 0;
  return { ok: true };
}

export function harvestAllReady(world) {
  let count = 0;
  for (const plot of world.plots) {
    if (plot.crop && isReady(plot, world)) {
      world.harvest[plot.crop] += 1;
      world.harvestedCount += 1;
      plot.crop = null;
      plot.progress = 0;
      plot.water = 0;
      plot.dryNights = 0;
      count += 1;
    }
  }
  if (count > 0) say(world, `Panen semua: ${count} tanaman masuk keranjang.`);
  return count;
}

export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedPrice) {
    return { ok: false, why: `koin tidak cukup untuk benih ${crop.name}` };
  }
  world.coins -= crop.seedPrice;
  world.seeds[cropId] += 1;
  say(world, `Membeli benih ${crop.name} (${crop.seedPrice} koin).`);
  return { ok: true };
}

export function harvestValue(world) {
  let total = 0;
  for (const id of CROP_ORDER) total += world.harvest[id] * sellValue(CROPS[id], world.day);
  return total;
}

export function sellHarvest(world) {
  const value = harvestValue(world);
  if (value <= 0) return { ok: false, why: 'keranjang panen masih kosong' };
  for (const id of CROP_ORDER) world.harvest[id] = 0;
  world.coins += value;
  world.totalEarned += value;
  world.earnedThisSeason += value;
  if (world.earnedThisSeason >= SEASON_GOAL_COINS) world.goalReached = true;
  say(world, `Menjual semua panen: +${value} koin!`);
  return { ok: true, value };
}

// ---- the night: growth, weather, and the turning season ----

export function rollWeather(world) {
  world.weatherTomorrow = chance(world.rng, RAIN_CHANCE) ? 'hujan' : 'cerah';
}

export function endDay(world) {
  const seasonBefore = seasonOf(world.day);
  const raining = world.weather === 'hujan';
  let grew = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (raining) plot.water = 1;
    if (plot.water > 0) {
      plot.progress += 1;
      plot.water = 0;
      plot.dryNights = 0;
      grew += 1;
    } else {
      plot.dryNights += 1;
      thirsty += 1;
    }
  }
  world.day += 1;
  world.weather = world.weatherTomorrow;
  rollWeather(world);
  const seasonNow = seasonOf(world.day);
  if (seasonNow.id !== seasonBefore.id) {
    world.earnedThisSeason = 0;
    world.goalReached = false;
    say(world, `Musim ${seasonNow.name} tiba! Bonus musim: ${CROPS[seasonNow.bonus].name} panen ganda.`);
  }
  if (raining) say(world, 'Hujan semalam membasahi semua bedeng — gratis!');
  else if (grew > 0) say(world, `Malam berlalu: ${grew} tanaman tumbuh.`);
  if (thirsty > 0) say(world, `${thirsty} tanaman kehausan — siram sebelum malam.`);
  return { grew, thirsty, raining, seasonChanged: seasonNow.id !== seasonBefore.id };
}

export function selectTool(world, kind, cropId) {
  if (kind === TOOLS.SEED && cropId) world.tool = { kind, crop: cropId };
  else world.tool = { kind, crop: world.tool.crop };
}

export function actOnPlot(world, bed, index) {
  if (world.tool.kind === TOOLS.SEED) return plantPlot(world, bed, index);
  if (world.tool.kind === TOOLS.CAN) return waterPlot(world, bed, index);
  return harvestPlot(world, bed, index);
}
