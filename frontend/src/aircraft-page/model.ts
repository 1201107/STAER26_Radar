// Builds a simplified aircraft from its published dimensions.
import * as THREE from "three";
import type { Spec } from "./specs";
import { material, part, slab, type Point } from "./geometry";
import { addEquipment } from "./equipment";
import { addExterior } from "./exterior";
import { addGear } from "./gear";
import { buildInternals } from "./internals";
import { buildSystems } from "./systems";

export function buildAircraft(spec: Spec) {
  const { shape, length, wingspan, height, wingArea } = spec;
  const radius = spec.fuselageWidth / 2;
  const tall = shape.fuselageHeightRatio;
  const model = new THREE.Group();
  const add = (id: string, geometry: THREE.BufferGeometry, color?: number) =>
    part(model, id, geometry, color);

  // Fuselage: rounded nose, cylinder, tapered tail that sweeps upwards
  const nose = Math.min(radius * 3, length * 0.18);
  const tail = Math.min(radius * 5.5, length * 0.3);
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    profile.push(
      new THREE.Vector2(radius * Math.sqrt(1 - (1 - t) ** 2) + 0.01, nose * t)
    );
  }
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    profile.push(
      new THREE.Vector2(radius * (1 - 0.88 * t ** 1.6), length - tail + tail * t)
    );
  }
  const body = new THREE.LatheGeometry(profile, 40);
  body.rotateZ(-Math.PI / 2);
  body.translate(-length / 2, 0, 0);
  const vertex = body.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const fromTail = (vertex.getX(i) - (length / 2 - tail)) / tail;
    const lift = fromTail > 0 ? fromTail ** 2 * radius * 0.7 : 0;
    vertex.setY(i, vertex.getY(i) * tall + lift);
  }
  body.computeVertexNormals();
  add("fuselage", body, 0xeceff4);

  if (shape.hump) {
    const hump = new THREE.SphereGeometry(radius * 0.8, 32, 16);
    hump.scale((length * 0.17) / (radius * 0.8), 1, 1);
    hump.translate(-length / 2 + length * 0.24, radius * 0.55, 0);
    add("fuselage", hump, 0xeceff4);
  }

  // Wing: chords from the published area, assuming a taper of 0.3
  const half = wingspan / 2;
  const rootChord = (2 * wingArea) / (wingspan * 1.3);
  const tipChord = rootChord * 0.3;
  const sweep = Math.tan((shape.sweep * Math.PI) / 180);
  const rootX = -length * 0.1 - rootChord * 0.35;
  const wingY = (shape.highWing ? 0.85 : -0.5) * radius;
  const dihedral = Math.tan(((shape.highWing ? 1 : 5) * Math.PI) / 180);
  const tipX = rootX + half * sweep;

  const lead = (z: number) => rootX + Math.abs(z) * sweep;
  const chord = (z: number) =>
    rootChord + ((tipChord - rootChord) * Math.abs(z)) / half;
  // A point of the wing at a fraction of the chord
  const at = (z: number, fraction: number) =>
    new THREE.Vector3(
      lead(z) + chord(z) * fraction,
      wingY + Math.abs(z) * dihedral,
      z
    );

  // A movable surface that turns around its hinge line
  function surface(
    kind: string,
    id: string,
    outline: THREE.Vector3[],
    hinge: [THREE.Vector3, THREE.Vector3],
    side: number,
    thickness: number,
    color: number
  ) {
    const pivot = hinge[0].clone().lerp(hinge[1], 0.5);
    const axis = hinge[1].clone().sub(hinge[0]).normalize();
    if (axis.z < 0) axis.negate();
    const geometry = slab(outline.map((p): Point => [p.x, p.z]), thickness);
    const points = geometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      points.setY(i, points.getY(i) + wingY + Math.abs(points.getZ(i)) * dihedral);
    }
    geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    geometry.computeVertexNormals();
    const group = new THREE.Group();
    group.position.copy(pivot);
    group.userData = { surface: kind, axis, side, home: pivot.clone(), slide: rootChord };
    part(group, id, geometry, color);
    model.add(group);
  }

  // Spanwise strip between two chord fractions
  const strip = (from: number, to: number, front: number, back: number) => [
    at(from, front), at(to, front), at(to, back), at(from, back),
  ];

  const HINGE = 0.74;
  for (const side of [1, -1]) {
    // The trailing part of the wing is cut away for the movable surfaces
    const outline = [
      at(0, 0), at(side * half, 0), at(side * half, 1),
      at(side * half * 0.95, 1), at(side * half * 0.95, HINGE),
      at(side * half * 0.14, HINGE), at(side * half * 0.14, 1), at(0, 1),
    ];
    const wing = slab(outline.map((p): Point => [p.x, p.z]), rootChord * 0.07);
    const points = wing.attributes.position;
    for (let i = 0; i < points.count; i++) {
      points.setY(i, points.getY(i) + Math.abs(points.getZ(i)) * dihedral);
    }
    wing.computeVertexNormals();
    add("wing", wing).position.y = wingY;

    const trailing = (kind: string, from: number, to: number, color: number) => {
      const a = side * half * from;
      const b = side * half * to;
      surface(kind, "controls", strip(a, b, HINGE, 1),
        [at(a, HINGE), at(b, HINGE)], side, rootChord * 0.06, color);
    };
    trailing("flap", 0.14, 0.4, 0x8fa1bd);
    trailing("flap", 0.41, 0.69, 0x8fa1bd);
    trailing("aileron", 0.71, 0.95, 0x6f87ab);

    // Spoilers lie on the upper skin, ahead of the flaps
    for (const [from, to] of [[0.18, 0.39], [0.43, 0.66]]) {
      const a = side * half * from;
      const b = side * half * to;
      const up = rootChord * 0.04;
      const raise = (p: THREE.Vector3) => p.clone().setY(p.y + up);
      const geometryOutline = strip(a, b, 0.56, HINGE);
      surface("spoiler", "controls", geometryOutline,
        [raise(at(a, 0.56)), raise(at(b, 0.56))], side, rootChord * 0.085, 0x64748b);
    }

    // Turboprops here have no slats
    if (!shape.prop) {
      const a = side * half * 0.16;
      const b = side * half * 0.94;
      surface("slat", "controls", strip(a, b, -0.02, 0.1),
        [at(a, 0.1), at(b, 0.1)], side, rootChord * 0.075, 0xa9b9d0);
    }

    if (shape.tip === "winglet") {
      const h = wingspan * 0.06;
      const winglet = slab(
        [[0, 0], [tipChord * 0.9, h], [tipChord * 1.3, h], [tipChord, 0]],
        0.15
      );
      winglet.rotateX(-Math.PI / 2);
      winglet.translate(tipX, wingY + half * dihedral, side * half);
      add("wing", winglet, 0x88c0d0);
    }
  }

  // Engines and pylons
  const perSide = shape.engines / 2;
  const engineRadius = shape.prop
    ? radius * 0.4
    : radius * (shape.engines === 4 ? 0.34 : 0.52) *
      (spec.fuselageWidth < 4.5 ? 1.05 : 1);
  const engineLength = engineRadius * (shape.prop ? 6 : 3.4);
  const engines: THREE.Vector3[] = [];

  for (const side of [1, -1]) {
    for (let n = 0; n < perSide; n++) {
      let x: number;
      let y: number;
      let z: number;

      if (shape.mount === "rear") {
        x = length * 0.22;
        y = radius * 0.3;
        z = side * (radius + engineRadius * 1.15);
      } else {
        const fraction = perSide === 2 ? [0.34, 0.6][n] : 0.3;
        z = side * half * fraction;
        x = lead(z) - (shape.prop ? engineLength * 0.15 : engineLength * 0.25);
        y =
          wingY +
          Math.abs(z) * dihedral -
          (shape.highWing ? engineRadius * 0.6 : engineRadius * 1.15);
      }
      engines.push(new THREE.Vector3(x, y, z));

      const nacelle = new THREE.CylinderGeometry(
        engineRadius * 0.75, engineRadius, engineLength, 28, 1, true
      );
      nacelle.rotateZ(-Math.PI / 2);
      add("engines", nacelle, 0x9aa5b8).position.set(x, y, z);

      const front = x - engineLength / 2;
      if (shape.prop) {
        const spinner = new THREE.ConeGeometry(engineRadius * 0.75, engineRadius, 24);
        spinner.rotateZ(Math.PI / 2);
        add("engines", spinner, 0x4c566a).position.set(front - engineRadius / 2, y, z);
        const propeller = new THREE.Group();
        propeller.name = "propeller";
        propeller.position.set(front - 0.2, y, z);
        for (let blade = 0; blade < 6; blade++) {
          const geometry = new THREE.BoxGeometry(0.1, 1.95, 0.28);
          geometry.translate(0, 0.98, 0);
          const mesh = new THREE.Mesh(geometry, material(0x4c566a));
          mesh.userData = { id: "engines", color: 0x4c566a };
          mesh.rotation.x = (blade * Math.PI) / 3;
          propeller.add(mesh);
        }
        model.add(propeller);
      } else {
        const fan = new THREE.CircleGeometry(engineRadius * 0.92, 28);
        fan.rotateY(-Math.PI / 2);
        add("engines", fan, 0x2e3440).position.set(front + 0.1, y, z);
        const cone = new THREE.ConeGeometry(engineRadius * 0.28, engineRadius * 0.6, 20);
        cone.rotateZ(Math.PI / 2);
        add("engines", cone, 0xd8dee9).position.set(front + 0.05, y, z);
        const nozzle = new THREE.ConeGeometry(engineRadius * 0.45, engineRadius * 1.3, 20);
        nozzle.rotateZ(-Math.PI / 2);
        add("engines", nozzle, 0x4c566a).position.set(x + engineLength / 2 + engineRadius * 0.4, y, z);
      }

      if (shape.mount === "rear") {
        const strut = new THREE.BoxGeometry(engineLength * 0.5, radius * 0.12, engineRadius * 1.2);
        add("engines", strut, 0x8892a6).position.set(x, y, side * (radius + engineRadius * 0.2));
      } else if (!shape.prop) {
        const top = wingY + Math.abs(z) * dihedral;
        const bottom = y + engineRadius * 0.75;
        const outline = new THREE.Shape(
          [
            [x - engineLength * 0.2, bottom],
            [lead(z) + chord(z) * 0.05, top],
            [lead(z) + chord(z) * 0.45, top],
            [x + engineLength * 0.4, bottom],
          ].map(([px, py]) => new THREE.Vector2(px, py))
        );
        const thickness = engineRadius * 0.18;
        const pylon = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
        pylon.translate(0, 0, -thickness / 2);
        add("engines", pylon, 0x8892a6).position.z = z;
      }
    }
  }

  // Ground level, so that the fin tip is at the published height
  const clearance = radius * (shape.highWing || shape.mount === "rear" ? 0.45 : 0.9);
  const ground = -(radius * tall + clearance);
  const finTop = ground + height;

  // Vertical fin with rudder
  const finRoot = length * 0.17;
  const finHeight = finTop - radius * tall * 0.7;
  const finX = length / 2 - finRoot - length * 0.03;
  const finBase = finTop - finHeight;
  // Point of the fin at a fraction of its height and chord
  const onFin = (up: number, fraction: number) => {
    const front = finX + finHeight * 0.8 * up;
    const size = finRoot + (finRoot * 0.35 - finRoot) * up;
    return new THREE.Vector3(front + size * fraction, finBase + finHeight * up, 0);
  };
  function finPanel(points: THREE.Vector3[], thickness: number) {
    const outline = new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, p.y)));
    const geometry = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
    geometry.translate(0, 0, -thickness / 2);
    return geometry;
  }
  add("tail", finPanel(
    [onFin(0, 0), onFin(1, 0), onFin(1, 1), onFin(0.92, 1), onFin(0.92, 0.68),
      onFin(0.1, 0.68), onFin(0.1, 1), onFin(0, 1)],
    radius * 0.16
  ), 0x5e81ac);
  {
    const low = onFin(0.1, 0.68);
    const high = onFin(0.92, 0.68);
    const pivot = low.clone().lerp(high, 0.5);
    const geometry = finPanel([low, high, onFin(0.92, 1), onFin(0.1, 1)], radius * 0.13);
    geometry.translate(-pivot.x, -pivot.y, 0);
    const rudder = new THREE.Group();
    rudder.position.copy(pivot);
    rudder.userData = { surface: "rudder", axis: high.clone().sub(low).normalize(), side: 1, home: pivot.clone(), slide: 0 };
    part(rudder, "tail", geometry, 0x7b9cc4);
    model.add(rudder);
  }

  // Horizontal tail with elevators
  const tailSpan = wingspan * (shape.tTail ? 0.16 : 0.19);
  const tailChord = rootChord * 0.45;
  const tailX = shape.tTail
    ? finX + finHeight * 0.72
    : length / 2 - tail * 0.55;
  const tailY = shape.tTail ? finTop - 0.15 : radius * 0.35;
  const onTail = (z: number, fraction: number) => {
    const f = Math.abs(z) / tailSpan;
    const size = tailChord + (tailChord * 0.35 - tailChord) * f;
    return new THREE.Vector3(tailX + tailSpan * 0.6 * f + size * fraction, tailY, z);
  };
  for (const side of [1, -1]) {
    const flat = (points: THREE.Vector3[], thickness: number) =>
      slab(points.map((p): Point => [p.x, p.z]), thickness);
    const inner = side * tailSpan * 0.14;
    const outer = side * tailSpan * 0.93;
    add("tail", flat(
      [onTail(0, 0), onTail(side * tailSpan, 0), onTail(side * tailSpan, 1), onTail(outer, 1),
        onTail(outer, 0.68), onTail(inner, 0.68), onTail(inner, 1), onTail(0, 1)],
      radius * 0.1
    )).position.y = tailY;
    const a = onTail(inner, 0.68);
    const b = onTail(outer, 0.68);
    const pivot = a.clone().lerp(b, 0.5);
    const geometry = flat([a, b, onTail(outer, 1), onTail(inner, 1)], radius * 0.08);
    geometry.translate(-pivot.x, 0, -pivot.z);
    const axis = b.clone().sub(a).normalize();
    if (axis.z < 0) axis.negate();
    const elevator = new THREE.Group();
    elevator.position.copy(pivot);
    elevator.userData = { surface: "elevator", axis, side, home: pivot.clone(), slide: 0 };
    part(elevator, "tail", geometry, 0xaab4c6);
    model.add(elevator);
  }

  addGear(model, spec, { radius, tall, nose, ground, rootX, rootChord, engines });
  addEquipment(model, { length, radius, tall, nose, tail, finX, finHeight, finRoot, finTop });
  addExterior(model, spec, { radius, tall, nose, tail });

  const layout = {
    radius, tall, nose, tail, rootX, rootChord, tipChord, sweep, dihedral, wingY,
    tailplane: { x: tailX, y: tailY, span: tailSpan, chord: tailChord },
  };
  model.add(buildInternals(spec, layout, slab));
  model.add(buildSystems(spec, layout, engines));
  return { model, ground };
}
