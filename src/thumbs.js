// Miniaturki mebli z katalogu: każdy model rysowany raz, w tle, i zapamiętywany w przeglądarce.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildItem, newItem, MIRRORS } from './furniture.js';

const VER = 'v3'; // zmiana wersji = odświeżenie wszystkich miniaturek
const SIZE = 192;
const mem = new Map();
let renderer, scene, env;

function setup() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(SIZE, SIZE);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a68e', 1.1));
  const sun = new THREE.DirectionalLight('#fff4e5', 1.8);
  sun.position.set(3, 6, 5);
  scene.add(sun);
}

function render(type) {
  if (!renderer) setup();
  const realistic = MIRRORS.realistic;
  MIRRORS.realistic = false; // w miniaturce lustro = połysk (bez dodatkowego renderowania)
  let obj;
  try {
    obj = buildItem(newItem(type));
  } finally {
    MIRRORS.realistic = realistic;
  }
  obj.position.set(0, 0, 0);
  obj.traverse((o) => { if (o.isCSS2DObject) o.removeFromParent(); });
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const r = Math.max(size.length() / 2, 0.05);
  const cam = new THREE.PerspectiveCamera(32, 1, r / 50, r * 50);
  // widok z przodu, lekko z prawej i z góry
  const dir = new THREE.Vector3(0.55, 0.5, 1).normalize();
  cam.position.copy(c).addScaledVector(dir, r / Math.sin(THREE.MathUtils.degToRad(16)) * 1.02);
  cam.lookAt(c);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL('image/webp', 0.86);
  scene.remove(obj);
  obj.traverse((o) => o.geometry?.dispose());
  return url;
}

/** Miniaturka z pamięci (jeśli już jest) albo null. */
export function cachedThumb(type) {
  if (mem.has(type)) return mem.get(type);
  try {
    const v = localStorage.getItem(`thumb:${VER}:${type}`);
    if (v) { mem.set(type, v); return v; }
  } catch {}
  return null;
}

const queue = [];
let busy = false;

/** Zleca narysowanie miniaturki; cb(url) dostaje gotowy obrazek. */
export function requestThumb(type, cb) {
  const c = cachedThumb(type);
  if (c) return cb(c);
  queue.push([type, cb]);
  if (!busy) pump();
}

function pump() {
  busy = queue.length > 0;
  if (!busy) return;
  const [type, cb] = queue.shift();
  setTimeout(() => {
    let url = cachedThumb(type);
    if (!url) {
      try {
        url = render(type);
        mem.set(type, url);
        try { localStorage.setItem(`thumb:${VER}:${type}`, url); } catch {}
      } catch (e) {
        console.warn('Miniaturka', type, e);
      }
    }
    if (url) cb(url);
    pump();
  }, 0);
}
