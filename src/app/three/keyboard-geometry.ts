import * as THREE from 'three';

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Builds a tactile, tapered rounded mechanical keycap body centered at X=0, Z=0,
 * with its base resting flush at Y=0 and a smooth, flat top deck at exact Y=height
 * so transparent logo decals sit cleanly with zero clipping or z-fighting.
 */
export function createSculptedKeycapGeometry(
  size = 1.0,
  height = 0.72,
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(size * 0.88, size * 0.88, size * 0.22);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height * 0.72,
    bevelEnabled: true,
    bevelThickness: height * 0.14,
    bevelSize: size * 0.085,
    bevelSegments: 5,
    curveSegments: 12,
  });

  // Rotate so extrusion rises along +Y
  geom.rotateX(-Math.PI / 2);

  // Subtle taper toward the top so base is wider than top like a sculpted PBT keycap
  const pos = geom.attributes['position'] as THREE.BufferAttribute;
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const minY = bb ? bb.min.y : 0;
  const maxY = bb ? bb.max.y : height;
  const spanY = Math.max(0.001, maxY - minY);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y - minY) / spanY, 0, 1);
    const taper = THREE.MathUtils.lerp(1.1, 0.88, Math.pow(t, 0.85));
    const normalizedY = t * height;
    pos.setXYZ(i, x * taper, normalizedY, z * taper);
  }

  geom.computeBoundingBox();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the flat top decal plate aligned cleanly above the sculpted keycap top.
 */
export function createKeycapTopGeometry(size = 0.78): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(size, size, 1, 1);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds a rounded beveled CNC aluminum outer chassis frame with a recessed well.
 */
export function createKeyboardFrameGeometry(
  width: number,
  depth: number,
  thickness: number,
  cornerRadius = 0.56,
  wallThickness = 0.44,
): THREE.BufferGeometry {
  const outer = createRoundedRectShape(width, depth, cornerRadius);
  const innerHole = createRoundedRectShape(
    width - wallThickness * 2,
    depth - wallThickness * 2,
    Math.max(0.18, cornerRadius - wallThickness * 0.5),
  );
  outer.holes.push(innerHole);

  const frame = new THREE.ExtrudeGeometry(outer, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 14,
  });
  frame.rotateX(-Math.PI / 2);
  frame.computeBoundingBox();
  if (frame.boundingBox) {
    frame.translate(0, -frame.boundingBox.min.y, 0);
  }
  frame.computeVertexNormals();
  return frame;
}

/**
 * Builds the solid recessed inner base plate seated beneath the frame wall.
 */
export function createKeyboardBaseGeometry(
  width: number,
  depth: number,
  thickness: number,
  cornerRadius = 0.48,
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(width, depth, cornerRadius);
  const base = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 12,
  });
  base.rotateX(-Math.PI / 2);
  base.computeBoundingBox();
  if (base.boundingBox) {
    base.translate(0, -base.boundingBox.min.y, 0);
  }
  base.computeVertexNormals();
  return base;
}
