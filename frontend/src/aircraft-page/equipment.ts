// Antennas and sensors, drawn larger than life to be visible
import * as THREE from "three";
import { part, slab } from "./geometry";

export interface Body {
  length: number;
  radius: number;
  tall: number;
  nose: number;
  tail: number;
  finX: number;
  finHeight: number;
  finRoot: number;
  finTop: number;
}

export function addEquipment(model: THREE.Group, dims: Body) {
  const { length, radius, tall, nose, tail, finX, finHeight, finRoot, finTop } = dims;
  const add = (id: string, geometry: THREE.BufferGeometry, color?: number) =>
    part(model, id, geometry, color);

  const size = Math.max(0.35, radius * 0.22);

  // Fuselage half width at a distance from the nose
  const widthAt = (d: number) =>
    d >= nose ? radius : radius * Math.sqrt(1 - (1 - d / nose) ** 2);

  // Invisible sphere that makes small parts easier to click
  function target(id: string, at: THREE.Vector3) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(size * 1.1, 8, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    mesh.position.copy(at);
    mesh.userData = { id, target: true };
    model.add(mesh);
  }

  function place(
    id: string,
    geometry: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z = 0
  ) {
    add(id, geometry, color).position.set(x, y, z);
    target(id, new THREE.Vector3(x, y, z));
  }

  const blade = () => {
    const geometry = slab(
      [[0, 0], [size * 0.8, size], [size * 1.2, size], [size, 0]],
      0.1
    );
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(-size * 0.6, -size / 2, 0);
    return geometry;
  };
  const disc = () =>
    new THREE.CylinderGeometry(size * 0.45, size * 0.45, 0.12, 20);

  // fraction of the length from the nose, on top (1) or belly (-1)
  const skin = (id: string, fraction: number, side: 1 | -1, color: number, flat = false) => {
    const geometry = flat ? disc() : blade();
    if (!flat && side < 0) geometry.rotateX(Math.PI);
    const y = side * (radius * tall + (flat ? 0.03 : size / 2 - 0.05));
    place(id, geometry, color, -length / 2 + length * fraction, y);
  };

  skin("transponder", 0.22, -1, 0x22c55e);
  skin("transponder", 0.45, 1, 0x22c55e);
  skin("vhf", 0.4, 1, 0x38bdf8);
  skin("vhf", 0.55, -1, 0x38bdf8);
  skin("vhf", 0.66, 1, 0x38bdf8);
  skin("gps", 0.5, 1, 0xfacc15, true);
  skin("tcas", 0.34, 1, 0xf472b6, true);
  skin("tcas", 0.3, -1, 0xf472b6, true);
  skin("dme", 0.48, -1, 0xa78bfa);
  skin("radalt", 0.62, -1, 0x2dd4bf, true);
  skin("radalt", 0.67, -1, 0x2dd4bf, true);
  skin("elt", 0.73, 1, 0xfb7185);

  const dome = new THREE.SphereGeometry(size, 20, 12);
  dome.scale(2.4, 0.55, 1);
  place("satcom", dome, 0xcbd5e1, -length / 2 + length * 0.59, radius * tall);

  // Radome: a cap over the nose
  const cap: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const d = (nose * 0.3 * i) / 8;
    cap.push(new THREE.Vector2(widthAt(d) + 0.04, d));
  }
  const radome = new THREE.LatheGeometry(cap, 40);
  radome.rotateZ(-Math.PI / 2);
  radome.scale(1, tall, 1);
  add("radar", radome, 0x64748b).position.x = -length / 2;

  place("vor", new THREE.BoxGeometry(finRoot * 0.3, 0.25, radius * 0.22), 0xfb923c,
    finX + finHeight * 0.8 + finRoot * 0.17, finTop);

  for (const side of [1, -1]) {
    const sensor = (id: string, distance: number, y: number, geometry: THREE.BufferGeometry, color: number) =>
      place(id, geometry, color, -length / 2 + distance, y, side * (widthAt(distance) * Math.sqrt(1 - (y / (radius * tall)) ** 2) + 0.08));

    const probe = new THREE.CylinderGeometry(0.06, 0.06, size * 1.6, 8);
    probe.rotateZ(Math.PI / 2);
    sensor("pitot", nose * 0.55, -radius * 0.15, probe, 0xf87171);
    sensor("aoa", nose * 0.8, radius * 0.05, new THREE.BoxGeometry(size * 0.8, 0.08, size * 0.5), 0xfbbf24);
    sensor("static", nose * 1.4, -radius * 0.2, new THREE.SphereGeometry(size * 0.25, 12, 8), 0x1e293b);
  }

  const exhaust = new THREE.CylinderGeometry(radius * 0.14, radius * 0.17, radius * 0.6, 20);
  exhaust.rotateZ(Math.PI / 2);
  place("apu", exhaust, 0x475569, length / 2, radius * 0.7);

  place("recorders", new THREE.BoxGeometry(size * 1.4, size * 0.9, radius * 1.55), 0xea580c,
    length / 2 - tail * 0.8, radius * 0.2);
}
