import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildEngine, sections } from "./engineModel";
import { STAGES, type Stages } from "./stages";

function Canvas({ stages, selected, onSelect }: {
  stages: Stages;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const model = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const element = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(window.devicePixelRatio);
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(-3, 6, 5);
    scene.add(sun);
    const built = buildEngine(stages);
    model.current = built.engine;
    scene.add(built.engine);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    camera.position.set(-built.length * 0.25, built.length * 0.18, built.length * 1.05);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const observer = new ResizeObserver(() => {
      renderer.setSize(element.clientWidth, element.clientHeight);
      camera.aspect = element.clientWidth / element.clientHeight;
      camera.zoom = Math.min(1, camera.aspect / 1.8);
      camera.updateProjectionMatrix();
    });
    observer.observe(element);

    const raycaster = new THREE.Raycaster();
    const click = (event: MouseEvent) => {
      const box = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - box.left) / box.width) * 2 - 1,
          -((event.clientY - box.top) / box.height) * 2 + 1
        ),
        camera
      );
      const hit = raycaster
        .intersectObject(built.engine)
        .find((h) => h.object.userData.id !== "casing");
      if (hit) onSelect(hit.object.userData.id);
    };
    renderer.domElement.addEventListener("click", click);

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const step = Math.min(clock.getDelta(), 0.1);
      built.engine.children.forEach((child) => {
        if (child.userData.speed) child.rotation.x += child.userData.speed * step * 0.5;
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
  }, [stages, onSelect]);

  useEffect(() => {
    model.current?.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const chosen = object.userData.id === selected;
      object.material.color.setHex(object.userData.color);
      object.material.emissive.setHex(chosen ? 0x666666 : 0x000000);
    });
  }, [selected, stages]);

  return <div ref={host} className="viewer engine" />;
}

export default function EngineViewer({ engines }: { engines: string[] }) {
  const options = engines.filter((name) => Object.hasOwn(STAGES, name));
  const [name, setName] = useState(options[0]);
  const [selected, setSelected] = useState("hpc");
  const stages = STAGES[name];
  const list = useMemo(() => (stages ? sections(stages) : []), [stages]);
  if (!stages) return null;
  const current = list.find((s) => s.id === selected);

  return (
    <section>
      <h2>Engine cutaway</h2>
      <div className="toolbar">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === name} onClick={() => setName(option)}>
            {option}
          </button>
        ))}
      </div>
      <div className="explorer">
        <Canvas stages={stages} selected={selected} onSelect={setSelected} />
        <aside className="stages">
          {list.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === selected} onClick={() => setSelected(s.id)}>
              <span style={{ background: `#${s.color.toString(16).padStart(6, "0")}` }} />
              {s.name}
            </button>
          ))}
          {current && <p>{current.text}</p>}
        </aside>
      </div>
      <p className="note">
        Schematic, cut in half: sizes and blade counts are not to scale.
        {!stages.checked && " * Stage counts from general knowledge, not checked against a source."}
      </p>
    </section>
  );
}
