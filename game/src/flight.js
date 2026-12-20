// ROLE: The flight model of UMBRA LINE — pure simulation, no rendering.
// A solar glider rides the edge of the moon's shadow: inside the umbra the
// corona camera earns and the motor cools but the battery does not charge;
// in sunlight the panels charge fast, the motor heats, and the shadow
// escapes. Throttle, roll, pitch, flaps, gear, stall, thermals, corona
// gates and the landing strip all resolve here, so the same code that
// flies the game also runs the headless autopilot tests.

import { SORTIES } from './data.js';

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function newFlight(sortieId = 0, upgradesOwned = 0) {
  const sortie = SORTIES[sortieId % SORTIES.length];
  return {
    sortie, time: 0, phase: 'fly', // fly | landed | crashed | escaped
    x: -0.15, altM: 330, speedKmh: 118, throttle: 0.55, roll: 0, pitch: 0,
    vspeed: 0, heading: 142, distM: 0, battery: sortie.startBattery,
    temp: 42, flaps: 0, gear: false, camera: true,
    shadowEdge: 0.12, inShadow: true, escape: 100, // shadow-keeping meter
    gatesHit: 0, gatesMissed: 0, nextGate: 0, photos: 0, photoScore: 0,
    score: 0, stall: false, motorCut: false, choice: null, choiceTimer: 14,
    message: '', messageTimer: 0, rating: '', upgradesOwned,
    chargeBonus: 1 + Math.min(0.6, upgradesOwned * 0.02),
    landedAtM: 0, snapFlash: 0,
  };
}

function say(s, text) { s.message = text; s.messageTimer = 4; }

// One simulation step. input: {throttleUp, throttleDown, rollL, rollR,
// pitchUp, pitchDown, flap, gear, snap, choose} booleans/edge events.
export function step(s, dt, input = {}) {
  if (s.phase !== 'fly') return s;
  const sortie = s.sortie;
  s.time += dt;
  s.messageTimer = Math.max(0, s.messageTimer - dt);
  s.snapFlash = Math.max(0, s.snapFlash - dt * 3);

  // --- controls: W/S throttle answers instantly, A/D roll, arrows pitch
  if (input.throttleUp) s.throttle = clamp(s.throttle + dt * 0.9, 0, 1);
  if (input.throttleDown) s.throttle = clamp(s.throttle - dt * 0.9, 0, 1);
  if (input.flap) { s.flaps = (s.flaps + 1) % 3; say(s, `Flaps ${['up', 'half', 'full'][s.flaps]}`); }
  if (input.gear) { s.gear = !s.gear; say(s, s.gear ? 'Gear down' : 'Gear up'); }
  if (input.snap && s.inShadow && s.camera) {
    s.photos++; s.photoScore += 260; s.score += 260; s.snapFlash = 1;
    say(s, 'Corona frame captured +260');
  }
  const rollTarget = (input.rollR ? 1 : 0) - (input.rollL ? 1 : 0);
  s.roll += (rollTarget - s.roll) * Math.min(1, dt * 5);
  const pitchTarget = (input.pitchUp ? 1 : 0) - (input.pitchDown ? 1 : 0);
  s.pitch += (pitchTarget - s.pitch) * Math.min(1, dt * 4);

  // --- shadow or sun: the heart of the game
  // The umbra edge drifts and slowly pulls ahead; the glider is in shadow
  // when it stays left of the edge. Sunlight charges and heats; shadow
  // cools, photographs, and keeps the escape meter alive.
  s.shadowEdge = clamp(s.shadowEdge + Math.sin(s.time * 0.11 + sortie.id) * dt * 0.05, -0.7, 0.85);
  // The umbra has width: Mara is in totality while she stays left of the
  // burning edge plus its penumbra margin, so gates hanging near the edge
  // can be threaded without instantly losing the shadow.
  s.inShadow = s.x < s.shadowEdge + 0.3;
  if (s.inShadow) {
    s.escape = clamp(s.escape + dt * 2.8, 0, 100);
    s.temp = clamp(s.temp - dt * 1.7, 18, 130);
    if (s.camera) { s.photoScore += dt * 42; s.score += dt * 42; }
  } else {
    s.escape = clamp(s.escape - dt * (0.85 + sortie.shadowSpeed * 0.95), 0, 100);
    s.battery = clamp(s.battery + dt * 1.55 * s.chargeBonus, 0, 100);
    s.temp = clamp(s.temp + dt * (0.45 + s.throttle * 0.95), 18, 130);
  }
  if (s.escape <= 0 && s.phase === 'fly') {
    s.phase = 'escaped'; s.rating = 'The shadow outran you. Next eclipse: 18 years.';
    return s;
  }

  // --- motor, battery, heat
  s.motorCut = s.battery <= 0.5 || s.temp >= 118;
  const power = s.motorCut ? 0 : s.throttle;
  if (!s.motorCut) s.battery = clamp(s.battery - dt * (0.1 + s.throttle * 0.36), 0, 100);
  if (s.temp >= 118) say(s, 'Motor overheated — dive into the shadow to cool');

  // --- speed, lift, stall: W visibly surges the terrain past; cutting the
  // motor bleeds speed, the nose drops, and the ground arrives in ~20 s.
  const targetSpeed = 50 + power * 152 - s.pitch * 18 - s.flaps * 9 - (s.gear ? 7 : 0);
  s.speedKmh += (targetSpeed - s.speedKmh) * Math.min(1, dt * (power > 0.05 ? 0.85 : 0.5));
  const stallSpeed = 58 - s.flaps * 7;
  s.stall = s.speedKmh < stallSpeed;
  let lift = (s.speedKmh - 126) * 0.03 + s.pitch * 8.5 + s.flaps * 0.35;
  if (s.stall) lift = -16 - (stallSpeed - s.speedKmh) * 0.4;
  // thermals: columns of rising air over the hot salt
  for (const t of sortie.thermals) {
    if (Math.abs(s.distM - t.distM) < 260 && Math.abs(s.x - t.x) < 0.34) {
      lift += t.strength; if (!s.inShadow) s.battery = clamp(s.battery + dt * 0.8, 0, 100);
    }
  }
  s.vspeed += (lift - s.vspeed) * Math.min(1, dt * 2.2);
  s.altM += s.vspeed * dt;
  s.x = clamp(s.x + (s.roll * 0.62 + sortie.wind * 0.004) * dt, -1.25, 1.25);
  s.heading = (142 + s.roll * 38 + 360) % 360;
  s.distM += (s.speedKmh / 3.6) * dt;
  s.score += dt * 6;

  // --- corona gates: thread the ring near its altitude for the big score
  const gate = sortie.gates[s.nextGate];
  if (gate && s.distM >= gate.distM) {
    const dx = Math.abs(s.x - gate.x), dAlt = Math.abs(s.altM - gate.altM);
    if (dx < gate.radius && dAlt < 130) {
      const perfect = dx < gate.radius * 0.45 && dAlt < 55;
      const pts = perfect ? 1500 : 900;
      s.gatesHit++; s.score += pts;
      say(s, `${perfect ? 'PERFECT' : 'Gate'} ${gate.kind} ring +${pts}`);
    } else {
      s.gatesMissed++; say(s, `Missed the ${gate.kind} ring`);
    }
    s.nextGate++;
  }

  // --- the recurring choice: keys 1/2, or click the card
  s.choiceTimer -= dt;
  if (!s.choice && s.choiceTimer <= 0 && s.distM < sortie.lengthM - 1600) {
    s.choice = { until: s.time + 9 };
  }
  if (s.choice && s.time > s.choice.until) { s.choice = null; s.choiceTimer = 16; }
  if (s.choice && (input.choose === 1 || input.choose === 2)) {
    if (input.choose === 1) { // ride the shadow
      s.x = clamp(s.shadowEdge - 0.45, -1.1, 1.1); s.escape = clamp(s.escape + 16, 0, 100);
      s.photoScore += 500; s.score += 500; say(s, 'You dive into the umbra. Corona +500');
    } else { // chase the sun
      s.x = clamp(s.shadowEdge + 0.5, -1.1, 1.1);
      s.battery = clamp(s.battery + 14, 0, 100); s.temp = clamp(s.temp + 9, 0, 130);
      say(s, 'Sunlight floods the panels. Battery +14');
    }
    s.choice = null; s.choiceTimer = 17;
  }

  // --- ground contact: strip landing, rough landing, or crash
  if (s.altM <= 0) {
    s.altM = 0; s.landedAtM = s.distM;
    const nearStrip = Math.abs(s.distM - sortie.lengthM) < 900 && Math.abs(s.x) < 0.55;
    if (nearStrip && s.gear && s.speedKmh < 118 && s.vspeed > -9) {
      s.phase = 'landed';
      const soft = s.vspeed > -3.5;
      s.score += soft ? 2000 : 1200;
      s.rating = soft ? 'Feather landing under the corona.' : 'Firm arrival. The film survived.';
    } else if (s.speedKmh < 82 && s.vspeed > -11) {
      s.phase = 'landed'; s.score += 450;
      s.rating = 'Rough salt-flat landing. The chase truck is coming.';
    } else {
      s.phase = 'crashed'; s.rating = 'The glider broke on the salt. The shadow moved on.';
    }
  }
  return s;
}

// Sortie verdict used by the settlement screen.
export function verdict(s) {
  const total = s.sortie.gates.length;
  if (s.phase === 'landed' && s.gatesHit === total) return 'TOTALITY MASTERED';
  if (s.phase === 'landed' && s.gatesHit >= total - 2) return 'CORONA CAPTURED';
  if (s.phase === 'landed') return 'HOME BEFORE DARK';
  if (s.phase === 'escaped') return 'SHADOW LOST';
  return 'SALT AND SILENCE';
}
