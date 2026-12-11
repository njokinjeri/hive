import * as THREE from 'three';
import { createHexCellGeometry } from '../geometry/hexCell.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

export function buildHexTower(materials: MaquetteMaterials): THREE.Group {
  const group = new THREE.Group();
  const baseY = 0.64;

  const cols = 16;
  const rows = 18;
  const towerRadius = 3.85;
  const horizPitch = (2 * Math.PI * towerRadius) / cols;
  const hexR = horizPitch / Math.sqrt(3);
  const vertPitch = hexR * 1.5;
  const cellDepth = 0.72;

  const cellGeom = createHexCellGeometry(hexR * 1.01, cellDepth, 0.82, 0.74, true);
  const totalCells = cols * rows;
  const instMesh = new THREE.InstancedMesh(cellGeom, materials.ivory, totalCells);
  instMesh.castShadow = true;
  instMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const taper = r >= rows - 3 ? 1.0 - (r - (rows - 4)) * 0.032 : 1.0;
    const currR = towerRadius * taper;
    const y = baseY + 0.55 + r * vertPitch;

    for (let c = 0; c < cols; c++) {
      const stagger = r % 2 === 1 ? 0.5 : 0.0;
      const theta = ((c + stagger) / cols) * Math.PI * 2;
      dummy.position.set(Math.sin(theta) * currR, y, Math.cos(theta) * currR);
      dummy.rotation.set(0, theta, 0);
      dummy.scale.set(taper, 1, 1);
      dummy.updateMatrix();
      instMesh.setMatrixAt(idx++, dummy.matrix);
    }
  }
  instMesh.instanceMatrix.needsUpdate = true;
  group.add(instMesh);

  const cellEdges = new THREE.EdgesGeometry(cellGeom, 28);
  const baseEdgePos = cellEdges.attributes.position.array;
  const mergedEdge: number[] = [];
  const m4 = new THREE.Matrix4();
  const vTmp = new THREE.Vector3();
  for (let i = 0; i < totalCells; i++) {
    instMesh.getMatrixAt(i, m4);
    for (let k = 0; k < baseEdgePos.length; k += 3) {
      vTmp.set(baseEdgePos[k], baseEdgePos[k + 1], baseEdgePos[k + 2]).applyMatrix4(m4);
      mergedEdge.push(vTmp.x, vTmp.y, vTmp.z);
    }
  }
  cellEdges.dispose();

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(mergedEdge, 3));
  group.add(new THREE.LineSegments(edgeGeo, materials.edgeMat));

  const totalH = rows * vertPitch + 0.4;
  const innerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(
      towerRadius - cellDepth - 0.14,
      towerRadius - cellDepth,
      totalH,
      32,
    ),
    materials.stoneRecess,
  );
  innerCore.position.y = baseY + totalH * 0.5;
  innerCore.receiveShadow = true;
  group.add(innerCore);

  for (let f = 0; f <= 9; f++) {
    const fy = baseY + 0.45 + f * (vertPitch * 2);
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(
        towerRadius - cellDepth * 0.48,
        towerRadius - cellDepth * 0.48,
        0.16,
        32,
      ),
      materials.interiorGlow,
    );
    slab.position.y = fy;
    slab.castShadow = true;
    slab.receiveShadow = true;
    materials.addCreases(slab, 30);
    group.add(slab);
  }

  const baseCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(towerRadius + 0.22, towerRadius + 0.36, 0.36, 6),
    materials.ivory,
  );
  baseCollar.position.y = baseY + 0.18;
  baseCollar.castShadow = true;
  baseCollar.receiveShadow = true;
  materials.addCreases(baseCollar, 28);
  group.add(baseCollar);

  const crownCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(towerRadius * 0.88, towerRadius * 0.91, 0.3, 6),
    materials.ivory,
  );
  crownCollar.position.y = baseY + totalH + 0.12;
  crownCollar.castShadow = true;
  materials.addCreases(crownCollar, 28);
  group.add(crownCollar);

  return group;
}
