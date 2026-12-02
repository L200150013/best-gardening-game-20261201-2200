// shots.js — staging adegan untuk screenshot dan selftest.
// Adegan dibangun dengan mengatur state dunia secara langsung (bukan dengan
// memainkan hari demi hari), supaya tiap screenshot persis seperti yang
// direncanakan dan deterministik dari benih yang sama.

import { CROPS, cropById } from './config.js';
import { buySeed, clearWeed, endDay, harvestAll, newWorld, plantPlot, refillCan, sellAll, waterPlot } from './world.js';

// Menanam satu petak dengan tanaman tertentu, apa pun benih yang dipilih.
function forcePlant(world, index, cropId, age, watered) {
  const plot = world.plots[index];
  plot.crop = cropId;
  plot.age = age;
  plot.watered = watered;
  plot.weed = false;
  world.plantedTotal += 1;
}

// Pola tanam pertengahan musim: semua 24 petak terisi, tahap tumbuh campuran
// (benih, kecambah, tumbuh, matang) supaya bed terlihat hidup.
const MID_SEASON_PLAN = [
  // bed 0: selada cepat + wortel
  ['selada', 1, true], ['selada', 1, true], ['wortel', 2, true], ['wortel', 1, false],
  ['tomat', 2, true], ['tomat', 3, true], ['stroberi', 2, true], ['stroberi', 3, true],
  // bed 1: labu + jagung + tomat
  ['labu', 2, true], ['labu', 4, true], ['jagung', 3, true], ['jagung', 2, false],
  ['tomat', 3, true], ['tomat', 2, true], ['selada', 1, true], ['wortel', 2, true],
  // bed 2: campuran semua, beberapa matang
  ['stroberi', 3, true], ['labu', 4, true], ['jagung', 4, true], ['wortel', 2, true],
  ['tomat', 3, true], ['selada', 1, false], ['labu', 3, true], ['stroberi', 2, true],
];

export function stageScene(shot, seedText = 'kebun-ember-v2') {
  const world = newWorld(seedText);
  if (shot === 'start') {
    // Hari 1, Musim Semi: kebun baru, 6 petak berkecambah, penyiram di tangan.
    world.day = 1;
    world.coins = 40;
    world.tool = 'water';
    world.selectedSeed = 'selada';
    const sprouts = ['selada', 'selada', 'wortel', 'wortel', 'tomat', 'selada'];
    for (let i = 0; i < 6; i++) forcePlant(world, i, sprouts[i], 1, i % 2 === 0);
    world.weatherToday = 'cerah';
    world.weatherTomorrow = 'cerah';
    world.message = 'Musim Semi — tanam selada selagi bonus musim berlaku!';
    return world;
  }
  if (shot === 'play') {
    // PERTENGAHAN MUSIM (perbaikan v2): Hari 8, Musim Panas, SEMUA 24 petak
    // tertanam dengan tahap campuran — tidak ada bed kosong, inventaris berisi.
    world.day = 8;
    world.coins = 86;
    world.seasonCoins = 96;
    world.tool = 'water';
    world.selectedSeed = 'tomat';
    world.can = 4;
    for (let i = 0; i < MID_SEASON_PLAN.length; i++) {
      const [crop, age, watered] = MID_SEASON_PLAN[i];
      forcePlant(world, i, crop, age, watered);
    }
    world.harvest = { wortel: 2, selada: 4, tomat: 1, stroberi: 1, jagung: 1, labu: 1 };
    world.harvestedTotal = 10;
    world.plantedTotal = 24;
    world.weatherToday = 'cerah';
    world.weatherTomorrow = 'hujan';
    world.message = 'Penyiram di tangan — siram bed yang masih kering!';
    return world;
  }
  if (shot === 'end') {
    // FINALE AKHIR MUSIM (perbaikan v2): Hari 15, Musim Gugur, target tercapai,
    // bed penuh tanaman matang, layar finale tampil di atas kebun.
    world.day = 15;
    world.coins = 214;
    world.seasonCoins = 168;
    world.tool = 'harvest';
    world.selectedSeed = 'labu';
    world.can = 6;
    const finalePlan = [
      ['labu', 4, true], ['labu', 4, true], ['labu', 3, true], ['tomat', 3, true],
      ['tomat', 3, true], ['jagung', 4, true], ['jagung', 3, true], ['tomat', 3, true],
      ['labu', 4, true], ['stroberi', 3, true], ['stroberi', 3, true], ['wortel', 2, true],
      ['wortel', 2, true], ['stroberi', 3, true], ['labu', 3, true], ['labu', 4, true],
      ['labu', 3, true], ['selada', 1, true], ['wortel', 2, true], ['selada', 1, true],
      ['tomat', 3, true], ['tomat', 3, true], ['labu', 4, true], ['jagung', 4, true],
    ];
    for (let i = 0; i < finalePlan.length; i++) {
      const [crop, age, watered] = finalePlan[i];
      forcePlant(world, i, crop, age, watered);
    }
    world.harvest = { wortel: 3, selada: 3, tomat: 4, stroberi: 3, jagung: 3, labu: 6 };
    world.harvestedTotal = 24;
    world.plantedTotal = 32;
    world.soldTotal = 240;
    world.weatherToday = 'cerah';
    world.weatherTomorrow = 'cerah';
    world.finale = true;
    world.message = 'Panen raya! Target musim tercapai — jual panen untuk koin.';
    return world;
  }
  // Tanpa ?shot=: mulai permainan normal hari 1.
  return world;
}

// ---- Selftest: satu siklus penuh tanpa browser ----

export function runSelftest() {
  const steps = [];
  const fail = (why) => ({ pass: false, steps, fail: why });
  try {
    const world = newWorld('selftest');
    // 1. Beli benih (2x, untuk 6 petak).
    const coinsBefore = world.coins;
    if (!buySeed(world, 'tomat')) return fail('beli benih gagal');
    if (!buySeed(world, 'tomat')) return fail('beli benih kedua gagal');
    steps.push(`beli benih: koin ${coinsBefore} -> ${world.coins}`);
    if (world.seeds.tomat !== 6) return fail('jumlah benih tomat salah setelah beli');

    // 2. Tanam di 6 petak.
    world.selectedSeed = 'tomat';
    for (let i = 0; i < 6; i++) {
      if (!plantPlot(world, i)) return fail(`tanam petak ${i} gagal`);
    }
    steps.push('tanam 6 petak tomat');

    // 3. Siram semuanya (penyiram 6 siraman, pas).
    for (let i = 0; i < 6; i++) {
      if (!waterPlot(world, i)) return fail(`siram petak ${i} gagal`);
    }
    if (world.can !== 0) return fail('isi penyiram harus 0 setelah 6 siraman');
    steps.push('siram 6 petak, penyiram kosong');

    // 4. Isi ulang di kolam.
    if (!refillCan(world)) return fail('isi ulang kolam gagal');
    steps.push('isi ulang penyiram di kolam');

    // 5. Lewati malam sampai matang (tomat 3 malam, disiram tiap hari).
    for (let night = 0; night < 3; night++) {
      refillCan(world);
      for (let i = 0; i < 6; i++) waterPlot(world, i);
      endDay(world);
    }
    const mature = world.plots.slice(0, 6).filter((p) => p.crop && p.age >= 3).length;
    if (mature < 6) return fail(`hanya ${mature}/6 tomat matang setelah 3 malam`);
    steps.push('3 malam berlalu, 6/6 tomat matang');

    // 6. Panen semua.
    const harvested = harvestAll(world);
    if (harvested !== 6) return fail(`panen ${harvested}, seharusnya 6`);
    steps.push('panen 6 tomat');

    // 7. Jual semua, koin harus naik.
    const coinsMid = world.coins;
    const earned = sellAll(world);
    if (earned <= 0) return fail('jual panen tidak menghasilkan koin');
    if (world.coins !== coinsMid + earned) return fail('koin setelah jual tidak cocok');
    steps.push(`jual panen +${earned} koin (total ${world.coins})`);

    // 8. Gulma bisa dicabut.
    world.plots[0].weed = true;
    if (!clearWeed(world, 0)) return fail('cabut gulma gagal');
    steps.push('cabut gulma berhasil');

    return { pass: true, steps, fail: null };
  } catch (err) {
    return { pass: false, steps, fail: `exception: ${err.message}` };
  }
}
