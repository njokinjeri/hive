import * as THREE from 'three';
import './styles/main.css';
import { DEFAULT_STRUCTURE_ID, DEFAULT_SUN_VALUE } from './config/builds.ts';
import type { CameraFocusId, StructureId } from './config/builds.ts';
import { createMaquetteMaterials } from './scene/materials.ts';
import { SceneManager, checkWebGLSupport } from './scene/SceneManager.ts';
import { LightingRig } from './scene/LightingRig.ts';
import { MistSystem } from './scene/MistSystem.ts';
import { buildUrbanCanyonEnvironment } from './environments/urbanCanyon.ts';
import { buildRollingMeadowEnvironment } from './environments/rollingMeadow.ts';
import { buildParkWaterwayEnvironment } from './environments/parkWaterway.ts';
import { buildCivicPlazaEnvironment } from './environments/civicPlaza.ts';
import { buildHexTower } from './structures/hexTower.ts';
import { buildGeodesicHouse } from './structures/geodesicHouse.ts';
import { buildCombPavilion } from './structures/combPavilion.ts';
import { buildCombBlock } from './structures/combBlock.ts';
import { HudController } from './ui/HudController.ts';

interface StructureEntry {
  readonly hero: THREE.Group;
  readonly env: THREE.Group;
  readonly mist: THREE.Group;
}

interface RegistryItem {
  readonly id: StructureId;
  readonly buildHero: (mats: ReturnType<typeof createMaquetteMaterials>) => THREE.Group;
  readonly buildEnv: (mats: ReturnType<typeof createMaquetteMaterials>) => THREE.Group;
  readonly baseRadius: number;
}

function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh | THREE.LineSegments;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const mat of mesh.material) {
          materials.add(mat);
        }
      } else {
        materials.add(mesh.material);
      }
    }
  });

  for (const geo of geometries) {
    geo.dispose();
  }
  for (const mat of materials) {
    mat.dispose();
  }
}

function startApp(): void {
  const container = document.getElementById('canvas-container');
  if (!container) return;

  if (!checkWebGLSupport()) {
    const banner = document.getElementById('status-banner');
    const msg = document.getElementById('status-message');
    if (msg) msg.textContent = 'WebGL is not available in this browser or context.';
    if (banner) {
      banner.classList.remove('hidden', 'bg-stone-900/95', 'text-amber-50');
      banner.classList.add('bg-red-950/95', 'text-red-100');
    }
    return;
  }

  let sceneManager: SceneManager;
  try {
    sceneManager = new SceneManager(container);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const banner = document.getElementById('status-banner');
    const msg = document.getElementById('status-message');
    if (msg) msg.textContent = `WebGL renderer failed to initialize: ${detail}`;
    if (banner) {
      banner.classList.remove('hidden', 'bg-stone-900/95', 'text-amber-50');
      banner.classList.add('bg-red-950/95', 'text-red-100');
    }
    return;
  }

  const materials = createMaquetteMaterials();
  const lightingRig = new LightingRig(sceneManager.scene, materials.interiorGlow);
  const mistSystem = new MistSystem();

  const entries = new Map<StructureId, StructureEntry>();
  let activeId: StructureId = DEFAULT_STRUCTURE_ID;

  const registry: readonly RegistryItem[] = [
    {
      id: 'tower',
      buildHero: buildHexTower,
      buildEnv: buildUrbanCanyonEnvironment,
      baseRadius: 24.5,
    },
    {
      id: 'geodesic',
      buildHero: buildGeodesicHouse,
      buildEnv: buildRollingMeadowEnvironment,
      baseRadius: 24.0,
    },
    {
      id: 'pavilion',
      buildHero: buildCombPavilion,
      buildEnv: buildParkWaterwayEnvironment,
      baseRadius: 24.0,
    },
    {
      id: 'comb',
      buildHero: buildCombBlock,
      buildEnv: buildCivicPlazaEnvironment,
      baseRadius: 24.5,
    },
  ];

  const hud = new HudController({
    onSelectStructure: (id: StructureId) => {
      setActiveStructure(id);
    },
    onSelectFocus: (focus: CameraFocusId) => {
      sceneManager.applyCameraView(activeId, focus);
      hud.syncFocusChipStyles(focus);
    },
    onSunChange: (sunValue: number) => {
      const applied = lightingRig.applySunAngle(
        sunValue,
        sceneManager.scene,
        (mistCol) => {
          mistSystem.setColorAll(mistCol);
        },
      );
      hud.syncSunControls(applied);
    },
    onMistToggle: (enabled: boolean) => {
      mistSystem.setEnabled(enabled);
    },
    onZoomStep: (factor: number) => {
      sceneManager.zoomStep(factor);
    },
    onResetView: () => {
      sceneManager.applyCameraView(activeId, 'full');
      hud.syncFocusChipStyles('full');
    },
  });

  for (const item of registry) {
    try {
      const heroGrp = item.buildHero(materials);
      const envGrp = item.buildEnv(materials);
      const mistRig = mistSystem.createRig(item.id, item.baseRadius);

      const isInitial = item.id === DEFAULT_STRUCTURE_ID;
      heroGrp.visible = isInitial;
      envGrp.visible = isInitial;
      mistRig.group.visible = isInitial;

      entries.set(item.id, {
        hero: heroGrp,
        env: envGrp,
        mist: mistRig.group,
      });

      sceneManager.scene.add(heroGrp);
      sceneManager.scene.add(envGrp);
      sceneManager.scene.add(mistRig.group);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      hud.showStatus(`Build "${item.id}" encountered an issue: ${detail}`, true);
    }
  }

  function setActiveStructure(id: StructureId): void {
    const targetEntry = entries.get(id);
    if (!targetEntry) return;
    activeId = id;

    for (const [key, pair] of entries.entries()) {
      const vis = key === id;
      pair.hero.visible = vis;
      pair.env.visible = vis;
      pair.mist.visible = vis && mistSystem.getOpacityFactor() > 0.004;
    }

    hud.syncStructureSelection(id);
    sceneManager.applyCameraView(id, 'full');
    hud.syncFocusChipStyles('full');
  }

  lightingRig.applySunAngle(DEFAULT_SUN_VALUE, sceneManager.scene, (mistCol) => {
    mistSystem.setColorAll(mistCol);
  });
  hud.syncSunControls(DEFAULT_SUN_VALUE);
  setActiveStructure(DEFAULT_STRUCTURE_ID);

  const timer = new THREE.Timer();
  timer.connect(document);

  let rafId = 0;
  let disposed = false;

  function renderLoop(now?: number): void {
    if (disposed) return;
    rafId = requestAnimationFrame(renderLoop);

    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.1);
    const elapsed = timer.getElapsed();

    mistSystem.update(activeId, dt, elapsed, lightingRig.getMistSunMultiplier());
    sceneManager.update(dt);
  }

  window.addEventListener('beforeunload', () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    timer.dispose();

    for (const pair of entries.values()) {
      disposeObjectTree(pair.hero);
      disposeObjectTree(pair.env);
    }
    entries.clear();

    mistSystem.dispose();
    materials.dispose();
    sceneManager.dispose();
  });

  renderLoop();
}

startApp();
