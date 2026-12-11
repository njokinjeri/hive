import * as THREE from 'three';

function createPaperGrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#f7f2e7';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle =
        Math.random() > 0.5 ? 'rgba(255,255,255,0.42)' : 'rgba(130,120,106,0.10)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MaquetteMaterials {
  readonly paperTex: THREE.CanvasTexture;
  readonly ivory: THREE.MeshStandardMaterial;
  readonly cream: THREE.MeshStandardMaterial;
  readonly stoneRecess: THREE.MeshStandardMaterial;
  readonly interiorGlow: THREE.MeshStandardMaterial;
  readonly envTerrain: THREE.MeshStandardMaterial;
  readonly envMass: THREE.MeshStandardMaterial;
  readonly envWater: THREE.MeshStandardMaterial;
  readonly envPath: THREE.MeshStandardMaterial;
  readonly scaleFig: THREE.MeshStandardMaterial;
  readonly edgeMat: THREE.LineBasicMaterial;
  readonly envEdgeMat: THREE.LineBasicMaterial;
  addCreases: (mesh: THREE.Object3D, thresholdAngle?: number, isEnv?: boolean) => void;
  dispose: () => void;
}

export function createMaquetteMaterials(): MaquetteMaterials {
  const paperTex = createPaperGrainTexture();

  const ivory = new THREE.MeshStandardMaterial({
    color: 0xf7f2e7,
    map: paperTex,
    roughness: 0.84,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const cream = new THREE.MeshStandardMaterial({
    color: 0xefe7d6,
    map: paperTex,
    roughness: 0.86,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const stoneRecess = new THREE.MeshStandardMaterial({
    color: 0xe6dcc8,
    map: paperTex,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const interiorGlow = new THREE.MeshStandardMaterial({
    color: 0xf4e3c3,
    emissive: 0xffb347,
    emissiveIntensity: 0.55,
    roughness: 0.65,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const envTerrain = new THREE.MeshStandardMaterial({
    color: 0xe9e1d2,
    map: paperTex,
    roughness: 0.92,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });

  const envMass = new THREE.MeshStandardMaterial({
    color: 0xe5ddd0,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const envWater = new THREE.MeshStandardMaterial({
    color: 0xd6dde2,
    roughness: 0.35,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const envPath = new THREE.MeshStandardMaterial({
    color: 0xf2ece0,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const scaleFig = new THREE.MeshStandardMaterial({
    color: 0x4a443c,
    roughness: 0.78,
    metalness: 0.04,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x4a443c,
    transparent: true,
    opacity: 0.25,
  });

  const envEdgeMat = new THREE.LineBasicMaterial({
    color: 0x4a443c,
    transparent: true,
    opacity: 0.17,
  });

  const allMaterials: THREE.Material[] = [
    ivory,
    cream,
    stoneRecess,
    interiorGlow,
    envTerrain,
    envMass,
    envWater,
    envPath,
    scaleFig,
    edgeMat,
    envEdgeMat,
  ];

  const addCreases = (mesh: THREE.Object3D, thresholdAngle = 26, isEnv = false): void => {
    const candidate = mesh as THREE.Mesh;
    if (!candidate.geometry) return;
    const edges = new THREE.EdgesGeometry(candidate.geometry, thresholdAngle);
    const lines = new THREE.LineSegments(edges, isEnv ? envEdgeMat : edgeMat);
    mesh.add(lines);
  };

  const dispose = (): void => {
    for (const mat of allMaterials) {
      mat.dispose();
    }
    paperTex.dispose();
  };

  return {
    paperTex,
    ivory,
    cream,
    stoneRecess,
    interiorGlow,
    envTerrain,
    envMass,
    envWater,
    envPath,
    scaleFig,
    edgeMat,
    envEdgeMat,
    addCreases,
    dispose,
  };
}
