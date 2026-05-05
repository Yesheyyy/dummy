import { Monster, Player } from '../types';
import { TileMap } from './map';
import { renderScene } from './raycaster';

const FOV = Math.PI / 2.5;

// Procedural monster sprite drawing functions
function drawZombie(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  spriteH: number,
  frame: number,
  dist: number
) {
  const w = spriteH * 0.6;
  const alpha = Math.min(1, Math.max(0, 1 - dist / 10));
  ctx.save();
  ctx.globalAlpha = alpha;

  // bob
  const bob = Math.sin(frame * Math.PI * 0.5) * spriteH * 0.03;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + spriteH * 0.5, w * 0.4, spriteH * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  const legSwing = Math.sin(frame * Math.PI * 0.5) * 8;
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(cx - w * 0.28, cy + spriteH * 0.15 + bob, w * 0.22, spriteH * 0.38);
  ctx.fillRect(cx + w * 0.06, cy + spriteH * 0.15 + bob + legSwing, w * 0.22, spriteH * 0.38);

  // torn shoes
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(cx - w * 0.3, cy + spriteH * 0.5 + bob, w * 0.26, spriteH * 0.06);
  ctx.fillRect(cx + w * 0.04, cy + spriteH * 0.5 + bob, w * 0.26, spriteH * 0.06);

  // torso (torn shirt)
  ctx.fillStyle = '#5a3a2a';
  ctx.fillRect(cx - w * 0.32, cy - spriteH * 0.1 + bob, w * 0.64, spriteH * 0.3);
  // blood stains
  ctx.fillStyle = 'rgba(160,20,20,0.7)';
  ctx.fillRect(cx - w * 0.1, cy - spriteH * 0.05 + bob, w * 0.15, spriteH * 0.12);
  ctx.fillRect(cx + w * 0.1, cy + bob, w * 0.08, spriteH * 0.08);

  // arms (outstretched)
  const armSwing = Math.sin(frame * Math.PI * 0.5 + Math.PI) * 6;
  ctx.fillStyle = '#6b4a30';
  ctx.fillRect(cx - w * 0.62, cy - spriteH * 0.05 + bob + armSwing, w * 0.32, spriteH * 0.12);
  ctx.fillRect(cx + w * 0.3, cy - spriteH * 0.05 + bob - armSwing, w * 0.32, spriteH * 0.12);

  // hands (clawed)
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(cx - w * 0.72, cy - spriteH * 0.06 + bob + armSwing, w * 0.14, spriteH * 0.1);
  ctx.fillRect(cx + w * 0.58, cy - spriteH * 0.06 + bob - armSwing, w * 0.14, spriteH * 0.1);

  // head
  ctx.fillStyle = '#7a6040';
  ctx.fillRect(cx - w * 0.26, cy - spriteH * 0.38 + bob, w * 0.52, spriteH * 0.32);

  // face rot
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(cx - w * 0.15, cy - spriteH * 0.22 + bob, w * 0.1, spriteH * 0.08);
  ctx.fillRect(cx + w * 0.05, cy - spriteH * 0.22 + bob, w * 0.1, spriteH * 0.08);

  // glowing eyes
  ctx.fillStyle = '#ff4400';
  ctx.shadowColor = '#ff2200';
  ctx.shadowBlur = 8;
  ctx.fillRect(cx - w * 0.18, cy - spriteH * 0.3 + bob, w * 0.1, spriteH * 0.07);
  ctx.fillRect(cx + w * 0.08, cy - spriteH * 0.3 + bob, w * 0.1, spriteH * 0.07);
  ctx.shadowBlur = 0;

  // mouth
  ctx.fillStyle = '#1a0808';
  ctx.fillRect(cx - w * 0.15, cy - spriteH * 0.1 + bob, w * 0.3, spriteH * 0.05);

  // teeth
  ctx.fillStyle = '#ccc';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - w * 0.12 + i * w * 0.07, cy - spriteH * 0.1 + bob, w * 0.04, spriteH * 0.04);
  }

  // hair (scraggly)
  ctx.fillStyle = '#1a0a00';
  ctx.fillRect(cx - w * 0.26, cy - spriteH * 0.38 + bob, w * 0.52, spriteH * 0.06);
  ctx.fillRect(cx - w * 0.3, cy - spriteH * 0.33 + bob, w * 0.08, spriteH * 0.08);
  ctx.fillRect(cx + w * 0.2, cy - spriteH * 0.35 + bob, w * 0.06, spriteH * 0.1);

  ctx.restore();
}

function drawGhost(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  spriteH: number,
  frame: number,
  dist: number
) {
  const w = spriteH * 0.55;
  const alpha = Math.min(0.75, Math.max(0, (1 - dist / 14) * 0.75));
  const float = Math.sin(Date.now() * 0.002 + frame) * spriteH * 0.04;
  ctx.save();
  ctx.globalAlpha = alpha;

  // ethereal glow
  const grad = ctx.createRadialGradient(cx, cy + float, 0, cx, cy + float, w);
  grad.addColorStop(0, 'rgba(180,220,255,0.3)');
  grad.addColorStop(1, 'rgba(100,180,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + float, w * 1.2, spriteH * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // body (translucent)
  ctx.fillStyle = 'rgba(200,230,255,0.6)';
  ctx.strokeStyle = 'rgba(150,200,255,0.8)';
  ctx.lineWidth = 2;

  // main form
  ctx.beginPath();
  ctx.arc(cx, cy - spriteH * 0.12 + float, w * 0.44, Math.PI, 0);
  ctx.lineTo(cx + w * 0.44, cy + spriteH * 0.28 + float);
  // wavy bottom
  const waveAmp = spriteH * 0.05;
  const steps = 5;
  for (let i = steps; i >= 0; i--) {
    const bx = cx - w * 0.44 + (i / steps) * w * 0.88;
    const by = cy + spriteH * 0.28 + float + Math.sin(i * 1.5 + frame * 0.8) * waveAmp;
    ctx.lineTo(bx, by);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // inner glow streaks
  ctx.strokeStyle = 'rgba(220,240,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.1, cy - spriteH * 0.3 + float);
  ctx.lineTo(cx - w * 0.15, cy + spriteH * 0.15 + float);
  ctx.moveTo(cx + w * 0.1, cy - spriteH * 0.28 + float);
  ctx.lineTo(cx + w * 0.12, cy + spriteH * 0.18 + float);
  ctx.stroke();

  // eye sockets (dark, hollow)
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.16, cy - spriteH * 0.12 + float, w * 0.09, spriteH * 0.07, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.16, cy - spriteH * 0.12 + float, w * 0.09, spriteH * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  // glowing pupils
  ctx.fillStyle = '#aaddff';
  ctx.shadowColor = '#88ccff';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(cx - w * 0.16, cy - spriteH * 0.12 + float, w * 0.04, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.16, cy - spriteH * 0.12 + float, w * 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // screaming mouth
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.beginPath();
  ctx.ellipse(cx, cy - spriteH * 0.01 + float, w * 0.12, spriteH * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // wispy trails
  ctx.strokeStyle = 'rgba(180,220,255,0.25)';
  ctx.lineWidth = 3;
  for (let t = 0; t < 3; t++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3 + t * w * 0.3, cy + spriteH * 0.28 + float);
    ctx.quadraticCurveTo(
      cx - w * 0.3 + t * w * 0.3 + Math.sin(Date.now() * 0.003 + t) * 10,
      cy + spriteH * 0.45 + float,
      cx - w * 0.25 + t * w * 0.3,
      cy + spriteH * 0.55 + float
    );
    ctx.stroke();
  }

  ctx.restore();
}

function drawGhoul(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  spriteH: number,
  frame: number,
  dist: number
) {
  const w = spriteH * 0.5;
  const alpha = Math.min(1, Math.max(0, 1 - dist / 12));
  const hunch = Math.sin(frame * Math.PI * 0.5) * spriteH * 0.02;
  ctx.save();
  ctx.globalAlpha = alpha;

  // dark aura
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 1.5);
  grad.addColorStop(0, 'rgba(40,0,60,0.4)');
  grad.addColorStop(1, 'rgba(40,0,60,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 1.5, spriteH * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + spriteH * 0.5, w * 0.5, spriteH * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs (bony, bent)
  ctx.fillStyle = '#2a1a3a';
  ctx.fillRect(cx - w * 0.3, cy + spriteH * 0.12 + hunch, w * 0.18, spriteH * 0.2);
  ctx.fillRect(cx + w * 0.12, cy + spriteH * 0.12 + hunch, w * 0.18, spriteH * 0.2);
  // clawed feet
  ctx.fillStyle = '#1a0a2a';
  ctx.fillRect(cx - w * 0.36, cy + spriteH * 0.3 + hunch, w * 0.26, spriteH * 0.08);
  ctx.fillRect(cx + w * 0.08, cy + spriteH * 0.3 + hunch, w * 0.26, spriteH * 0.08);
  // claw tips
  ctx.fillStyle = '#888';
  for (let c = 0; c < 3; c++) {
    ctx.fillRect(cx - w * 0.36 + c * w * 0.09, cy + spriteH * 0.36 + hunch, w * 0.04, spriteH * 0.05);
    ctx.fillRect(cx + w * 0.08 + c * w * 0.09, cy + spriteH * 0.36 + hunch, w * 0.04, spriteH * 0.05);
  }

  // hunched body
  ctx.fillStyle = '#2a1a3a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - spriteH * 0.05 + hunch, w * 0.38, spriteH * 0.2, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // long clawed arms
  const armY = cy - spriteH * 0.06 + hunch;
  ctx.strokeStyle = '#2a1a3a';
  ctx.lineWidth = w * 0.14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.3, armY);
  ctx.quadraticCurveTo(cx - w * 0.7, armY + spriteH * 0.06, cx - w * 0.85, armY + spriteH * 0.25);
  ctx.moveTo(cx + w * 0.3, armY);
  ctx.quadraticCurveTo(cx + w * 0.7, armY + spriteH * 0.06, cx + w * 0.85, armY + spriteH * 0.25);
  ctx.stroke();

  // claws on hands
  ctx.strokeStyle = '#aaa';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.85, armY + spriteH * 0.25);
    ctx.lineTo(cx - w * 0.85 - w * 0.05 + c * w * 0.06, armY + spriteH * 0.38);
    ctx.moveTo(cx + w * 0.85, armY + spriteH * 0.25);
    ctx.lineTo(cx + w * 0.85 - w * 0.05 + c * w * 0.06, armY + spriteH * 0.38);
    ctx.stroke();
  }

  // neck
  ctx.fillStyle = '#2a1a3a';
  ctx.fillRect(cx - w * 0.1, cy - spriteH * 0.26 + hunch, w * 0.2, spriteH * 0.1);

  // head (elongated skull-like)
  ctx.fillStyle = '#3a1a4a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - spriteH * 0.4 + hunch, w * 0.32, spriteH * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // eye glow (purple)
  ctx.shadowColor = '#cc00ff';
  ctx.shadowBlur = 15;
  ctx.fillStyle = '#dd44ff';
  ctx.beginPath();
  ctx.arc(cx - w * 0.15, cy - spriteH * 0.42 + hunch, w * 0.07, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.15, cy - spriteH * 0.42 + hunch, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // teeth (fangs)
  ctx.fillStyle = '#ddd';
  ctx.fillRect(cx - w * 0.14, cy - spriteH * 0.25 + hunch, w * 0.08, spriteH * 0.07);
  ctx.fillRect(cx + w * 0.06, cy - spriteH * 0.25 + hunch, w * 0.08, spriteH * 0.07);

  // particles
  ctx.fillStyle = 'rgba(160,0,220,0.4)';
  for (let p = 0; p < 4; p++) {
    const px2 = cx + Math.cos(frame * 1.5 + p * 1.57) * w * 0.8;
    const py2 = cy + Math.sin(frame * 1.5 + p * 1.57) * spriteH * 0.4;
    ctx.beginPath();
    ctx.arc(px2, py2, w * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  map: TileMap,
  player: Player,
  monsters: Monster[],
  w: number, h: number
) {
  const fov = FOV;
  const zBuffer = renderScene(ctx, map, player.pos.x, player.pos.y, player.angle, fov, w, h);

  // sort sprites back-to-front
  const sorted = [...monsters].sort((a, b) => {
    const da = (a.pos.x - player.pos.x) ** 2 + (a.pos.y - player.pos.y) ** 2;
    const db = (b.pos.x - player.pos.x) ** 2 + (b.pos.y - player.pos.y) ** 2;
    return db - da;
  });

  for (const m of sorted) {
    const dx = m.pos.x - player.pos.x;
    const dy = m.pos.y - player.pos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 14) continue;

    const spriteAngle = Math.atan2(dy, dx) - player.angle;
    let sa = spriteAngle;
    while (sa > Math.PI) sa -= 2 * Math.PI;
    while (sa < -Math.PI) sa += 2 * Math.PI;

    if (Math.abs(sa) > fov) continue;

    const spriteX = Math.floor((0.5 + sa / fov) * w);
    const spriteH = Math.floor(Math.min(h * 1.8, h / dist));
    const spriteTop = Math.floor(h / 2 - spriteH / 2);

    // occlusion: check z buffer around sprite center
    let visible = false;
    for (let c = spriteX - spriteH / 4; c < spriteX + spriteH / 4; c++) {
      const ci = Math.floor(c);
      if (ci >= 0 && ci < w && zBuffer[ci] > dist) { visible = true; break; }
    }
    if (!visible) continue;

    const cx = spriteX;
    const cy = spriteTop + spriteH / 2;

    if (m.kind === 'zombie') drawZombie(ctx, cx, cy, spriteH, m.animFrame, dist);
    else if (m.kind === 'ghost') drawGhost(ctx, cx, cy, spriteH, m.animFrame, dist);
    else drawGhoul(ctx, cx, cy, spriteH, m.animFrame, dist);
  }
}
