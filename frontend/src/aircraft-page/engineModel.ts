// A schematic engine cut in half: stage counts are real, sizes are not.
import * as THREE from "three";
import type { Stages } from "./stages";

export interface Section {
  id: string;
  name: string;
  color: number;
  text: string;
}

export function sections(s: Stages): Section[] {
  const list: (Section | false)[] = [
    s.turboprop
      ? { id: "prop", name: "Propeller and reduction gearbox", color: 0x94a3b8, text: "The gearbox slows the turbine speed down to about 1,000 to 1,200 rpm for the propeller, which produces almost all of the thrust." }
      : { id: "fan", name: "Fan", color: 0x38bdf8, text: "Moves a large mass of air. Most of it bypasses the core and gives most of the thrust, quietly and efficiently." },
    !!s.geared && { id: "gearbox", name: "Reduction gearbox", color: 0xf472b6, text: "Lets the fan turn slower than the low pressure turbine, so both run at their best speed." },
    s.lpc > 0 && !s.turboprop && { id: "lpc", name: `Low pressure compressor, ${s.lpc} stages`, color: 0x22c55e, text: "First compression of the core air. It turns with the fan spool." },
    !!s.turboprop && { id: "lpc", name: `Low pressure compressor, ${s.lpc} stage(s)`, color: 0x22c55e, text: "First compression of the air entering the gas generator." },
    !!s.ipc && { id: "ipc", name: `Intermediate compressor, ${s.ipc} stages`, color: 0x84cc16, text: "Middle spool of a three spool engine, turning at its own speed." },
    { id: "hpc", name: `High pressure compressor, ${s.hpc} stage(s)`, color: 0xfacc15, text: "Raises the pressure many times. Variable vanes and bleed valves keep it stable." },
    { id: "combustor", name: "Combustor", color: 0xef4444, text: "Fuel burns continuously in an annular chamber. Cooling air keeps the walls below their melting point." },
    { id: "hpt", name: `High pressure turbine, ${s.hpt} stage(s)`, color: 0xf97316, text: "Drives the high pressure compressor. Its blades work in gas hotter than their melting point, using internal cooling and ceramic coatings." },
    !!s.ipt && !s.turboprop && { id: "ipt", name: `Intermediate turbine, ${s.ipt} stage(s)`, color: 0xfb923c, text: "Drives the intermediate compressor." },
    !!s.ipt && !!s.turboprop && { id: "ipt", name: "Low pressure turbine", color: 0xfb923c, text: "Drives the low pressure compressor." },
    { id: "lpt", name: s.turboprop ? `Power turbine, ${s.lpt} stages` : `Low pressure turbine, ${s.lpt} stages`, color: 0xc084fc, text: s.turboprop ? "Takes the remaining energy to drive the propeller." : "Drives the fan through the inner shaft." },
    { id: "nozzle", name: "Exhaust nozzle", color: 0x64748b, text: "Accelerates the remaining gas out of the back." },
  ];
  return list.filter((x): x is Section => !!x);
}

export function buildEngine(s: Stages) {
  const engine = new THREE.Group();
  const list = sections(s);
  const color = (id: string) => list.find((x) => x.id === id)!.color;

  function mesh(id: string, geometry: THREE.BufferGeometry, parent: THREE.Object3D = engine, tint?: number) {
    const value = tint ?? color(id);
    const m = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: value, metalness: 0.4, roughness: 0.45, side: THREE.DoubleSide })
    );
    m.userData = { id, color: value };
    parent.add(m);
    return m;
  }

  // One rotor stage: a disc with blades, turning with its spool
  function rotor(id: string, x: number, tip: number, hub: number, speed: number, blades = 28, width = 0.09) {
    const group = new THREE.Group();
    group.position.x = x;
    group.userData = { speed };
    const disc = new THREE.CylinderGeometry(hub, hub, width, 24);
    disc.rotateZ(Math.PI / 2);
    mesh(id, disc, group);
    for (let i = 0; i < blades; i++) {
      const blade = new THREE.BoxGeometry(width * 0.35, tip - hub, ((Math.PI * 2 * hub) / blades) * 0.75);
      blade.rotateY(0.5);
      blade.translate(0, (tip + hub) / 2, 0);
      blade.rotateX((i / blades) * Math.PI * 2);
      mesh(id, blade, group);
    }
    engine.add(group);
  }

  let x = 0;
  const ring: { x: number; r: number }[] = [];
  // Stages in a row, with the tip radius going from one value to another
  function run(id: string, count: number, from: number, to: number, hub: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const tip = from + ((to - from) * i) / Math.max(1, count - 1);
      rotor(id, x, tip, Math.min(hub, tip * 0.65), speed);
      ring.push({ x, r: tip + 0.04 });
      x += 0.22;
    }
    x += 0.15;
  }

  if (s.turboprop) {
    rotor("prop", -0.9, 1.1, 0.18, 2, 6, 0.14);
    const box = new THREE.CylinderGeometry(0.35, 0.3, 0.55, 20);
    box.rotateZ(Math.PI / 2);
    mesh("prop", box).position.x = -0.45;
  } else {
    rotor("fan", -0.35, 1.5, 0.35, 3, 22, 0.3);
    ring.push({ x: -0.6, r: 1.56 }, { x: -0.1, r: 1.56 });
    const spinner = new THREE.ConeGeometry(0.35, 0.55, 24);
    spinner.rotateZ(Math.PI / 2);
    mesh("fan", spinner).position.x = -0.75;
    if (s.geared) {
      const gear = new THREE.TorusGeometry(0.26, 0.09, 10, 24);
      gear.rotateY(Math.PI / 2);
      mesh("gearbox", gear).position.x = x + 0.05;
      x += 0.35;
    }
  }
  if (s.lpc) run("lpc", s.lpc, 0.72, 0.64, 0.42, s.turboprop ? 6 : s.geared ? 5 : 3);
  if (s.ipc) run("ipc", s.ipc, 0.7, 0.55, 0.38, 5);
  run("hpc", s.hpc, 0.6, 0.45, 0.34, 8);

  const flameStart = x;
  for (const offset of [0.15, 0.4]) {
    const flame = new THREE.TorusGeometry(0.42, 0.13, 12, 32);
    flame.rotateY(Math.PI / 2);
    mesh("combustor", flame).position.x = flameStart + offset;
  }
  ring.push({ x: flameStart + 0.1, r: 0.62 }, { x: flameStart + 0.45, r: 0.62 });
  x += 0.75;

  run("hpt", s.hpt, 0.55, 0.6, 0.32, 8);
  if (s.ipt) run("ipt", s.ipt, 0.62, 0.66, 0.3, s.turboprop ? 6 : 5);
  run("lpt", s.lpt, 0.66, s.turboprop ? 0.7 : 0.92, 0.3, s.turboprop ? 2 : 3);

  const nozzle = new THREE.ConeGeometry(0.34, 1, 24);
  nozzle.rotateZ(-Math.PI / 2);
  mesh("nozzle", nozzle).position.x = x + 0.3;
  ring.push({ x: x + 0.3, r: 0.7 });

  // Shafts
  const shaft = (radius: number, from: number, to: number, tint: number, id: string) => {
    const g = new THREE.CylinderGeometry(radius, radius, to - from, 16);
    g.rotateZ(Math.PI / 2);
    mesh(id, g, engine, tint).position.x = (from + to) / 2;
  };
  shaft(0.08, s.turboprop ? -0.45 : -0.35, x, 0xcbd5e1, "lpt");

  // Far half of the casings, so that the inside can be seen
  const casing = (points: THREE.Vector2[], tint: number) => {
    const g = new THREE.LatheGeometry(points, 32, Math.PI / 2, Math.PI);
    g.rotateZ(-Math.PI / 2);
    mesh("casing", g, engine, tint);
  };
  casing(ring.sort((a, b) => a.x - b.x).map((p) => new THREE.Vector2(p.r, p.x)), 0x334155);
  if (!s.turboprop) {
    casing([[1.62, -0.85], [1.75, -0.4], [1.68, 0.8], [1.45, 1.9]].map(([r, at]) => new THREE.Vector2(r, at)), 0x475569);
  }

  engine.position.x = -x / 2;
  return { engine, length: x + 1.5 };
}
