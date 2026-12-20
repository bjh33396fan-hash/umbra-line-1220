// ROLE: The campaign tables of UMBRA LINE — 16 sorties chasing one total
// eclipse, 96 corona gates, 64 thermals, 12 landing strips, 36 glider
// upgrades and 40 achievements. Every count in the title and HUD is read
// back from these arrays, so the numbers on screen are the numbers in play.
// Astronomer-pilot Mara Voss missed totality 18 years ago; today the moon's
// shadow races across the salt flats at supersonic speed and her solar
// glider must ride its edge: inside the shadow she can photograph the
// corona but her batteries do not charge; outside, the sun charges her
// fast while the shadow escapes. Shadow or sun, every few seconds.

const SORTIE_NAMES = [
  'First Contact', 'The Salt Mirror', 'Umbra Edge', 'Corona Run',
  'Diamond Ring', 'Shadow of the Moon', 'Cold Light', 'The Chase Truck',
  'Prominence', 'Baily\u2019s Beads', 'Totality Alley', 'The Long Minute',
  'Father\u2019s Camera', 'Edge of Night', 'Last Umbra', 'Eighteen Years',
];
const PLACES = [
  'Kestrel Salt Flat', 'Voss Observatory', 'Lake Mirage', 'Cinder Basin',
  'The White Mile', 'Alkali Wells', 'Mount Sable', 'Dry Harbor',
  'Glass Dunes', 'Fort Umbra', 'Serpent Playa', 'Nightfall Strip',
];
const GATE_KINDS = ['corona', 'prominence', 'diamond', 'bead', 'streamer', 'halo'];
const UPGRADE_BANKS = [
  ['Panel', 'Wing', 'Battery', 'Motor', 'Camera', 'Canopy'],
  ['weave', 'skin', 'cell', 'coil', 'lens', 'frame'],
  ['Mk I', 'Mk II', 'Mk III', 'Mk IV', 'Mk V', 'Mk VI'],
];
const ACHIEVEMENT_BANKS = [
  ['Shadow', 'Corona', 'Umbra', 'Diamond', 'Solar', 'Night', 'Salt', 'Eclipse'],
  ['Rider', 'Chaser', 'Photographer', 'Survivor', 'Dancer'],
];

// Deterministic seeded random so every sortie layout is stable and testable.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 12 named landing strips scattered along the shadow path.
export const STRIPS = PLACES.map((name, i) => ({
  id: i, name, heading: (i * 37 + 40) % 360, lengthM: 420 + (i % 5) * 90,
}));

// 36 upgrades: 6 systems x 6 marks. Owned upgrades bend the flight model
// (charge rate, cooling, stall speed, photo value) in flight.js.
export const UPGRADES = [];
for (let sys = 0; sys < 6; sys++) {
  for (let mk = 0; mk < 6; mk++) {
    UPGRADES.push({
      id: sys * 6 + mk,
      name: `${UPGRADE_BANKS[0][sys]} ${UPGRADE_BANKS[1][sys]} ${UPGRADE_BANKS[2][mk]}`,
      system: UPGRADE_BANKS[0][sys], mark: mk + 1, cost: 400 * (mk + 1) + sys * 150,
    });
  }
}

// 40 achievements earned across the campaign.
export const ACHIEVEMENTS = [];
for (const a of ACHIEVEMENT_BANKS[0]) {
  for (const b of ACHIEVEMENT_BANKS[1]) ACHIEVEMENTS.push({ name: `${a} ${b}` });
}

// 16 sorties. Each carries 6 corona gates (96 in all) and 4 thermals
// (64 in all) placed along a 9-15 km run down the shadow path, ending at
// one of the 12 strips. Later sorties: faster shadow, thinner battery,
// stronger crosswind, tighter gates.
export const SORTIES = SORTIE_NAMES.map((name, i) => {
  const rand = rng(1220 + i * 977);
  const lengthM = 6000 + i * 260;
  const gates = [];
  for (let g = 0; g < 6; g++) {
    gates.push({
      id: i * 6 + g, kind: GATE_KINDS[(i + g) % 6],
      distM: Math.round(lengthM * (0.14 + g * 0.145) + rand() * 300),
      // Corona rings hang inside the umbra, so threading one and keeping
      // the shadow are the same skill, not competing errands.
      x: Math.round((rand() * 1.25 - 0.85) * 100) / 100,
      altM: 180 + Math.round(rand() * 260),
      radius: Math.max(0.34, 0.52 - i * 0.008),
    });
  }
  const thermals = [];
  for (let t = 0; t < 4; t++) {
    thermals.push({
      id: i * 4 + t,
      distM: Math.round(lengthM * (0.2 + t * 0.21) + rand() * 400),
      x: Math.round((rand() * 1.6 - 0.8) * 100) / 100,
      strength: 2.2 + rand() * 2.4,
    });
  }
  return {
    id: i, name, lengthM, gates, thermals,
    strip: STRIPS[i % STRIPS.length],
    shadowSpeed: 0.55 + i * 0.045,       // how fast the umbra pulls away
    startBattery: Math.max(52, 88 - i * 2),
    wind: Math.round((rand() * 2 - 1) * (4 + i)) ,
    parSec: Math.round(lengthM / 44),
    brief: [
      'Ride the shadow edge. Photograph the corona, land before the light returns.',
      'The chase truck is below you. Stay cold, stay dark, stay in the umbra.',
      'Your father\u2019s film camera is loaded. Eighteen years ends today.',
    ][i % 3],
  };
});

export const COUNTS = {
  sorties: SORTIES.length,
  gates: SORTIES.reduce((n, s) => n + s.gates.length, 0),
  thermals: SORTIES.reduce((n, s) => n + s.thermals.length, 0),
  strips: STRIPS.length,
  upgrades: UPGRADES.length,
  achievements: ACHIEVEMENTS.length,
};
// 16 + 96 + 64 + 12 = 188, the number in the title.
export const TITLE_NUMBER = COUNTS.sorties + COUNTS.gates + COUNTS.thermals + COUNTS.strips;
