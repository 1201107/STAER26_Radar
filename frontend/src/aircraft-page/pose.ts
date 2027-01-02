// Positions of the moving parts in each phase of flight
import * as THREE from "three";
import { PHASES, type Phase } from "./phases";

export { PHASES, type Phase };

export interface Pose {
  flap: number; // 0 retracted, 1 full
  slat: number;
  spoiler: number;
  gear: number; // 0 down, 1 up
}

const turn = new THREE.Quaternion();

export function applyPose(model: THREE.Group, p: Pose, control: number) {
  model.children.forEach((group) => {
    const data = group.userData;
    if (data.gear) {
      group.rotation[data.axis as "x" | "z"] = data.angle * p.gear;
      group.visible = p.gear < 0.97;
      return;
    }
    let angle = 0;
    switch (data.surface) {
      case "flap":
        angle = -0.6 * p.flap;
        group.position.x = data.home.x + data.slide * 0.09 * p.flap;
        break;
      case "slat":
        angle = 0.35 * p.slat;
        group.position.x = data.home.x - data.slide * 0.06 * p.slat;
        break;
      case "spoiler":
        angle = p.spoiler;
        break;
      case "aileron":
        angle = 0.4 * control * data.side;
        break;
      case "elevator":
        angle = 0.35 * control;
        break;
      case "rudder":
        angle = 0.4 * control;
        break;
      default:
        return;
    }
    group.quaternion.copy(turn.setFromAxisAngle(data.axis, angle));
  });
}
