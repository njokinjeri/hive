import * as THREE from 'three';
import {
  createBaseBoard,
  createPaperTree,
  createScaleFigure,
} from '../geometry/dioramaProps.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

interface BenchWallSpec {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly rot: number;
}

export function buildParkWaterwayEnvironment(materials: MaquetteMaterials): THREE.Group {
  const env = new THREE.Group();
  env.add(createBaseBoard(materials, 24.0, false));
  const baseY = 0.36;

  const northBank = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.34, 16),
    materials.envTerrain,
  );
  northBank.position.set(0, baseY + 0.17, -6.2);
  northBank.castShadow = true;
  northBank.receiveShadow = true;
  materials.addCreases(northBank, 25, true);
  env.add(northBank);

  const southBank = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.34, 10),
    materials.envTerrain,
  );
  southBank.position.set(0, baseY + 0.17, 13.8);
  southBank.castShadow = true;
  southBank.receiveShadow = true;
  materials.addCreases(southBank, 25, true);
  env.add(southBank);

  const waterBasin = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.08, 7.6),
    materials.envWater,
  );
  waterBasin.position.set(0, baseY + 0.04, 5.2);
  waterBasin.receiveShadow = true;
  materials.addCreases(waterBasin, 25, true);
  env.add(waterBasin);

  const ripplePts: THREE.Vector3[] = [];
  for (let rz = 2.4; rz <= 8.0; rz += 1.4) {
    ripplePts.push(
      new THREE.Vector3(-16, baseY + 0.09, rz),
      new THREE.Vector3(16, baseY + 0.09, rz),
    );
  }
  env.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(ripplePts),
      materials.envEdgeMat,
    ),
  );

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 8.2), materials.envPath);
  bridge.position.set(-1.2, baseY + 0.24, 5.2);
  bridge.castShadow = true;
  bridge.receiveShadow = true;
  materials.addCreases(bridge, 25, true);
  env.add(bridge);

  const wallPositions: BenchWallSpec[] = [
    { x: -6.2, z: 1.1, w: 3.8, d: 0.45, rot: 0.12 },
    { x: 6.4, z: 1.0, w: 4.2, d: 0.45, rot: -0.15 },
    { x: -5.8, z: 9.4, w: 4.0, d: 0.45, rot: -0.08 },
    { x: 5.5, z: 9.5, w: 3.6, d: 0.45, rot: 0.1 },
  ];
  wallPositions.forEach((w) => {
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(w.w, 0.36, w.d),
      materials.envPath,
    );
    bench.position.set(w.x, baseY + 0.34 + 0.18, w.z);
    bench.rotation.y = w.rot;
    bench.castShadow = true;
    bench.receiveShadow = true;
    materials.addCreases(bench, 25, true);
    env.add(bench);
  });

  const parkTrees: readonly [number, number, number][] = [
    [-9.5, -5.5, 1.3],
    [-11.0, -3.8, 1.05],
    [-8.2, -7.2, 1.15],
    [9.2, -5.0, 1.35],
    [10.8, -6.5, 1.1],
    [8.0, -3.4, 0.95],
    [-9.2, 12.2, 1.2],
    [8.8, 12.4, 1.25],
    [10.4, 11.0, 1.0],
  ];
  parkTrees.forEach(([tx, tz, sc]) => {
    const t = createPaperTree(materials, sc, true);
    t.position.set(tx, baseY + 0.34, tz);
    env.add(t);
  });

  for (let i = 0; i < 10; i++) {
    const fig = createScaleFigure(materials, 0.32);
    const x = -5.5 + i * 1.25;
    const z = i % 2 === 0 ? 0.6 : -3.6;
    fig.position.set(x, baseY + 0.34, z);
    env.add(fig);
  }

  return env;
}
