// ROLE: Deterministic screenshot scenes for UMBRA LINE. ?shot=cover,
// totality, stall or landing parks the simulation in a named moment —
// shadow-edge choice, deep totality, battery-empty glide, strip approach
// with the settlement checklist — so screenshots/ are real renders of the
// game's own code, reproducible byte for byte.

import { newFlight } from './flight.js';

export function shotState(name) {
  // Sortie 3, "Umbra Edge": mid-campaign numbers, the father's-camera
  // brief on the checklist, and gates already threaded for the cover.
  const s = newFlight(2);
  if (name === 'cover') {
    // Riding the burning edge, choice card live, corona ring ahead.
    Object.assign(s, {
      time: 96, distM: s.sortie.gates[1].distM - 620, nextGate: 1, gatesHit: 1,
      x: -0.28, shadowEdge: 0.18, inShadow: true, altM: 342, speedKmh: 132,
      throttle: 0.68, roll: -0.55, battery: 63, temp: 57, escape: 78,
      photos: 4, photoScore: 1840, score: 5240, choice: { until: 96 + 7 },
      message: 'TOTALITY IN 40s — SHADOW OR SUN?', messageTimer: 9,
    });
  } else if (name === 'totality') {
    Object.assign(s, {
      time: 118, distM: s.sortie.gates[3].distM - 480, nextGate: 3, gatesHit: 3,
      x: -0.62, shadowEdge: 0.3, inShadow: true, altM: 388, speedKmh: 124,
      throttle: 0.5, roll: 0.3, battery: 41, temp: 34, escape: 96,
      photos: 9, photoScore: 4210, score: 11860,
      message: 'DEEP TOTALITY — CORONA STREAMERS', messageTimer: 9,
    });
  } else if (name === 'stall') {
    Object.assign(s, {
      time: 132, distM: s.sortie.gates[4].distM - 900, nextGate: 4, gatesHit: 3, gatesMissed: 1,
      x: 0.42, shadowEdge: -0.1, inShadow: false, altM: 196, speedKmh: 49,
      throttle: 0, roll: 0.5, pitch: 0.4, vspeed: -14.5, battery: 0, temp: 88,
      escape: 34, stall: true, motorCut: true, photos: 6, photoScore: 2960, score: 9340,
    });
  } else if (name === 'landing') {
    Object.assign(s, {
      time: 141, distM: s.sortie.lengthM - 540, nextGate: 6, gatesHit: 5, gatesMissed: 1,
      x: 0.05, shadowEdge: 0.55, inShadow: true, altM: 118, speedKmh: 96,
      throttle: 0.28, roll: -0.18, pitch: -0.3, vspeed: -3.2, flaps: 2, gear: true,
      battery: 29, temp: 46, escape: 71, photos: 11, photoScore: 5120, score: 16940,
      message: 'STRIP AHEAD — GEAR DOWN, FLAPS FULL', messageTimer: 9,
    });
  }
  return s;
}
