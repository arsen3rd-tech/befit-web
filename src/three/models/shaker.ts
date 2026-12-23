import * as THREE from 'three';
import { bevel, clamp, curved, lathe, mesh, random, span, type Materials, type Model } from '../kit';

const FLOOR = -1;

/** Printed measuring scale that wraps the front of the jar. */
function scaleLabel(m: Materials) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, 512, 1024);
  g.fillStyle = '#fff';
  g.font = '700 44px "Manrope Variable", sans-serif';
  for (let i = 0; i <= 12; i++) {
    const y = 960 - i * 74;
    const major = i % 2 === 0;
    g.fillRect(40, y, major ? 90 : 50, 7);
    if (major && i) g.fillText(`${i * 50} ml`, 150, y + 18);
  }
  g.translate(430, 930);
  g.rotate(-Math.PI / 2);
  g.font = '800 150px "Manrope Variable", sans-serif';
  g.fillText('BeFit', 0, 0);
  const alphaMap = new THREE.CanvasTexture(c);
  alphaMap.anisotropy = 16;
  const ink = m.white.clone();
  Object.assign(ink, { alphaMap, transparent: true, depthWrite: false });
  const label = mesh(new THREE.CylinderGeometry(0.597, 0.537, 1.3, 64, 1, true, -0.65, 1.3), ink, 0, -0.2);
  label.renderOrder = 3;
  return label;
}

/** Wire mixing ball. */
function whisk(m: Materials) {
  const points = Array.from({ length: 160 }, (_, i) => {
    const t = i / 159;
    const y = 1 - 2 * t;
    const r = Math.sqrt(1 - y * y);
    const a = t * Math.PI * 14;
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.2);
  });
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 700, 0.011, 10), m.chrome);
}

/** Protein shaker. `p`: lid opens, powder pours, liquid rises, lid closes, shake. */
export function createShaker(m: Materials, grains: number): Model {
  const group = new THREE.Group();
  const jar = new THREE.Group();
  group.add(jar);

  const liquid = mesh(new THREE.CylinderGeometry(0.5, 0.485, 1, 96), m.liquid);
  const ball = whisk(m);
  jar.add(liquid, ball);

  const body = mesh(
    lathe(bevel([[0, FLOOR - 0.04], [0.5, FLOOR - 0.04], [0.595, 0.6], [0.595, 0.7], [0.56, 0.7], [0.56, 0.6], [0.5, FLOOR + 0.02], [0, FLOOR + 0.02]], 0.03)),
    m.glass,
  );
  body.renderOrder = 2;
  const base = mesh(
    lathe(bevel([[0, FLOOR - 0.1], [0.5, FLOOR - 0.1], [0.53, FLOOR + 0.06], [0.5, FLOOR + 0.06], [0.49, FLOOR - 0.02], [0, FLOOR - 0.02]], 0.02)),
    m.gloss,
  );
  const collar = mesh(lathe(bevel([[0.59, 0.56], [0.62, 0.56], [0.62, 0.62], [0.59, 0.62]], 0.01)), m.glow);
  jar.add(body, base, collar, scaleLabel(m));

  const lid = new THREE.Group();
  lid.add(
    mesh(lathe(bevel([[0.6, 0], [0.655, 0], [0.655, 0.24], [0.6, 0.3], [0.3, 0.36], [0, 0.36]], 0.035)), m.gloss),
    mesh(lathe(bevel([[0, 0.02], [0.6, 0.02], [0.6, 0], [0.61, 0]], 0.004)), m.rubber),
  );
  // Grip ribs around the lid.
  const ribs = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.014, 0.13, 6, 12), m.gloss, 60);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.656, 0.12, Math.sin(a) * 0.656);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  const spout = mesh(lathe(curved([[0.2, 0.33], [0.17, 0.4], [0.155, 0.48], [0.15, 0.52]], 30)), m.gloss, 0, 0, 0.3);
  const cap = mesh(lathe(bevel([[0, 0.5], [0.175, 0.5], [0.175, 0.6], [0.13, 0.63], [0, 0.63]], 0.02)), m.green, 0, 0, 0.3);
  const loop = mesh(new THREE.TorusGeometry(0.2, 0.032, 24, 80, Math.PI), m.green, 0, 0.34, -0.22);
  lid.add(ribs, spout, cap, loop);
  jar.add(lid);

  const powder = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.017, 1), m.powder, grains);
  powder.frustumCulled = false;
  jar.add(powder);

  return {
    group,
    update(time, p) {
      const open = span(p, 0.05, 0.2) * (1 - span(p, 0.62, 0.74));
      lid.position.set(-open * 0.8, 0.62 + open * 0.55, -open * 0.2);
      lid.rotation.z = open * 0.8;

      const fill = span(p, 0.35, 0.65);
      const height = 0.02 + fill * 1.2;
      liquid.visible = fill > 0;
      liquid.scale.y = height;
      liquid.position.y = FLOOR + 0.02 + height / 2;

      const shake = span(p, 0.72, 0.8) * (1 - span(p, 0.92, 1));
      // Tips toward the viewer while open, so you look down into the jar.
      jar.rotation.set(0.1 + open * 0.32, Math.sin(time * 0.4) * 0.3, Math.sin(time * 14) * 0.16 * shake);
      jar.position.y = Math.sin(time * 14 + 1.5) * 0.1 * shake - 0.05;
      ball.position.set(0.12, FLOOR + 0.23, 0.1);
      ball.rotation.set(p * 6, p * 4, 0);

      const surface = FLOOR + height;
      const swirl = span(p, 0.6, 0.85);
      for (let i = 0; i < grains; i++) {
        const delay = random(i + 1) * 0.22;
        const fall = clamp((p - 0.14 - delay) / 0.2);
        const angle = random(i + 2) * Math.PI * 2 + time * swirl * 5 + fall * 2;
        const spread = Math.sqrt(random(i + 3));
        const radius = spread * (0.1 + 0.36 * Math.max(fall, swirl));
        const rest = FLOOR + 0.05 + random(i + 4) * 0.3;
        const mixed = surface + 0.06 + Math.sin(angle * 2 + spread * 6) * 0.13 * swirl + random(i + 5) * 0.1;
        const poured = 1.9 + (rest - 1.9) * fall * fall;
        const y = poured + (mixed - poured) * swirl;
        const visible = fall > 0 ? 1 - span(p, 0.86, 0.98) : 0;
        // Grains under the rising liquid are dissolved until the swirl lifts them.
        const dissolved = swirl === 0 && y < surface && fill > 0 ? 0 : 1;
        dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        dummy.scale.setScalar(visible * dissolved * (0.6 + random(i + 6) * 0.8));
        dummy.updateMatrix();
        powder.setMatrixAt(i, dummy.matrix);
      }
      powder.instanceMatrix.needsUpdate = true;
    },
  };
}
