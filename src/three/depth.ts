import * as THREE from 'three';
import { mesh, random } from './kit';

const SPACING = 4.2;
const FRAMES = 7;
const DUST_HEIGHT = 16;

/** The space the page descends through: light frames on the walls and drifting dust. */
export function createDepth(small: boolean) {
  const group = new THREE.Group();
  const shaft = new THREE.Group();
  group.add(shaft);

  const tube = new THREE.BoxGeometry(1, 1, 1);
  const light = (color: number, opacity: number) =>
    new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false });
  const white = light(0xdfe8dc, 0.16);
  const green = light(0xa8e063, 0.34);
  const near = -3;
  const far = -17;
  for (let i = 0; i < FRAMES; i++) {
    const material = i % 2 ? green : white;
    const y = (i - (FRAMES - 1) / 2) * SPACING;
    const back = mesh(tube, material, 0, y, far);
    back.scale.set(2, 0.035, 0.035);
    shaft.add(back);
    for (const side of [-1, 1]) {
      const wall = mesh(tube, material, side, y, (near + far) / 2);
      wall.scale.set(0.006, 0.035, near - far);
      shaft.add(wall);
    }
  }

  const count = small ? 120 : 260;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions.set([(random(i + 1) - 0.5) * 2, (random(i + 501) - 0.5) * DUST_HEIGHT, 4 - random(i + 901) * 15], i * 3);
  }
  const dustGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  const dustMaterial = new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(c), color: 0xcfe8b4, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false,
  });
  // Two copies, one above the other, so the wrap-around is never visible.
  const dust = [0, 1].map(() => new THREE.Points(dustGeometry, dustMaterial));
  dust.forEach((d) => {
    d.frustumCulled = false;
    group.add(d);
  });

  return {
    group,
    resize(aspect: number) {
      shaft.scale.x = Math.max(3, aspect * 6.2);
      dust.forEach((d) => (d.scale.x = Math.max(2, aspect * 4.5)));
    },
    /** `descent` is how far the page has scrolled, in world units. */
    update(descent: number, time: number) {
      const cycle = SPACING * 2; // Frames alternate in color, so repeat every second one.
      shaft.position.y = (descent % cycle) - cycle / 2;
      const drift = (descent + time * 0.12) % DUST_HEIGHT;
      dust[0].position.y = drift;
      dust[1].position.y = drift - DUST_HEIGHT;
    },
  };
}
