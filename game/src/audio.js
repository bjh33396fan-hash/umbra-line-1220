// ROLE: Synthesised sound for UMBRA LINE — no audio files. A soft electric
// motor whose pitch follows the throttle, wind that rises with speed, a
// camera shutter in the shadow, a chime through each corona ring and a
// low warning tone at the stall. Everything starts on the first keypress,
// as browsers require, and stays quiet in screenshot mode.

export function makeAudio() {
  let ctx = null, motor = null, motorGain = null, windGain = null;
  function start() {
    if (ctx) { ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      motor = ctx.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 70;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
      motorGain = ctx.createGain(); motorGain.gain.value = 0.0;
      motor.connect(filter).connect(motorGain).connect(ctx.destination); motor.start();
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
      const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 700;
      windGain = ctx.createGain(); windGain.gain.value = 0.0;
      wind.connect(wf).connect(windGain).connect(ctx.destination); wind.start();
    } catch { ctx = null; }
  }
  function blip(freq, dur, gain = 0.12, type = 'sine') {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    start,
    update(s) {
      if (!ctx) return;
      motor.frequency.value = 55 + s.throttle * 95 + s.speedKmh * 0.12;
      motorGain.gain.value = s.motorCut ? 0.004 : 0.018 + s.throttle * 0.03;
      windGain.gain.value = Math.min(0.07, s.speedKmh / 2600);
    },
    shutter() { blip(1900, 0.07, 0.1, 'square'); setTimeout(() => blip(1200, 0.06, 0.08, 'square'), 70); },
    gate() { blip(880, 0.35, 0.14); setTimeout(() => blip(1318, 0.45, 0.12), 110); },
    warn() { blip(220, 0.22, 0.1, 'triangle'); },
    land() { blip(523, 0.5, 0.13); setTimeout(() => blip(784, 0.7, 0.13), 160); },
  };
}
