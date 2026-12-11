import * as THREE from 'three';
import { createHexCellGeometry } from '../geometry/hexCell.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

export function buildCombPavilion(materials: MaquetteMaterials): THREE.Group {
  const group = new THREE.Group();
  const baseY = 0.7;

  const padA = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.5, 0.34, 6),
    materials.cream,
  );
  padA.position.set(-3.4, baseY + 0.17, -2.6);
  padA.castShadow = true;
  padA.receiveShadow = true;
  materials.addCreases(padA, 25);
  group.add(padA);

  const padB = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.3, 0.34, 6),
    materials.cream,
  );
  padB.position.set(3.2, baseY + 0.17, -3.5);
  padB.castShadow = true;
  padB.receiveShadow = true;
  materials.addCreases(padB, 25);
  group.add(padB);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.4, baseY + 0.34, -2.6),
    new THREE.Vector3(-2.6, baseY + 3.2, -2.8),
    new THREE.Vector3(-0.4, baseY + 5.6, -3.1),
    new THREE.Vector3(2.3, baseY + 6.1, -3.3),
    new THREE.Vector3(4.6, baseY + 4.7, -3.4),
  ]);

  const strutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.2, baseY + 0.34, -3.5),
    new THREE.Vector3(2.4, baseY + 2.7, -3.4),
    new THREE.Vector3(1.1, baseY + 4.9, -3.3),
  ]);

  const cellR = 0.46;
  const tubeGeo = createHexCellGeometry(cellR, 1.15, 0.82, 0.72, true);
  const matrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  const sampleClusterAlongCurve = (
    curve: THREE.CatmullRomCurve3,
    count: number,
    ringRadius: number,
    seed: number,
  ): void => {
    for (let i = 0; i < count; i++) {
      const u = i / Math.max(count - 1, 1);
      const pt = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();

      const upRef =
        Math.abs(tangent.y) < 0.9
          ? new THREE.Vector3(0, 1, 0)
          : new THREE.Vector3(1, 0, 0);
      const side1 = new THREE.Vector3().crossVectors(tangent, upRef).normalize();
      const side2 = new THREE.Vector3().crossVectors(tangent, side1).normalize();

      const ringScale = (0.65 + Math.sin(u * Math.PI) * 0.45) * ringRadius;
      for (let k = -1; k < 6; k++) {
        const offset = new THREE.Vector3();
        if (k >= 0) {
          const ang = (k / 6) * Math.PI * 2 + (i % 2) * 0.52;
          offset
            .addScaledVector(side1, Math.cos(ang) * ringScale)
            .addScaledVector(side2, Math.sin(ang) * ringScale);
        }
        const cellPos = pt.clone().add(offset);
        const lookTarget = cellPos.clone().add(tangent);

        dummy.position.copy(cellPos);
        dummy.lookAt(lookTarget);
        const lenVar = 0.75 + Math.abs(Math.sin(i * 3.7 + k * 2.3 + seed)) * 0.65;
        dummy.scale.set(1, 1, lenVar);
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
  };

  sampleClusterAlongCurve(archCurve, 22, 1.35, 1.0);
  sampleClusterAlongCurve(strutCurve, 10, 0.95, 4.2);

  const inst = new THREE.InstancedMesh(tubeGeo, materials.ivory, matrices.length);
  inst.castShadow = true;
  inst.receiveShadow = true;
  matrices.forEach((m, idx) => inst.setMatrixAt(idx, m));
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);

  (
    [
      [-3.4, -2.6],
      [3.2, -3.5],
    ] as const
  ).forEach(([lx, lz]) => {
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 0.12, 6),
      materials.interiorGlow,
    );
    lantern.position.set(lx, baseY + 0.38, lz);
    group.add(lantern);
  });

  const tubeEdges = new THREE.EdgesGeometry(tubeGeo, 28);
  const baseEdgePos = tubeEdges.attributes.position.array;
  const mergedEdge: number[] = [];
  const vTmp = new THREE.Vector3();
  matrices.forEach((mat) => {
    for (let k = 0; k < baseEdgePos.length; k += 3) {
      vTmp.set(baseEdgePos[k], baseEdgePos[k + 1], baseEdgePos[k + 2]).applyMatrix4(mat);
      mergedEdge.push(vTmp.x, vTmp.y, vTmp.z);
    }
  });
  tubeEdges.dispose();

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(mergedEdge, 3));
  group.add(new THREE.LineSegments(edgeGeo, materials.edgeMat));

  return group;
}
