import * as THREE from 'three';
import type { MaquetteMaterials } from '../scene/materials.ts';

export function buildGeodesicHouse(materials: MaquetteMaterials): THREE.Group {
  const group = new THREE.Group();
  const baseY = 0.36;

  const deckTier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.3, 5.55, 0.32, 6),
    materials.cream,
  );
  deckTier1.position.y = baseY + 0.16;
  deckTier1.castShadow = true;
  deckTier1.receiveShadow = true;
  materials.addCreases(deckTier1, 25);
  group.add(deckTier1);

  const deckTier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.75, 4.92, 0.28, 6),
    materials.ivory,
  );
  deckTier2.position.y = baseY + 0.46;
  deckTier2.castShadow = true;
  deckTier2.receiveShadow = true;
  materials.addCreases(deckTier2, 25);
  group.add(deckTier2);

  const deckSeatY = baseY + 0.6;
  const radius = 4.95;
  const centerY = deckSeatY + 2.85;

  const ico = new THREE.IcosahedronGeometry(1, 3);
  const posAttr = ico.attributes.position;

  const uniqueVerts: THREE.Vector3[] = [];
  const vertMap = new Map<string, number>();
  const faces: [number, number, number][] = [];

  const getVertIdx = (v: THREE.Vector3): number => {
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    const existing = vertMap.get(key);
    if (existing !== undefined) return existing;
    const idx = uniqueVerts.length;
    uniqueVerts.push(v.clone().normalize());
    vertMap.set(key, idx);
    return idx;
  };

  for (let i = 0; i < posAttr.count; i += 3) {
    const a = getVertIdx(new THREE.Vector3().fromBufferAttribute(posAttr, i));
    const b = getVertIdx(new THREE.Vector3().fromBufferAttribute(posAttr, i + 1));
    const c = getVertIdx(new THREE.Vector3().fromBufferAttribute(posAttr, i + 2));
    faces.push([a, b, c]);
  }
  ico.dispose();

  const faceCentroids = faces.map(([a, b, c]) =>
    new THREE.Vector3()
      .add(uniqueVerts[a])
      .add(uniqueVerts[b])
      .add(uniqueVerts[c])
      .divideScalar(3)
      .normalize(),
  );

  const outerPos: number[] = [];
  const innerPos: number[] = [];
  const backPos: number[] = [];
  const glowBackPos: number[] = [];

  const pushQuad = (
    arr: number[],
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
  ): void => {
    arr.push(
      a.x,
      a.y,
      a.z,
      b.x,
      b.y,
      b.z,
      c.x,
      c.y,
      c.z,
      a.x,
      a.y,
      a.z,
      c.x,
      c.y,
      c.z,
      d.x,
      d.y,
      d.z,
    );
  };

  uniqueVerts.forEach((normal, vIdx) => {
    if (normal.y < -0.52) return;

    const incident: number[] = [];
    faces.forEach((f, fIdx) => {
      if (f[0] === vIdx || f[1] === vIdx || f[2] === vIdx) incident.push(fIdx);
    });

    const ref =
      Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tangent = new THREE.Vector3().crossVectors(ref, normal).normalize();
    const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

    incident.sort((fa, fb) => {
      const da = faceCentroids[fa].clone().sub(normal);
      const db = faceCentroids[fb].clone().sub(normal);
      return (
        Math.atan2(da.dot(bitangent), da.dot(tangent)) -
        Math.atan2(db.dot(bitangent), db.dot(tangent))
      );
    });

    const nSides = incident.length;
    const outerRing = incident.map((fIdx) => {
      const pt = faceCentroids[fIdx]
        .clone()
        .multiplyScalar(radius)
        .add(new THREE.Vector3(0, centerY, 0));
      pt.y = Math.max(pt.y, deckSeatY - 0.12);
      return pt;
    });

    const cellCenterOuter = outerRing
      .reduce((acc, p) => acc.add(p), new THREE.Vector3())
      .divideScalar(nSides);
    const rimRing = outerRing.map((p) =>
      cellCenterOuter.clone().add(p.clone().sub(cellCenterOuter).multiplyScalar(0.84)),
    );

    const funnelDepth = 0.68;
    const funnelScale = 0.65;
    const cellCenterDeep = cellCenterOuter
      .clone()
      .sub(normal.clone().multiplyScalar(funnelDepth));
    const deepRing = outerRing.map((p) =>
      cellCenterDeep
        .clone()
        .add(p.clone().sub(cellCenterOuter).multiplyScalar(funnelScale)),
    );

    for (let k = 0; k < nSides; k++) {
      const kNext = (k + 1) % nSides;
      pushQuad(outerPos, outerRing[k], outerRing[kNext], rimRing[kNext], rimRing[k]);
      pushQuad(innerPos, rimRing[k], rimRing[kNext], deepRing[kNext], deepRing[k]);
    }

    const targetBack =
      nSides === 6 && normal.y > -0.25 && normal.y < 0.55 && vIdx % 2 === 0
        ? glowBackPos
        : backPos;

    for (let k = 1; k < nSides - 1; k++) {
      targetBack.push(
        deepRing[0].x,
        deepRing[0].y,
        deepRing[0].z,
        deepRing[k].x,
        deepRing[k].y,
        deepRing[k].z,
        deepRing[k + 1].x,
        deepRing[k + 1].y,
        deepRing[k + 1].z,
      );
    }
  });

  const makePart = (arr: number[], mat: THREE.Material, creases: boolean): THREE.Mesh => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (creases) materials.addCreases(m, 18);
    return m;
  };

  group.add(makePart(outerPos, materials.ivory, true));
  group.add(makePart(innerPos, materials.cream, true));
  group.add(makePart(backPos, materials.stoneRecess, false));
  group.add(makePart(glowBackPos, materials.interiorGlow, false));

  const railR = 4.55;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.06), materials.ivory);
    post.position.set(Math.cos(a) * railR, deckSeatY + 0.19, Math.sin(a) * railR);
    post.castShadow = true;
    group.add(post);
  }

  return group;
}
