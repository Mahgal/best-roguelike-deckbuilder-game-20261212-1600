// EMBERFALL boot: seed/shot parameters, the drifting-ember backdrop, and the
// Game controller. ?seed=N deals a fixed run; ?shot=title|map|combat|reward
// stages that scene (same rules, played forward) for screenshots.
import { Game } from './ui.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam >>> 0 : (Math.random() * 4294967296) >>> 0;
const shot = params.get('shot');

const game = new Game(
  document.getElementById('app'),
  document.getElementById('status'),
  seed,
);
window.__game = game;

if (shot) {
  game.stageShot(shot);
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  game.render();
}

/* Drifting embers: a lightweight canvas layer above the scene, below nothing
   interactive (pointer-events none). Pauses when the tab is hidden. */
const canvas = document.getElementById('embers');
const ctx = canvas.getContext('2d');
let motes = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const count = Math.min(90, Math.floor(canvas.width / 16));
  motes = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 0.8 + Math.random() * 2.2,
    vy: -(0.18 + Math.random() * 0.55),
    vx: (Math.random() - 0.5) * 0.24,
    phase: Math.random() * Math.PI * 2,
  }));
}
resize();
window.addEventListener('resize', resize);

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last) / 16.7;
  last = now;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const m of motes) {
    m.phase += 0.02 * dt;
    m.y += m.vy * dt;
    m.x += (m.vx + Math.sin(m.phase) * 0.22) * dt;
    if (m.y < -6) { m.y = canvas.height + 6; m.x = Math.random() * canvas.width; }
    if (m.x < -6) m.x = canvas.width + 6;
    if (m.x > canvas.width + 6) m.x = -6;
    const glow = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(m.phase * 2.3));
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(glow * 60)}, 60, ${glow})`;
    ctx.shadowColor = 'rgba(255,122,40,.9)';
    ctx.shadowBlur = 9;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  if (!document.hidden) requestAnimationFrame(frame);
  else setTimeout(() => requestAnimationFrame(frame), 400);
}
requestAnimationFrame(frame);
