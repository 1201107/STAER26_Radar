// Structure and interior shown in the cutaway view. Positions and counts are
// illustrative: they show how the aircraft is arranged, not a drawing of it.
import * as THREE from "three";
import type { Spec } from "./specs";
import { TECH } from "./tech";

export interface Layout {
  radius: number;
  tall: number;
  nose: number;
  tail: number;
  rootX: number;
  rootChord: number;
  tipChord: number;
  sweep: number;
  dihedral: number;
  wingY: number;
  tailplane: { x: number; y: number; span: number; chord: number };
}

// Seats per block, separated by aisles
const BLOCKS: Record<number, number[]> = {
  4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2],
  8: [2, 4, 2], 9: [3, 3, 3], 10: [3, 4, 3],
};

export function buildInternals(
  spec: Spec,
  layout: Layout,
  slab: (outline: [number, number][], thickness: number) => THREE.BufferGeometry
) {
  const { radius, tall, nose, tail, rootX, rootChord, tipChord, sweep } = layout;
  const { dihedral, wingY, tailplane } = layout;
  const { length, wingspan, shape } = spec;
  const tech = TECH[spec.family];
  const half = wingspan / 2;
  const group = new THREE.Group();
  group.name = "internals";
  group.visible = false;

  function add(id: string, geometry: THREE.BufferGeometry, color: number, parent: THREE.Object3D = group) {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide })
    );
    mesh.userData = { id, color };
    parent.add(mesh);
    return mesh;
  }

  const box = (id: string, color: number, [w, h, d]: number[], [x, y, z]: number[]) =>
    add(id, new THREE.BoxGeometry(w, h, d), color).position.set(x, y, z);

  const start = -length / 2 + nose;
  const end = length / 2 - tail;

  // Frames follow the fuselage section; stringers run along the cylinder
  for (let x = -length / 2 + nose * 0.5; x < length / 2 - tail * 0.15; x += 1.5) {
    const fromNose = x + length / 2;
    const fromTail = Math.max(0, (x - end) / tail);
    const r =
      fromNose < nose
        ? radius * Math.sqrt(1 - (1 - fromNose / nose) ** 2)
        : radius * (1 - 0.88 * fromTail ** 1.6);
    const ring = new THREE.TorusGeometry(r * 0.96, 0.045, 6, 40);
    ring.rotateY(Math.PI / 2);
    ring.scale(1, tall, 1);
    add("frames", ring, 0x94a3b8).position.set(x, fromTail ** 2 * radius * 0.7, 0);
  }
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const stringer = new THREE.CylinderGeometry(0.03, 0.03, end - start, 5);
    stringer.rotateZ(Math.PI / 2);
    add("frames", stringer, 0x64748b).position.set(
      (start + end) / 2,
      Math.sin(angle) * radius * 0.95 * tall,
      Math.cos(angle) * radius * 0.95
    );
  }

  // Pressure bulkheads
  const front = new THREE.CircleGeometry(radius * 0.8, 32);
  front.rotateY(Math.PI / 2);
  add("bulkheads", front, 0xc084fc).position.x = -length / 2 + nose * 0.4;
  const rear = new THREE.SphereGeometry(radius * 1.2, 32, 8, 0, Math.PI * 2, 0, 0.93);
  rear.rotateZ(-Math.PI / 2);
  rear.scale(1, tall, 1);
  add("bulkheads", rear, 0xc084fc).position.x = end - radius * 0.7;

  // Wing box: two spars and the ribs between them
  const lead = (z: number) => rootX + Math.abs(z) * sweep;
  const chord = (z: number) => rootChord + ((tipChord - rootChord) * Math.abs(z)) / half;
  const at = (z: number, fraction: number) =>
    new THREE.Vector3(lead(z) + chord(z) * fraction, wingY + Math.abs(z) * dihedral, z);

  function beam(id: string, a: THREE.Vector3, b: THREE.Vector3, size: number, color: number) {
    const geometry = new THREE.BoxGeometry(size, size, a.distanceTo(b));
    const mesh = add(id, geometry, color);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.lookAt(b);
  }

  const thickness = rootChord * 0.075;
  for (const side of [1, -1]) {
    for (const fraction of [0.15, 0.65]) {
      beam("spars", at(0, fraction), at(side * half * 0.97, fraction), thickness, 0xe2e8f0);
    }
    for (let z = radius; z < half * 0.95; z += 1.8) {
      beam("spars", at(side * z, 0.15), at(side * z, 0.65), thickness * 0.5, 0xcbd5e1);
    }
  }

  // Fuel: inner and outer tank in each wing, plus centre and trim tanks
  function tank(id: string, from: number, to: number, side: number, color: number) {
    const outline = [from, to].flatMap((z) => [
      [at(z, 0.19).x, side * z],
      [at(z, 0.61).x, side * z],
    ]) as [number, number][];
    const geometry = slab([outline[0], outline[2], outline[3], outline[1]], thickness);
    const points = geometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      points.setY(i, points.getY(i) + Math.abs(points.getZ(i)) * dihedral);
    }
    geometry.computeVertexNormals();
    add(id, geometry, color).position.y = wingY;
  }
  for (const side of [1, -1]) {
    tank("tanks", radius, half * 0.45, side, 0x84cc16);
    tank("tanks", half * 0.47, half * 0.82, side, 0x65a30d);
  }
  if (tech.centreTank) {
    box("tanks", 0xa3e635,
      [rootChord * 0.42, thickness * 1.3, radius * 1.5],
      [rootX + rootChord * 0.4, wingY, 0]);
  }
  if (tech.trimTank) {
    for (const side of [1, -1]) {
      const { x, y, span, chord: c } = tailplane;
      const geometry = slab(
        [
          [x + c * 0.3, side * radius * 0.3],
          [x + span * 0.45 + c * 0.3, side * span * 0.75],
          [x + span * 0.45 + c * 0.42, side * span * 0.75],
          [x + c * 0.65, side * radius * 0.3],
        ],
        radius * 0.13
      );
      add("trimtank", geometry, 0xbef264).position.y = y;
    }
  }

  // Decks: floor, seats and cockpit
  const decks = spec.family === "a380"
    ? [{ y: -radius * 0.42, blocks: BLOCKS[10] }, { y: radius * 0.38, blocks: BLOCKS[8] }]
    : [{ y: -radius * tall * 0.2, blocks: BLOCKS[tech.abreast] }];
  const cabinStart = start + 0.5;
  const hold = shape.prop ? 2.2 : 0; // turboprops carry bags on the main deck
  const rowsFrom = cabinStart + hold;
  const rowsTo = end - radius * 0.8 - hold;

  for (const { y, blocks } of decks) {
    const inside = radius * Math.sqrt(1 - Math.min(0.9, (y / (radius * tall)) ** 2));
    box("cabin", 0x475569, [end - cabinStart, 0.07, inside * 1.85], [(cabinStart + end) / 2, y, 0]);

    const aisles = blocks.length - 1;
    const seats = blocks.reduce((a, b) => a + b, 0);
    const width = (inside * 1.75) / (seats + aisles);
    const columns: number[] = [];
    let z = -inside * 0.875;
    blocks.forEach((count) => {
      for (let i = 0; i < count; i++, z += width) columns.push(z + width / 2);
      z += width;
    });
    for (let x = rowsFrom; x < rowsTo; x += 0.85) {
      for (const column of columns) {
        box("cabin", 0x38bdf8, [0.18, 0.75, width * 0.8], [x, y + 0.42, column]);
        box("cabin", 0x0ea5e9, [0.45, 0.16, width * 0.8], [x - 0.2, y + 0.26, column]);
      }
    }
  }

  const deck = decks[0].y;
  box("cockpit", 0xf472b6, [0.3, 0.6, radius * 0.9], [-length / 2 + nose * 0.55, deck + 0.55, 0]);
  for (const side of [1, -1]) {
    box("cockpit", 0xfb7185, [0.45, 0.9, 0.45], [-length / 2 + nose * 0.75, deck + 0.45, side * radius * 0.25]);
  }

  // Cargo: under the floor on jets, at both ends of the cabin on turboprops
  if (shape.prop) {
    for (const x of [cabinStart + 0.9, end - radius * 0.8 - 0.9]) {
      box("cargo", 0xfdba74, [1.7, radius * 0.9, radius * 1.3], [x, deck + radius * 0.5, 0]);
    }
  } else {
    const height = radius * 0.5;
    const top = deck - 0.1;
    for (const [from, to] of [[start + 0.5, rootX - 0.3], [rootX + rootChord + 0.3, end - 0.5]]) {
      const count = Math.floor((to - from) / 1.6);
      for (let i = 0; i < count; i++) {
        box("cargo", 0xfdba74, [1.45, height, radius * 0.95], [from + 0.8 + i * 1.6, top - height / 2, 0]);
      }
    }
  }

  return group;
}
