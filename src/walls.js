// Edycja ścian połączonych w narożnikach: przesuwanie i zmiana długości tak, żeby sąsiednie ściany szły za nimi.
import { CATALOG } from './furniture.js';

const dirOf = (w) => { const a = (w.rot * Math.PI) / 180; return [Math.cos(a), Math.sin(a)]; };
const ends = (w) => { const [ux, uz] = dirOf(w); return [[w.x - ux * w.w / 2, w.z - uz * w.w / 2], [w.x + ux * w.w / 2, w.z + uz * w.w / 2]]; };
const r1 = (v) => Math.round(v * 10) / 10;

/** Wnętrze prostokąta wyznaczonego przez ściany poziome i pionowe (albo null). */
export function roomFromWalls(walls) {
  const hor = walls.filter((w) => Math.abs(Math.sin((w.rot * Math.PI) / 180)) < 0.01);
  const ver = walls.filter((w) => Math.abs(Math.cos((w.rot * Math.PI) / 180)) < 0.01);
  if (hor.length < 2 || ver.length < 2) return null;
  const top = hor.reduce((a, b) => (b.z < a.z ? b : a)), bot = hor.reduce((a, b) => (b.z > a.z ? b : a));
  const lef = ver.reduce((a, b) => (b.x < a.x ? b : a)), rig = ver.reduce((a, b) => (b.x > a.x ? b : a));
  const x0 = lef.x + lef.d / 2, x1 = rig.x - rig.d / 2, z0 = top.z + top.d / 2, z1 = bot.z - bot.d / 2;
  if (x1 - x0 < 50 || z1 - z0 < 50) return null;
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: Math.round(x1 - x0), d: Math.round(z1 - z0) };
}

export function sameRect(a, b) {
  return !!a && !!b && Math.abs(a.x - (b.x ?? 0)) < 3 && Math.abs(a.z - (b.z ?? 0)) < 3 && Math.abs(a.w - b.w) < 3 && Math.abs(a.d - b.d) < 3;
}

/**
 * Przesuwa końce ściany o dA i dB [cm]. Połączone ściany: składowa wzdłuż nich zmienia ich długość,
 * składowa w poprzek przesuwa je całe (i dalej ich sąsiadów). Drzwi, okna i rzeczy wiszące jadą ze ścianą.
 * Podłoga parteru i sufity dopasowane wcześniej do ścian dopasowują się ponownie.
 * Zwraca { changed: Set id, room: bool }.
 */
export function shiftWall(project, levelOf, wall, dA, dB) {
  const lv = levelOf(wall);
  const onLevel = (it) => levelOf(it) === lv;
  const walls = project.items.filter((it) => it.type === 'wall' && onLevel(it));
  const roomLevel = levelOf({ level: project.levels[0].id }) === lv;
  const before = roomFromWalls(walls);
  const fitRoom = roomLevel && sameRect(before, project.room);
  const ceilings = before ? project.items.filter((it) => it.type === 'ceiling' && onLevel(it) && sameRect(before, it)) : [];
  const changed = new Set([wall.id]);
  const attached = (w) => {
    const [[ax, az], [bx, bz]] = ends(w), L = Math.hypot(bx - ax, bz - az) || 1;
    return project.items.filter((it) => {
      if (it === w || it.type === 'wall' || !onLevel(it) || !(['door', 'window'].includes(it.type) || CATALOG[it.type]?.wallMount)) return false;
      const t = ((it.x - ax) * (bx - ax) + (it.z - az) * (bz - az)) / (L * L);
      if (t < -0.02 || t > 1.02) return false;
      return Math.abs((it.x - ax) * (bz - az) - (it.z - az) * (bx - ax)) / L <= w.d / 2 + (it.d ?? 0) + 3;
    });
  };
  const move = (list, qx, qz) => { for (const it of list) { it.x = r1(it.x + qx); it.z = r1(it.z + qz); changed.add(it.id); } };
  const seen = new Set([wall.id + ':0', wall.id + ':1']);
  const push = (P, dx, dz) => {
    if (Math.hypot(dx, dz) < 0.01) return;
    for (const w of walls) {
      const e = ends(w), tol = (w.d + wall.d) / 2 + 2;
      const i = e.findIndex(([x, z], k) => !seen.has(w.id + ':' + k) && Math.hypot(x - P[0], z - P[1]) <= tol);
      if (i < 0) continue;
      seen.add(w.id + ':' + i);
      const [ux, uz] = dirOf(w), par = dx * ux + dz * uz, qx = dx - par * ux, qz = dz - par * uz;
      const other = e[1 - i], hung = attached(w);
      w.w = Math.max(1, Math.round(w.w + (i === 1 ? par : -par)));
      w.x = r1(w.x + (par * ux) / 2 + qx); w.z = r1(w.z + (par * uz) / 2 + qz);
      move(hung, qx, qz);
      changed.add(w.id);
      if (Math.hypot(qx, qz) >= 0.01) { seen.add(w.id + ':' + (1 - i)); push(other, qx, qz); }
    }
  };
  // sama ściana
  const [A, B] = ends(wall), [ux, uz] = dirOf(wall), hung = attached(wall);
  const nA = [A[0] + dA[0], A[1] + dA[1]], nB = [B[0] + dB[0], B[1] + dB[1]];
  const mx = (dA[0] + dB[0]) / 2, mz = (dA[1] + dB[1]) / 2, mp = mx * ux + mz * uz;
  wall.w = Math.max(1, Math.round(Math.hypot(nB[0] - nA[0], nB[1] - nA[1])));
  wall.x = r1((nA[0] + nB[0]) / 2); wall.z = r1((nA[1] + nB[1]) / 2);
  move(hung, mx - mp * ux, mz - mp * uz);
  push(A, dA[0], dA[1]);
  push(B, dB[0], dB[1]);
  const after = roomFromWalls(walls);
  if (fitRoom && after) Object.assign(project.room, after);
  for (const c of ceilings) if (after) { Object.assign(c, { x: after.x, z: after.z, w: after.w, d: after.d }); changed.add(c.id); }
  return { changed, room: !!(fitRoom && after) };
}
