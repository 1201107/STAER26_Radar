// Windows, doors and cockpit glazing in a typical arrangement
import * as THREE from "three";
import type { Spec } from "./specs";
import { material, part } from "./geometry";

interface Dims {
  radius: number;
  tall: number;
  nose: number;
  tail: number;
}

// Door positions along the cabin (0 = front, 1 = back) and overwing exits
const DOORS: Record<string, [number[], number]> = {
  A319: [[0, 1], 1], A320: [[0, 1], 2], A321: [[0, 0.33, 0.68, 1], 0],
  A20N: [[0, 1], 2], A21N: [[0, 0.7, 1], 2],
  B737: [[0, 1], 1], B738: [[0, 1], 2], B739: [[0, 0.75, 1], 2],
  B38M: [[0, 1], 2], B39M: [[0, 0.75, 1], 2],
  A332: [[0, 0.3, 0.7, 1], 0], A333: [[0, 0.3, 0.7, 1], 0], A339: [[0, 0.3, 0.7, 1], 0],
  A359: [[0, 0.3, 0.7, 1], 0], A35K: [[0, 0.3, 0.7, 1], 0],
  A388: [[0, 0.22, 0.45, 0.72, 1], 0],
  B788: [[0, 0.3, 0.7, 1], 0], B789: [[0, 0.3, 0.7, 1], 0], B78X: [[0, 0.3, 0.7, 1], 0],
  B772: [[0, 0.3, 0.65, 1], 0], B77W: [[0, 0.22, 0.45, 0.72, 1], 0],
  B744: [[0, 0.2, 0.42, 0.68, 1], 0], B748: [[0, 0.2, 0.42, 0.68, 1], 0],
  B752: [[0, 0.25, 0.75, 1], 0], B763: [[0, 0.7, 1], 1],
  E190: [[0, 1], 1], E195: [[0, 1], 1], E290: [[0, 1], 1], E295: [[0, 1], 2],
  AT76: [[0, 1], 0], DH8D: [[0, 1], 0], CRJ9: [[0, 1], 1],
  BCS1: [[0, 1], 1], BCS3: [[0, 1], 2],
};

export function addExterior(model: THREE.Group, spec: Spec, d: Dims) {
  const { radius, tall, nose, tail } = d;
  const length = spec.length;
  const start = -length / 2 + nose + 0.4;
  const end = length / 2 - tail - 0.4;
  const decks = spec.family === "a380" ? [-radius * 0.42, radius * 0.38] : [-radius * tall * 0.2];
  // Half width of the cylinder at a height
  const side = (y: number) =>
    radius * Math.sqrt(Math.max(0, 1 - (y / (radius * tall)) ** 2)) + 0.03;

  function door(x: number, floor: number, z: number, width: number, height: number) {
    const points: THREE.Vector3[] = [];
    const corner = (dx: number, up: number) =>
      new THREE.Vector3(x + dx, floor + up, z * side(floor + up));
    for (let i = 0; i <= 4; i++) points.push(corner(-width / 2, (height * i) / 4));
    for (let i = 4; i >= 0; i--) points.push(corner(width / 2, (height * i) / 4));
    const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.1);
    part(model, "fuselage", new THREE.TubeGeometry(curve, 48, 0.045, 4, true), 0x475569);
  }

  const [doors, overwing] = DOORS[spec.code] ?? [[0, 1], 0];
  const pane = new THREE.BoxGeometry(0.24, 0.32, 0.04);
  decks.forEach((floor, deck) => {
    const height = Math.min(1.85, radius * tall * 0.95);
    const positions = (deck ? [0.08, 0.5, 0.92] : doors).map((f) => start + (end - start) * f);
    const exits = deck ? [] : Array.from({ length: overwing },
      (_, i) => -length * 0.1 + (i - (overwing - 1) / 2) * 0.9);
    for (const z of [1, -1]) {
      positions.forEach((x) => door(x, floor, z, 0.85, height));
      exits.forEach((x) => door(x, floor + 0.45, z, 0.55, height * 0.6));
      const y = floor + Math.min(1.15, radius * 0.6);
      for (let x = start + 0.7; x < end - 0.4; x += 0.6) {
        if ([...positions, ...exits].some((p) => Math.abs(p - x) < 0.65)) continue;
        const mesh = new THREE.Mesh(pane, material(0x1e293b));
        mesh.userData = { id: "fuselage", color: 0x1e293b };
        mesh.position.set(x, y, z * side(y));
        model.add(mesh);
      }
    }
  });

  // Cockpit glazing: a band over the top of the nose
  const band: THREE.Vector2[] = [];
  for (let i = 0; i <= 5; i++) {
    const at = nose * (0.36 + (0.2 * i) / 5);
    band.push(new THREE.Vector2(radius * Math.sqrt(1 - (1 - at / nose) ** 2) + 0.05, at));
  }
  const glass = new THREE.LatheGeometry(band, 24, -Math.PI / 2 - 0.95, 1.9);
  glass.rotateZ(-Math.PI / 2);
  glass.scale(1, tall, 1);
  part(model, "fuselage", glass, 0x0b1220).position.x = -length / 2;
}
