import * as THREE from 'three';

/**
 * A model is about 2 units across at scale 1 and animates only its own parts.
 * The experience owns `group`: its position, scale and scroll-driven turn.
 */
export interface Model {
  group: THREE.Group;
  update?(time: number, p: number): void;
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** 0 before `a`, 1 after `b`, eased between. */
export const span = (v: number, a: number, b: number) => smooth((v - a) / (b - a));

/** Repeatable pseudo-random numbers, so scenes look the same on every visit. */
export const random = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

export function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

// ---------- Geometry ----------

export type Profile = [radius: number, height: number][];

export const lathe = (profile: Profile, segments = 128) =>
  new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);

/** Rounds every corner of a profile, so edges catch the light like machined parts. */
export function bevel(profile: Profile, radius: number): Profile {
  const out: Profile = [profile[0]];
  for (let i = 1; i < profile.length - 1; i++) {
    const p = new THREE.Vector2(...profile[i]);
    const a = new THREE.Vector2(...profile[i - 1]).sub(p);
    const b = new THREE.Vector2(...profile[i + 1]).sub(p);
    const d = Math.min(radius, a.length() * 0.45, b.length() * 0.45);
    a.normalize();
    b.normalize();
    const start = p.clone().addScaledVector(a, d);
    const end = p.clone().addScaledVector(b, d);
    // The extra outer points keep flat faces flat-shaded right up to the curve.
    const before = start.clone().addScaledVector(a, d * 0.05);
    const after = end.clone().addScaledVector(b, d * 0.05);
    out.push([before.x, before.y]);
    for (const v of new THREE.QuadraticBezierCurve(start, p, end).getPoints(7)) out.push([v.x, v.y]);
    out.push([after.x, after.y]);
  }
  out.push(profile[profile.length - 1]);
  return out;
}

/** Smooth organic profile through the given points. */
export const curved = (profile: Profile, samples = 90): Profile =>
  new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)))
    .getPoints(samples)
    .map((v) => [Math.max(0, v.x), v.y]);

/** A tube whose thickness varies along its length. */
export function variableTube(
  curve: THREE.Curve<THREE.Vector3>, segments: number, radius: number, sides: number, thickness: (t: number) => number,
) {
  const geometry = new THREE.TubeGeometry(curve, segments, radius, sides);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const centre = curve.getPointAt(i / segments);
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j;
      v.fromBufferAttribute(position, index).sub(centre).multiplyScalar(thickness(i / segments)).add(centre);
      position.setXYZ(index, v.x, v.y, v.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

// ---------- Textures, all drawn in code ----------

function heightTexture(size: number, repeatX: number, repeatY: number, height: (u: number, v: number) => number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const image = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = height(x / size, y / size) * 255;
      image.data.set([value, value, value, 255], (y * size + x) * 4);
    }
  }
  g.putImageData(image, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 16;
  return t;
}

const ridge = (v: number) => 1 - Math.abs((v - Math.floor(v)) * 2 - 1);
/** Diamond pyramids, as cut into a real grip. */
const knurl = (repeatX: number, repeatY: number) =>
  heightTexture(256, repeatX, repeatY, (u, v) => Math.min(ridge(u * 4 + v * 4), ridge(u * 4 - v * 4)) ** 0.8);
const grain = (repeat: number) => heightTexture(256, repeat, repeat, (u, v) => random(u * 9173 + v * 3571));

interface ArcText {
  text: string;
  /** Distance from the centre, 0..1. */
  at: number;
  /** Letter height, 0..1. */
  size: number;
  bottom?: boolean;
}

/** Lettering set around a circle, as on real weight plates. Faces +z. */
export function arcLabel(radius: number, lines: ArcText[], material: THREE.MeshStandardMaterial) {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const line of lines) {
    const px = (line.size * size) / 2;
    const r = (line.at * size) / 2;
    g.font = `800 ${px}px "Manrope Variable", sans-serif`;
    const widths = [...line.text].map((ch) => g.measureText(ch).width + px * 0.12);
    let along = -widths.reduce((a, b) => a + b, 0) / 2;
    [...line.text].forEach((ch, i) => {
      const angle = (along + widths[i] / 2) / Math.max(r, 1);
      along += widths[i];
      g.save();
      g.translate(size / 2, size / 2);
      if (r < 1) g.translate(along - widths[i] / 2, 0);
      else {
        g.rotate(line.bottom ? -angle : angle);
        g.translate(0, line.bottom ? r : -r);
      }
      g.fillText(ch, 0, 0);
      g.restore();
    });
  }
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 16;
  const ink = material.clone();
  ink.alphaMap = map;
  ink.transparent = true;
  ink.depthWrite = false;
  // Alpha maps read the green channel; an opaque black canvas gives clean edges.
  g.globalCompositeOperation = 'destination-over';
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  return mesh(new THREE.CircleGeometry(radius, 96), ink);
}

// ---------- Materials ----------

const physical = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);

export function createMaterials() {
  const fine = grain(5);
  return {
    chrome: physical({ color: 0xe6eaec, metalness: 1, roughness: 0.09 }),
    steel: physical({ color: 0xb9c0c4, metalness: 1, roughness: 0.26 }),
    /** Turned metal: highlights stretch around the disc. */
    brushed: physical({ color: 0xaeb5b9, metalness: 1, roughness: 0.34, anisotropy: 0.85 }),
    knurled: physical({ color: 0xa9b0b4, metalness: 1, roughness: 0.3, bumpMap: knurl(7, 9), bumpScale: 5 }),
    knurledGreen: physical({ color: 0x86c93f, metalness: 0.9, roughness: 0.3, bumpMap: knurl(4, 9), bumpScale: 4 }),
    iron: physical({ color: 0x2b3033, metalness: 0.65, roughness: 0.46, bumpMap: fine, bumpScale: 0.7, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
    rubber: physical({ color: 0x141716, roughness: 0.55, bumpMap: fine, bumpScale: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.45 }),
    gloss: physical({ color: 0x0f1211, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }),
    green: physical({ color: 0x94d84a, metalness: 0.35, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    glow: physical({ color: 0xa8e063, roughness: 0.4, emissive: 0xa8e063, emissiveIntensity: 0.55 }),
    white: physical({ color: 0xf4f6f2, metalness: 0.1, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    powder: physical({ color: 0xe9dcc3, roughness: 0.9 }),
    liquid: physical({ color: 0xd2b88f, roughness: 0.22, clearcoat: 0.6 }),
    glass: physical({
      color: 0xe4ffd6,
      roughness: 0.05,
      clearcoat: 1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

/** Photo-studio reflections: long softboxes in a dark room, with a green edge light. */
export function createStudio(): THREE.Scene {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0b0d0c);
  const softbox = (w: number, h: number, x: number, y: number, z: number, color: number, power: number) => {
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    material.color.multiplyScalar(power);
    const panel = mesh(new THREE.PlaneGeometry(w, h), material, x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  };
  softbox(9, 3, 0, 8, 2, 0xffffff, 9);
  softbox(1.6, 9, 8, 1, 4, 0xffffff, 8);
  softbox(1.2, 9, -7, 1, 6, 0xf2f7ff, 5);
  softbox(3, 8, -8, 0, -5, 0xa8e063, 9);
  softbox(2, 7, 7, -1, -7, 0xa8e063, 4);
  softbox(12, 5, 0, -8, 3, 0xffffff, 0.5);
  return studio;
}
