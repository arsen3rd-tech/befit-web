import * as THREE from 'three';
import { curved, lathe, mesh, random, span, type Materials, type Model } from '../kit';

/** Stylized city block with a marker that drops in as `p` rises. */
export function createMap(m: Materials): Model {
  const group = new THREE.Group();
  const city = new THREE.Group();
  group.add(city);

  city.add(mesh(new THREE.BoxGeometry(2.7, 0.1, 2.2), m.rubber, 0, -0.06));
  const block = new THREE.BoxGeometry(1, 1, 1);
  for (let col = 0; col < 6; col++) {
    for (let row = 0; row < 5; row++) {
      const x = -1.1 + col * 0.44;
      const z = -0.86 + row * 0.43;
      if (Math.hypot(x, z) < 0.35) continue;
      const h = 0.05 + random(col * 7 + row + 1) * 0.26;
      const b = mesh(block, m.iron, x, h / 2, z);
      b.scale.set(0.31, h, 0.3);
      city.add(b);
    }
  }
  const halo = mesh(new THREE.TorusGeometry(0.27, 0.012, 12, 96), m.glow, 0, 0.01);
  halo.rotation.x = Math.PI / 2;
  city.add(halo);

  const pin = new THREE.Group();
  pin.add(mesh(lathe(curved([[0, 0], [0.07, 0.14], [0.2, 0.36], [0.25, 0.52], [0.2, 0.68], [0.1, 0.75], [0, 0.77]])), m.green));
  pin.add(mesh(new THREE.SphereGeometry(0.09, 32, 24), m.white, 0, 0.52, 0.21));
  city.add(pin);

  return {
    group,
    update(time, p) {
      city.rotation.set(0.72, Math.sin(time * 0.3) * 0.3 - 0.35, 0);
      const drop = span(p, 0.3, 1);
      pin.position.y = 0.05 + (1 - drop) * 1.6 + Math.sin(time * 2) * 0.03 * drop;
      halo.scale.setScalar(drop * (1 + Math.sin(time * 2) * 0.08));
    },
  };
}
