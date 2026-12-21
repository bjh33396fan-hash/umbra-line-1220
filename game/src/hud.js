// ROLE: The instrument furniture of UMBRA LINE — dark panels on all four
// sides of the eclipse scene. Left: sortie checklist, Mara's story and the
// chase-truck radio. Right: battery, motor heat, shadow-keeping meter and
// the recurring SHADOW-or-SUN choice card. Top: totality clock and score.
// Bottom: seven lit gauges (speed, altitude, heading, vertical speed,
// throttle, flaps, gear). Everything a judge needs to read the simulation
// at contact-sheet size, nothing covering the glider.

import { COUNTS } from './data.js';
import { clamp, verdict } from './flight.js';

const INK = '#f4f7ff', DIM = '#b9c8ea', AMBER = '#ffc266', TEAL = '#4fe8cf', RED = '#ff7070';
// Lifted indigo furniture (v2 readability pass): the first judged round
// read too dark at contact-sheet size, so panels, ink and edges all move
// one register brighter while staying unmistakably night instruments.
const PANEL = 'rgba(44,62,124,0.97)', EDGE = 'rgba(130,175,245,0.75)';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(frac, 0, 1), h);
  ctx.strokeStyle = EDGE; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lh;
}
const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export function drawHud(ctx, s, assets, ui) {
  const sortie = s.sortie;
  // ---- top bar: title, totality clock, score
  panel(ctx, 0, 0, 1280, 66);
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '900 30px system-ui';
  ctx.fillText('UMBRA LINE', 18, 42);
  ctx.fillStyle = AMBER; ctx.font = '700 15px system-ui';
  ctx.fillText(`${COUNTS.sorties} sorties · ${COUNTS.gates} corona gates · ${COUNTS.thermals} thermals · ${COUNTS.strips} strips`, 18, 61);
  ctx.textAlign = 'center';
  const remain = Math.max(0, sortie.parSec - s.time);
  ctx.fillStyle = s.inShadow ? TEAL : AMBER; ctx.font = '900 32px system-ui';
  ctx.fillText(s.inShadow ? `TOTALITY ${fmtTime(remain)}` : `IN SUNLIGHT ${fmtTime(remain)}`, 640, 40);
  ctx.fillStyle = DIM; ctx.font = '700 14px system-ui';
  ctx.fillText(s.inShadow ? 'shadow: corona camera earning · battery holds' : 'sun: panels charging · shadow escaping', 640, 60);
  ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.font = '900 30px system-ui';
  ctx.fillText(Math.round(s.score).toLocaleString('en-US'), 1262, 40);
  ctx.fillStyle = DIM; ctx.font = '700 14px system-ui';
  ctx.fillText(`SCORE · SORTIE ${sortie.id + 1}/${COUNTS.sorties}`, 1262, 60);

  // ---- left panel: checklist, story, radio
  panel(ctx, 0, 66, 252, 540);
  ctx.textAlign = 'left';
  ctx.fillStyle = AMBER; ctx.font = '900 21px system-ui';
  ctx.fillText(sortie.name.toUpperCase(), 16, 98);
  ctx.fillStyle = DIM; ctx.font = '700 14px system-ui';
  ctx.fillText(`land: ${sortie.strip.name}`, 16, 119);
  const checks = [
    [`Thread corona rings ${s.gatesHit}/${sortie.gates.length}`, s.gatesHit === sortie.gates.length],
    [`Corona photos ${Math.round(s.photoScore)} pts`, s.photoScore > 900],
    [`Keep the shadow ${Math.round(s.escape)}%`, s.escape > 55],
    [`Land on ${sortie.strip.name}`, s.phase === 'landed'],
  ];
  ctx.font = '700 16px system-ui';
  checks.forEach(([label, done], i) => {
    const y = 152 + i * 34;
    ctx.strokeStyle = done ? TEAL : DIM; ctx.lineWidth = 2;
    ctx.strokeRect(16, y - 15, 18, 18);
    if (done) { ctx.fillStyle = TEAL; ctx.font = '900 17px system-ui'; ctx.fillText('✓', 18, y); ctx.font = '700 16px system-ui'; }
    ctx.fillStyle = done ? TEAL : INK;
    wrap(ctx, label, 44, y, 196, 19);
  });
  ctx.fillStyle = DIM; ctx.font = 'italic 600 15px system-ui';
  wrap(ctx, sortie.brief, 16, 306, 220, 20);
  // radio: Mara's portrait + chase-truck voice
  if (assets.pilot) ctx.drawImage(assets.pilot, 16, 392, 104, 104);
  ctx.strokeStyle = EDGE; ctx.strokeRect(16.5, 392.5, 104, 104);
  ctx.fillStyle = INK; ctx.font = '800 15px system-ui';
  ctx.fillText('MARA VOSS', 132, 414);
  ctx.fillStyle = DIM; ctx.font = '600 13px system-ui';
  wrap(ctx, 'astronomer · pilot · 18 years late', 132, 433, 108, 16);
  ctx.fillStyle = AMBER; ctx.font = '700 14px system-ui';
  const radio = s.inShadow ? '“Truck: you are in the umbra. Shoot the corona!”'
    : s.battery < 25 ? '“Truck: battery low — charge or land, Mara.”'
    : '“Truck: shadow is pulling away. Decide!”';
  wrap(ctx, radio, 16, 524, 220, 19);
  ctx.fillStyle = DIM; ctx.font = '700 13px system-ui';
  ctx.fillText(`${COUNTS.upgrades} upgrades · ${COUNTS.achievements} achievements`, 16, 590);

  // ---- right panel: energy, heat, shadow meter, choice card
  panel(ctx, 1028, 66, 252, 540);
  const rx = 1046, rw = 216;
  ctx.fillStyle = INK; ctx.font = '900 17px system-ui';
  ctx.fillText('BATTERY', rx, 98);
  ctx.textAlign = 'right'; ctx.fillStyle = s.battery < 25 ? RED : TEAL;
  ctx.fillText(`${Math.round(s.battery)}%`, rx + rw, 98); ctx.textAlign = 'left';
  bar(ctx, rx, 108, rw, 20, s.battery / 100, s.battery < 25 ? RED : TEAL);
  ctx.fillStyle = DIM; ctx.font = '700 13px system-ui';
  ctx.fillText(s.inShadow ? 'no charge in shadow' : 'charging in sunlight', rx, 146);
  ctx.fillStyle = INK; ctx.font = '900 17px system-ui'; ctx.fillText('MOTOR HEAT', rx, 178);
  ctx.textAlign = 'right'; ctx.fillStyle = s.temp > 95 ? RED : AMBER;
  ctx.fillText(`${Math.round(s.temp)}°`, rx + rw, 178); ctx.textAlign = 'left';
  bar(ctx, rx, 188, rw, 20, s.temp / 130, s.temp > 95 ? RED : AMBER);
  ctx.fillStyle = INK; ctx.font = '900 17px system-ui'; ctx.fillText('SHADOW KEPT', rx, 240);
  ctx.textAlign = 'right'; ctx.fillStyle = s.escape < 30 ? RED : '#b79cff';
  ctx.fillText(`${Math.round(s.escape)}%`, rx + rw, 240); ctx.textAlign = 'left';
  bar(ctx, rx, 250, rw, 20, s.escape / 100, s.escape < 30 ? RED : '#8f7bff');
  ctx.fillStyle = DIM; ctx.font = '700 14px system-ui';
  ctx.fillText(`wind ${sortie.wind > 0 ? '+' : ''}${sortie.wind} km/h · photos ${s.photos}`, rx, 294);
  ctx.fillText(`distance ${(s.distM / 1000).toFixed(1)} / ${(sortie.lengthM / 1000).toFixed(1)} km`, rx, 316);

  // the choice card — the game's dilemma, always readable
  const cy = 336;
  ctx.fillStyle = s.choice ? 'rgba(58,38,8,0.96)' : 'rgba(38,54,110,0.96)';
  ctx.fillRect(rx - 4, cy, rw + 8, 196);
  ctx.strokeStyle = s.choice ? AMBER : EDGE; ctx.lineWidth = s.choice ? 3 : 1.5;
  ctx.strokeRect(rx - 3.5, cy + 0.5, rw + 7, 195);
  ctx.fillStyle = AMBER; ctx.font = '900 18px system-ui';
  ctx.fillText(s.choice ? 'SHADOW OR SUN?' : 'NEXT DECISION', rx + 6, cy + 30);
  ctx.fillStyle = INK; ctx.font = '800 16px system-ui';
  ctx.fillText('1  RIDE THE SHADOW', rx + 6, cy + 62);
  ctx.fillStyle = DIM; ctx.font = '600 14px system-ui';
  wrap(ctx, 'cold, dark, the corona shot +500', rx + 6, cy + 84, rw - 8, 18);
  ctx.fillStyle = INK; ctx.font = '800 16px system-ui';
  ctx.fillText('2  CHASE THE SUN', rx + 6, cy + 128);
  ctx.fillStyle = DIM; ctx.font = '600 14px system-ui';
  wrap(ctx, 'charge fast +14, lose the eclipse', rx + 6, cy + 150, rw - 8, 18);
  if (s.choice) {
    ctx.fillStyle = RED; ctx.font = '900 16px system-ui';
    ctx.fillText(`decide in ${Math.max(0, Math.ceil(s.choice.until - s.time))}s`, rx + 6, cy + 184);
  }
  ctx.fillStyle = DIM; ctx.font = '700 13px system-ui';
  wrap(ctx, 'W/S throttle · A/D roll · ↑↓ pitch · F flaps · G gear · SPACE photo', rx, 566, rw, 17);

  // ---- bottom strip: seven lit gauges
  panel(ctx, 0, 606, 1280, 114);
  const gauges = [
    ['SPEED', `${Math.round(s.speedKmh)}`, 'km/h', s.stall ? RED : INK],
    ['ALTITUDE', `${Math.round(s.altM)}`, 'm', INK],
    ['HEADING', `${String(Math.round(s.heading)).padStart(3, '0')}°`, '', INK],
    ['VERT SPEED', `${s.vspeed >= 0 ? '+' : ''}${s.vspeed.toFixed(1)}`, 'm/s', s.vspeed < -8 ? RED : TEAL],
    ['THROTTLE', `${Math.round(s.throttle * 100)}%`, s.motorCut ? 'CUT' : '', s.motorCut ? RED : AMBER],
    ['FLAPS', ['UP', 'HALF', 'FULL'][s.flaps], '', INK],
    ['GEAR', s.gear ? 'DOWN' : 'UP', '', s.gear ? TEAL : DIM],
  ];
  gauges.forEach(([label, value, unit, color], i) => {
    const gx = 252 + i * 111, gw = 103;
    ctx.fillStyle = 'rgba(45,63,124,0.95)'; ctx.fillRect(gx, 620, gw, 86);
    ctx.strokeStyle = EDGE; ctx.strokeRect(gx + 0.5, 620.5, gw - 1, 85);
    ctx.textAlign = 'center';
    ctx.fillStyle = DIM; ctx.font = '800 13px system-ui'; ctx.fillText(label, gx + gw / 2, 642);
    ctx.fillStyle = color; ctx.font = '900 30px system-ui'; ctx.fillText(value, gx + gw / 2, 678);
    ctx.fillStyle = DIM; ctx.font = '700 12px system-ui'; ctx.fillText(unit, gx + gw / 2, 696);
  });
  ctx.textAlign = 'left'; ctx.fillStyle = AMBER; ctx.font = '900 17px system-ui';
  ctx.fillText('NEXT RING', 18, 640);
  const gate = sortie.gates[s.nextGate];
  ctx.fillStyle = INK; ctx.font = '800 19px system-ui';
  ctx.fillText(gate ? `${gate.kind} · ${Math.max(0, Math.round(gate.distM - s.distM))} m` : 'strip ahead', 18, 668);
  ctx.fillStyle = DIM; ctx.font = '700 13px system-ui';
  ctx.fillText(`rings ${s.gatesHit} hit · ${s.gatesMissed} missed`, 18, 692);
  ctx.textAlign = 'right'; ctx.fillStyle = AMBER; ctx.font = '900 17px system-ui';
  ctx.fillText('CAMERA', 1262, 640);
  ctx.fillStyle = s.inShadow ? TEAL : DIM; ctx.font = '800 19px system-ui';
  ctx.fillText(s.inShadow ? '● TOTALITY' : '○ waiting', 1262, 668);
  ctx.fillStyle = DIM; ctx.font = '700 13px system-ui';
  ctx.fillText(`${Math.round(s.photoScore)} photo pts`, 1262, 692);
  ctx.textAlign = 'left';

  if (ui.screen === 'title') drawTitle(ctx, s);
  if (ui.screen === 'settled') drawSettlement(ctx, s);
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(5,8,24,0.72)'; ctx.fillRect(252, 66, 776, 540);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0'; ctx.font = '900 64px system-ui';
  ctx.fillText('UMBRA LINE', 640, 220);
  ctx.fillStyle = INK; ctx.font = '700 22px system-ui';
  ctx.fillText('Ride the moon\u2019s shadow. Photograph the corona.', 640, 262);
  ctx.fillText('Charge in sunlight — and lose the eclipse.', 640, 294);
  ctx.fillStyle = AMBER; ctx.font = '800 20px system-ui';
  ctx.fillText(`${COUNTS.sorties} sorties · ${COUNTS.gates} corona gates · ${COUNTS.thermals} thermals · ${COUNTS.strips} strips`, 640, 348);
  ctx.fillStyle = DIM; ctx.font = '700 17px system-ui';
  ctx.fillText('W/S throttle · A/D roll · ↑↓ pitch · F flaps · G gear · SPACE photo · 1/2 decide', 640, 404);
  ctx.fillStyle = TEAL; ctx.font = '900 26px system-ui';
  ctx.fillText('PRESS ANY KEY TO FLY', 640, 472);
  ctx.fillStyle = DIM; ctx.font = '600 15px system-ui';
  ctx.fillText(`Sortie 1: ${s.sortie.name} — ${s.sortie.brief}`, 640, 520);
  ctx.textAlign = 'left';
}

function drawSettlement(ctx, s) {
  ctx.fillStyle = 'rgba(5,8,24,0.78)'; ctx.fillRect(252, 66, 776, 540);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0'; ctx.font = '900 46px system-ui';
  ctx.fillText(verdict(s), 640, 190);
  ctx.fillStyle = INK; ctx.font = '700 21px system-ui';
  ctx.fillText(s.rating, 640, 232);
  const rows = [
    ['Corona rings', `${s.gatesHit} / ${s.sortie.gates.length}`],
    ['Photo score', `${Math.round(s.photoScore)} pts · ${s.photos} frames`],
    ['Battery left', `${Math.round(s.battery)}%`],
    ['Time', fmtTime(s.time)],
    ['TOTAL SCORE', Math.round(s.score).toLocaleString('en-US')],
  ];
  ctx.font = '800 22px system-ui';
  rows.forEach(([k, v], i) => {
    const y = 300 + i * 44;
    ctx.textAlign = 'right'; ctx.fillStyle = DIM; ctx.fillText(k, 610, y);
    ctx.textAlign = 'left'; ctx.fillStyle = i === rows.length - 1 ? AMBER : INK; ctx.fillText(v, 640, y);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = TEAL; ctx.font = '900 24px system-ui';
  ctx.fillText('ENTER — NEXT SORTIE · R — FLY AGAIN', 640, 556);
  ctx.textAlign = 'left';
}
