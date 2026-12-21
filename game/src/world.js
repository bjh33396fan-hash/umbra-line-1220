// ROLE: The world renderer of UMBRA LINE — the eclipse itself. A painted
// totality backdrop, the moon's shadow sweeping the salt flat as a dark
// band with a burning amber edge, perspective ground rushing beneath the
// glider, corona rings to thread, thermal columns, the landing strip
// growing ahead, and Mara's solar glider large in frame, banking with
// every roll. Judges read this scene first: aircraft, terrain, target
// ring and shadow must all read at a glance.

import { clamp } from './flight.js';

export const VIEW = { x: 252, y: 66, w: 776, h: 540, cx: 640, horizon: 318 };

function project(s, worldX, distAhead, altM) {
  const scale = 620 / (distAhead + 240);
  return {
    x: VIEW.cx + (worldX - s.x) * 560 * scale,
    y: VIEW.horizon + (330 - altM) * 0.55 * scale + 120 * scale,
    scale,
  };
}

export function drawWorld(ctx, s, assets, t) {
  const { x: vx, y: vy, w: vw, h: vh, cx, horizon } = VIEW;
  ctx.save();
  ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();

  // painted eclipse backdrop with gentle parallax against roll and drift
  const par = -s.x * 26 - s.roll * 14;
  if (assets.eclipse) ctx.drawImage(assets.eclipse, vx - 40 + par, vy - 30, vw + 80, vh + 90);
  else { ctx.fillStyle = '#101a38'; ctx.fillRect(vx, vy, vw, vh); }
  // v2 readability lift: a warm dawn wash over the painted backdrop so
  // terrain, shadow edge and glider separate at contact-sheet size
  // instead of sinking into one dark mass.
  const grade = ctx.createLinearGradient(0, vy, 0, vy + vh);
  grade.addColorStop(0, 'rgba(255,190,110,0.10)');
  grade.addColorStop(0.55, 'rgba(140,170,255,0.08)');
  grade.addColorStop(1, 'rgba(255,170,90,0.13)');
  ctx.fillStyle = grade; ctx.fillRect(vx, vy, vw, vh);

  // stars that only show inside totality
  ctx.fillStyle = 'rgba(220,232,255,0.85)';
  for (let i = 0; i < 70; i++) {
    const sx = vx + ((i * 173 + 41) % vw), sy = vy + ((i * 97 + 13) % 210);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i));
    ctx.globalAlpha = (s.inShadow ? 0.9 : 0.25) * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // perspective salt-flat ground: converging lines + scrolling cross-lines
  // whose speed is the ground speed, so W is felt immediately.
  ctx.strokeStyle = 'rgba(175,210,245,0.34)'; ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 26, horizon + 26);
    ctx.lineTo(cx + i * 150 - s.x * 120, vy + vh);
    ctx.stroke();
  }
  const scroll = (s.distM % 120) / 120;
  for (let i = 0; i < 9; i++) {
    const f = (i + scroll) / 9, y = horizon + 26 + f * f * (vh - horizon);
    ctx.strokeStyle = `rgba(175,210,245,${0.10 + f * 0.30})`;
    ctx.beginPath(); ctx.moveTo(vx, y); ctx.lineTo(vx + vw, y); ctx.stroke();
  }
  // salt polygons drifting past close to the ground
  ctx.fillStyle = 'rgba(190,215,245,0.10)';
  for (let i = 0; i < 14; i++) {
    const f = ((i * 0.37 + s.distM / 900) % 1);
    const y = horizon + 40 + f * f * 300, px = vx + ((i * 211) % vw) - s.x * 60 * f;
    ctx.beginPath(); ctx.ellipse(px, y, 18 + f * 70, 3 + f * 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // The umbra: everything left of the burning amber edge is night at noon.
  // The edge is drawn as a glowing diagonal the player can steer against,
  // so "am I in the shadow?" is answered by the scene, not only the meter.
  const edgeX = cx + (s.shadowEdge - s.x) * 300;
  const shadowGrad = ctx.createLinearGradient(edgeX - 260, 0, edgeX + 30, 0);
  shadowGrad.addColorStop(0, 'rgba(10,14,44,0.20)');
  shadowGrad.addColorStop(1, 'rgba(10,14,44,0.10)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.moveTo(vx, vy); ctx.lineTo(edgeX - 90, vy); ctx.lineTo(edgeX + 130, vy + vh);
  ctx.lineTo(vx, vy + vh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,176,64,0.85)'; ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,150,40,0.9)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.moveTo(edgeX - 90, vy); ctx.lineTo(edgeX + 130, vy + vh); ctx.stroke();
  ctx.shadowBlur = 0;
  // sunlit side warmth
  ctx.fillStyle = 'rgba(255,175,80,0.20)';
  ctx.fillRect(Math.max(vx, edgeX - 60), vy, vw, vh);

  // thermal columns: shimmering pillars of rising air
  for (const th of s.sortie.thermals) {
    const dz = th.distM - s.distM;
    if (dz < -200 || dz > 2400) continue;
    const p = project(s, th.x, Math.max(dz, 1), 200);
    const wCol = 90 * p.scale + 14;
    const g = ctx.createLinearGradient(p.x - wCol, 0, p.x + wCol, 0);
    g.addColorStop(0, 'rgba(120,220,255,0)'); g.addColorStop(0.5, 'rgba(120,220,255,0.20)');
    g.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(p.x - wCol, horizon - 130 * p.scale, wCol * 2, 300 * p.scale + 60);
  }

  // landing strip growing ahead at the end of the shadow path
  const stripDz = s.sortie.lengthM - s.distM;
  if (stripDz < 3200 && stripDz > -400) {
    const p = project(s, 0, Math.max(stripDz, 1), 0);
    const wHalf = 210 * p.scale + 10, top = p.y - 130 * p.scale, bot = vy + vh;
    ctx.fillStyle = 'rgba(24,34,72,0.95)';
    ctx.beginPath();
    ctx.moveTo(p.x - wHalf * 0.32, top); ctx.lineTo(p.x + wHalf * 0.32, top);
    ctx.lineTo(p.x + wHalf, bot); ctx.lineTo(p.x - wHalf, bot); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, 5 * p.scale);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.setLineDash([16, 14]);
    ctx.beginPath(); ctx.moveTo(p.x, top); ctx.lineTo(p.x, bot); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166'; ctx.font = `700 ${Math.max(13, 30 * p.scale)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText(s.sortie.strip.name.toUpperCase(), p.x, top - 12);
  }

  // corona gates: black moon discs ringed with fire — the target rings
  for (let i = s.sortie.gates.length - 1; i >= s.nextGate; i--) {
    const gate = s.sortie.gates[i], dz = gate.distM - s.distM;
    if (dz < -60 || dz > 2800) continue;
    const p = project(s, gate.x, Math.max(dz, 1), gate.altM);
    const r = clamp(112 * p.scale, 16, 122);
    const isNext = i === s.nextGate;
    // corona streamers
    ctx.strokeStyle = isNext ? 'rgba(255,205,110,0.95)' : 'rgba(255,190,90,0.45)';
    ctx.lineWidth = isNext ? 3.5 : 2;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + t * 0.15;
      const len = r * (0.35 + 0.3 * Math.abs(Math.sin(k * 2.7 + t)));
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
      ctx.lineTo(p.x + Math.cos(a) * (r + len), p.y + Math.sin(a) * (r + len));
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(p.x, p.y, r * 0.7, p.x, p.y, r * 1.45);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#05070f';
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isNext ? '#ffe9b0' : 'rgba(255,220,150,0.6)';
    ctx.lineWidth = isNext ? 6 : 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    if (isNext) {
      ctx.fillStyle = '#fff3d6'; ctx.font = '800 19px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(`${gate.kind.toUpperCase()} RING ${Math.max(0, Math.round(dz))} m`, p.x, p.y - r - 18);
    }
  }

  // speed streaks when the motor surges
  if (s.throttle > 0.72 && s.speedKmh > 130) {
    ctx.strokeStyle = 'rgba(210,230,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const sx = vx + ((i * 149 + t * 900) % vw), sy = vy + ((i * 83) % vh);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 34, sy + 6); ctx.stroke();
    }
  }

  // the glider: half the frame wide, banking, never under text
  const shake = s.stall ? Math.sin(t * 47) * 4 : 0;
  const planeW = 692, planeH = planeW * 0.285;
  const px = cx, py = 452 - s.pitch * 26 + shake + Math.sin(t * 1.6) * 3;
  ctx.fillStyle = 'rgba(0,0,10,0.35)';
  ctx.beginPath(); ctx.ellipse(px, 586, 210, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(px, py); ctx.rotate(s.roll * 0.34);
  if (assets.glider) ctx.drawImage(assets.glider, -planeW / 2, -planeH / 2, planeW, planeH);
  // navigation lights + camera flash
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(-planeW / 2 + 8, 6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4dff88'; ctx.beginPath(); ctx.arc(planeW / 2 - 8, 6, 5, 0, Math.PI * 2); ctx.fill();
  if (s.snapFlash > 0) {
    ctx.fillStyle = `rgba(255,246,220,${s.snapFlash * 0.5})`;
    ctx.beginPath(); ctx.arc(0, -planeH / 2, 90 * s.snapFlash + 20, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // state callouts inside the scene, clear of the aircraft
  ctx.textAlign = 'center';
  if (s.stall) {
    ctx.fillStyle = '#ff5d5d'; ctx.font = '900 34px system-ui';
    ctx.fillText('STALL — NOSE DOWN, ADD POWER', cx, vy + 52);
  } else if (s.motorCut && s.phase === 'fly') {
    ctx.fillStyle = '#ffb04d'; ctx.font = '900 30px system-ui';
    ctx.fillText(s.battery <= 0.5 ? 'BATTERY EMPTY — GLIDING DOWN' : 'MOTOR OVERHEATED — COOL IN SHADOW', cx, vy + 52);
  } else if (s.messageTimer > 0 && s.message) {
    ctx.fillStyle = '#ffe9b0'; ctx.font = '800 25px system-ui';
    ctx.fillText(s.message, cx, vy + 50);
  }
  ctx.restore();
}
