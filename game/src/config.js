// config.js — semua angka dan nama permainan Kebun Ember.
// Satu-satunya tempat yang menyimpan daftar tanaman, musim, harga, dan
// ukuran arena. File lain hanya membaca dari sini, tidak menduplikasi angka.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Enam tanaman. days = malam yang dibutuhkan untuk matang (bila disiram
// setiap malam). sell = harga jual per buah dalam koin. fruit = warna buah,
// leaf = warna daun, untuk gambar.
export const CROPS = [
  { id: 'wortel',   name: 'Wortel',   days: 2, seed: 6,  sell: 14, fruit: '#e8821e', leaf: '#3f9e4d' },
  { id: 'selada',   name: 'Selada',   days: 1, seed: 5,  sell: 12, fruit: '#8bc34a', leaf: '#5da244' },
  { id: 'tomat',    name: 'Tomat',    days: 3, seed: 10, sell: 26, fruit: '#e23b3b', leaf: '#2f8f3a' },
  { id: 'stroberi', name: 'Stroberi', days: 3, seed: 12, sell: 30, fruit: '#ef5d8f', leaf: '#2f8f3a' },
  { id: 'jagung',   name: 'Jagung',   days: 4, seed: 9,  sell: 22, fruit: '#f2c230', leaf: '#4d8f2f' },
  { id: 'labu',     name: 'Labu',     days: 4, seed: 14, sell: 38, fruit: '#e07b1f', leaf: '#3f7d33' },
];

export const cropById = (id) => CROPS.find((c) => c.id === id) || null;

// Empat musim, masing-masing 5 hari. bonus = tanaman yang di musim itu
// matang 1 malam lebih cepat dan terjual 2x lipat. tint = warna aksen musim.
export const SEASONS = [
  { id: 'semi',   name: 'Musim Semi',   days: [1, 2, 3, 4, 5],     bonus: 'selada', tint: '#7dc383', sky: '#cfeeda' },
  { id: 'panas',  name: 'Musim Panas',  days: [6, 7, 8, 9, 10],    bonus: 'tomat',  tint: '#f2b13c', sky: '#fdf0c8' },
  { id: 'gugur',  name: 'Musim Gugur',  days: [11, 12, 13, 14, 15], bonus: 'labu',   tint: '#e07b1f', sky: '#fbe3c2' },
  { id: 'dingin', name: 'Musim Dingin', days: [16, 17, 18, 19, 20], bonus: 'wortel', tint: '#7fb3d5', sky: '#d9e9f5' },
];

export const seasonOfDay = (day) => SEASONS.find((s) => s.days.includes(day)) || SEASONS[0];
export const seasonDayIndex = (day) => {
  const s = seasonOfDay(day);
  return s.days.indexOf(day); // 0..4, hari ke berapa di dalam musim
};

// ---- Tata letak kanvas 1280x800 (semua dalam piksel) ----
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 62 },
  calendar: { x: 8, y: 70, w: 1264, h: 40 },
  seedPanel: { x: 8, y: 118, w: 188, h: 620 },
  garden: { x: 204, y: 118, w: 806, h: 620 },
  harvestPanel: { x: 1018, y: 118, w: 254, h: 620 },
  bottomBar: { x: 0, y: 746, w: 1280, h: 54 },
};

// Petak: 3 bed, tiap bed 2 baris x 4 kolom.
export const BED = {
  w: 806, h: 196, gap: 14,
  plotW: 186, plotH: 84, plotGapX: 12, plotGapY: 10, padX: 12, padY: 12,
};

// Tombol keyboard.
export const KEYS = {
  water: 'w',
  harvest: 'h',
  endDay: ' ',
  sell: 'j',
  buy: 'b',
};

// Warna dasar antarmuka.
export const COLORS = {
  topBar: '#1e4d1f',
  topBarText: '#fdf6d8',
  panel: '#f4f1e4',
  panelBorder: '#c9b98a',
  soil: '#6b4423',
  soilDry: '#7a5230',
  soilWet: '#4e3018',
  bedWood: '#8a5a2b',
  gold: '#f2c230',
  ink: '#2b2b1e',
  muted: '#6d6a55',
};
