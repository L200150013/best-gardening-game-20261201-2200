// input.js — mouse and keyboard, translated into world actions. The canvas
// fills the window but the game thinks in 1280x800, so every pointer position
// is scaled back into logical coordinates before any hit test runs.

import {
  ACTION_BUTTONS, BED_GEOMETRY, CROP_ORDER, LAYOUT, TOOL_BUTTONS,
  bedRect, plotRect, seedCardRect,
} from './config.js';
import {
  TOOLS, actOnPlot, buySeed, endDay, harvestAllReady, selectTool, sellHarvest,
} from './world.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 1280,
    y: ((clientY - rect.top) / rect.height) * 800,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

export function plotAtPoint(point) {
  for (let bed = 0; bed < 3; bed++) {
    const bedBox = bedRect(bed);
    if (!inside(point, bedBox)) continue;
    for (let i = 0; i < 8; i++) {
      if (inside(point, plotRect(bed, i))) return { bed, index: i };
    }
  }
  return null;
}

export function attachInput(canvas, world, hooks) {
  const state = { hover: { x: -1, y: -1 }, hoverPlot: null, flash: '' };

  function note(text) {
    state.flash = text;
    if (hooks.onFlash) hooks.onFlash(text);
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    state.hover = point;
    state.hoverPlot = plotAtPoint(point);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = { x: -1, y: -1 };
    state.hoverPlot = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    handleClick(world, point, state, hooks, note);
  });

  return state;
}

// ---- what a click does, top to bottom of the screen ----

export function handleClick(world, point, state, hooks, note) {
  // Seed cards: body selects the seed, the small "+" corner buys one.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const card = seedCardRect(i);
    if (!inside(point, card)) continue;
    const buyBox = { x: card.x + card.w - 34, y: card.y + 6, w: 28, h: 28 };
    if (inside(point, buyBox)) {
      const res = buySeed(world, CROP_ORDER[i]);
      note(res.ok ? `Benih ${CROP_ORDER[i]} +1` : res.why);
    } else {
      selectTool(world, TOOLS.SEED, CROP_ORDER[i]);
      note(`Benih ${CROP_ORDER[i]} dipilih — klik petak kosong untuk menanam.`);
    }
    if (hooks.onAction) hooks.onAction();
    return;
  }

  if (inside(point, TOOL_BUTTONS.can)) {
    selectTool(world, TOOLS.CAN);
    note('Penyiram di tangan — klik tanaman untuk menyiram.');
    if (hooks.onAction) hooks.onAction();
    return;
  }
  if (inside(point, TOOL_BUTTONS.harvest)) {
    selectTool(world, TOOLS.HARVEST);
    note('Alat panen dipilih — klik tanaman matang untuk memanen.');
    if (hooks.onAction) hooks.onAction();
    return;
  }
  if (inside(point, ACTION_BUTTONS.endDay)) {
    endDay(world);
    note('Hari berakhir — tanaman tumbuh semalam.');
    if (hooks.onAction) hooks.onAction();
    return;
  }
  if (inside(point, ACTION_BUTTONS.sellAll)) {
    const res = sellHarvest(world);
    note(res.ok ? `Panen terjual +${res.value} koin!` : res.why);
    if (hooks.onAction) hooks.onAction();
    return;
  }

  const plot = plotAtPoint(point);
  if (plot) {
    const res = actOnPlot(world, plot.bed, plot.index);
    if (!res.ok) note(res.why);
    if (hooks.onAction) hooks.onAction();
  }
}

export function attachKeyboard(world, hooks) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const digit = parseInt(key, 10);
    if (digit >= 1 && digit <= CROP_ORDER.length) {
      selectTool(world, TOOLS.SEED, CROP_ORDER[digit - 1]);
      if (hooks.onAction) hooks.onAction();
      return;
    }
    if (key === 'w' || key === 'c') selectTool(world, TOOLS.CAN);
    else if (key === 'h') selectTool(world, TOOLS.HARVEST);
    else if (key === ' ') { event.preventDefault(); endDay(world); }
    else if (key === 'p') harvestAllReady(world);
    else if (key === 'b') buySeed(world, world.tool.crop);
    else if (key === 'j') sellHarvest(world);
    else return;
    if (hooks.onAction) hooks.onAction();
  });
}
