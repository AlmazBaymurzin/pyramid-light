// =====================================================================
// МАТЕМАТИКА И ТРАССИРОВКА ЛУЧА
// =====================================================================

export function angleToVector(deg) {
  const rad = deg * Math.PI / 180;
  return { dx: Math.cos(rad), dy: Math.sin(rad) };
}

export function reflect(dir, mirrorRotationDeg) {
  const rad = mirrorRotationDeg * Math.PI / 180;
  const nx = -Math.sin(rad);
  const ny = Math.cos(rad);
  const dot = dir.dx * nx + dir.dy * ny;
  return { dx: dir.dx - 2 * dot * nx, dy: dir.dy - 2 * dot * ny };
}

export function intersectRect(obj, origin, dir) {
  const x1 = obj.x, x2 = obj.x + obj.w;
  const y1 = obj.y, y2 = obj.y + obj.h;
  let tmin = -Infinity, tmax = Infinity;

  if (Math.abs(dir.dx) < 1e-9) {
    if (origin.x < x1 || origin.x > x2) return null;
  } else {
    let t1 = (x1 - origin.x) / dir.dx;
    let t2 = (x2 - origin.x) / dir.dx;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
  }
  if (Math.abs(dir.dy) < 1e-9) {
    if (origin.y < y1 || origin.y > y2) return null;
  } else {
    let t1 = (y1 - origin.y) / dir.dy;
    let t2 = (y2 - origin.y) / dir.dy;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
  }
  if (tmax < 0 || tmin > tmax) return null;
  const t = tmin > 0 ? tmin : tmax;
  if (t < 0.001) return null;
  return { t, point: { x: origin.x + dir.dx * t, y: origin.y + dir.dy * t } };
}

export function intersectMirror(m, origin, dir) {
  const rad = m.rotation * Math.PI / 180;
  const half = 28;
  const ax = m.x - Math.cos(rad) * half;
  const ay = m.y - Math.sin(rad) * half;
  const bx = m.x + Math.cos(rad) * half;
  const by = m.y + Math.sin(rad) * half;

  const ex = bx - ax, ey = by - ay;
  const rx = ax - origin.x, ry = ay - origin.y;

  const det = -dir.dx * ey + dir.dy * ex;
  if (Math.abs(det) < 1e-9) return null;

  const t = (-rx * ey + ry * ex) / det;
  const u = (dir.dx * ry - dir.dy * rx) / det;

  if (t < 0.001 || u < 0 || u > 1) return null;
  return { t, point: { x: origin.x + dir.dx * t, y: origin.y + dir.dy * t } };
}

// =====================================================================
// ТРАССИРОВКА
// - линзы прозрачные (луч идёт сквозь, линза активируется)
// - двери открываются линзами (opens_by), закрытая = стена
// - победа: активирована goal.lens (или все линзы, если goal нет)
// =====================================================================
export function traceBeam(level, mirrors) {
  const objects = [
    ...level.objects.filter(o => o.type !== 'mirror'),
    ...mirrors
  ];

  let origin = { x: level.source.x, y: level.source.y };
  let dir = angleToVector(level.source.angle);
  const path = [{ x: origin.x, y: origin.y }];
  const activatedLenses = new Set();
  let status = 'playing';
  let boomAt = null;
  let bounces = 0;

  while (bounces < 40) {
    let nearest = null;

    for (const obj of objects) {
      // Дверь: если её линза ещё не активирована — она стена.
      // Если активирована — луч проходит сквозь (пропускаем объект).
      if (obj.type === 'door' && activatedLenses.has(obj.opens_by)) {
        continue;
      }

      let hit;
      if (obj.type === 'mirror') hit = intersectMirror(obj, origin, dir);
      else hit = intersectRect(obj, origin, dir);

      if (hit && (!nearest || hit.t < nearest.t)) {
        nearest = { obj, t: hit.t, point: hit.point };
      }
    }

    if (!nearest) {
      path.push({ x: origin.x + dir.dx * 3000, y: origin.y + dir.dy * 3000 });
      break;
    }

    path.push(nearest.point);

    if (nearest.obj.type === 'wall' || nearest.obj.type === 'door') {
      break;
    }

    if (nearest.obj.type === 'dynamite') {
      status = 'lost';
      boomAt = nearest.point;
      break;
    }

    if (nearest.obj.type === 'lens') {
      activatedLenses.add(nearest.obj.id);
      origin = {
        x: nearest.point.x + dir.dx * 0.5,
        y: nearest.point.y + dir.dy * 0.5
      };
      continue;
    }

    if (nearest.obj.type === 'mirror') {
      const newDir = reflect(dir, nearest.obj.rotation);
      if (Math.hypot(newDir.dx - dir.dx, newDir.dy - dir.dy) < 0.001) break;
      dir = newDir;
      origin = {
        x: nearest.point.x + dir.dx * 0.5,
        y: nearest.point.y + dir.dy * 0.5
      };
      bounces++;
    }
  }

  const goalLens = level.goal?.lens;
  if (goalLens) {
    if (activatedLenses.has(goalLens)) status = 'won';
  } else {
    const allLenses = level.objects.filter(o => o.type === 'lens').map(o => o.id);
    if (allLenses.length > 0 && allLenses.every(id => activatedLenses.has(id))) {
      status = 'won';
    }
  }

  return { path, status, boomAt, activatedLenses: [...activatedLenses] };
}
