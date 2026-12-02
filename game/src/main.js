// main.js — titik masuk Kebun Ember di browser.
// Membaca ?shot= untuk staging screenshot, ?selftest=1 untuk verifikasi
// tanpa browser, lalu menjalankan loop gambar dan input pemain.

import { CANVAS_H, CANVAS_W, CROPS } from './config.js';
import { handleClick, handleKey, handleSeedClick, handleToolClick } from './input.js';
import { drawGame } from './render.js';
import { runSelftest, stageScene } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const isSelftest = params.get('selftest') === '1';

const canvas = document.getElementById('garden');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

let world = stageScene(shot || 'start');

if (isSelftest) {
  // Mode verifikasi: jalankan siklus penuh, laporkan lewat DOM + judul.
  const result = runSelftest();
  window.__selftest = result;
  document.title = result.pass ? 'SELFTEST PASS' : `SELFTEST FAIL: ${result.fail}`;
  const report = document.getElementById('selftest-report');
  if (report) report.textContent = JSON.stringify(result);
}

function frame() {
  drawGame(ctx, world);
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- Input pemain: klik dan keyboard ----
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_W / rect.width;
  const scaleY = CANVAS_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = canvasPos(event);
  if (handleSeedClick(world, x, y, CROPS)) return;
  if (handleToolClick(world, x, y)) return;
  handleClick(world, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  if (world.finale && (event.key === ' ' || event.key.toLowerCase() === 'enter')) {
    world.finale = false;
    world.message = 'Musim berikutnya dimulai! Tanam lagi dari awal musim.';
    return;
  }
  handleKey(world, event.key);
});

// Tanda untuk alat screenshot: halaman sudah digambar sekali.
window.__gameReady = true;
