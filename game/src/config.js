// config.js — every number that tunes Kebun Ember lives here, so the rest of
// the game reads tuning from one place instead of hiding magic numbers.
// A crop is one row: what it costs, what it sells for, how many watered
// nights it needs to ripen, which season loves it, and the colours the
// renderer uses to draw it at every stage.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const CROPS = {
  wortel: {
    id: 'wortel', name: 'Wortel', seedPrice: 6, sellPrice: 14, growth: 2,
    season: 'dingin', leaf: '#3f9e4d', fruit: '#e8712a', sprout: '#7cc46a',
  },
  selada: {
    id: 'selada', name: 'Selada', seedPrice: 5, sellPrice: 12, growth: 2,
    season: 'semi', leaf: '#58b368', fruit: '#9ede7a', sprout: '#8fd07e',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', seedPrice: 10, sellPrice: 26, growth: 3,
    season: 'panas', leaf: '#2f7d3a', fruit: '#e23b3b', sprout: '#69b455',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', seedPrice: 12, sellPrice: 30, growth: 3,
    season: 'semi', leaf: '#2e8b57', fruit: '#ef5d8f', sprout: '#6cbf7f',
  },
  jagung: {
    id: 'jagung', name: 'Jagung', seedPrice: 9, sellPrice: 22, growth: 3,
    season: 'panas', leaf: '#4d8f3a', fruit: '#f2c531', sprout: '#93c96b',
  },
  labu: {
    id: 'labu', name: 'Labu', seedPrice: 14, sellPrice: 38, growth: 4,
    season: 'gugur', leaf: '#2f6b2f', fruit: '#ef8f2e', sprout: '#5da85a',
  },
};

export const CROP_ORDER = ['wortel', 'selada', 'tomat', 'stroberi', 'jagung', 'labu'];

// Four seasons, five days each, twenty days to a year. The season's bonus
// crop sells for double and ripens one watered night sooner, so the smart
// move changes every five days and the calendar is a real decision tool.
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', dark: '#4d8f2f', bonus: 'selada', days: 5 },
  { id: 'panas', name: 'Panas', color: '#f2b134', dark: '#b57d12', bonus: 'tomat', days: 5 },
  { id: 'gugur', name: 'Gugur', color: '#e07840', dark: '#a34d1d', bonus: 'labu', days: 5 },
  { id: 'dingin', name: 'Dingin', color: '#7fb3e0', dark: '#3f6d99', bonus: 'wortel', days: 5 },
];

export const DAYS_PER_SEASON = 5;
export const BEDS = 3;
export const PLOTS_PER_BED = 8;
export const START_COINS = 40;
export const START_SEEDS = 4;
export const SEASON_GOAL_COINS = 150;
export const RAIN_CHANCE = 0.25;

// ---- layout: one geometry both the renderer and the mouse code share, so a
// click always lands where the picture says it does. All numbers are in the
// 1280x800 logical view; the canvas scales to the window.

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 58 },
  calendar: { x: 16, y: 66, w: 1248, h: 44, cellW: 46, cellH: 30 },
  seedPanel: { x: 16, y: 122, w: 196, h: 596 },
  garden: { x: 228, y: 122, w: 784, h: 596 },
  harvestPanel: { x: 1028, y: 122, w: 236, h: 596 },
  bottomBar: { x: 0, y: 730, w: 1280, h: 70 },
};

// Each bed is a rounded soil strip holding 8 plots in 2 rows of 4.
export const BED_GEOMETRY = {
  x: 244, w: 752, h: 176, gap: 16, firstY: 138,
  plotW: 172, plotH: 76, plotGapX: 12, plotGapY: 10, insetX: 12, insetY: 10,
};

export function bedRect(bedIndex) {
  return {
    x: BED_GEOMETRY.x,
    y: BED_GEOMETRY.firstY + bedIndex * (BED_GEOMETRY.h + BED_GEOMETRY.gap),
    w: BED_GEOMETRY.w,
    h: BED_GEOMETRY.h,
  };
}

export function plotRect(bedIndex, plotIndex) {
  const bed = bedRect(bedIndex);
  const col = plotIndex % 4;
  const row = Math.floor(plotIndex / 4);
  return {
    x: bed.x + BED_GEOMETRY.insetX + col * (BED_GEOMETRY.plotW + BED_GEOMETRY.plotGapX),
    y: bed.y + BED_GEOMETRY.insetY + row * (BED_GEOMETRY.plotH + BED_GEOMETRY.plotGapY),
    w: BED_GEOMETRY.plotW,
    h: BED_GEOMETRY.plotH,
  };
}

// Seed card i in the left panel, and the two tool buttons under the cards.
export function seedCardRect(i) {
  return { x: 28, y: 168 + i * 60, w: 172, h: 54 };
}

export const TOOL_BUTTONS = {
  can: { x: 28, y: 538, w: 82, h: 54 },
  harvest: { x: 118, y: 538, w: 82, h: 54 },
};

export const ACTION_BUTTONS = {
  endDay: { x: 28, y: 606, w: 172, h: 44 },
  sellAll: { x: 28, y: 658, w: 172, h: 40 },
};
