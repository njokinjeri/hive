import * as THREE from 'three';
import type { MaquetteMaterials } from '../scene/materials.ts';

export function createBaseBoard(
  materials: MaquetteMaterials,
  radius = 23.5,
  hex = false,
): THREE.Mesh {
  const segs = hex ? 6 : 72;
  const board = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.35, 0.36, segs),
    materials.envTerrain,
  );
  board.position.y = 0.18;
  board.receiveShadow = true;
  board.castShadow = true;
  materials.addCreases(board, 25, true);
  return board;
}

export function createScaleFigure(
  materials: MaquetteMaterials,
  scale = 0.32,
): THREE.Group {
  const fig = new THREE.Group();
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.14 * scale, 0.72 * scale, 8),
    materials.scaleFig,
  );
  torso.position.y = 0.55 * scale;
  torso.castShadow = true;
  fig.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.11 * scale, 10, 8),
    materials.scaleFig,
  );
  head.position.y = 1.04 * scale;
  head.castShadow = true;
  fig.add(head);
  return fig;
}

export function createPaperTree(
  materials: MaquetteMaterials,
  scale = 1.0,
  layered = true,
): THREE.Group {
  const tree = new THREE.Group();
  const trunkH = 0.55 * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.09 * scale, trunkH, 6),
    materials.envMass,
  );
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = true;
  tree.add(trunk);

  if (layered) {
    for (let t = 0; t < 3; t++) {
      const r = (0.68 - t * 0.16) * scale;
      const h = 0.34 * scale;
      const tierMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.62, r, h, 8),
        materials.envPath,
      );
      tierMesh.position.y = trunkH + t * (h * 0.78) + h * 0.4;
      tierMesh.castShadow = true;
      tierMesh.receiveShadow = true;
      materials.addCreases(tierMesh, 24, true);
      tree.add(tierMesh);
    }
  } else {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62 * scale, 1),
      materials.envPath,
    );
    crown.position.y = trunkH + 0.45 * scale;
    crown.castShadow = true;
    crown.receiveShadow = true;
    materials.addCreases(crown, 24, true);
    tree.add(crown);
  }
  return tree;
}
