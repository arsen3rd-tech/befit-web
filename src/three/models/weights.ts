import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  arcLabel, bevel, curved, lathe, mesh, variableTube, type Materials, type Model, type Profile,
} from '../kit';

/** Adds a turned part to a bar lying along x. `side` mirrors it to either end. */
function turned(parent: THREE.Object3D, profile: Profile, material: THREE.Material, x: number, side: number) {
  const part = mesh(lathe(profile), material, side * x);
  part.rotation.z = (-side * Math.PI) / 2;
  parent.add(part);
  return part;
}

const cylinder = (r: number, l: number, edge = 0.012): Profile =>
  bevel([[0, -l / 2], [r, -l / 2], [r, l / 2], [0, l / 2]], edge);

function label(parent: THREE.Object3D, disc: THREE.Mesh, x: number, side: number) {
  disc.position.x = side * x;
  disc.rotation.y = (side * Math.PI) / 2;
  parent.add(disc);
}

function bolts(parent: THREE.Object3D, m: Materials, count: number, radius: number, x: number, side: number) {
  // Round cap screws with a hex socket.
  const cap = lathe(bevel([[0, -0.012], [0.04, -0.012], [0.04, 0.016], [0, 0.016]], 0.007), 48);
  const socket = new THREE.CircleGeometry(0.02, 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const y = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    const screw = mesh(cap, m.chrome, side * x, y, z);
    screw.rotation.z = (-side * Math.PI) / 2;
    const hex = mesh(socket, m.rubber, side * (x + 0.0175), y, z);
    hex.rotation.y = (side * Math.PI) / 2;
    parent.add(screw, hex);
  }
}

/** Twelve-sided urethane head with rounded edges, axis along x. */
function headGeometry(radius: number, width: number) {
  const edge = 0.05;
  const shape = new THREE.Shape(
    Array.from({ length: 12 }, (_, i) => {
      const a = ((i + 0.5) / 12) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(a) * (radius - edge), Math.sin(a) * (radius - edge));
    }),
  );
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width - 2 * edge, bevelSize: edge, bevelThickness: edge, bevelSegments: 7,
  });
  geometry.translate(0, 0, -(width - 2 * edge) / 2);
  geometry.rotateY(Math.PI / 2);
  return toCreasedNormals(geometry, 0.45);
}

export function createDumbbell(m: Materials): Model {
  const group = new THREE.Group();
  const bar = new THREE.Group();
  group.add(bar);

  // Ergonomic grip: slightly fuller in the middle.
  turned(bar, curved([[0.088, -0.42], [0.1, -0.22], [0.107, 0], [0.1, 0.22], [0.088, 0.42]], 60), m.knurled, 0, 1);

  const head = headGeometry(0.64, 0.46);
  const shoulder = headGeometry(0.52, 0.16);
  for (const side of [-1, 1]) {
    turned(bar, bevel([[0, -0.06], [0.15, -0.06], [0.19, 0.06], [0, 0.06]], 0.015), m.chrome, 0.41, side);
    bar.add(mesh(shoulder, m.gloss, side * 0.53), mesh(head, m.rubber, side * 0.8));

    turned(bar, bevel([[0.375, -0.01], [0.415, -0.01], [0.415, 0.012], [0.375, 0.012]], 0.005), m.glow, 1.03, side);
    turned(
      bar,
      bevel([[0, -0.02], [0.37, -0.02], [0.37, 0.025], [0.2, 0.025], [0.185, 0.008], [0.17, 0.025], [0, 0.025]], 0.008),
      m.brushed, 1.03, side,
    );
    bolts(bar, m, 6, 0.285, 1.055, side);
    label(bar, arcLabel(0.16, [{ text: 'B', at: 0, size: 1.3 }], m.gloss), 1.058, side);
    label(
      bar,
      arcLabel(0.6, [{ text: 'BEFIT', at: 0.83, size: 0.15 }, { text: '24 KG', at: 0.83, size: 0.15, bottom: true }], m.white),
      1.0325, side,
    );
  }
  return {
    group,
    update(time) {
      bar.rotation.set(0.12, -0.72 + Math.sin(time * 0.45) * 0.22, 0.26);
    },
  };
}

/** Competition bumper plate: raised rim, recessed face, steel hub, lettering. */
function bumper(bar: THREE.Object3D, m: Materials, r: number, w: number, x: number, side: number, kg: string) {
  const h = w / 2;
  const face = h * 0.62;
  turned(
    bar,
    bevel([
      [0.1, -h], [r * 0.38, -h], [r * 0.42, -face], [r * 0.82, -face], [r * 0.86, -h], [r, -h],
      [r, h], [r * 0.86, h], [r * 0.82, face], [r * 0.42, face], [r * 0.38, h], [0.1, h],
    ], 0.022),
    m.rubber, x, side,
  );
  turned(bar, bevel([[r * 0.995, -0.012], [r * 1.006, -0.012], [r * 1.006, 0.012], [r * 0.995, 0.012]], 0.002), m.glow, x, side);
  turned(bar, bevel([[0.1, h - 0.01], [r * 0.34, h - 0.01], [r * 0.34, h + 0.012], [0.1, h + 0.012]], 0.006), m.brushed, x, side);
  label(
    bar,
    // On large plates the lettering sits near the rim, clear of the smaller plate in front.
    arcLabel(r * 0.82, [
      { text: 'BEFIT', at: r > 0.7 ? 0.91 : 0.76, size: r > 0.7 ? 0.14 : 0.24 },
      { text: `${kg} KG`, at: r > 0.7 ? 0.91 : 0.76, size: r > 0.7 ? 0.14 : 0.24, bottom: true },
    ], m.glow),
    x + face + 0.002, side,
  );
}

export function createBarbell(m: Materials): Model {
  const group = new THREE.Group();
  const bar = new THREE.Group();
  bar.scale.setScalar(0.74);
  group.add(bar);

  turned(bar, cylinder(0.055, 2.2), m.chrome, 0, 1);
  for (const side of [-1, 1]) {
    turned(bar, cylinder(0.058, 0.5), m.knurled, 0.42, side);
    turned(bar, bevel([[0, -0.05], [0.12, -0.05], [0.14, 0], [0.12, 0.05], [0, 0.05]], 0.012), m.chrome, 0.88, side);
    turned(bar, cylinder(0.092, 0.92), m.steel, 1.36, side);
    bumper(bar, m, 0.8, 0.2, 1.04, side, '25');
    bumper(bar, m, 0.8, 0.16, 1.23, side, '20');
    bumper(bar, m, 0.56, 0.12, 1.38, side, '10');
    // Locking collar with lever.
    turned(bar, bevel([[0.09, -0.06], [0.17, -0.06], [0.17, 0.06], [0.09, 0.06]], 0.018), m.green, 1.52, side);
    const lever = mesh(new THREE.CapsuleGeometry(0.026, 0.16, 8, 24), m.chrome, side * 1.52, 0.2, 0.06);
    lever.rotation.x = 0.7;
    bar.add(lever);
    turned(bar, bevel([[0, -0.015], [0.07, -0.015], [0.07, 0.015], [0, 0.015]], 0.008), m.gloss, 1.825, side);
  }
  return {
    group,
    update(time) {
      bar.rotation.set(0.1, -0.78 + Math.sin(time * 0.4) * 0.16, -0.16);
    },
  };
}

export function createKettlebell(m: Materials): Model {
  const group = new THREE.Group();
  const bell = new THREE.Group();
  bell.position.y = -0.12;
  group.add(bell);

  bell.add(
    mesh(
      lathe([
        [0, -0.79], [0.44, -0.79],
        ...curved([
          [0.5, -0.77], [0.66, -0.62], [0.78, -0.36], [0.81, -0.08], [0.75, 0.2], [0.6, 0.43], [0.38, 0.58], [0.16, 0.65], [0, 0.66],
        ]),
      ]),
      m.iron,
    ),
    mesh(lathe(bevel([[0, -0.83], [0.47, -0.83], [0.47, -0.76], [0, -0.76]], 0.02)), m.gloss),
  );

  const handle = new THREE.CatmullRomCurve3(
    [[-0.4, 0.3], [-0.52, 0.62], [-0.5, 0.9], [-0.3, 1.1], [0, 1.15], [0.3, 1.1], [0.5, 0.9], [0.52, 0.62], [0.4, 0.3]].map(
      ([x, y]) => new THREE.Vector3(x, y, 0),
    ),
  );
  // Flares where the handle grows out of the bell.
  bell.add(mesh(variableTube(handle, 160, 0.115, 40, (t) => 1 + 0.75 * Math.abs(2 * t - 1) ** 5), m.iron));

  // Colour-coded grip collars, one on each horn.
  for (const t of [0.24, 0.76]) {
    const collar = mesh(new THREE.TorusGeometry(0.117, 0.017, 16, 64), m.glow);
    collar.position.copy(handle.getPointAt(t));
    collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), handle.getTangentAt(t));
    bell.add(collar);
  }

  for (const side of [-1, 1]) {
    const badge = new THREE.Group();
    const disc = mesh(lathe(bevel([[0, -0.1], [0.37, -0.1], [0.37, 0.02], [0.33, 0.02], [0.32, 0], [0, 0]], 0.008)), m.brushed);
    disc.rotation.x = Math.PI / 2;
    const ring = mesh(new THREE.TorusGeometry(0.375, 0.014, 16, 96), m.glow);
    const text = arcLabel(0.32, [
      { text: '24', at: 0, size: 0.62 },
      { text: 'BEFIT', at: 0.74, size: 0.24 },
      { text: 'KG', at: 0.74, size: 0.24, bottom: true },
    ], m.gloss);
    text.position.z = 0.004;
    badge.add(disc, ring, text);
    badge.position.set(0, -0.1, side * 0.845);
    if (side < 0) badge.rotation.y = Math.PI;
    bell.add(badge);
  }
  return {
    group,
    update(time) {
      bell.rotation.set(0.1, Math.sin(time * 0.5) * 0.5 - 0.25, Math.sin(time * 0.7) * 0.05);
    },
  };
}

export function createRope(m: Materials): Model {
  const group = new THREE.Group();
  const set = new THREE.Group();
  group.add(set);

  // A coiled cable: one and a half turns, ending in the two handles.
  const from = (160 * Math.PI) / 180;
  const turn = (580 * Math.PI) / 180;
  const cable = new THREE.CatmullRomCurve3(
    Array.from({ length: 60 }, (_, i) => {
      const t = i / 59;
      const a = from + t * turn;
      const r = 0.82 - Math.sin(t * Math.PI) * 0.12;
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r - 0.2, 0.2 - t * 0.4);
    }),
  );
  set.add(mesh(new THREE.TubeGeometry(cable, 500, 0.026, 20), m.green));

  const up = new THREE.Vector3(0, 1, 0);
  for (const end of [0, 1]) {
    const handle = new THREE.Group();
    const direction = cable.getTangentAt(end).multiplyScalar(end ? 1 : -1);
    handle.position.copy(cable.getPointAt(end));
    handle.quaternion.setFromUnitVectors(up, direction);
    const part = (profile: Profile, material: THREE.Material) => handle.add(mesh(lathe(profile, 96), material));
    part(bevel([[0, -0.03], [0.045, -0.03], [0.06, 0.05], [0, 0.05]], 0.01), m.chrome);
    part(bevel([[0, 0.05], [0.085, 0.05], [0.085, 0.13], [0, 0.13]], 0.015), m.gloss);
    part(curved([[0.078, 0.13], [0.072, 0.3], [0.08, 0.5], [0.086, 0.68]], 50), m.knurledGreen);
    part(bevel([[0, 0.68], [0.094, 0.68], [0.094, 0.76], [0.06, 0.79], [0, 0.79]], 0.015), m.chrome);
    set.add(handle);
  }
  return {
    group,
    update(time) {
      set.rotation.set(0.1, Math.sin(time * 0.5) * 0.45 - 0.35, 0);
    },
  };
}
