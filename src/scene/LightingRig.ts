import * as THREE from 'three';
import { DEFAULT_SUN_VALUE } from '../config/builds.ts';

export class LightingRig {
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly sunLight: THREE.DirectionalLight;
  public readonly rimLight: THREE.DirectionalLight;

  private readonly interiorGlowMat: THREE.MeshStandardMaterial;
  private sunValue = DEFAULT_SUN_VALUE;
  private mistSunMultiplier = 1.0;

  private readonly morningSun = new THREE.Color(0xfff9f0);
  private readonly goldenSun = new THREE.Color(0xffe6bd);
  private readonly duskSun = new THREE.Color(0xffb570);

  private readonly morningBg = new THREE.Color(0xf0ece3);
  private readonly goldenBg = new THREE.Color(0xebe5da);
  private readonly duskBg = new THREE.Color(0xd5d0cb);

  private readonly morningMist = new THREE.Color(0xc4c0b8);
  private readonly goldenMist = new THREE.Color(0xc9c2b5);
  private readonly duskMist = new THREE.Color(0xb9b4b2);

  private readonly sunCol = new THREE.Color();
  private readonly bgCol = new THREE.Color();
  private readonly mistCol = new THREE.Color();

  public constructor(scene: THREE.Scene, interiorGlowMat: THREE.MeshStandardMaterial) {
    this.interiorGlowMat = interiorGlowMat;

    this.hemiLight = new THREE.HemisphereLight(0xdbe7f5, 0xd8cfc2, 0.85);
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4e0, 2.25);
    this.sunLight.position.set(22, 26, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 95;

    const sBound = 26;
    this.sunLight.shadow.camera.left = -sBound;
    this.sunLight.shadow.camera.right = sBound;
    this.sunLight.shadow.camera.top = sBound + 10;
    this.sunLight.shadow.camera.bottom = -sBound;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xfff9ee, 0.72);
    this.rimLight.position.set(-20, 14, -22);
    scene.add(this.rimLight);
  }

  public getSunValue(): number {
    return this.sunValue;
  }

  public getMistSunMultiplier(): number {
    return this.mistSunMultiplier;
  }

  public getMistColor(): THREE.Color {
    return this.mistCol;
  }

  public applySunAngle(
    t: number,
    scene: THREE.Scene,
    onMistColorUpdate?: (mistColor: THREE.Color) => void,
  ): number {
    this.sunValue = THREE.MathUtils.clamp(t, 0, 1);

    const azimuth = THREE.MathUtils.lerp(-0.95, 1.35, this.sunValue);
    const elevation = THREE.MathUtils.lerp(0.92, 0.28, Math.pow(this.sunValue, 1.15));
    const dist = 34;

    this.sunLight.position.set(
      Math.cos(elevation) * Math.sin(azimuth) * dist,
      Math.sin(elevation) * dist,
      Math.cos(elevation) * Math.cos(azimuth) * dist,
    );

    if (this.sunValue < 0.5) {
      const k = this.sunValue / 0.5;
      this.sunCol.lerpColors(this.morningSun, this.goldenSun, k);
      this.bgCol.lerpColors(this.morningBg, this.goldenBg, k);
      this.mistCol.lerpColors(this.morningMist, this.goldenMist, k);
      this.mistSunMultiplier = THREE.MathUtils.lerp(1.06, 1.0, k);
    } else {
      const k = (this.sunValue - 0.5) / 0.5;
      this.sunCol.lerpColors(this.goldenSun, this.duskSun, k);
      this.bgCol.lerpColors(this.goldenBg, this.duskBg, k);
      this.mistCol.lerpColors(this.goldenMist, this.duskMist, k);
      this.mistSunMultiplier = THREE.MathUtils.lerp(1.0, 0.92, k);
    }

    this.sunLight.color.copy(this.sunCol);
    this.sunLight.intensity = THREE.MathUtils.lerp(2.35, 1.55, this.sunValue);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.62, this.sunValue);
    this.rimLight.intensity = THREE.MathUtils.lerp(0.6, 0.92, this.sunValue);

    scene.background = this.bgCol;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(this.bgCol);
    }

    if (onMistColorUpdate) {
      onMistColorUpdate(this.mistCol);
    }

    this.interiorGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
      0.18,
      1.28,
      this.sunValue,
    );

    return this.sunValue;
  }
}
