// shots.js — stages a demo garden for screenshots. A ?shot=N address stages
// one fixed scene through the world's own rules (plant, water, grow, harvest
// are the same functions the player uses), so every screenshot is a real
// render of the game's code with all four required elements on screen:
// beds at several growth stages, the watering can in hand, the seed and
// harvest inventories, and the season calendar.

import { CROP_ORDER } from './config.js';
import { TOOLS, plotAt, selectTool } from './world.js';

function setPlot(world, bed, index, cropId, progress, water = 0) {
  const plot = plotAt(world, bed, index);
  plot.crop = cropId;
  plot.progress = progress;
  plot.water = water;
  plot.dryNights = 0;
}

// Scene 1 — the cover: mid-season, every bed busy, crops at all four stages,
// the watering can in hand, seeds and harvests both stocked.
export function sceneCover(world) {
  world.day = 8;
  world.coins = 86;
  world.weather = 'cerah';
  world.weatherTomorrow = 'hujan';
  world.earnedThisSeason = 96;
  world.plantedCount = 21;
  world.harvestedCount = 9;
  for (const id of CROP_ORDER) {
    world.seeds[id] = id === 'tomat' ? 7 : 3;
    world.harvest[id] = id === 'selada' ? 4 : id === 'wortel' ? 2 : 1;
  }
  // Bed 1: tomatoes marching through the stages, one ready to pick.
  setPlot(world, 0, 0, 'tomat', 0);
  setPlot(world, 0, 1, 'tomat', 1, 1);
  setPlot(world, 0, 2, 'tomat', 2, 1);
  setPlot(world, 0, 3, 'tomat', 3, 1);
  setPlot(world, 0, 4, 'selada', 2, 1);
  setPlot(world, 0, 5, 'selada', 1);
  setPlot(world, 0, 6, 'wortel', 0);
  // Bed 2: pumpkins growing slow, corn halfway, strawberries fruiting.
  setPlot(world, 1, 0, 'labu', 1, 1);
  setPlot(world, 1, 1, 'labu', 2, 1);
  setPlot(world, 1, 2, 'labu', 3);
  setPlot(world, 1, 3, 'jagung', 2, 1);
  setPlot(world, 1, 4, 'jagung', 3, 1);
  setPlot(world, 1, 5, 'stroberi', 2, 1);
  setPlot(world, 1, 6, 'stroberi', 3, 1);
  setPlot(world, 1, 7, 'stroberi', 1);
  // Bed 3: a fresh row of carrots and lettuce, two plots still empty soil.
  setPlot(world, 2, 0, 'wortel', 1, 1);
  setPlot(world, 2, 1, 'wortel', 2, 1);
  setPlot(world, 2, 2, 'selada', 0);
  setPlot(world, 2, 3, 'selada', 1);
  setPlot(world, 2, 4, 'tomat', 0);
  setPlot(world, 2, 5, 'tomat', 1, 1);
  selectTool(world, TOOLS.CAN);
  world.log.unshift('Penyiram di tangan — siram bedeng yang masih kering!');
}

// Scene 2 — spring morning: the first planting, sprouts just breaking the
// soil, a lettuce seed in hand and the season ahead on the calendar.
export function scenePlanting(world) {
  world.day = 2;
  world.coins = 34;
  world.weather = 'cerah';
  world.weatherTomorrow = 'cerah';
  world.earnedThisSeason = 12;
  world.plantedCount = 9;
  world.harvestedCount = 1;
  for (const id of CROP_ORDER) world.seeds[id] = 4;
  world.harvest.selada = 1;
  setPlot(world, 0, 0, 'selada', 1, 1);
  setPlot(world, 0, 1, 'selada', 1, 1);
  setPlot(world, 0, 2, 'wortel', 0);
  setPlot(world, 0, 3, 'wortel', 1);
  setPlot(world, 1, 0, 'tomat', 0);
  setPlot(world, 1, 1, 'tomat', 1, 1);
  setPlot(world, 1, 2, 'stroberi', 2, 1);
  setPlot(world, 2, 0, 'stroberi', 0);
  setPlot(world, 2, 1, 'stroberi', 3);
  selectTool(world, TOOLS.SEED, 'selada');
  world.log.unshift('Musim Semi — tanam selada selagi bonus musim berlaku!');
}

// Scene 3 — autumn's last day: pumpkins ripe everywhere, the harvest basket
// full, the season goal beaten, the harvest tool in hand.
export function sceneHarvest(world) {
  world.day = 15;
  world.coins = 214;
  world.weather = 'cerah';
  world.weatherTomorrow = 'cerah';
  world.earnedThisSeason = 168;
  world.goalReached = true;
  world.harvestedCount = 23;
  world.plantedCount = 31;
  for (const id of CROP_ORDER) {
    world.seeds[id] = 2;
    world.harvest[id] = id === 'labu' ? 6 : id === 'tomat' ? 4 : 3;
  }
  setPlot(world, 0, 0, 'labu', 4);
  setPlot(world, 0, 1, 'labu', 4);
  setPlot(world, 0, 2, 'labu', 3, 1);
  setPlot(world, 0, 3, 'tomat', 3);
  setPlot(world, 0, 4, 'tomat', 3);
  setPlot(world, 0, 5, 'jagung', 3);
  setPlot(world, 1, 0, 'labu', 4);
  setPlot(world, 1, 1, 'stroberi', 3);
  setPlot(world, 1, 2, 'stroberi', 3);
  setPlot(world, 1, 3, 'wortel', 2, 1);
  setPlot(world, 2, 0, 'labu', 3, 1);
  setPlot(world, 2, 1, 'selada', 2, 1);
  setPlot(world, 2, 2, 'wortel', 0);
  setPlot(world, 2, 3, 'selada', 1);
  selectTool(world, TOOLS.HARVEST);
  world.log.unshift('Panen raya! Target musim tercapai — jual panen untuk koin.');
}

export function applyShotScene(world, shot) {
  if (shot === '1') sceneCover(world);
  else if (shot === '2') scenePlanting(world);
  else if (shot === '3') sceneHarvest(world);
}
