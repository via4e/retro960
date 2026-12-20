import { W, H } from './config.js';
import { loadAssets } from './sprites.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import * as Store from './storage.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const input = new Input();
input.attach();
const audio = new Audio();

// unlock WebAudio on first user gesture
function unlock() {
  audio.init();
}
window.addEventListener('pointerdown', unlock, { once: true });
window.addEventListener('keydown', unlock, { once: true });

// on-screen touch controls
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (isTouch) document.body.classList.add('touch');

for (const btn of document.querySelectorAll('[data-act]')) {
  const act = btn.dataset.act;
  const press = (e) => {
    e.preventDefault();
    audio.init();
    input.setVirtual(act, true);
    btn.classList.add('active');
  };
  const release = (e) => {
    e.preventDefault();
    input.setVirtual(act, false);
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
}

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

let game = null;
let last = performance.now();
let lastState = '';

function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  game.update(dt);
  game.draw(ctx);
  input.endFrame();
  if (game.state !== lastState) {
    lastState = game.state;
    document.body.dataset.gameState = game.state;
  }
  requestAnimationFrame(frame);
}

loadAssets().then(() => {
  game = new Game(input, audio, Store);
  window.__juja = game;

  // tap menu entries directly on the canvas
  canvas.addEventListener('pointerdown', (e) => {
    audio.init();
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    game.handlePointer(x, y);
  });

  last = performance.now();
  requestAnimationFrame(frame);
}).catch((err) => {
  console.error('Failed to start Juja Snake:', err);
});
