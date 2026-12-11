import * as THREE from 'three';

interface MistWisp {
  readonly mesh: THREE.Mesh;
  readonly mat: THREE.MeshBasicMaterial;
  readonly baseAngle: number;
  readonly radius: number;
  readonly baseY: number;
  readonly scaleX: number;
  readonly scaleZ: number;
  readonly baseOpacity: number;
  readonly orbitSpeed: number;
  readonly bobPhase: number;
  readonly bobSpeed: number;
}

export class MistRig {
  public readonly group: THREE.Group;
  private readonly wispGeo: THREE.PlaneGeometry;
  private readonly wisps: MistWisp[] = [];

  public constructor(texture: THREE.CanvasTexture, baseRadius = 24.0) {
    this.group = new THREE.Group();
    this.wispGeo = new THREE.PlaneGeometry(1, 1);
    this.wispGeo.rotateX(-Math.PI / 2);

    const count = 42;

    for (let i = 0; i < count; i++) {
      const frac = i / count;
      const baseAngle = frac * Math.PI * 2 + (i % 3) * 0.17;
      const ringOffset = ((i * 7) % 13) / 13;
      const radius = baseRadius * (0.96 + ringOffset * 0.28);
      const baseY = 0.18 + (i % 6) * 0.3;
      const isVerticalBillow = i % 3 === 0;
      const scaleX = (isVerticalBillow ? 10.5 : 13.5) + (i % 4) * 2.8;
      const scaleZ = (isVerticalBillow ? 4.2 : 9.2) + ((i + 2) % 4) * 2.1;
      const baseOpacity = 0.44 + (1 - ringOffset) * 0.14;

      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        color: 0xc9c3b8,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(this.wispGeo, mat);
      mesh.position.set(
        Math.cos(baseAngle) * radius,
        baseY,
        Math.sin(baseAngle) * radius,
      );
      mesh.rotation.y = -baseAngle + (i % 2 === 0 ? 0.32 : -0.32);
      if (isVerticalBillow) {
        mesh.rotation.x = 0.58;
      }
      mesh.scale.set(scaleX, 1, scaleZ);
      mesh.renderOrder = 2;

      this.group.add(mesh);
      this.wisps.push({
        mesh,
        mat,
        baseAngle,
        radius,
        baseY,
        scaleX,
        scaleZ,
        baseOpacity,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.014 + (i % 5) * 0.0028),
        bobPhase: i * 1.17,
        bobSpeed: 0.45 + (i % 4) * 0.11,
      });
    }
  }

  public setColor(color: THREE.Color): void {
    for (const w of this.wisps) {
      w.mat.color.copy(color);
    }
  }

  public animate(
    elapsed: number,
    mistSunMultiplier: number,
    mistOpacityFactor: number,
  ): void {
    const showMist = mistOpacityFactor > 0.004;
    this.group.visible = showMist;
    if (!showMist) return;

    for (let i = 0; i < this.wisps.length; i++) {
      const w = this.wisps[i];
      const ang = w.baseAngle + elapsed * w.orbitSpeed;
      const r = w.radius + Math.sin(elapsed * 0.35 + w.bobPhase) * 0.55;
      w.mesh.position.x = Math.cos(ang) * r;
      w.mesh.position.z = Math.sin(ang) * r;
      w.mesh.position.y = w.baseY + Math.sin(elapsed * w.bobSpeed + w.bobPhase) * 0.14;
      w.mesh.rotation.y = -ang + Math.sin(elapsed * 0.25 + w.bobPhase) * 0.18;

      const breathe = 1.0 + Math.sin(elapsed * 0.4 + w.bobPhase) * 0.06;
      w.mesh.scale.set(w.scaleX * breathe, 1, w.scaleZ * breathe);
      w.mat.opacity =
        w.baseOpacity *
        mistSunMultiplier *
        mistOpacityFactor *
        (0.88 + 0.12 * Math.sin(elapsed * 0.6 + w.bobPhase));
    }
  }

  public dispose(): void {
    this.wispGeo.dispose();
    for (const w of this.wisps) {
      w.mat.dispose();
    }
  }
}

export class MistSystem {
  public readonly texture: THREE.CanvasTexture;
  private readonly rigs = new Map<string, MistRig>();
  private enabled = true;
  private opacityFactor = 1.0;

  public constructor() {
    this.texture = createMistWispTexture();
  }

  public createRig(key: string, baseRadius = 24.0): MistRig {
    const rig = new MistRig(this.texture, baseRadius);
    this.rigs.set(key, rig);
    return rig;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getOpacityFactor(): number {
    return this.opacityFactor;
  }

  public setColorAll(color: THREE.Color): void {
    for (const rig of this.rigs.values()) {
      rig.setColor(color);
    }
  }

  public update(
    activeKey: string,
    dt: number,
    elapsed: number,
    mistSunMultiplier: number,
  ): void {
    const targetMist = this.enabled ? 1.0 : 0.0;
    const mistAlpha = 1 - Math.exp(-5.5 * dt);
    this.opacityFactor += (targetMist - this.opacityFactor) * mistAlpha;

    for (const [key, rig] of this.rigs.entries()) {
      if (key === activeKey) {
        rig.animate(elapsed, mistSunMultiplier, this.opacityFactor);
      } else {
        rig.group.visible = false;
      }
    }
  }

  public dispose(): void {
    for (const rig of this.rigs.values()) {
      rig.dispose();
    }
    this.rigs.clear();
    this.texture.dispose();
  }
}

function createMistWispTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const lobes = [
      { x: 128, y: 128, r: 124, a: 0.62 },
      { x: 92, y: 118, r: 86, a: 0.42 },
      { x: 164, y: 134, r: 88, a: 0.4 },
      { x: 122, y: 94, r: 76, a: 0.34 },
      { x: 136, y: 160, r: 78, a: 0.34 },
    ];

    for (const l of lobes) {
      const grad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      grad.addColorStop(0.0, `rgba(255, 255, 255, ${l.a})`);
      grad.addColorStop(0.42, `rgba(255, 255, 255, ${l.a * 0.58})`);
      grad.addColorStop(0.76, `rgba(255, 255, 255, ${l.a * 0.18})`);
      grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
