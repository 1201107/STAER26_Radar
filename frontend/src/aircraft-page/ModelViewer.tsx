import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildAircraft } from "./model";
import { PHASES, applyPose, type Phase, type Pose } from "./pose";
import { SKIN, highlight, isShown, setView } from "./view";
import type { Layer } from "./systems";
import type { Spec } from "./specs";

interface Props {
  spec: Spec;
  selected: string | null;
  cutaway: boolean;
  layers: Layer[];
  phase: Phase;
  onSelect: (id: string) => void;
}

export default function ModelViewer({ spec, selected, cutaway, layers, phase, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const model = useRef<THREE.Group | null>(null);
  const wanted = useRef<Phase>(phase);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    wanted.current = phase;
  }, [phase]);

  useEffect(() => {
    const element = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(window.devicePixelRatio);
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(-40, 80, 50);
    scene.add(sun);

    const built = buildAircraft(spec);
    model.current = built.model;
    scene.add(built.model);

    const size = Math.ceil((Math.max(spec.length, spec.wingspan) * 1.4) / 10);
    const grid = new THREE.GridHelper(size * 10, size, 0x475569, 0x334155);
    grid.position.y = built.ground;
    scene.add(grid);

    const reach = Math.max(spec.length, spec.wingspan);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 2000);
    camera.position.set(-reach * 0.85, reach * 0.55, reach * 0.95);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    function resize() {
      renderer.setSize(element.clientWidth, element.clientHeight);
      camera.aspect = element.clientWidth / element.clientHeight;
      // Zoom out on narrow screens so the whole aircraft fits
      camera.zoom = Math.min(1, camera.aspect / 1.35);
      camera.updateProjectionMatrix();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    // A click without dragging picks the component under the pointer
    const raycaster = new THREE.Raycaster();
    let down = { x: 0, y: 0 };
    const press = (event: PointerEvent) => {
      down = { x: event.clientX, y: event.clientY };
    };
    const release = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) return;
      const box = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - box.left) / box.width) * 2 - 1,
          -((event.clientY - box.top) / box.height) * 2 + 1
        ),
        camera
      );
      let hits = raycaster
        .intersectObject(built.model)
        .filter((hit) => hit.object.userData.id && isShown(hit.object));
      // Look through the skin when it is transparent
      const inner = hits.filter((h) => !SKIN.includes(h.object.userData.id));
      const skin = hits[0]?.object;
      const transparent =
        skin instanceof THREE.Mesh && skin.material instanceof THREE.Material && skin.material.transparent;
      if (transparent && inner.length) hits = inner;
      // Small parts win over the skin they sit on
      const hit =
        hits.find((h) => h.object.userData.target && h.distance < hits[0].distance + 2) ??
        hits[0];
      if (hit) onSelect(hit.object.userData.id);
    };
    renderer.domElement.addEventListener("pointerdown", press);
    renderer.domElement.addEventListener("pointerup", release);

    // Moving parts ease towards the position of the chosen phase
    const current: Pose = { ...PHASES[wanted.current].pose };
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const step = Math.min(clock.getDelta(), 0.1);
      const target = PHASES[wanted.current].pose;
      (Object.keys(current) as (keyof Pose)[]).forEach((key) => {
        const gap = target[key] - current[key];
        current[key] += Math.sign(gap) * Math.min(Math.abs(gap), step * 0.7);
      });
      const control = wanted.current === "controls" ? Math.sin(clock.elapsedTime * 2) : 0;
      applyPose(built.model, current, control);
      built.model.traverse((object) => {
        if (object.name === "propeller") object.rotation.x += step * 15;
      });
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [spec, onSelect]);

  useEffect(() => {
    if (!model.current) return;
    setView(model.current, cutaway, layers);
    highlight(model.current, selected);
  }, [selected, cutaway, layers, spec]);

  return (
    <div ref={host} className="viewer">
      {failed && <p>This browser cannot show 3D graphics (WebGL).</p>}
    </div>
  );
}
