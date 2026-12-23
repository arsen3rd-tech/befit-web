import * as THREE from 'three';
import { mesh, type Materials, type Model } from '../kit';

// Same coordinates as the SVG logo (48 × 48 box).
const at = (x: number, y: number) => new THREE.Vector3((x - 24) / 21, (24 - y) / 21, 0);
const TUBE = 2.1 / 21;

function bowl(left: number, right: number, top: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const arc: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 24;
    arc.push(at(right + 5 * Math.cos(a), top + 5 + 5 * Math.sin(a)));
  }
  path.add(new THREE.LineCurve3(at(left, top), at(right, top)));
  for (let i = 1; i < arc.length; i++) path.add(new THREE.LineCurve3(arc[i - 1], arc[i]));
  path.add(new THREE.LineCurve3(at(right, top + 10), at(left, top + 10)));
  return path;
}

export function createEmblem(m: Materials): Model {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);

  const start = (70 * Math.PI) / 180;
  const arc = (320 * Math.PI) / 180;
  const ring = mesh(new THREE.TorusGeometry(1, TUBE, 32, 180, arc), m.green);
  ring.rotation.z = start;
  spin.add(ring);

  const cap = new THREE.SphereGeometry(TUBE, 32, 24);
  for (const a of [start, start + arc]) spin.add(mesh(cap, m.green, Math.cos(a), Math.sin(a), 0));

  const stem = new THREE.LineCurve3(at(18, 14), at(18, 34));
  for (const curve of [stem, bowl(18, 25, 14), bowl(18, 26, 24)]) {
    spin.add(mesh(new THREE.TubeGeometry(curve, 160, TUBE, 24), m.white));
  }
  for (const [x, y] of [[18, 14], [18, 24], [18, 34]]) {
    const p = at(x, y);
    spin.add(mesh(cap, m.white, p.x, p.y, 0));
  }

  return {
    group,
    update(time) {
      spin.rotation.y = Math.sin(time * 0.6) * 0.45;
      spin.rotation.x = Math.sin(time * 0.4) * 0.08;
    },
  };
}
