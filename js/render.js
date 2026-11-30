// =====================================================================
// ОТРИСОВКА
// =====================================================================
export function draw(ctx, canvas, level, mirrors, trace) {
  const bg = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 3, 40,
    canvas.width / 2, canvas.height / 2, canvas.width
  );
  bg.addColorStop(0, '#2a1a0a');
  bg.addColorStop(1, '#0a0502');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawBeam(ctx, trace.path, trace.status);

  // Двери — с учётом активированных линз
  for (const o of level.objects) {
    if (o.type === 'door') {
      const open = trace.activatedLenses.includes(o.opens_by);
      drawDoor(ctx, o, open);
    }
  }

  for (const o of level.objects) if (o.type === 'wall') drawWall(ctx, o);
  for (const o of level.objects) if (o.type === 'dynamite') drawDynamite(ctx, o);

  for (const o of level.objects) {
    if (o.type === 'lens') {
      const active = trace.activatedLenses.includes(o.id);
      drawLens(ctx, o, active);
    }
  }

  for (const m of mirrors) drawMirror(ctx, m);
  drawSource(ctx, level.source);

  if (trace.status === 'lost' && trace.boomAt) drawBoom(ctx, trace.boomAt);
}

function drawWall(ctx, w) {
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.strokeStyle = '#6a4020';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
}

function drawDoor(ctx, door, open) {
  if (open) {
    ctx.strokeStyle = 'rgba(120, 90, 60, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(door.x, door.y, door.w, door.h);
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(door.x, door.y, door.w, door.h);
    ctx.strokeStyle = '#8a6030';
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x, door.y, door.w, door.h);

    ctx.fillStyle = 'rgba(255, 200, 100, 0.5)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('𓂀', door.x + door.w / 2, door.y + door.h / 2);
  }
}

function drawMirror(ctx, m) {
  const rad = m.rotation * Math.PI / 180;
  const half = 28;
  const dx = Math.cos(rad) * half;
  const dy = Math.sin(rad) * half;

  ctx.shadowColor = 'rgba(140, 200, 255, 0.9)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#d0e8ff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(m.x - dx, m.y - dy);
  ctx.lineTo(m.x + dx, m.y + dy);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(m.x - dx, m.y - dy);
  ctx.lineTo(m.x + dx, m.y + dy);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#4a90d0';
  ctx.beginPath();
  ctx.arc(m.x, m.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawLens(ctx, l, active) {
  ctx.shadowColor = active ? '#ffdd88' : 'rgba(200,180,120,0.4)';
  ctx.shadowBlur = active ? 40 : 8;

  const grad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
  if (active) {
    grad.addColorStop(0, '#fff4c0');
    grad.addColorStop(0.5, '#ffdd66');
    grad.addColorStop(1, '#aa7722');
  } else {
    grad.addColorStop(0, '#8a7550');
    grad.addColorStop(1, '#4a3a20');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = active ? '#fff' : '#998866';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = active ? 'rgba(255,255,255,0.8)' : 'rgba(180,160,120,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(l.x - l.r * 0.5, l.y);
  ctx.lineTo(l.x + l.r * 0.5, l.y);
  ctx.moveTo(l.x, l.y - l.r * 0.5);
  ctx.lineTo(l.x, l.y + l.r * 0.5);
  ctx.stroke();
}

function drawDynamite(ctx, d) {
  const cx = d.x + d.w / 2;
  const cy = d.y + d.h / 2;

  ctx.shadowColor = 'rgba(255, 60, 30, 0.7)';
  ctx.shadowBlur = 15;
  const grad = ctx.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, d.w * 0.7);
  grad.addColorStop(0, '#d04030');
  grad.addColorStop(1, '#6a1010');
  ctx.fillStyle = grad;
  ctx.fillRect(d.x, d.y, d.w, d.h);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ff5040';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.x, d.y, d.w, d.h);

  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h / 3);
  ctx.lineTo(d.x + d.w, d.y + d.h / 3);
  ctx.moveTo(d.x, d.y + 2 * d.h / 3);
  ctx.lineTo(d.x + d.w, d.y + 2 * d.h / 3);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚠', cx, cy);
}

function drawSource(ctx, s) {
  ctx.shadowColor = '#ffdd44';
  ctx.shadowBlur = 40;
  const grad = ctx.createRadialGradient(s.x, s.y, 3, s.x, s.y, 14);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, '#ffea88');
  grad.addColorStop(1, '#ffaa22');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,220,100,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Date.now() / 2000;
    ctx.beginPath();
    ctx.moveTo(s.x + Math.cos(a) * 18, s.y + Math.sin(a) * 18);
    ctx.lineTo(s.x + Math.cos(a) * 26, s.y + Math.sin(a) * 26);
    ctx.stroke();
  }
}

function drawBeam(ctx, path, status) {
  if (path.length < 2) return;
  const color = status === 'won' ? 'rgba(120,255,180,0.95)' : 'rgba(255,220,100,0.95)';
  const glow = status === 'won' ? '#44ff88' : '#ffcc44';

  ctx.shadowColor = glow;
  ctx.shadowBlur = 25;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
  ctx.stroke();

  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
  ctx.stroke();

  ctx.shadowBlur = 0;
}

function drawBoom(ctx, at) {
  const t = Date.now() / 100;
  const pulse = 1 + Math.sin(t * 3) * 0.15;
  const r = 55 * pulse;

  ctx.fillStyle = 'rgba(255, 120, 20, 0.7)';
  ctx.beginPath(); ctx.arc(at.x, at.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 80, 0.9)';
  ctx.beginPath(); ctx.arc(at.x, at.y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 220, 1)';
  ctx.beginPath(); ctx.arc(at.x, at.y, r * 0.25, 0, Math.PI * 2); ctx.fill();
}
