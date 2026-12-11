import * as THREE from 'three';
import { createHexCellGeometry } from '../geometry/hexCell.ts';
import type { MaquetteMaterials } from '../scene/materials.ts';

interface VolumeConfig {
  readonly cols: number;
  readonly rows: number;
  readonly depthCols: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY: number;
  readonly seed: number;
}

export function buildCombBlock(materials: MaquetteMaterials): THREE.Group {
  const group = new THREE.Group();
  const baseY = 0.82;

  const buildCantileveredVolume = (cfg: VolumeConfig): THREE.Group => {
    const vol = new THREE.Group();
    vol.position.set(cfg.x, baseY + cfg.y, cfg.z);
    vol.rotation.y = cfg.rotY;

    const cellR = 0.34;
    const dx = cellR * 1.5;
    const dy = cellR * Math.sqrt(3);
    const depth = 0.46;

    const cellGeo = createHexCellGeometry(cellR * 1.01, depth, 0.8, 0.64, false);
    const mats: THREE.Matrix4[] = [];

    const halfW = (cfg.cols - 1) * dx * 0.5;
    const halfH = (cfg.rows - 1) * dy * 0.5;
    const halfD = (cfg.depthCols - 1) * dx * 0.5;

    const keepCell = (u: number, v: number, seed: number): boolean => {
      const edgeU = Math.min(u, 1 - u);
      const edgeV = Math.min(v, 1 - v);
      const cornerScore = 1 - edgeU * 2.4 + (1 - edgeV * 2.4);
      if (cornerScore > 0.65) {
        const h = Math.abs(Math.sin(u * 37.3 + v * 91.7 + seed * 13.1));
        return h > 0.46;
      }
      return true;
    };

    for (let c = 0; c < cfg.cols; c++) {
      for (let r = 0; r < cfg.rows; r++) {
        const u = c / Math.max(cfg.cols - 1, 1);
        const v = r / Math.max(cfg.rows - 1, 1);
        const cx = -halfW + c * dx;
        const cy = -halfH + r * dy + (c % 2 === 1 ? dy * 0.5 : 0);
        const inWindow = v > 0.33 && v < 0.67 && u > 0.16 && u < 0.72;

        if (!inWindow && keepCell(u, v, cfg.seed)) {
          const j = 0.85 + Math.abs(Math.sin(c * 2.1 + r * 3.4 + cfg.seed)) * 0.42;
          const mF = new THREE.Matrix4().compose(
            new THREE.Vector3(cx, cy, halfD + depth * 0.7),
            new THREE.Quaternion(),
            new THREE.Vector3(1, 1, j),
          );
          mats.push(mF);
        }

        if (keepCell(u, v, cfg.seed + 5)) {
          const j = 0.85 + Math.abs(Math.cos(c * 1.9 + r * 2.7)) * 0.4;
          const mB = new THREE.Matrix4().compose(
            new THREE.Vector3(cx, cy, -halfD - depth * 0.7),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI),
            new THREE.Vector3(1, 1, j),
          );
          mats.push(mB);
        }
      }
    }

    for (let dc = 0; dc < cfg.depthCols; dc++) {
      for (let r = 0; r < cfg.rows; r++) {
        const u = dc / Math.max(cfg.depthCols - 1, 1);
        const v = r / Math.max(cfg.rows - 1, 1);
        const cz = -halfD + dc * dx;
        const cy = -halfH + r * dy + (dc % 2 === 1 ? dy * 0.5 : 0);
        const inEndWin = v > 0.34 && v < 0.66 && u > 0.24 && u < 0.76;

        if (!inEndWin && keepCell(u, v, cfg.seed + 11)) {
          const mR = new THREE.Matrix4().compose(
            new THREE.Vector3(halfW + depth * 0.7, cy, cz),
            new THREE.Quaternion().setFromAxisAngle(
              new THREE.Vector3(0, 1, 0),
              Math.PI / 2,
            ),
            new THREE.Vector3(1, 1, 1),
          );
          mats.push(mR);
        }

        if (keepCell(u, v, cfg.seed + 17)) {
          const mL = new THREE.Matrix4().compose(
            new THREE.Vector3(-halfW - depth * 0.7, cy, cz),
            new THREE.Quaternion().setFromAxisAngle(
              new THREE.Vector3(0, 1, 0),
              -Math.PI / 2,
            ),
            new THREE.Vector3(1, 1, 1),
          );
          mats.push(mL);
        }
      }
    }

    for (let c = 0; c < cfg.cols; c++) {
      for (let dc = 0; dc < cfg.depthCols; dc++) {
        const u = c / Math.max(cfg.cols - 1, 1);
        const w = dc / Math.max(cfg.depthCols - 1, 1);
        if (!keepCell(u, w, cfg.seed + 23)) continue;
        const cx = -halfW + c * dx;
        const cz = -halfD + dc * dx + (c % 2 === 1 ? dy * 0.5 : 0);
        const mBot = new THREE.Matrix4().compose(
          new THREE.Vector3(cx, -halfH - depth * 0.55, cz),
          new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(1, 0, 0),
            Math.PI / 2,
          ),
          new THREE.Vector3(1, 1, 0.85),
        );
        mats.push(mBot);
      }
    }

    const inst = new THREE.InstancedMesh(cellGeo, materials.ivory, mats.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    mats.forEach((m, i) => inst.setMatrixAt(i, m));
    inst.instanceMatrix.needsUpdate = true;
    vol.add(inst);

    const coreW = halfW * 1.92;
    const coreH = halfH * 1.88;
    const coreD = halfD * 1.92;
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(coreW, coreH, coreD),
      materials.stoneRecess,
    );
    core.castShadow = true;
    core.receiveShadow = true;
    materials.addCreases(core, 25);
    vol.add(core);

    const winBand = new THREE.Mesh(
      new THREE.BoxGeometry(coreW * 0.72, coreH * 0.36, coreD + 0.06),
      materials.interiorGlow,
    );
    winBand.position.set(-coreW * 0.08, 0, 0);
    vol.add(winBand);

    for (let m = 0; m < 5; m++) {
      const mx = -coreW * 0.34 + (m / 4) * (coreW * 0.54);
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, coreH * 0.42, coreD + 0.12),
        materials.ivory,
      );
      mullion.position.set(mx, 0, 0);
      materials.addCreases(mullion, 28);
      vol.add(mullion);
    }

    return vol;
  };

  group.add(
    buildCantileveredVolume({
      cols: 14,
      rows: 4,
      depthCols: 8,
      x: -0.6,
      y: 1.15,
      z: 0.3,
      rotY: 0.0,
      seed: 1,
    }),
    buildCantileveredVolume({
      cols: 13,
      rows: 4,
      depthCols: 7,
      x: 1.55,
      y: 3.32,
      z: -0.45,
      rotY: 0.22,
      seed: 7,
    }),
    buildCantileveredVolume({
      cols: 12,
      rows: 4,
      depthCols: 7,
      x: -1.35,
      y: 5.48,
      z: 0.55,
      rotY: -0.16,
      seed: 13,
    }),
  );

  return group;
}
