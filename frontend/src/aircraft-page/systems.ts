// Aircraft systems as layers. The routes are schematic: they show what is
// connected to what, not where the real pipes and cables run.
import * as THREE from "three";
import type { Spec } from "./specs";
import type { Layout } from "./internals";
import { part } from "./geometry";
import { LAYERS, type Layer } from "./layers";

export { LAYERS, type Layer };

// Number of hydraulic circuits drawn per family
const CIRCUITS: Record<string, number> = {
  a320: 3, "737ng": 3, "737max": 3, a330: 3, a350: 2, a380: 2, "787": 3, "777": 3,
  "747": 4, "757": 3, "767": 3, ejet: 3, e2: 3, atr: 2, q400: 3, crj: 3, a220: 3,
};
const COLORS = [0x22c55e, 0x3b82f6, 0xfacc15, 0xf472b6];

export function buildSystems(spec: Spec, layout: Layout, engines: THREE.Vector3[]) {
  const { radius, tall, nose, tail, rootX, rootChord, tipChord, sweep, dihedral, wingY, tailplane } = layout;
  const { length, wingspan, shape } = spec;
  const half = wingspan / 2;
  const root = new THREE.Group();
  root.name = "systems";

  const layer = (name: Layer) => {
    const group = new THREE.Group();
    group.name = name;
    group.visible = false;
    root.add(group);
    return group;
  };

  const thick = Math.max(0.05, radius * 0.035);
  function pipe(group: THREE.Group, points: THREE.Vector3[], color: number, size = thick) {
    const id = `sys-${group.name}`;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const geometry = new THREE.CylinderGeometry(size, size, a.distanceTo(b), 8);
      geometry.rotateX(Math.PI / 2);
      const mesh = part(group, id, geometry, color);
      mesh.position.copy(a).lerp(b, 0.5);
      mesh.lookAt(b);
      part(group, id, new THREE.SphereGeometry(size, 8, 6), color).position.copy(b);
    }
  }
  const unit = (group: THREE.Group, at: THREE.Vector3, color: number, size = radius * 0.16) =>
    part(group, `sys-${group.name}`, new THREE.BoxGeometry(size * 1.6, size, size), color).position.copy(at);

  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const wing = (z: number, fraction: number, up = 0) =>
    v(
      rootX + Math.abs(z) * sweep + (rootChord + ((tipChord - rootChord) * Math.abs(z)) / half) * fraction,
      wingY + Math.abs(z) * dihedral + up,
      z
    );
  const front = -length / 2 + nose;
  const back = length / 2 - tail;
  const belly = -radius * tall * 0.75;
  const bay = v(rootX + rootChord * 0.55, belly, 0);
  const finTail = v(length / 2 - tail * 0.35, radius * 0.5, 0);
  const apu = v(length / 2 - 0.8, radius * 0.65, 0);
  const stabiliser = (side: number) =>
    v(tailplane.x + tailplane.span * 0.3 + tailplane.chord * 0.45, tailplane.y, side * tailplane.span * 0.5);

  // Hydraulics: pumps, then lines to every moving part
  const hydraulic = layer("hydraulic");
  const circuits = CIRCUITS[spec.family];
  for (let n = 0; n < circuits; n++) {
    const color = COLORS[n];
    const offset = (n - (circuits - 1) / 2) * thick * 4;
    const reservoir = bay.clone().add(v(offset * 3, 0, offset * 2));
    unit(hydraulic, reservoir, color);
    for (const side of [1, -1]) {
      pipe(hydraulic, [
        reservoir,
        wing(side * radius, 0.68, offset),
        wing(side * half * 0.4, 0.68, offset),
        wing(side * half * 0.92, 0.7, offset),
      ], color);
    }
    pipe(hydraulic, [reservoir, v(back, belly + offset, offset), finTail.clone().add(v(0, offset, 0))], color);
    pipe(hydraulic, [finTail.clone().add(v(0, offset, 0)), stabiliser(1)], color);
    pipe(hydraulic, [finTail.clone().add(v(0, offset, 0)), stabiliser(-1)], color);
    pipe(hydraulic, [finTail.clone().add(v(0, offset, 0)), v(length / 2 - length * 0.07, radius * 2.2, offset)], color);
    if (n < 2) pipe(hydraulic, [reservoir, v(front, belly + offset, offset)], color);
    const engine = engines[n % engines.length];
    pipe(hydraulic, [reservoir, wing(engine.z, 0.3, offset), engine], color);
  }

  // Fuel: pumps in the tanks, feed lines, crossfeed and APU supply
  const fuel = layer("fuel");
  const centre = wing(0, 0.3);
  for (const engine of engines) {
    const side = Math.sign(engine.z);
    const pump = wing(side * half * 0.22, 0.35);
    unit(fuel, pump, 0x84cc16);
    const inlet = shape.mount === "rear"
      ? [wing(side * radius, 0.3), v(engine.x, engine.y, side * radius), engine]
      : [wing(engine.z, 0.28), engine];
    pipe(fuel, [pump, ...inlet], 0x84cc16, thick * 1.4);
  }
  for (const side of [1, -1]) {
    pipe(fuel, [wing(side * half * 0.8, 0.4), wing(side * half * 0.22, 0.35), centre], 0xa3e635, thick * 1.4);
  }
  unit(fuel, centre, 0xa3e635);
  pipe(fuel, [centre, v(back, -radius * 0.4, radius * 0.5), v(back + tail * 0.3, radius * 0.5, 0), apu], 0xf97316);

  // Electrical: generators, APU generator, batteries and distribution
  const electric = layer("electric");
  const avionics = v(front + 0.8, -radius * tall * 0.55, 0);
  const centreBox = v(rootX - 0.5, -radius * tall * 0.55, 0);
  unit(electric, avionics, 0xfacc15, radius * 0.4);
  unit(electric, centreBox, 0xfbbf24, radius * 0.3);
  unit(electric, avionics.clone().add(v(1.2, 0, radius * 0.35)), 0xf97316);
  unit(electric, apu, 0xfde047);
  for (const engine of engines) {
    unit(electric, engine, 0xfde047);
    const side = Math.sign(engine.z);
    pipe(electric, shape.mount === "rear"
      ? [engine, v(engine.x, engine.y, side * radius * 0.6), centreBox]
      : [engine, wing(engine.z, 0.1), wing(side * radius, 0.1), centreBox], 0xfacc15);
  }
  pipe(electric, [apu, v(back, radius * 0.7 * tall, 0), v(front, radius * 0.7 * tall, 0), avionics], 0xfde047);
  pipe(electric, [centreBox, avionics], 0xfacc15);

  // Air: bleed ducts, air conditioning packs, cabin supply and ice protection
  const air = layer("air");
  const bleedless = spec.family === "787";
  for (const side of [1, -1]) {
    const pack = v(rootX + rootChord * 0.25, belly, side * radius * 0.45);
    unit(air, pack, 0x22d3ee, radius * 0.35);
    pipe(air, [pack, v(pack.x, radius * 0.7 * tall, side * radius * 0.35)], 0x67e8f9, thick * 2);
    pipe(air, [
      v(front, radius * 0.7 * tall, side * radius * 0.35),
      v(back, radius * 0.7 * tall, side * radius * 0.35),
    ], 0x67e8f9, thick * 2);
    if (bleedless) continue; // electric compressors instead of bleed air
    for (const engine of engines.filter((e) => Math.sign(e.z) === side)) {
      pipe(air, shape.mount === "rear"
        ? [engine, v(engine.x, engine.y, side * radius * 0.7), pack]
        : [engine, wing(engine.z, 0.12), wing(side * radius, 0.12), pack], 0xfb7185, thick * 2);
    }
  }
  for (const side of [1, -1]) {
    // Leading edge: hot air duct, rubber boot or electric mats
    const color = shape.prop ? 0x111827 : bleedless ? 0xfacc15 : 0xfb7185;
    pipe(air, [wing(side * half * 0.3, 0.02), wing(side * half * 0.92, 0.03)], color, thick * 2.2);
  }

  return root;
}
