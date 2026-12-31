import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isCompact } from "./ui";

/**
 * One set of numbers describes the whole film. GSAP ScrollTrigger scrubs `target`
 * from the scroll position; every frame `live` eases towards it, and both the 3D
 * scene and the DOM layers are drawn from `live`, so they can never drift apart.
 *
 * x / y are screen positions from -1 to 1. size is a fraction of the view height.
 */
export type Journey = {
  x: number; y: number; z: number; size: number;
  rx: number; ry: number; rz: number; roll: number;
  /** Diagonals: 0 below the screen, 1 fully covering it. */
  d1: number; d2: number;
  /** How strongly the cursor is attached to the edge, and where along it. */
  edge: number; edgeX: number;
  /** Lighting moods. */
  white: number; navy: number;
  /** Gallery position, scroll-out offset and heading visibility. */
  p: number; gy: number; head: number;
  /** How strongly the cursor follows the active expertise row. */
  row: number;
  /** Extra mouse response in the About section. */
  look: number;
  floor: number;
  camX: number; camY: number; camZ: number; camRoll: number;
};

type Pose = Partial<Journey>;
const PI2 = Math.PI * 2;

const wide = {
  intro: { x: 0.1, y: 0.05, z: 0, size: 0.74, rx: -0.3, ry: 0.55, rz: 0.42 },
  heading: { x: 0.5, y: -0.06, z: 0.6, size: 0.52, rx: 0.25, ry: -0.5, rz: 0.95 },
  work: [
    { x: 0.76, y: -0.5, size: 0.4, rx: -0.3, ry: 0.5, rz: 0.42 },
    { x: 0.7, y: 0.44, size: 0.36, rx: 0.3, ry: 0.5, rz: 1.95 },
    { x: -0.04, y: -0.5, size: 0.36, rx: -0.3, ry: -0.5, rz: -0.75 },
    { x: 0.36, y: -0.58, size: 0.36, rx: -0.45, ry: 0.45, rz: 0.05 },
    { x: 0.74, y: 0.02, size: 0.36, rx: 0.2, ry: 0.55, rz: 1.35 },
    { x: 0.74, y: -0.48, size: 0.42, rx: -0.3, ry: 0.5, rz: 0.42 },
  ],
  expertise: { x: 0.56, y: 0.1, z: 0.5, size: 0.5, rx: 0.3, ry: 0.45, rz: 1.4 },
  about: { x: -0.6, y: -0.34, z: 0.4, size: 0.56, rx: -0.3, ry: -0.5, rz: -0.42 },
  contact: { x: 0.52, y: 0.2, z: 0.2, size: 0.6, rx: -0.12, ry: 0.55, rz: 0.42 },
};
const compact: typeof wide = {
  intro: { x: 0.12, y: 0.12, z: 0, size: 0.74, rx: -0.3, ry: 0.55, rz: 0.42 },
  heading: { x: 0.25, y: -0.48, z: 0.6, size: 0.6, rx: 0.25, ry: -0.5, rz: 0.6 },
  work: [
    { x: 0.66, y: -0.04, size: 0.36, rx: -0.3, ry: 0.5, rz: 0.42 },
    { x: 0.6, y: 0.62, size: 0.34, rx: 0.3, ry: 0.5, rz: 1.95 },
    { x: -0.6, y: -0.02, size: 0.34, rx: -0.3, ry: -0.5, rz: -0.6 },
    { x: 0.1, y: -0.08, size: 0.34, rx: -0.4, ry: 0.45, rz: 0.05 },
    { x: 0.6, y: 0.3, size: 0.34, rx: 0.2, ry: 0.55, rz: 1.35 },
    { x: 0.64, y: -0.02, size: 0.38, rx: -0.3, ry: 0.5, rz: 0.42 },
  ],
  expertise: { x: 0.74, y: -0.2, z: 0.5, size: 0.27, rx: 0.3, ry: 0.45, rz: 1.4 },
  about: { x: 0.1, y: 0.56, z: 0.4, size: 0.52, rx: -0.3, ry: -0.5, rz: 0.3 },
  contact: { x: 0.3, y: 0.0, z: 0.2, size: 0.56, rx: -0.12, ry: 0.55, rz: 0.42 },
};

export const PROJECTS = 6;
/** Scroll distance per project, in viewport heights. */
const SEG = 0.95;
const HOLD = 0.25;
const GALLERY_START = 1;

const start = (): Journey => ({
  ...wide.intro, roll: 0, d1: 0, d2: 0, edge: 0, edgeX: 0.3, white: 0, navy: 0,
  p: -2.2, gy: 0, head: 0, row: 0, look: 0, floor: 0, camX: 0, camY: 0, camZ: 0, camRoll: 0,
});
export const target: Journey = start();
export const live: Journey = start();

const box = (id: string) => {
  const r = document.getElementById(id)!.getBoundingClientRect();
  return { top: r.top + scrollY, bottom: r.bottom + scrollY };
};

export const projectScroll = (i: number) =>
  box("work").top + innerHeight * (GALLERY_START + i * SEG + (i ? 0.08 : 0));
export const expertiseScroll = (i: number) => {
  const e = box("expertise");
  return e.top + ((e.bottom - e.top - innerHeight) * (i + 0.5)) / 5;
};

/** Slope of the diagonal as a fraction of the screen height, capped so phones stay elegant. */
export const slope = (w: number, h: number) => Math.min(0.52, (w * 0.5) / h);
/** Height of the edge (0 top, 1 bottom) at horizontal position x. dir 1 climbs right, -1 climbs left. */
export const edgeY = (d: number, x: number, k: number, dir: 1 | -1) =>
  1 + k / 2 - d * (1 + k) + dir * k * (0.5 - x);

let dispose: (() => void) | null = null;

export function buildJourney() {
  dispose?.();
  gsap.registerPlugin(ScrollTrigger);
  const set = isCompact() ? compact : wide;
  const vh = innerHeight;
  const work = box("work"), dia = box("diagonal"), exp = box("expertise");
  const about = box("about"), dia2 = box("diagonal-2"), con = box("contact");
  const max = document.documentElement.scrollHeight - vh;

  const first: Journey = { ...start(), ...set.intro };
  Object.assign(target, first);
  const cur = { ...first };
  const tl = gsap.timeline({ defaults: { immediateRender: false, overwrite: false } });

  /** Move to a pose between two scroll positions (px). */
  const move = (a: number, b: number, pose: Pose, ease = "sine.inOut") => {
    const from: Pose = {};
    for (const k of Object.keys(pose) as (keyof Journey)[]) {
      from[k] = cur[k];
      cur[k] = pose[k]!;
    }
    tl.fromTo(target, from, { ...pose, ease, duration: Math.max(1, b - a) }, Math.max(0, a));
  };

  // Intro -> Selected work heading
  move(vh * 0.08, work.top + vh * 0.05, { ...set.heading, roll: Math.PI, camZ: -0.5 });
  move(work.top - vh * 0.55, work.top - vh * 0.02, { head: 1 }, "none");
  move(work.top + vh * 0.3, work.top + vh * 0.72, { head: 0 }, "none");

  // Gallery
  const g0 = work.top + vh * GALLERY_START;
  move(work.top + vh * 0.12, g0, { p: 0 }, "power2.out");
  move(work.top + vh * 0.2, g0, { ...set.work[0], z: 1.5, roll: PI2, camZ: 0, camX: 0 });
  for (let i = 1; i < PROJECTS; i++) {
    const a = g0 + vh * ((i - 1) * SEG + HOLD), b = g0 + vh * i * SEG;
    move(a, b, { p: i }, "power2.inOut");
    move(a, b, { ...set.work[i], roll: PI2 * (i >= 4 ? 2 : 1) });
    move(a, (a + b) / 2, { z: 2.3, camZ: 0.7, camRoll: i % 2 ? 0.03 : -0.03 }, "sine.in");
    move((a + b) / 2, b, { z: 1.5, camZ: 0, camRoll: 0 }, "sine.out");
  }

  // Dark -> white. The cursor latches on to the edge, climbs it with one full roll, then lets go.
  const d0 = dia.top - vh * 0.7, d1 = exp.top - vh * 0.45, D = (t: number) => d0 + (d1 - d0) * t;
  move(dia.top - vh, dia.top, { gy: 1, p: PROJECTS - 0.6 }, "none");
  move(d0, d1, { d1: 1 }, "none");
  move(D(0.12), D(0.4), { edge: 1, z: 0.6, size: set.expertise.size * (isCompact() ? 1.5 : 0.95) });
  move(D(0.34), D(0.74), { edgeX: isCompact() ? 0.6 : 0.64 }, "sine.inOut");
  move(D(0.36), D(0.78), { roll: PI2 * 3, white: 1 }, "sine.inOut");
  move(D(0.45), D(0.7), { x: set.expertise.x, y: set.expertise.y });
  move(D(0.68), D(1), { edge: 0, ...set.expertise });

  // Expertise: the cursor points at the active row
  move(exp.top - vh * 0.55, exp.top - vh * 0.05, { row: 1 });
  move(exp.bottom - vh, exp.bottom - vh * 0.6, { row: 0 });

  // About
  move(exp.bottom - vh * 0.95, about.top - vh * 0.05, { ...set.about, look: 1 });

  // White -> navy, and the arrival
  const e0 = dia2.top - vh * 0.75, e1 = con.top - vh * 0.35, E = (t: number) => e0 + (e1 - e0) * t;
  move(e0, e1, { d2: 1 }, "none");
  move(E(0.25), E(0.85), { navy: 1 });
  move(E(0.05), E(0.55), { x: 0, y: 0.18, z: 2.4, rz: -0.9, ry: -0.2, look: 0 }, "sine.in");
  move(E(0.4), Math.min(max, con.top + vh * 0.3), { roll: PI2 * 4 });
  move(E(0.55), Math.min(max, con.top + vh * 0.35), { ...set.contact }, "power2.out");
  move(con.top - vh * 0.3, con.top + vh * 0.2, { floor: 1 });

  tl.set({}, {}, max);
  const st = ScrollTrigger.create({ start: 0, end: "max", scrub: true, animation: tl });
  dispose = () => { st.kill(); tl.kill(); dispose = null; };
  return dispose;
}

const listeners = new Set<(j: Journey) => void>();
/** Interface pieces that follow the film (diagonals, gallery text) subscribe here. */
export const onFrame = (fn: (j: Journey) => void) => (listeners.add(fn), () => void listeners.delete(fn));

export function stepJourney(dt: number) {
  const k = 1 - Math.exp(-dt * 10);
  for (const key of Object.keys(live) as (keyof Journey)[]) live[key] += (target[key] - live[key]) * k;
  listeners.forEach((fn) => fn(live));
}
export const snapJourney = () => void Object.assign(live, target);
