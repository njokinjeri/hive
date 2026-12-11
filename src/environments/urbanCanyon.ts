import * as THREE from 'three';
import {
  createBaseBoard,
  createPaperTree,
  createScaleFigure,
} from '../geometry/dioramaProps.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

interface CityBlockSpec {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly stepped: boolean;
}

export function buildUrbanCanyonEnvironment(materials: MaquetteMaterials): THREE.Group {
  const env = new THREE.Group();
  env.add(createBaseBoard(materials, 24.5, false));
  const streetY = 0.36;

  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.9, 0.28, 6),
    materials.cream,
  );
  podium.position.y = streetY + 0.14;
  podium.receiveShadow = true;
  podium.castShadow = true;
  materials.addCreases(podium, 25, false);
  env.add(podium);

  const gridPts: THREE.Vector3[] = [];
  const crossGroup = new THREE.Group();
  const roadOffsets = [-9.2, 9.2];

  roadOffsets.forEach((offset) => {
    [-1.8, 1.8].forEach((lane) => {
      gridPts.push(
        new THREE.Vector3(offset + lane, streetY + 0.01, -21),
        new THREE.Vector3(offset + lane, streetY + 0.01, 21),
        new THREE.Vector3(-21, streetY + 0.01, offset + lane),
        new THREE.Vector3(21, streetY + 0.01, offset + lane),
      );
    });

    for (let s = -1.4; s <= 1.4; s += 0.56) {
      const barA = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.02, 1.1),
        materials.envPath,
      );
      barA.position.set(offset + s, streetY + 0.015, 6.6);
      crossGroup.add(barA);

      const barB = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.02, 0.26),
        materials.envPath,
      );
      barB.position.set(6.6, streetY + 0.015, offset + s);
      crossGroup.add(barB);
    }
  });
  env.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(gridPts),
      materials.envEdgeMat,
    ),
  );
  env.add(crossGroup);

  const cityBlocks: CityBlockSpec[] = [
    { x: -14.8, z: -14.8, w: 6.4, d: 6.4, h: 12.5, stepped: true },
    { x: 0, z: -15.4, w: 7.2, d: 5.8, h: 8.2, stepped: true },
    { x: 14.8, z: -14.8, w: 6.2, d: 6.6, h: 14.8, stepped: true },
    { x: -15.4, z: 0, w: 5.8, d: 7.4, h: 9.6, stepped: false },
    { x: 15.4, z: 0, w: 6.0, d: 7.2, h: 11.0, stepped: true },
    { x: -14.8, z: 14.8, w: 6.6, d: 6.2, h: 7.4, stepped: false },
    { x: 0, z: 15.4, w: 7.4, d: 5.6, h: 5.2, stepped: false },
    { x: 14.8, z: 14.8, w: 6.4, d: 6.4, h: 10.4, stepped: true },
  ];

  cityBlocks.forEach((b) => {
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(b.w + 1.4, 0.16, b.d + 1.4),
      materials.envTerrain,
    );
    plinth.position.set(b.x, streetY + 0.08, b.z);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    materials.addCreases(plinth, 28, true);
    env.add(plinth);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), materials.envMass);
    tower.position.set(b.x, streetY + 0.16 + b.h * 0.5, b.z);
    tower.castShadow = true;
    tower.receiveShadow = true;
    materials.addCreases(tower, 28, true);
    env.add(tower);

    const floorLines: THREE.Vector3[] = [];
    for (let fy = 1.6; fy < b.h; fy += 1.6) {
      const y = streetY + 0.16 + fy;
      const hw = b.w * 0.502;
      const hd = b.d * 0.502;
      floorLines.push(
        new THREE.Vector3(b.x - hw, y, b.z - hd),
        new THREE.Vector3(b.x + hw, y, b.z - hd),
        new THREE.Vector3(b.x + hw, y, b.z - hd),
        new THREE.Vector3(b.x + hw, y, b.z + hd),
        new THREE.Vector3(b.x + hw, y, b.z + hd),
        new THREE.Vector3(b.x - hw, y, b.z + hd),
        new THREE.Vector3(b.x - hw, y, b.z + hd),
        new THREE.Vector3(b.x - hw, y, b.z - hd),
      );
    }
    env.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(floorLines),
        materials.envEdgeMat,
      ),
    );

    if (b.stepped) {
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 0.66, b.h * 0.24, b.d * 0.66),
        materials.envMass,
      );
      crown.position.set(b.x, streetY + 0.16 + b.h + b.h * 0.12, b.z);
      crown.castShadow = true;
      crown.receiveShadow = true;
      materials.addCreases(crown, 28, true);
      env.add(crown);
    }
  });

  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 1.35, 6),
      materials.scaleFig,
    );
    pole.position.y = 0.675;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.03, 0.04),
      materials.scaleFig,
    );
    arm.position.set(0.14, 1.34, 0);
    lamp.add(pole, arm);
    lamp.position.set(Math.cos(ang) * 7.1, streetY, Math.sin(ang) * 7.1);
    lamp.rotation.y = -ang;
    env.add(lamp);

    if (i % 2 === 0) {
      const tree = createPaperTree(materials, 0.85, false);
      tree.position.set(Math.cos(ang + 0.25) * 6.4, streetY, Math.sin(ang + 0.25) * 6.4);
      env.add(tree);
    }

    const fig = createScaleFigure(materials, 0.32);
    fig.position.set(
      Math.cos(ang + 0.12) * 5.0,
      streetY + 0.28,
      Math.sin(ang + 0.12) * 5.0,
    );
    env.add(fig);
  }

  return env;
}
