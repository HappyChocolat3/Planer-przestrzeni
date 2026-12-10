// Lustra łazienkowe, półki ścienne i akcesoria dla kota.
// Elementy z wallMount: true „przyklejają się” tyłem do najbliższej ściany.
import * as THREE from 'three';
import { addBox, addCyl, addRounded, boxGeo } from './geometry.js';
import { getMaterial } from './materials.js';
import { CATALOG, legs4, S, mirrorMesh } from './furniture.js';

const glow = (color) => new THREE.MeshStandardMaterial({ color: '#000000', emissive: new THREE.Color(color), emissiveIntensity: 1.4 });

// ===================== LUSTRA =====================
function mirrorRoundLed(item, m) {
  const g = new THREE.Group();
  const { w, h } = item.m;
  const r = Math.min(w, h) / 2;
  const back = addCyl(g, m('frame'), r - 0.01, 0.03, 0, 0, -0.02, 48);
  back.rotation.x = Math.PI / 2;
  back.position.set(0, h / 2, -0.02);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.015, 0.008, 8, 64), glow(item.parts?.light?.color ?? '#fff2d6'));
  ring.position.set(0, h / 2, -0.004);
  g.add(ring);
  const mir = mirrorMesh(new THREE.CircleGeometry(r - 0.03, 64), 2 * r, 2 * r);
  mir.position.set(0, h / 2, 0.002);
  g.add(mir);
  return g;
}

function mirrorRectLed(item, m) {
  const g = new THREE.Group();
  const { w, h } = item.m;
  addBox(g, m('frame'), w, h, 0.025, 0, 0, -0.0125);
  const L = glow(item.parts?.light?.color ?? '#fff2d6');
  const e = 0.012;
  addBox(g, L, w - 0.06, e, 0.004, 0, 0.03, 0.001);
  addBox(g, L, w - 0.06, e, 0.004, 0, h - 0.03 - e, 0.001);
  addBox(g, L, e, h - 0.06, 0.004, -w / 2 + 0.03, 0.03, 0.001);
  addBox(g, L, e, h - 0.06, 0.004, w / 2 - 0.03 - e, 0.03, 0.001);
  const mir = mirrorMesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), w, h);
  mir.position.set(0, h / 2, 0.003);
  g.add(mir);
  return g;
}

function mirrorShelf(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const mh = h - 0.06;
  addBox(g, m('frame'), w, mh, 0.02, 0, 0.06, -d / 2 + 0.01);
  const mir = mirrorMesh(new THREE.PlaneGeometry(w - 0.04, mh - 0.04), w, mh);
  mir.position.set(0, 0.06 + mh / 2, -d / 2 + 0.021);
  g.add(mir);
  addBox(g, getMaterial('glass', '#dfeef0'), w, 0.01, d - 0.02, 0, 0.0, 0.01);
  for (const s of [-1, 1]) addBox(g, getMaterial('chrome', '#ffffff'), 0.02, 0.03, d - 0.02, s * (w / 2 - 0.05), -0.02, 0.01);
  return g;
}

function mirrorArch(item, m) {
  const g = new THREE.Group();
  const { w, h } = item.m;
  // łuk u góry: prostokąt + półkole
  const r = w / 2, shape = new THREE.Shape();
  shape.moveTo(-r, 0); shape.lineTo(r, 0); shape.lineTo(r, h - r); shape.absarc(0, h - r, r, 0, Math.PI, false); shape.lineTo(-r, 0);
  const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }), m('frame'));
  frame.position.z = -0.025;
  frame.castShadow = true;
  g.add(frame);
  const inner = new THREE.Shape(), ri = r - 0.03;
  inner.moveTo(-ri, 0.03); inner.lineTo(ri, 0.03); inner.lineTo(ri, h - r); inner.absarc(0, h - r, ri, 0, Math.PI, false); inner.lineTo(-ri, 0.03);
  const mir = mirrorMesh(new THREE.ShapeGeometry(inner, 24), w, h);
  mir.position.z = 0.002;
  g.add(mir);
  return g;
}

// ===================== PÓŁKI ŚCIENNE =====================
const SHELF_STYLES = [
  ['floating', 'Wisząca (bez widocznych wsporników)'],
  ['metal', 'Na metalowych wspornikach L'],
  ['wood', 'Na drewnianych wspornikach'],
  ['pipe', 'Industrialna (na rurkach)'],
  ['rope', 'Zawieszona na linach'],
];

function wallShelf(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const style = item.p?.style ?? 'floating';
  const n = Math.max(1, item.p?.count ?? 1), gap = (item.p?.gap ?? 35) / 100;
  const t = Math.max(0.018, Math.min(h, 0.06));
  for (let i = 0; i < n; i++) {
    const y = i * gap;
    // kolejne półki lekko przesunięte na przemian (ciekawszy układ)
    const sx = n > 1 && item.p?.stagger ? (i % 2 ? 1 : -1) * w * 0.12 : 0;
    addBox(g, m('body'), w, t, d, sx, y, 0);
    const bx = [sx - w / 2 + Math.min(0.12, w * 0.2), sx + w / 2 - Math.min(0.12, w * 0.2)];
    if (style === 'metal') for (const x of bx) { addBox(g, m('legs'), 0.02, 0.004, d - 0.03, x, y - 0.004, 0); addBox(g, m('legs'), 0.02, 0.14, 0.004, x, y - 0.14, -d / 2 + 0.002); }
    else if (style === 'wood') for (const x of bx) {
      addBox(g, m('legs'), 0.03, 0.16, 0.02, x, y - 0.16, -d / 2 + 0.01);
      const br = addBox(g, m('legs'), 0.03, 0.02, Math.hypot(d * 0.7, 0.14), x, 0, 0);
      br.rotation.x = Math.atan2(0.14, d * 0.7);
      br.position.set(x, y - 0.08, -d / 2 + d * 0.35);
    } else if (style === 'pipe') for (const x of bx) {
      const p = addCyl(g, m('legs'), 0.011, d, x, 0, 0, 12);
      p.rotation.x = Math.PI / 2;
      p.position.set(x, y - 0.012, 0);
      const flange = addCyl(g, m('legs'), 0.03, 0.008, x, 0, 0, 16);
      flange.rotation.x = Math.PI / 2;
      flange.position.set(x, y - 0.012, -d / 2 + 0.004);
    }
  }
  if (style === 'rope') {
    const top = (n - 1) * gap + 0.35;
    for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) {
      addCyl(g, m('legs'), 0.005, top, x, 0, d / 2 - 0.04, 6);
      addCyl(g, m('legs'), 0.005, top, x, 0, -d / 2 + 0.04, 6);
    }
    addCyl(g, getMaterial('blackMetal', '#222222'), 0.008, 0.04, 0, top, -d / 2 + 0.01, 8);
  }
  return g;
}

function cubeShelf(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const n = Math.max(1, item.p?.count ?? 3), t = 0.018;
  const s = Math.min(w, h); // bok jednej kostki
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * s * 1.15, y = (i % 2) * s * 0.55;
    addBox(g, m('body'), s, t, d, x, y, 0);
    addBox(g, m('body'), s, t, d, x, y + s - t, 0);
    addBox(g, m('body'), t, s - 2 * t, d, x - s / 2 + t / 2, y + t, 0);
    addBox(g, m('body'), t, s - 2 * t, d, x + s / 2 - t / 2, y + t, 0);
  }
  return g;
}

function hexShelf(item, m) {
  const g = new THREE.Group();
  const { w, d } = item.m;
  const n = Math.max(1, item.p?.count ?? 5), R = w / 2, t = 0.016;
  // układ plastra miodu: rzędy po dwa, przesunięte
  const pos = [];
  for (let i = 0; i < n; i++) pos.push([((i % 3) - 1) * R * 1.55 + (Math.floor(i / 3) % 2) * R * 0.78, Math.floor(i / 3) * R * 1.5 + (i % 3 === 1 ? R * 0.87 : 0)]);
  for (const [cx, cy] of pos) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      const a2 = a + Math.PI / 3;
      const x1 = Math.cos(a) * R, y1 = Math.sin(a) * R, x2 = Math.cos(a2) * R, y2 = Math.sin(a2) * R;
      const side = new THREE.Mesh(boxGeo(Math.hypot(x2 - x1, y2 - y1), t, d), m('body'));
      side.position.set(cx + (x1 + x2) / 2, cy + R + (y1 + y2) / 2, 0);
      side.rotation.z = Math.atan2(y2 - y1, x2 - x1);
      side.castShadow = side.receiveShadow = true;
      g.add(side);
    }
  }
  return g;
}

function cornerShelf(item, m) {
  // półka narożna: ćwiartki koła w narożniku (narożnik po lewej z tyłu)
  const g = new THREE.Group();
  const { w, d } = item.m;
  const n = Math.max(1, item.p?.count ?? 3), gap = (item.p?.gap ?? 30) / 100, r = Math.min(w, d);
  for (let i = 0; i < n; i++) {
    const shape = new THREE.Shape(), form = item.p?.shape ?? 'quarter', t = Math.min((item.p?.depth ?? 20) / 100, w, d);
    if (form === 'L') { // dwa ramiona wzdłuż obu ścian, długości = szerokość i głębokość
      shape.moveTo(0, 0); shape.lineTo(w, 0); shape.lineTo(w, t); shape.lineTo(t * 1.6, t); shape.quadraticCurveTo(t, t, t, t * 1.6); shape.lineTo(t, d); shape.lineTo(0, d); shape.lineTo(0, 0);
    } else if (form === 'triangle') { shape.moveTo(0, 0); shape.lineTo(w, 0); shape.lineTo(0, d); shape.lineTo(0, 0); }
    else if (form === 'square') { shape.moveTo(0, 0); shape.lineTo(w, 0); shape.lineTo(w, d); shape.lineTo(0, d); shape.lineTo(0, 0); }
    else { shape.moveTo(0, 0); shape.lineTo(r, 0); shape.absarc(0, 0, r, 0, Math.PI / 2, false); shape.lineTo(0, 0); }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: false });
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, m('body'));
    mesh.position.set(-w / 2, i * gap + 0.022, -d / 2);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

function ladderShelf(item, m) {
  // regał drabinkowy oparty o ścianę – półki coraz płytsze ku górze
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const n = Math.max(2, item.p?.count ?? 4), lean = Math.atan2(d - 0.05, h);
  for (const s of [-1, 1]) {
    const rail = addBox(g, m('body'), 0.035, Math.hypot(h, d - 0.05), 0.035, s * (w / 2 - 0.018), 0, 0);
    rail.rotation.x = -lean;
    rail.position.set(s * (w / 2 - 0.018), h / 2, 0);
  }
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, y = t * h * 0.92, depth = (d - 0.05) * (1 - t) + 0.12;
    const zb = d / 2 - 0.025 - (d - 0.05) * t; // tylna krawędź przy pochyleniu
    addBox(g, m('body'), w - 0.04, 0.02, depth, 0, y, zb + depth / 2 - 0.01);
  }
  return g;
}

function pictureLedge(item, m) {
  const g = new THREE.Group();
  const { w, d } = item.m;
  addBox(g, m('body'), w, 0.02, d, 0, 0, 0);
  addBox(g, m('body'), w, 0.035, 0.012, 0, 0, d / 2 - 0.006);
  // przykładowe zdjęcia w ramkach
  const cols = ['#c2714f', '#6d8fa6', '#8a9a7b', '#d9a441'];
  let x = -w / 2 + 0.05;
  for (let i = 0; x < w / 2 - 0.2; i++) {
    const fw = 0.16 + (i % 2) * 0.08, fh = 0.2 + (i % 3) * 0.06;
    const fr = addBox(g, getMaterial('matt', '#222222'), fw, fh, 0.012, x + fw / 2, 0.02, -d / 2 + 0.03);
    fr.rotation.x = -0.12;
    const ph = addBox(g, getMaterial('matt', cols[i % cols.length]), fw - 0.03, fh - 0.03, 0.002, x + fw / 2, 0.035, -d / 2 + 0.038);
    ph.rotation.x = -0.12;
    x += fw + 0.04;
  }
  return g;
}

// ===================== DLA KOTA =====================
const CAT = {
  plush: (color = '#d9d2c5') => ({ label: 'Plusz (platformy, podstawa)', mat: 'plush', color }),
  sisal: () => ({ label: 'Słupki drapiące (sizal)', mat: 'sisal', color: '#c9a97a' }),
};

/** Słupek z sizalem od y0 do y1. */
const post = (g, m, x, z, y0, y1, r = 0.05) => addCyl(g, m('sisal'), r, y1 - y0, x, y0, z, 20);

/** Okrągła lub prostokątna platforma z pluszem. */
function platform(g, m, x, y, z, w, d, round = false, rim = false) {
  if (round) {
    const p = addCyl(g, m('plush'), w / 2, 0.035, x, y, z, 36);
    p.scale.z = d / w;
    if (rim) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 0.03, 0.035, 10, 40), m('plush'));
      ring.rotation.x = Math.PI / 2;
      ring.scale.y = d / w;
      ring.position.set(x, y + 0.06, z);
      ring.castShadow = true;
      g.add(ring);
    }
  } else {
    addRounded(g, m('plush'), w, 0.035, d, 0.012, x, y, z);
  }
}

/** Hamak z tkaniny zawieszony między punktami (prostokąt w×d na wysokości y). */
function hammock(g, m, x, y, z, w, d, sag = 0.08) {
  const geo = new THREE.CylinderGeometry(d / 2, d / 2, w, 20, 1, true, Math.PI / 2, Math.PI);
  geo.rotateZ(Math.PI / 2);
  geo.scale(1, (sag * 2) / d, 1);
  const mat = m('fabric').clone();
  mat.side = THREE.DoubleSide;
  const sl = new THREE.Mesh(geo, mat);
  sl.position.set(x, y, z);
  sl.castShadow = true;
  g.add(sl);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addCyl(g, getMaterial('blackMetal', '#333333'), 0.006, 0.02, x + sx * w / 2, y - 0.01, z + sz * d / 2, 6);
}

/** Domek-budka z okrągłym wejściem. */
function catHouse(g, m, x, y, z, s) {
  addRounded(g, m('plush'), s, s, s, 0.02, x, y, z);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(s * 0.3, 32), getMaterial('matt', '#2a2420'));
  hole.position.set(x, y + s * 0.45, z + s / 2 + 0.002);
  g.add(hole);
}

function catPost(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  addRounded(g, m('plush'), w, 0.04, d, 0.01, 0, 0, 0);
  post(g, m, 0, 0, 0.04, h - 0.035, 0.05);
  platform(g, m, 0, h - 0.035, 0, Math.min(w, d) * 0.85, Math.min(w, d) * 0.85, true);
  const toy = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), getMaterial('fabric', '#c2714f'));
  toy.position.set(Math.min(w, d) * 0.35, h - 0.2, 0);
  g.add(toy);
  addCyl(g, getMaterial('matt', '#777777'), 0.002, 0.16, Math.min(w, d) * 0.35, h - 0.18, 0, 4);
  return g;
}

function catTree(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const levels = Math.max(2, item.p?.levels ?? 3);
  addRounded(g, m('plush'), w, 0.05, d, 0.015, 0, 0, 0);
  const lx = -w / 2 + 0.12, rx = w / 2 - 0.12;
  const step = (h - 0.12) / levels;
  // poziomy na przemian po lewej i prawej
  for (let i = 1; i <= levels; i++) {
    const y = 0.05 + step * i - 0.035, left = i % 2 === 1;
    const px = left ? lx : rx;
    post(g, m, px, 0, 0.05 + step * (i - 1), y, 0.045);
    const top = i === levels;
    platform(g, m, left ? -w / 4 + 0.04 : w / 4 - 0.04, y, 0, w * 0.55, d * 0.85, top, top && (item.p?.bed ?? 'yes') === 'yes');
  }
  post(g, m, rx, -d * 0.2, 0.05, 0.05 + step - 0.035, 0.04);
  if ((item.p?.house ?? 'yes') === 'yes') catHouse(g, m, w / 4 - 0.02, 0.05, d * 0.05, Math.min(0.36, w * 0.42, step * 0.9));
  if ((item.p?.hammock ?? 'yes') === 'yes' && levels >= 3) hammock(g, m, -w / 4 + 0.06, 0.05 + step * 2 - 0.13, 0, w * 0.45, d * 0.6, 0.07);
  return g;
}

function catWallSteps(item, m) {
  // schodki ścienne: n półek po przekątnej (od lewej-dół do prawej-góry)
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const n = Math.max(2, item.p?.steps ?? 4), sw = Math.min(0.35, w / n + 0.05);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + sw / 2 + (i * (w - sw)) / (n - 1), y = (i * (h - 0.05)) / (n - 1);
    addBox(g, m('body'), sw, 0.025, d, x, y, 0);
    addBox(g, m('plush'), sw - 0.02, 0.012, d - 0.02, x, y + 0.025, 0.005);
    for (const s of [-1, 1]) addBox(g, getMaterial('blackMetal', '#222222'), 0.015, 0.1, 0.004, x + s * (sw / 2 - 0.04), y - 0.1, -d / 2 + 0.002);
  }
  return g;
}

function catWallHammock(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  addBox(g, m('body'), w, 0.04, 0.02, 0, 0, -d / 2 + 0.01);
  for (const s of [-1, 1]) addBox(g, m('body'), 0.03, 0.03, d, s * (w / 2 - 0.015), h - 0.03, 0);
  addBox(g, m('body'), w, 0.03, 0.03, 0, h - 0.03, d / 2 - 0.015);
  hammock(g, m, 0, h - 0.03, 0, w - 0.06, d - 0.04, Math.min(0.09, h * 0.6));
  return g;
}

function catWallBridge(item, m) {
  // kładka: dwie półki końcowe + deszczułki na linach
  const g = new THREE.Group();
  const { w, d } = item.m;
  const end = 0.3;
  for (const s of [-1, 1]) {
    addBox(g, m('body'), end, 0.025, d, s * (w / 2 - end / 2), 0, 0);
    addBox(g, m('plush'), end - 0.02, 0.012, d - 0.02, s * (w / 2 - end / 2), 0.025, 0.005);
  }
  const span = w - 2 * end, n = Math.max(3, Math.round(span / 0.08));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = -span / 2 + t * span, y = -Math.sin(t * Math.PI) * 0.05;
    addBox(g, m('body'), 0.06, 0.018, d - 0.05, x, y, 0);
  }
  for (const z of [-d / 2 + 0.03, d / 2 - 0.03]) {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(-span / 2 + t * span, 0.02 - Math.sin(t * Math.PI) * 0.05, z)); }
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.006, 6), m('sisal'));
    g.add(rope);
  }
  return g;
}

function catWallHouse(item, m) {
  const g = new THREE.Group();
  const { w, h, d } = item.m;
  addBox(g, m('body'), w, h, d, 0, 0, 0);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, h) * 0.28, 32), getMaterial('matt', '#2a2420'));
  hole.position.set(-w * 0.15, h * 0.45, d / 2 + 0.002);
  g.add(hole);
  addBox(g, m('plush'), w - 0.04, 0.015, d - 0.04, 0, h, 0);
  return g;
}

function catWallTree(item, m) {
  // drzewko ścienne: połówka pnia przy ścianie + półki-liście na przemian
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h, 20, 1, false, -Math.PI / 2, Math.PI), m('sisal'));
  trunk.position.set(0, h / 2, -d / 2);
  trunk.castShadow = true;
  g.add(trunk);
  const n = Math.max(2, item.p?.shelves ?? 4), leaf = getMaterial('matt', item.parts?.leaves?.color ?? '#4f6b55');
  for (let i = 0; i < n; i++) {
    const y = 0.25 + (i * (h - 0.35)) / Math.max(1, n - 1), side = i % 2 ? 1 : -1;
    const shape = new THREE.Shape();
    const L = w / 2 - 0.02, D = d - 0.03;
    shape.moveTo(0, 0);
    shape.bezierCurveTo(L * 0.3, D * 0.9, L * 0.9, D * 0.8, L, D * 0.35);
    shape.bezierCurveTo(L * 0.8, 0.02, L * 0.3, -0.02, 0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
    geo.rotateX(Math.PI / 2);
    const p = new THREE.Mesh(geo, m('body'));
    p.scale.x = side;
    p.position.set(side * 0.06, y + 0.03, -d / 2);
    p.castShadow = p.receiveShadow = true;
    g.add(p);
    // liście dekoracyjne przy pniu
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), leaf);
    lf.scale.set(1.4, 0.5, 0.8);
    lf.position.set(-side * 0.09, y + 0.12, -d / 2 + 0.04);
    g.add(lf);
  }
  return g;
}

function catBed(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - h / 2, h / 2, 14, 40), m('plush'));
  ring.rotation.x = Math.PI / 2;
  ring.scale.set(1, d / w, 1);
  ring.position.y = h / 2;
  ring.castShadow = true;
  g.add(ring);
  const c = addCyl(g, m('plush'), w / 2 - h / 2, h * 0.45, 0, 0, 0, 36);
  c.scale.z = d / w;
  return g;
}

function catLitter(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  addRounded(g, m('body'), w, h * 0.4, d, 0.03, 0, 0, 0);
  addRounded(g, m('body'), w - 0.01, h * 0.6, d - 0.01, 0.08, 0, h * 0.4, 0);
  const door = addRounded(g, getMaterial('glass', '#cfd8dc'), w * 0.45, h * 0.42, 0.01, 0.01, 0, h * 0.18, d / 2);
  door.castShadow = false;
  return g;
}

function catBowls(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  addRounded(g, m('body'), w, h, d, 0.01, 0, 0, 0);
  for (const s of [-1, 1]) {
    const b = addCyl(g, getMaterial('ceramic', item.parts?.bowl?.color ?? '#fafafa'), Math.min(w / 4.4, d / 2.4), 0.05, s * w / 4, h, 0, 28, Math.min(w / 4, d / 2.2));
    b.castShadow = true;
  }
  return g;
}

function catScratcherWave(item, m) {
  // drapak kartonowy „fala”: profil z warstw tektury
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const n = Math.round(w / 0.012);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = -w / 2 + t * w;
    const top = h * (0.55 + 0.45 * Math.cos(t * Math.PI * 2) * 0.5 + 0.2 * Math.sin(t * Math.PI));
    addBox(g, m('body'), 0.011, Math.max(0.04, top), d, x, 0, 0);
  }
  return g;
}

export const EXTRA4 = {
  // --- Łazienka: lustra ---
  mirrorRoundLed: {
    label: 'Lustro okrągłe z LED', cat: 'Łazienka', icon: '◯', dims: { w: 70, d: 4, h: 70 }, elev: 110, wallMount: true,
    slots: { frame: { label: 'Tył / rama', mat: 'blackMetal', color: '#222222' }, light: { label: 'Kolor światła LED', mat: 'gloss', color: '#fff2d6' } },
    build: mirrorRoundLed,
  },
  mirrorRectLed: {
    label: 'Lustro prostokątne z podświetleniem', cat: 'Łazienka', icon: '▭', dims: { w: 80, d: 4, h: 60 }, elev: 110, wallMount: true,
    slots: { frame: { label: 'Rama', mat: 'satin', color: '#e9e9e9' }, light: { label: 'Kolor światła LED', mat: 'gloss', color: '#fff2d6' } },
    build: mirrorRectLed,
  },
  mirrorShelf: {
    label: 'Lustro z półką szklaną', cat: 'Łazienka', icon: '▭', dims: { w: 60, d: 12, h: 80 }, elev: 100, wallMount: true,
    slots: { frame: { label: 'Rama', mat: 'chrome', color: '#ffffff' } },
    build: mirrorShelf,
  },
  mirrorArch: {
    label: 'Lustro łukowe', cat: 'Łazienka', icon: '⌒', dims: { w: 60, d: 3, h: 100 }, elev: 95, wallMount: true,
    slots: { frame: { label: 'Rama', mat: 'brass', color: '#c9a447' } },
    build: mirrorArch,
  },

  // --- Półki ścienne ---
  wallShelf: {
    label: 'Półka ścienna (5 stylów)', cat: 'Półki ścienne', icon: '▁', dims: { w: 80, d: 22, h: 3 }, elev: 140, wallMount: true,
    slots: { body: { label: 'Półka', mat: 'oak', color: '#ffffff' }, legs: { label: 'Wsporniki / liny', mat: 'blackMetal', color: '#222222' } },
    params: {
      style: { label: 'Styl', options: SHELF_STYLES, def: 'floating' },
      count: { label: 'Liczba półek', min: 1, max: 6, def: 1 },
      gap: { label: 'Odstęp między półkami [cm]', min: 15, max: 80, def: 35 },
      stagger: { label: 'Na przemian w bok (0/1)', min: 0, max: 1, def: 0 },
    },
    build: wallShelf,
  },
  shelfCube: {
    label: 'Półki-kostki (ramki)', cat: 'Półki ścienne', icon: '▢', dims: { w: 30, d: 18, h: 30 }, elev: 120, wallMount: true,
    slots: { body: { label: 'Kostki', mat: 'matt', color: '#f2f0eb' } },
    params: { count: { label: 'Liczba kostek', min: 1, max: 6, def: 3 } },
    build: cubeShelf,
  },
  shelfHex: {
    label: 'Półki heksagonalne (plaster miodu)', cat: 'Półki ścienne', icon: '⬡', dims: { w: 34, d: 15, h: 34 }, elev: 110, wallMount: true,
    slots: { body: { label: 'Półki', mat: 'oak', color: '#ffffff' } },
    params: { count: { label: 'Liczba sześciokątów', min: 1, max: 9, def: 5 } },
    build: hexShelf,
  },
  shelfCorner: {
    label: 'Półka narożna', cat: 'Półki ścienne', icon: '◜', dims: { w: 30, d: 30, h: 2 }, elev: 100,
    slots: { body: { label: 'Półki', mat: 'oak', color: '#ffffff' } },
    params: {
      shape: { label: 'Kształt', options: [['quarter', 'Ćwierć koła'], ['triangle', 'Trójkąt'], ['square', 'Kwadrat'], ['L', 'L – wzdłuż obu ścian']], def: 'quarter' },
      depth: { label: 'Głębokość ramion L [cm]', min: 12, max: 40, def: 20 },
      count: { label: 'Liczba półek', min: 1, max: 6, def: 3 }, gap: { label: 'Odstęp [cm]', min: 15, max: 60, def: 30 },
    },
    build: cornerShelf,
  },
  shelfLadder: {
    label: 'Regał drabinkowy (oparty o ścianę)', cat: 'Półki ścienne', icon: '⫽', dims: { w: 60, d: 40, h: 180 },
    slots: { body: { label: 'Drewno', mat: 'oakLight', color: '#ffffff' } },
    params: { count: { label: 'Liczba półek', min: 2, max: 6, def: 4 } },
    build: ladderShelf,
  },
  pictureLedge: {
    label: 'Półka na zdjęcia (listwa)', cat: 'Półki ścienne', icon: '▔', dims: { w: 100, d: 9, h: 4 }, elev: 130, wallMount: true,
    slots: { body: { label: 'Listwa', mat: 'matt', color: '#ffffff' } },
    build: pictureLedge,
  },

  // --- Dla kota ---
  catPost: {
    label: 'Drapak – słupek', cat: 'Dla kota 🐈', icon: '❙', dims: { w: 40, d: 40, h: 80 },
    slots: { plush: CAT.plush(), sisal: CAT.sisal() },
    build: catPost,
  },
  catTree: {
    label: 'Drapak – drzewko wielopoziomowe', cat: 'Dla kota 🐈', icon: '🌳', dims: { w: 60, d: 50, h: 150 },
    slots: { plush: CAT.plush('#bfb6a8'), sisal: CAT.sisal(), fabric: { label: 'Hamak', mat: 'fabric', color: '#8a9199' } },
    params: {
      levels: { label: 'Liczba poziomów', min: 2, max: 6, def: 3 },
      house: { label: 'Budka', options: [['yes', 'tak'], ['no', 'nie']], def: 'yes' },
      hammock: { label: 'Hamak', options: [['yes', 'tak'], ['no', 'nie']], def: 'yes' },
      bed: { label: 'Legowisko na górze', options: [['yes', 'tak'], ['no', 'nie']], def: 'yes' },
    },
    build: catTree,
  },
  catWallTree: {
    label: 'Drzewko ścienne dla kota', cat: 'Dla kota 🐈', icon: '🌿', dims: { w: 70, d: 32, h: 180 }, elev: 20, wallMount: true,
    slots: { body: { label: 'Półki-liście', mat: 'oakLight', color: '#ffffff' }, sisal: { label: 'Pień', mat: 'sisal', color: '#b89468' }, leaves: { label: 'Liście ozdobne', mat: 'matt', color: '#4f6b55' } },
    params: { shelves: { label: 'Liczba półek', min: 2, max: 7, def: 4 } },
    build: catWallTree,
  },
  catWallSteps: {
    label: 'Schodki ścienne dla kota', cat: 'Dla kota 🐈', icon: '⟋', dims: { w: 120, d: 25, h: 90 }, elev: 60, wallMount: true,
    slots: { body: { label: 'Półki', mat: 'oak', color: '#ffffff' }, plush: { label: 'Wykładzina na półkach', mat: 'carpet', color: '#8c8378' } },
    params: { steps: { label: 'Liczba stopni', min: 2, max: 8, def: 4 } },
    build: catWallSteps,
  },
  catWallHammock: {
    label: 'Hamak ścienny dla kota', cat: 'Dla kota 🐈', icon: '◡', dims: { w: 50, d: 35, h: 12 }, elev: 140, wallMount: true,
    slots: { body: { label: 'Rama', mat: 'oak', color: '#ffffff' }, fabric: { label: 'Hamak', mat: 'fabric', color: '#d6cbb8' } },
    build: catWallHammock,
  },
  catWallBridge: {
    label: 'Mostek ścienny (kładka)', cat: 'Dla kota 🐈', icon: '⌣', dims: { w: 150, d: 25, h: 4 }, elev: 170, wallMount: true,
    slots: { body: { label: 'Deszczułki', mat: 'oakLight', color: '#ffffff' }, plush: { label: 'Wykładzina', mat: 'carpet', color: '#8c8378' }, sisal: { label: 'Liny', mat: 'sisal', color: '#c9a97a' } },
    build: catWallBridge,
  },
  catWallHouse: {
    label: 'Budka ścienna dla kota', cat: 'Dla kota 🐈', icon: '⌂', dims: { w: 45, d: 35, h: 35 }, elev: 150, wallMount: true,
    slots: { body: { label: 'Budka', mat: 'oakLight', color: '#ffffff' }, plush: { label: 'Poduszka na dachu', mat: 'plush', color: '#d9d2c5' } },
    build: catWallHouse,
  },
  catBed: {
    label: 'Legowisko (okrągłe)', cat: 'Dla kota 🐈', icon: '◎', dims: { w: 55, d: 55, h: 16 },
    slots: { plush: CAT.plush('#c9c1b4') },
    build: catBed,
  },
  catLitter: {
    label: 'Kuweta zamknięta', cat: 'Dla kota 🐈', icon: '⌂', dims: { w: 55, d: 42, h: 40 },
    slots: { body: { label: 'Kuweta', mat: 'satin', color: '#e7ecef' } },
    build: catLitter,
  },
  catBowls: {
    label: 'Miski na podstawce', cat: 'Dla kota 🐈', icon: '◡', dims: { w: 36, d: 18, h: 8 },
    slots: { body: { label: 'Podstawka', mat: 'oakLight', color: '#ffffff' }, bowl: { label: 'Miski', mat: 'ceramic', color: '#fafafa' } },
    build: catBowls,
  },
  catScratcherWave: {
    label: 'Drapak kartonowy (fala)', cat: 'Dla kota 🐈', icon: '〰', dims: { w: 60, d: 25, h: 18 },
    slots: { body: { label: 'Karton', mat: 'matt', color: '#b58a5a' } },
    build: catScratcherWave,
  },
};

Object.assign(CATALOG, EXTRA4);

// istniejące elementy wiszące też przyklejają się do ściany
for (const k of ['kWall', 'kWallGlass', 'kWallFlap', 'kHood', 'mirror', 'mirrorCabinet', 'towelRadiator', 'radiator', 'tv', 'tvWall', 'shelfWall', 'vanity', 'vanityDouble', 'vanityCountertop', 'bathTall', 'toilet']) {
  if (CATALOG[k]) CATALOG[k].wallMount = true;
}
// starą „Półkę ścienną” zastępuje nowa, z wyborem stylu (stare projekty nadal ją wyświetlą)
if (CATALOG.shelfWall) CATALOG.shelfWall.hidden = true;

// ===================== DLA KOTA – więcej słupków i domków =====================
const pl = CAT.plush, ss = CAT.sisal;
function roofHouse(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const wallH = h * 0.6;
  addBox(g, m('body'), w, wallH, d, 0, 0, 0);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, wallH) * 0.3, 32), getMaterial('matt', '#2a2420'));
  hole.position.set(0, wallH * 0.45, d / 2 + 0.002);
  g.add(hole);
  for (const s of [-1, 1]) {
    const roof = addBox(g, m('roof'), Math.hypot(w / 2, h - wallH) + 0.04, 0.02, d + 0.06, 0, 0, 0);
    roof.rotation.z = s * Math.atan2(h - wallH, w / 2);
    roof.position.set(-s * w / 4, wallH + (h - wallH) / 2, 0);
  }
  addRounded(g, m('plush'), w - 0.04, 0.03, d - 0.04, 0.01, 0, 0.005, 0);
  return g;
}
Object.assign(CATALOG, {
  catPostCeiling: {
    label: 'Drapak sufitowy (podłoga–sufit)', cat: 'Dla kota 🐈', icon: '┃', dims: { w: 45, d: 45, h: 250 },
    slots: { plush: pl(), sisal: ss() }, params: { levels: { label: 'Liczba półek', min: 1, max: 6, def: 4 } },
    build(item, m) {
      const g = new THREE.Group();
      const { w, d, h } = item.m;
      addCyl(g, m('plush'), 0.14, 0.03, 0, 0, 0, 32);
      post(g, m, 0, 0, 0.03, h - 0.03, 0.055);
      addCyl(g, m('plush'), 0.1, 0.03, 0, h - 0.03, 0, 32);
      const n = item.p?.levels ?? 4;
      for (let i = 1; i <= n; i++) platform(g, m, (i % 2 ? 1 : -1) * w * 0.25, (h * i) / (n + 1), 0, w * 0.75, d * 0.75, true, i === n);
      return g;
    },
  },
  catPostDouble: {
    label: 'Drapak podwójny z platformą', cat: 'Dla kota 🐈', icon: '╫', dims: { w: 60, d: 40, h: 90 },
    slots: { plush: pl('#bfb6a8'), sisal: ss() },
    build(item, m) {
      const g = new THREE.Group();
      const { w, d, h } = item.m;
      addRounded(g, m('plush'), w, 0.04, d, 0.012, 0, 0, 0);
      for (const s of [-1, 1]) post(g, m, s * (w / 2 - 0.1), 0, 0.04, h - 0.035, 0.045);
      platform(g, m, 0, h - 0.035, 0, w, d, false);
      platform(g, m, w / 2 - 0.12, h * 0.45, 0, w * 0.45, d * 0.8, false);
      return g;
    },
  },
  catPostCactus: {
    label: 'Drapak kaktus', cat: 'Dla kota 🐈', icon: '🌵', dims: { w: 50, d: 40, h: 85 },
    slots: { plush: pl('#e8dccb'), sisal: { label: 'Kaktus (sizal)', mat: 'sisal', color: '#7fa36b' } },
    build(item, m) {
      const g = new THREE.Group();
      const { w, h } = item.m;
      addCyl(g, m('plush'), w * 0.38, 0.05, 0, 0, 0, 32);
      post(g, m, 0, 0, 0.05, h, 0.07);
      for (const [s, y0, y1] of [[-1, 0.3, 0.55], [1, 0.45, 0.7]]) {
        const arm = addCyl(g, m('sisal'), 0.045, 0.14, s * 0.12, y0 * h, 0, 16);
        arm.rotation.z = s * Math.PI / 2;
        arm.position.set(s * 0.12, y0 * h, 0);
        post(g, m, s * 0.19, 0, y0 * h, y1 * h, 0.045);
      }
      return g;
    },
  },
  catHouseCube: {
    label: 'Domek-kostka pluszowy', cat: 'Dla kota 🐈', icon: '▣', dims: { w: 45, d: 45, h: 45 },
    slots: { plush: pl('#b8b2a7') },
    build(item, m) {
      const g = new THREE.Group();
      catHouse(g, m, 0, 0, 0, Math.min(item.m.w, item.m.h));
      addRounded(g, m('plush'), item.m.w - 0.03, 0.05, item.m.d - 0.03, 0.02, 0, Math.min(item.m.w, item.m.h), 0);
      return g;
    },
  },
  catHouseRoof: {
    label: 'Domek z daszkiem (drewniany)', cat: 'Dla kota 🐈', icon: '⌂', dims: { w: 50, d: 45, h: 55 },
    slots: { body: { label: 'Ściany', mat: 'oakLight', color: '#ffffff' }, roof: { label: 'Dach', mat: 'matt', color: '#4a4d50' }, plush: pl() },
    build: roofHouse,
  },
  catHouseCave: {
    label: 'Domek-jaskinia (filcowy)', cat: 'Dla kota 🐈', icon: '◓', dims: { w: 45, d: 45, h: 35 },
    slots: { plush: { label: 'Filc', mat: 'fabric', color: '#8a9199' } },
    build(item, m) {
      const g = new THREE.Group();
      const { w, d, h } = item.m;
      const mat = m('plush').clone();
      mat.side = THREE.DoubleSide;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      dome.scale.set(1, h / (w / 2), d / w);
      dome.castShadow = true;
      g.add(dome);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, h) * 0.28, 32), getMaterial('matt', '#2a2420'));
      hole.position.set(0, h * 0.35, d / 2 - 0.02);
      g.add(hole);
      return g;
    },
  },
  catHouseTower: {
    label: 'Wieża z dwoma domkami', cat: 'Dla kota 🐈', icon: '▥', dims: { w: 50, d: 45, h: 120 },
    slots: { plush: pl('#c9c1b4'), sisal: ss() },
    build(item, m) {
      const g = new THREE.Group();
      const { w, d, h } = item.m;
      const s = Math.min(w, d, h * 0.33);
      catHouse(g, m, 0, 0, 0, s);
      catHouse(g, m, 0, s, 0, s);
      post(g, m, w / 2 - 0.06, 0, 2 * s, h - 0.035, 0.045);
      post(g, m, -w / 2 + 0.06, 0, 2 * s, h - 0.035, 0.045);
      platform(g, m, 0, h - 0.035, 0, w, d, true, true);
      return g;
    },
  },
});

// Półki ścienne w gotowych długościach (ten sam model, inna długość i styl na start)
for (const [len, style, d] of [[30, 'floating', 18], [45, 'floating', 20], [60, 'wood', 20], [100, 'metal', 22], [120, 'floating', 24], [150, 'pipe', 25], [180, 'metal', 25], [240, 'floating', 25]]) {
  CATALOG['wallShelf' + len] = {
    ...CATALOG.wallShelf,
    label: `Półka ścienna ${len} cm`,
    dims: { w: len, d, h: 3 },
    params: { ...CATALOG.wallShelf.params, style: { ...CATALOG.wallShelf.params.style, def: style } },
  };
}

// Półki narożne w gotowych rozmiarach
for (const [id, w, d, shape, count] of [['25', 25, 25, 'quarter', 3], ['40', 40, 40, 'quarter', 2], ['Tri35', 35, 35, 'triangle', 3], ['Sq30', 30, 30, 'square', 3],
  ['L60', 60, 60, 'L', 2], ['L80', 80, 60, 'L', 2], ['L100', 100, 100, 'L', 1], ['L150', 150, 90, 'L', 1]]) {
  const base = CATALOG.shelfCorner;
  CATALOG['shelfCorner' + id] = {
    ...base,
    label: shape === 'L' ? `Półka narożna L ${w}×${d} cm` : `Półka narożna ${{ quarter: 'okrągła', triangle: 'trójkątna', square: 'kwadratowa' }[shape]} ${w} cm`,
    dims: { ...base.dims, w, d },
    params: { ...base.params, shape: { ...base.params.shape, def: shape }, count: { ...base.params.count, def: count } },
  };
}

// ---------- Listwy LED ----------
const LED_COLORS = [['#ffcf8a', 'Ciepła biel'], ['#fff2dc', 'Neutralna biel'], ['#e4eeff', 'Zimna biel'], ['#ff3b3b', 'Czerwony'], ['#ff8a1f', 'Pomarańczowy'],
  ['#3dff6e', 'Zielony'], ['#30e0ff', 'Turkusowy'], ['#3d7bff', 'Niebieski'], ['#a24bff', 'Fioletowy'], ['#ff4fa8', 'Różowy']];
const LED_DIRS = [['down', 'W dół (pod szafkę / półkę)'], ['up', 'W górę (podświetlenie sufitu)'], ['front', 'Przed siebie (na pokój)'], ['back', 'Na ścianę (poświata za meblem / TV)']];

function ledStrip(item, m) {
  const g = new THREE.Group();
  const { w, h, d } = item.m;
  const vert = h > w, len = vert ? h : w;
  const col = item.p?.color ?? '#ffcf8a', dir = item.p?.dir ?? (vert ? 'front' : 'down');
  // profil aluminiowy + mleczny dyfuzor świecący kolorem LED
  const pw = vert ? Math.max(w, 0.012) : len, ph = vert ? len : Math.max(h, 0.012), pd = Math.max(d, 0.012);
  addBox(g, m('body'), pw, ph, pd, 0, 0, 0);
  const diff = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: new THREE.Color(col), emissiveIntensity: 0.6, roughness: 0.4 });
  const s = 0.006, face = { down: [0, -0.0005, 0], up: [0, ph + 0.0005 - s, 0], front: [0, 0, pd / 2], back: [0, 0, -pd / 2] }[dir] ?? [0, 0, pd / 2];
  const geo = dir === 'down' || dir === 'up' ? new THREE.BoxGeometry(pw * 0.98, s, pd * 0.7) : new THREE.BoxGeometry(vert ? pw * 0.7 : pw * 0.98, vert ? ph * 0.98 : ph * 0.7, 0.002);
  const strip = new THREE.Mesh(geo, diff);
  strip.position.set(face[0], (dir === 'down' || dir === 'up') ? face[1] + s / 2 : ph / 2, face[2]);
  strip.userData.glow = 3;
  strip.userData.glowMin = 0.6; // LED świeci także w dzień
  g.add(strip);
  return g;
}

const LED_BASE = {
  cat: 'Oświetlenie', icon: '💡', wallMount: true,
  slots: { body: { label: 'Profil', mat: 'steel', color: '#c9ccd1' } },
  build: ledStrip,
};
Object.assign(CATALOG, {
  ledStrip: { ...LED_BASE, label: 'Listwa LED pozioma', dims: { w: 120, d: 2, h: 1.5 }, elev: 200,
    params: { color: { label: 'Kolor światła', options: LED_COLORS, def: '#ffcf8a' }, dir: { label: 'Kierunek światła', options: LED_DIRS, def: 'up' } } },
  ledStripUnder: { ...LED_BASE, label: 'Listwa LED pod szafki', dims: { w: 80, d: 2, h: 1 }, elev: 140,
    params: { color: { label: 'Kolor światła', options: LED_COLORS, def: '#fff2dc' }, dir: { label: 'Kierunek światła', options: LED_DIRS, def: 'down' } } },
  ledStripV: { ...LED_BASE, label: 'Listwa LED pionowa', dims: { w: 2, d: 2, h: 120 }, elev: 40,
    params: { color: { label: 'Kolor światła', options: LED_COLORS, def: '#a24bff' }, dir: { label: 'Kierunek światła', options: LED_DIRS, def: 'front' } } },
  ledStripTv: { ...LED_BASE, label: 'Podświetlenie LED za TV / meblem', dims: { w: 110, d: 2, h: 1.5 }, elev: 110,
    params: { color: { label: 'Kolor światła', options: LED_COLORS, def: '#3d7bff' }, dir: { label: 'Kierunek światła', options: LED_DIRS, def: 'back' } } },
});

// ---------- Sufity ----------
// Sufit widać tylko, gdy kamera jest pod nim (scene.updateVisibility) – z góry nie zasłania wnętrza.
function ceiling(item, m) {
  const g = new THREE.Group();
  const { w, d, h } = item.m;
  const style = item.p?.style ?? 'flat';
  const noShadow = (o) => { o.castShadow = false; return o; };
  noShadow(addBox(g, m('body'), w, h, d, 0, 0, 0));
  if (style === 'beams') {
    const step = (item.p?.spacing ?? 60) / 100, bw = 0.12, bh = 0.16;
    for (let x = -w / 2 + step / 2; x < w / 2 - bw / 2; x += step) noShadow(addBox(g, m('trim'), bw, bh, d, x, -bh, 0));
  } else if (style === 'coffered') {
    const step = (item.p?.spacing ?? 80) / 100, rw = 0.08, rh = 0.1;
    for (let x = -w / 2; x <= w / 2 + 0.001; x += step) noShadow(addBox(g, m('trim'), rw, rh, d, Math.min(x, w / 2 - rw / 2), -rh, 0));
    for (let z = -d / 2; z <= d / 2 + 0.001; z += step) noShadow(addBox(g, m('trim'), w, rh, rw, 0, -rh, Math.min(z, d / 2 - rw / 2)));
  } else if (style === 'slats') {
    const step = (item.p?.spacing ?? 9) / 100, sw = 0.04, sh = 0.03;
    for (let x = -w / 2 + sw; x < w / 2 - sw / 2; x += step) noShadow(addBox(g, m('trim'), sw, sh, d - 0.04, x, -sh - 0.01, 0));
  } else if (style === 'dropped') {
    // sufit podwieszany: obniżona rama dookoła i ukryta taśma LED świecąca na środek sufitu
    const drop = (item.p?.drop ?? 12) / 100, band = Math.min(0.45, w / 4, d / 4), t = 0.03;
    for (const [bw, bd, x, z] of [[w, band, 0, -d / 2 + band / 2], [w, band, 0, d / 2 - band / 2], [band, d - 2 * band, -w / 2 + band / 2, 0], [band, d - 2 * band, w / 2 - band / 2, 0]]) {
      noShadow(addBox(g, m('body'), bw, t, bd, x, -drop, z));
    }
    for (const [lw, ld, x, z] of [[w - 2 * band, 0.02, 0, -d / 2 + band], [w - 2 * band, 0.02, 0, d / 2 - band], [0.02, d - 2 * band, -w / 2 + band, 0], [0.02, d - 2 * band, w / 2 - band, 0]]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.01, ld), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: new THREE.Color(item.p?.led ?? '#ffcf8a'), emissiveIntensity: 0.6 }));
      led.position.set(x, -drop + t + 0.006, z);
      led.userData.glow = 3; led.userData.glowMin = 0.6;
      g.add(led);
    }
  }
  return g;
}

CATALOG.ceiling = {
  label: 'Sufit', cat: 'Architektura', icon: '▔', dims: { w: 300, d: 300, h: 3 }, elev: 262,
  slots: { body: { label: 'Sufit', mat: 'paint', color: '#fbfaf7' }, trim: { label: 'Belki / kasetony / lamele', mat: 'oak', color: '#ffffff' } },
  params: {
    style: { label: 'Rodzaj', options: [['flat', 'Gładki'], ['dropped', 'Podwieszany z LED'], ['beams', 'Belki'], ['coffered', 'Kasetonowy'], ['slats', 'Lamele drewniane']], def: 'flat' },
    spacing: { label: 'Rozstaw belek / lameli [cm]', min: 6, max: 150, def: 60 },
    drop: { label: 'Obniżenie ramy [cm]', min: 5, max: 40, def: 12 },
    led: { label: 'Kolor LED', options: LED_COLORS, def: '#ffcf8a' },
  },
  build: ceiling,
};
