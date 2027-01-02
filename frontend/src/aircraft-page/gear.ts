// Landing gear: legs turn around their top to retract
import * as THREE from "three";
import type { Spec } from "./specs";
import { part } from "./geometry";

interface Dims {
  radius: number;
  tall: number;
  nose: number;
  ground: number;
  rootX: number;
  rootChord: number;
  engines: THREE.Vector3[];
}

// Axles on each main leg
const AXLES: Record<string, number> = {
  a330: 2, a350: 2, a380: 2, "787": 2, "777": 3, "747": 2, "757": 2, "767": 2,
};

export function addGear(model: THREE.Group, spec: Spec, d: Dims) {
  const { radius, tall, nose, ground, rootX, rootChord, engines } = d;
  const length = spec.length;
  const big = spec.family === "a380" || spec.family === "747";
  const axles = spec.code === "A35K" ? 3 : (AXLES[spec.family] ?? 1);
  const wheel = Math.max(0.35, radius * 0.24);
  const mainX = rootX + rootChord * 0.7;
  const mainZ = spec.shape.prop || spec.shape.mount === "rear"
    ? radius * 1.1
    : Math.max(radius * 1.1, (spec.wingspan / 2) * 0.18);

  function leg(x: number, y: number, z: number, count: number, axis: "x" | "z", angle: number) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.userData = { gear: true, axis, angle };
    const drop = y - ground - wheel;
    const strut = new THREE.CylinderGeometry(wheel * 0.28, wheel * 0.28, drop, 10);
    part(group, "gear", strut, 0x8892a6).position.y = -drop / 2;
    const spacing = wheel * 2.15;
    if (count > 1) {
      const beam = new THREE.BoxGeometry(spacing * (count - 1), wheel * 0.35, wheel * 0.35);
      part(group, "gear", beam, 0x4c566a).position.y = -drop;
    }
    for (let i = 0; i < count; i++) {
      for (const side of [1, -1]) {
        const tyre = new THREE.CylinderGeometry(wheel, wheel, wheel * 0.7, 20);
        tyre.rotateX(Math.PI / 2);
        part(group, "gear", tyre, 0x2e3440).position.set(
          (i - (count - 1) / 2) * spacing, -drop, side * wheel * 0.65
        );
      }
    }
    model.add(group);
  }

  // Nose leg folds forwards
  leg(-length / 2 + nose, -radius * tall * 0.6, 0, 1, "z", -Math.PI / 2);

  for (const side of [1, -1]) {
    if (spec.family === "q400") {
      // Folds back into the engine nacelle
      const engine = engines.find((e) => Math.sign(e.z) === side)!;
      leg(engine.x + 1, engine.y, engine.z, 1, "z", Math.PI / 2);
    } else if (spec.shape.prop) {
      leg(mainX, -radius * 0.6, side * mainZ, 1, "z", Math.PI / 2);
    } else {
      // Folds inwards towards the belly
      leg(mainX, -radius * tall * 0.55, side * mainZ, axles, "x", (side * Math.PI) / 2);
      if (big) {
        leg(mainX + wheel * 6, -radius * tall * 0.55, side * radius * 0.6,
          spec.family === "a380" ? 3 : 2, "z", Math.PI / 2);
      }
    }
  }
}
