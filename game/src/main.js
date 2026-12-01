// main.js — boots the game: canvas, world, input, and the frame loop. It also
// reads ?shot=1|2|3 from the address bar and stages a demo garden for a
// screenshot, and ?seed= to replay a fixed weather sequence.

import { createWorld } from './world.js';
import { attachInput, attachKeyboard } from './input.js';
import { draw, fitCanvas } from './render.js';
import { applyShotScene } from './shots.js';

let audioCtx = null;

export function blip(frequency = 660, length = 0.07) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = frequency;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + length);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + length);
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

export function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seedParam = parseInt(params.get('seed') || '', 10);
  const world = createWorld(Number.isFinite(seedParam) ? seedParam : 20261202);
  const inputState = attachInput(canvas, world, {
    onAction: () => blip(520, 0.05),
    onFlash: (text) => {
      flash = text;
      flashUntil = performance.now() + 2600;
    },
  });
  attachKeyboard(world, {
    onAction: () => blip(520, 0.05),
    onFlash: (text) => {
      flash = text;
      flashUntil = performance.now() + 2600;
    },
  });
  let flash = '';
  let flashUntil = 0;

  const shot = params.get('shot');
  if (shot) applyShotScene(world, shot);

  function frame(now) {
    if (flash && now > flashUntil) flash = '';
    draw(ctx, world, inputState, flash);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => fitCanvas(canvas));
  fitCanvas(canvas);
  requestAnimationFrame(frame);
  return { world, inputState };
}

if (typeof document !== 'undefined' && document.getElementById('game')) {
  startGame();
}
