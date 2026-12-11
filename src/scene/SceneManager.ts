import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BUILD_NOTES, DEFAULT_STRUCTURE_ID } from '../config/builds.ts';
import type { CameraFocusId, StructureId } from '../config/builds.ts';

export function checkWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export class SceneManager {
  public readonly container: HTMLElement;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly controls: OrbitControls;

  private readonly camAnim = {
    active: false,
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
  };

  private readonly handleResizeBound: () => void;

  public constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xebe5da);
    this.scene.fog = new THREE.FogExp2(0xebe5da, 0.0055);

    const initialView = BUILD_NOTES[DEFAULT_STRUCTURE_ID].views.full;
    this.camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.2,
      240,
    );
    this.camera.position.set(...initialView.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.maxPolarAngle = Math.PI * 0.488;
    this.controls.minDistance = BUILD_NOTES[DEFAULT_STRUCTURE_ID].minDist;
    this.controls.maxDistance = BUILD_NOTES[DEFAULT_STRUCTURE_ID].maxDist;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.42;
    this.controls.target.set(...initialView.target);

    this.controls.addEventListener('start', () => {
      this.camAnim.active = false;
    });

    this.handleResizeBound = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResizeBound);
  }

  public applyCameraView(id: StructureId, focusKey: CameraFocusId = 'full'): void {
    const spec = BUILD_NOTES[id];
    const view = spec.views[focusKey];
    this.controls.minDistance = spec.minDist;
    this.controls.maxDistance = spec.maxDist;

    this.camAnim.active = true;
    this.camAnim.targetPos.set(...view.pos);
    this.camAnim.targetLook.set(...view.target);
  }

  public zoomStep(factor: number): void {
    this.camAnim.active = false;
    const offset = new THREE.Vector3().subVectors(
      this.camera.position,
      this.controls.target,
    );
    const nextLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    offset.setLength(nextLen);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  public update(dt: number): void {
    if (this.camAnim.active) {
      const alpha = 1 - Math.exp(-6.0 * dt);
      this.camera.position.lerp(this.camAnim.targetPos, alpha);
      this.controls.target.lerp(this.camAnim.targetLook, alpha);
      if (
        this.camera.position.distanceTo(this.camAnim.targetPos) < 0.03 &&
        this.controls.target.distanceTo(this.camAnim.targetLook) < 0.03
      ) {
        this.camAnim.active = false;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  private handleResize(): void {
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public dispose(): void {
    window.removeEventListener('resize', this.handleResizeBound);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
