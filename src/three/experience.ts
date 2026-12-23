import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { createDepth } from './depth';
import { bevel, clamp, createMaterials, createStudio, lathe, mesh, span, type Materials, type Model } from './kit';
import { createEmblem } from './models/emblem';
import { createMap } from './models/map';
import { createShaker } from './models/shaker';
import { createBarbell, createDumbbell, createKettlebell, createRope } from './models/weights';

gsap.registerPlugin(ScrollTrigger);

const CAMERA_Z = 10;
const FOV = 30;
/** At this distance the fog has fully hidden an object. */
const DEEP = 21;

/** How strongly each scene pitches downward as it travels up the screen. */
const TURN: Record<string, number> = { emblem: 1.3, dumbbell: 1.9, kettlebell: 1.7, map: 0.7, parade: 0, shaker: 0 };

interface Slot {
  anchor: HTMLElement;
  section: HTMLElement;
  kind: string;
  model: Model;
  pitch: number;
  progress: number;
}

/** Equipment on a large wheel: one piece rolls down into the dark as the next rolls in from above. */
function createParade(m: Materials): Model {
  const group = new THREE.Group();
  const radius = 2.4;
  const items = [createBarbell(m), createKettlebell(m), createRope(m)];
  const spokes = items.map((item) => {
    const spoke = new THREE.Group();
    item.group.position.z = radius;
    spoke.position.z = -radius;
    spoke.add(item.group);
    group.add(spoke);
    return spoke;
  });
  return {
    group,
    update(time, p) {
      const at = p * (items.length - 1);
      const whole = Math.min(Math.floor(at), items.length - 2);
      const step = whole + span(at - whole, 0.2, 0.8);
      items.forEach((item, i) => {
        // The wheel rests on each item but never stops completely.
        const angle = (step - i) * 1.15 + (at - i) * 0.3;
        spokes[i].rotation.x = angle;
        const hidden = span(Math.abs(angle), 0.45, 1.4);
        spokes[i].position.z = -radius - hidden * 16;
        spokes[i].visible = hidden < 1;
        item.update?.(time, p);
      });
    },
  };
}

function createModel(kind: string, m: Materials, small: boolean): Model {
  switch (kind) {
    case 'dumbbell': return createDumbbell(m);
    case 'kettlebell': return createKettlebell(m);
    case 'parade': return createParade(m);
    case 'shaker': return createShaker(m, small ? 500 : 1400);
    case 'map': return createMap(m);
    default: return createEmblem(m);
  }
}

/** How far through its own animation a scene is, from 0 to 1. */
function progressOf(slot: Slot, reduced: boolean): number {
  if (reduced) return { parade: 0, shaker: 0.55 }[slot.kind] ?? 1;
  const vh = window.innerHeight;
  const pinned = slot.anchor.closest('.pinned');
  if (pinned) {
    const rect = pinned.getBoundingClientRect();
    return clamp(-rect.top / (rect.height - vh));
  }
  return clamp((vh - slot.section.getBoundingClientRect().top) / (vh * 0.75));
}

export function startExperience(): void {
  const anchors = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  if (!anchors.length) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'scene-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    document.documentElement.classList.remove('motion');
    return; // The static design stays in place.
  }

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 47.99rem)').matches;
  document.body.prepend(canvas);
  root.classList.add('webgl');
  root.classList.toggle('motion', !reduced);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0b0a, 12, 30);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(createStudio(), 0.015).texture;
  scene.environmentIntensity = 0.9;

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 7, 8);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 25 });
  const rim = new THREE.DirectionalLight(0xa8e063, 3.5);
  rim.position.set(-6, 3, -4);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.z = CAMERA_Z;

  const materials = createMaterials();
  const withShadows = (object: THREE.Object3D) =>
    object.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const solid = !(part.material as THREE.Material).transparent;
      part.castShadow = solid && part.material !== materials.powder;
      part.receiveShadow = solid;
    });

  const slots: Slot[] = anchors.map((anchor) => {
    const kind = anchor.dataset.scene!;
    const model = createModel(kind, materials, small);
    withShadows(model.group);
    scene.add(model.group);
    return { anchor, kind, model, section: anchor.closest<HTMLElement>('section')!, pitch: 0, progress: 0 };
  });

  const depth = createDepth(small);
  scene.add(depth.group);

  // A giant plate that flies out of the dark and past the viewer between "About" and "Features".
  const portal = new THREE.Group();
  const rimPart = mesh(
    lathe(bevel([[0.8, -0.09], [1, -0.09], [1, 0.09], [0.8, 0.09], [0.8, -0.09]], 0.025), 200), materials.rubber,
  );
  const inlay = mesh(lathe(bevel([[0.87, 0.085], [0.9, 0.085], [0.9, 0.1], [0.87, 0.1]], 0.004), 200), materials.glow);
  rimPart.rotation.x = inlay.rotation.x = Math.PI / 2;
  portal.add(rimPart, inlay);
  scene.add(portal);

  // The home page is one continuous story; other pages show independent objects.
  const story = document.querySelector('main[data-story]') !== null;
  const steps = slots.map(() => ({ value: 0 }));
  if (story && !reduced) {
    slots.slice(1).forEach((slot, i) => {
      gsap.to(steps[i + 1], {
        value: 1,
        ease: 'none',
        scrollTrigger: { trigger: slot.section, start: 'clamp(top 95%)', end: 'clamp(top 20%)', scrub: 1 },
      });
    });
  }

  let perPixel = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    perPixel = (2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360)) / h;
    depth.resize(camera.aspect);
  };
  window.addEventListener('resize', resize);
  resize();

  // The scene leans slightly toward the mouse.
  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  /** Screen rectangle of an anchor, as a world position and scale on the z = 0 plane. */
  const place = (slot: Slot) => {
    const rect = slot.anchor.getBoundingClientRect();
    return {
      x: (rect.left + rect.width / 2 - canvas.clientWidth / 2) * perPixel,
      y: -(rect.top + rect.height / 2 - canvas.clientHeight / 2) * perPixel,
      scale: (Math.min(rect.width, rect.height) / 2) * perPixel * (slot.kind === 'map' ? 0.7 : 0.82),
      onScreen: rect.bottom > -100 && rect.top < canvas.clientHeight + 100,
      /** 0 mid-screen, positive once scrolled above the middle. */
      travel: clamp(0.5 - (rect.top + rect.height / 2) / window.innerHeight, -0.8, 0.8),
    };
  };

  const current = () => {
    if (!reduced) return steps.reduce((sum, s) => sum + s.value, 0);
    const middle = window.innerHeight / 2;
    return Math.max(0, slots.findLastIndex((s) => s.section.getBoundingClientRect().top < middle));
  };

  // Draw everything once, unseen, so nothing stutters when it first appears.
  slots.forEach((slot) => slot.model.update?.(0, 0.5));
  renderer.render(scene, camera);

  const intro = { value: reduced ? 1 : 0 };
  gsap.to(intro, { value: 1, duration: 1.6, ease: 'power3.out' });

  let descent = window.scrollY;
  const render = (seconds: number, deltaMs: number) => {
    const time = reduced ? 0 : seconds;
    const follow = 1 - Math.exp(-deltaMs / 110);
    const t = current();
    lean.x += (pointer.x - lean.x) * follow * 0.5;
    lean.y += (pointer.y - lean.y) * follow * 0.5;
    descent += (window.scrollY - descent) * follow;
    depth.update(reduced ? 0 : descent * perPixel, time);

    slots.forEach((slot, i) => {
      const own = place(slot);
      const q = story ? t - i : 0;
      // Leaving objects sink into the dark first; arriving ones emerge as they go.
      const change = q > 0 ? span(q, 0, 0.62) : 1 - span(1 + q, 0.3, 1);
      const away = reduced ? 0 : 1 - (1 - change) * intro.value;
      const visible = story ? Math.abs(q) < 1 && change < 1 : own.onScreen;

      // Scrolling down rolls the front of every object downward; scrolling up rolls it back.
      const pitch = reduced ? 0 : own.travel * TURN[slot.kind] + q * 1.5;
      const progress = progressOf(slot, reduced);
      const settled = visible && slot.model.group.visible;
      slot.pitch = settled ? slot.pitch + (pitch - slot.pitch) * follow : pitch;
      slot.progress = settled ? slot.progress + (progress - slot.progress) * follow : progress;
      slot.model.group.visible = visible;
      if (!visible) return;

      const z = -away * DEEP;
      // Keeps the object over its place on the page at any depth, easing toward the center.
      const aim = ((CAMERA_Z - z) / CAMERA_Z) * (1 - away * 0.6);
      slot.model.group.position.set(own.x * aim, own.y * aim, z);
      slot.model.group.scale.setScalar(own.scale);
      slot.model.group.rotation.set(slot.pitch + lean.y * 0.12, q * 0.9 + lean.x * 0.22, 0);
      slot.model.update?.(time, slot.progress);
    });

    const about = story && !reduced ? slots.findIndex((s) => s.kind === 'dumbbell') : -1;
    const q = t - about;
    portal.visible = about >= 0 && q > 0.02 && q < 0.98;
    if (portal.visible) {
      portal.position.z = -DEEP + q * q * (DEEP + CAMERA_Z + 1);
      portal.rotation.set(-0.5 + q * 0.6, 0, q * 0.8);
      portal.scale.setScalar(Math.min(2.8, camera.aspect * 2.2));
    }
    // Dim mid-transition so text in front stays easy to read.
    canvas.style.opacity = String(intro.value * (1 - 0.35 * (story ? Math.sin(Math.PI * (t % 1)) : 0)));
    renderer.render(scene, camera);
  };

  gsap.ticker.add(render);
  canvas.addEventListener('webglcontextlost', () => {
    gsap.ticker.remove(render);
    root.classList.remove('webgl', 'motion');
    canvas.remove();
    ScrollTrigger.refresh();
  });

  // Links such as /#location: settle on the target, unless the visitor is already scrolling.
  let touched = false;
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const touch = () => (touched = true);
  events.forEach((name) => window.addEventListener(name, touch, { once: true, passive: true }));
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && !touched) target.scrollIntoView({ behavior: 'instant' });
  });
}
