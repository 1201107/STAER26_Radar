// Shared helpers. Axes: x to the tail, y up, z to the right wing. 1 unit = 1 m.
import * as THREE from "three";

export type Point = [number, number];

export const material = (color: number) =>
  new THREE.MeshStandardMaterial({
    color,
    metalness: 0.25,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });

// A flat solid from its outline in the x/z plane
export function slab(outline: Point[], thickness: number) {
  const shape = new THREE.Shape(
    outline.map(([x, z]) => new THREE.Vector2(x, z))
  );
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  });
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, thickness / 2, 0);
  return geometry;
}

export function part(
  parent: THREE.Object3D,
  id: string,
  geometry: THREE.BufferGeometry,
  color = 0xd8dee9
) {
  const mesh = new THREE.Mesh(geometry, material(color));
  mesh.userData = { id, color };
  parent.add(mesh);
  return mesh;
}
