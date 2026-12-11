import * as THREE from 'three';
import {
  createBaseBoard,
  createPaperTree,
  createScaleFigure,
} from '../geometry/dioramaProps.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

interface CivicWingSpec {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
}

export function buildCivicPlazaEnvironment(materials: MaquetteMaterials): THREE.Group {
  const env = new THREE.Group();
  env.add(createBaseBoard(materials, 24.5, false));
  const baseY = 0.36;

  const outerTerrace = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.22, 32),
    materials.envTerrain,
  );
  outerTerrace.position.y = baseY + 0.11;
  outerTerrace.receiveShadow = true;
  outerTerrace.castShadow = true;
  materials.addCreases(outerTerrace, 25, true);
  env.add(outerTerrace);

  const innerPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(16.5, 0.24, 14.5),
    materials.cream,
  );
  innerPlaza.position.y = baseY + 0.22 + 0.12;
  innerPlaza.receiveShadow = true;
  innerPlaza.castShadow = true;
  materials.addCreases(innerPlaza, 25, false);
  env.add(innerPlaza);

  const gridPts: THREE.Vector3[] = [];
  const pY = baseY + 0.465;
  for (let gx = -8.0; gx <= 8.0; gx += 1.0) {
    gridPts.push(new THREE.Vector3(gx, pY, -7.0), new THREE.Vector3(gx, pY, 7.0));
  }
  for (let gz = -7.0; gz <= 7.0; gz += 1.0) {
    gridPts.push(new THREE.Vector3(-8.0, pY, gz), new THREE.Vector3(8.0, pY, gz));
  }
  env.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(gridPts),
      materials.envEdgeMat,
    ),
  );

  const civicWings: CivicWingSpec[] = [
    { x: -13.2, z: -4.5, w: 4.8, d: 13.5, h: 3.4 },
    { x: 13.2, z: -3.5, w: 4.8, d: 14.5, h: 4.2 },
    { x: 0, z: -12.8, w: 18.0, d: 4.2, h: 3.8 },
  ];
  civicWings.forEach((w) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), materials.envMass);
    wing.position.set(w.x, baseY + 0.22 + w.h * 0.5, w.z);
    wing.castShadow = true;
    wing.receiveShadow = true;
    materials.addCreases(wing, 26, true);
    env.add(wing);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w.w + 0.5, 0.24, w.d + 0.5),
      materials.envPath,
    );
    roof.position.set(w.x, baseY + 0.22 + w.h + 0.12, w.z);
    roof.castShadow = true;
    roof.receiveShadow = true;
    materials.addCreases(roof, 26, true);
    env.add(roof);
  });

  const planterSpots: readonly [number, number][] = [
    [-6.4, 5.2],
    [6.4, 5.2],
    [-6.4, -5.2],
    [6.4, -5.2],
  ];
  planterSpots.forEach(([px, pz]) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 1.8), materials.envPath);
    box.position.set(px, pY + 0.17, pz);
    box.castShadow = true;
    box.receiveShadow = true;
    materials.addCreases(box, 26, true);
    env.add(box);

    const tree = createPaperTree(materials, 0.95, false);
    tree.position.set(px, pY + 0.34, pz);
    env.add(tree);
  });

  for (let i = 0; i < 10; i++) {
    const fig = createScaleFigure(materials, 0.32);
    const ang = (i / 10) * Math.PI * 2 + 0.5;
    fig.position.set(Math.cos(ang) * 5.8, pY, Math.sin(ang) * 5.0);
    env.add(fig);
  }

  return env;
}
