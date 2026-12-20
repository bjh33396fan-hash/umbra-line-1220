# UMBRA LINE — 16 sorties, 96 corona gates, 64 thermals, 12 strips: ride the eclipse shadow or chase the sun

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/bjh33396fan-hash/umbra-line-1220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/bjh33396fan-hash/umbra-line-1220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**16 sorties, 96 corona gates, 64 thermals, 12 landing strips** (188 in the
title), plus 36 glider upgrades and 40 achievements. A complete flight game
in static HTML5/Canvas: no network, no build step, keyboard and mouse.

Astronomer-pilot **Mara Voss** missed totality 18 years ago. Today the moon's
shadow races across the salt flats and her solar glider must ride its edge.
Inside the umbra she photographs the corona and her motor cools — but her
batteries do not charge. In sunlight the panels charge fast and the motor
heats — while the shadow escapes and the next eclipse is 18 years away.
Every few seconds the choice card asks again: **1 RIDE THE SHADOW** or
**2 CHASE THE SUN**.

## How to play

Open `game/index.html` in desktop Chrome (or `node serve.ts` and visit
localhost:8080). Press any key to fly.

- **W / S** throttle (W surges forward at once) · **A / D** or **← / →** roll
- **↑ / ↓** pitch · **F** flaps · **G** gear · **SPACE** corona photo
- **1 / 2** answer the shadow-or-sun choice (or click the card)
- **R** restart sortie · **ENTER** next sortie after landing

Thread the corona rings near their altitude, ride thermals for lift, keep
the shadow-keeping meter alive, and land on the named strip with gear down
before the battery, the heat, or the shadow runs out. Cutting the motor
glides you down in about twenty seconds; stall too slow and the nose drops.

## Structure

- `game/src/data.js` — campaign tables: 16 sorties, 96 gates, 64 thermals,
  12 strips, 36 upgrades, 40 achievements (counts read back from the arrays)
- `game/src/flight.js` — pure flight model: shadow/sun energy, stall,
  thermals, gates, landing verdicts; also runs the headless autopilot tests
- `game/src/world.js` — eclipse scene: shadow band, corona rings, strip,
  the glider large in frame
- `game/src/hud.js` — four-sided instrument furniture: checklist, radio,
  battery/heat/shadow meters, choice card, seven gauges
- `game/src/audio.js` — synthesised motor, wind, shutter, chimes
- `game/src/shots.js` — deterministic `?shot=cover|totality|stall|landing`
  scenes behind `screenshots/`
- `game/src/main.js` — loop, input, screen flow
- `main.ts` + `vendor/makefun-game.ts` — dossier builder from the kit
