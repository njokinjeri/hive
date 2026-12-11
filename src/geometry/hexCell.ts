import * as THREE from 'three';

export function createHexCellGeometry(
  outerR: number,
  depth: number,
  wallRatio = 0.84,
  backRatio = 0.68,
  openBack = false,
): THREE.BufferGeometry {
  const outerVerts: THREE.Vector3[] = [];
  const innerFrontVerts: THREE.Vector3[] = [];
  const innerBackVerts: THREE.Vector3[] = [];

  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i + Math.PI / 6;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    outerVerts.push(new THREE.Vector3(cos * outerR, sin * outerR, 0));
    innerFrontVerts.push(
      new THREE.Vector3(cos * outerR * wallRatio, sin * outerR * wallRatio, 0),
    );
    innerBackVerts.push(
      new THREE.Vector3(cos * outerR * backRatio, sin * outerR * backRatio, -depth),
    );
  }

  const positions: number[] = [];
  const pushQuad = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
  ): void => {
    positions.push(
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

  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    pushQuad(outerVerts[i], outerVerts[next], innerFrontVerts[next], innerFrontVerts[i]);
    pushQuad(
      innerFrontVerts[i],
      innerFrontVerts[next],
      innerBackVerts[next],
      innerBackVerts[i],
    );
    const obA = outerVerts[i].clone().setZ(-depth);
    const obB = outerVerts[next].clone().setZ(-depth);
    pushQuad(outerVerts[next], outerVerts[i], obA, obB);
  }

  if (!openBack) {
    const apex = new THREE.Vector3(0, 0, -depth - outerR * 0.14);
    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      positions.push(
        innerBackVerts[i].x,
        innerBackVerts[i].y,
        innerBackVerts[i].z,
        innerBackVerts[next].x,
        innerBackVerts[next].y,
        innerBackVerts[next].z,
        apex.x,
        apex.y,
        apex.z,
      );
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}
