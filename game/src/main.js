// ROLE: Entry point of UMBRA LINE — canvas, keyboard and mouse input, the
// game loop, screen flow (title -> flight -> settlement -> next sortie)
// and asset loading. Mara Voss, astronomer-pilot, rides the moon's shadow
// across 16 sorties: 96 corona gates, 64 thermals, 12 strips, 36 upgrades,
// 40 achievements. W surges forward at once; cutting the motor glides her
// down in about twenty seconds. ?shot=cover|totality|stall|landing renders
// the deterministic screenshot scenes; window.__umbra exposes the live
// state for automated playtests.

import { newFlight, step } from './flight.js';
import { drawWorld } from './world.js';
import { drawHud } from './hud.js';
import { makeAudio } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const assets = {};
for (const [key, src] of [['glider', 'assets/glider.png'], ['eclipse', 'assets/eclipse.jpg'], ['pilot', 'assets/pilot.jpg']]) {
  const img = new Image(); img.src = src; assets[key] = img;
}

let sortieId = 0, upgradesOwned = 0;
let state = shot ? shotState(shot) : newFlight(0);
const ui = { screen: shot ? 'fly' : 'title' };
const audio = makeAudio();
const keys = new Set();
const edges = { flap: false, gear: false, snap: false, choose: 0 };
let lastGateHit = 0, lastStallWarn = 0;

function restart(next) {
  if (next) { sortieId = (sortieId + 1) % 16; upgradesOwned = Math.min(36, upgradesOwned + 2); }
  state = newFlight(sortieId, upgradesOwned);
  lastGateHit = 0; ui.screen = 'fly';
}

addEventListener('keydown', (e) => {
  audio.start();
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (ui.screen === 'title') { ui.screen = 'fly'; return; }
  if (ui.screen === 'settled') {
    if (k === 'enter') restart(true);
    else if (k === 'r') restart(false);
    return;
  }
  keys.add(k);
  if (k === 'f') edges.flap = true;
  if (k === 'g') edges.gear = true;
  if (k === ' ') { edges.snap = true; audio.shutter(); }
  if (k === '1') edges.choose = 1;
  if (k === '2') edges.choose = 2;
  if (k === 'r') restart(false);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  audio.start();
  if (ui.screen === 'title') { ui.screen = 'fly'; return; }
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (1280 / rect.width);
  const my = (e.clientY - rect.top) * (720 / rect.height);
  if (state.choice && mx > 1042 && my > 336 && my < 532) edges.choose = my < 434 ? 1 : 2;
});

function input() {
  const inp = {
    throttleUp: keys.has('w'), throttleDown: keys.has('s'),
    rollL: keys.has('a') || keys.has('arrowleft'),
    rollR: keys.has('d') || keys.has('arrowright'),
    pitchUp: keys.has('arrowup'), pitchDown: keys.has('arrowdown'),
    flap: edges.flap, gear: edges.gear, snap: edges.snap, choose: edges.choose,
  };
  edges.flap = edges.gear = edges.snap = false; edges.choose = 0;
  return inp;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot && ui.screen === 'fly') {
    step(state, dt, input());
    audio.update(state);
    if (state.gatesHit > lastGateHit) { lastGateHit = state.gatesHit; audio.gate(); }
    if (state.stall && now - lastStallWarn > 900) { lastStallWarn = now; audio.warn(); }
    if (state.phase !== 'fly') { ui.screen = 'settled'; audio.land(); }
  }
  drawWorld(ctx, state, assets, shot ? 12.5 : now / 1000);
  drawHud(ctx, state, assets, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Automated playtest hook: drive the real simulation headlessly.
window.__umbra = { get state() { return state; }, step, newFlight, ui };
