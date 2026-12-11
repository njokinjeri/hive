import * as THREE from 'three';
import {
  createBaseBoard,
  createPaperTree,
  createScaleFigure,
} from '../geometry/dioramaProps.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

interface HillClusterSpec {
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  readonly tiers: number;
  readonly rot: number;
}

export function buildRollingMeadowEnvironment(materials: MaquetteMaterials): THREE.Group {
  const env = new THREE.Group();
  env.add(createBaseBoard(materials, 24.0, false));
  const groundY = 0.36;

  const hillClusters: HillClusterSpec[] = [
    { x: -11.5, z: -10.5, rx: 8.5, rz: 7.2, tiers: 6, rot: 0.4 },
    { x: 12.2, z: -9.8, rx: 7.8, rz: 8.6, tiers: 5, rot: -0.3 },
    { x: -12.8, z: 9.5, rx: 8.2, rz: 6.8, tiers: 4, rot: 0.8 },
    { x: 11.4, z: 11.2, rx: 7.4, rz: 7.4, tiers: 4, rot: 0.2 },
  ];

  hillClusters.forEach((h) => {
    for (let t = 0; t < h.tiers; t++) {
      const scale = 1 - t * 0.16;
      const tierH = 0.24;
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(h.rx * scale * 0.94, h.rx * scale, tierH, 28),
        t % 2 === 0 ? materials.envTerrain : materials.stoneRecess,
      );
      cyl.scale.set(1, 1, h.rz / h.rx);
      cyl.position.set(h.x, groundY + t * tierH + tierH * 0.5, h.z);
      cyl.rotation.y = h.rot;
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      materials.addCreases(cyl, 25, true);
      env.add(cyl);
    }
  });

  for (let st = 0; st < 3; st++) {
    const rIn = 6.4 + st * 1.45;
    const rOut = rIn + 1.35;
    const h = (3 - st) * 0.22;
    const arcShape = new THREE.Shape();
    arcShape.absarc(0, 0, rOut, Math.PI * 0.72, Math.PI * 1.78, false);
    arcShape.absarc(0, 0, rIn, Math.PI * 1.78, Math.PI * 0.72, true);
    const geo = new THREE.ExtrudeGeometry(arcShape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 32,
    });
    geo.rotateX(Math.PI / 2);
    const terrace = new THREE.Mesh(geo, materials.envPath);
    terrace.position.y = groundY + h;
    terrace.castShadow = true;
    terrace.receiveShadow = true;
    materials.addCreases(terrace, 25, true);
    env.add(terrace);
  }

  const pathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.2, groundY + 0.03, 19.5),
    new THREE.Vector3(-1.4, groundY + 0.03, 14.0),
    new THREE.Vector3(1.6, groundY + 0.03, 9.2),
    new THREE.Vector3(0.0, groundY + 0.03, 5.4),
  ]);
  const pathPts = pathCurve.getSpacedPoints(36);
  for (let i = 0; i < pathPts.length - 1; i++) {
    const a = pathPts[i];
    const b = pathPts[i + 1];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const len = a.distanceTo(b) + 0.08;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.05, len), materials.envPath);
    seg.position.copy(mid);
    seg.lookAt(b);
    seg.receiveShadow = true;
    materials.addCreases(seg, 28, true);
    env.add(seg);
  }

  const treeCoords: readonly [number, number, number][] = [
    [-7.5, -6.8, 1.3],
    [-8.8, -5.2, 1.0],
    [-6.4, -8.3, 1.1],
    [8.2, -6.2, 1.35],
    [9.6, -4.5, 1.05],
    [7.4, -7.8, 0.95],
    [-8.2, 6.6, 1.2],
    [-9.4, 5.1, 0.95],
    [8.5, 7.2, 1.25],
    [9.8, 8.6, 1.0],
    [-4.8, 11.5, 1.1],
    [5.4, 12.2, 1.15],
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const t = createPaperTree(materials, sc, true);
    t.position.set(tx, groundY, tz);
    env.add(t);
  });

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const fig = createScaleFigure(materials, 0.32);
    fig.position.set(Math.cos(a) * 5.8, groundY, Math.sin(a) * 5.8);
    env.add(fig);
  }

  return env;
}
