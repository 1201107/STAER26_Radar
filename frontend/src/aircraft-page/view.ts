// Changes what is visible or coloured in an already built model
import * as THREE from "three";
import type { Layer } from "./systems";

import { INTERNAL } from "./layers";

export { INTERNAL };
export const SKIN = ["fuselage", "wing", "tail", "controls", "radar"];

const LARGE = [
  "wing", "fuselage", "tail", "controls", "engines", "gear",
  "frames", "bulkheads", "spars", "tanks", "trimtank", "cabin", "cargo",
];

export function isShown(object: THREE.Object3D) {
  for (let o: THREE.Object3D | null = object; o; o = o.parent) {
    if (!o.visible) return false;
  }
  return true;
}

// See-through skin with the structure or the system layers inside
export function setView(model: THREE.Group, cutaway: boolean, layers: Layer[]) {
  const through = cutaway || layers.length > 0;
  const internals = model.getObjectByName("internals");
  // The interior is hidden while systems are shown, so that they stand out
  if (internals) internals.visible = cutaway && layers.length === 0;
  model.getObjectByName("systems")?.children.forEach((group) => {
    group.visible = layers.includes(group.name as Layer);
  });
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !SKIN.includes(object.userData.id)) return;
    if (object.material.transparent === through) return;
    object.material.transparent = through;
    object.material.opacity = through ? 0.13 : 1;
    object.material.depthWrite = !through;
    object.material.needsUpdate = true;
  });
}

// Colour the chosen component and circle the small ones, even when hidden
export function highlight(model: THREE.Group, id: string | null) {
  for (const old of model.children.filter((c) => c.name === "marker")) {
    model.remove(old);
    const mesh = old as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
    mesh.geometry.dispose();
    mesh.material.dispose();
  }

  const markers: THREE.Vector3[] = [];
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.userData.target) return;
    const chosen = object.userData.id === id;
    // System layers keep their own colours
    const system = String(object.userData.id).startsWith("sys-");
    object.material.color.setHex(chosen && !system ? 0xf59e0b : object.userData.color);
    if (chosen && !system && !LARGE.includes(object.userData.id)) {
      const box = new THREE.Box3().setFromObject(object);
      markers.push(box.getCenter(new THREE.Vector3()));
    }
  });

  for (const centre of markers) {
    const ring = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 12, 8),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.7, depthTest: false,
      })
    );
    ring.name = "marker";
    ring.userData.target = true;
    ring.position.copy(centre);
    model.add(ring);
  }
}
