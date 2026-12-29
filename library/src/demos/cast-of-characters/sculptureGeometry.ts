import {BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3} from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import url from './sculpture.bin?url';

export type Letter = 'S' | 'M' | 'L';

interface SculptureGeometry {
  solid: BufferGeometry;
  indexed: BufferGeometry;
}

let cached: SculptureGeometry | null = null;
export async function loadSculpture() {
  if (cached) return;
  let response = await fetch(url);
  if (!response.ok) throw new Error(`Sculpture request failed (${response.status})`);
  let buffer = await response.arrayBuffer();
  let [vertices, indices] = new Uint32Array(buffer, 0, 2);
  let positions = Float32Array.from(new Int16Array(buffer, 8, vertices * 3), n => n / 32000);
  let indexed = new BufferGeometry();
  indexed.setAttribute('position', new BufferAttribute(positions, 3));
  indexed.setIndex(new BufferAttribute(new Uint16Array(buffer, 8 + vertices * 6, indices), 1));
  cached = {solid: toCreasedNormals(indexed, Math.PI / 7), indexed};
}

// The book loader awaits the geometry before mounting the canvas.
export function getSculpture() {
  if (!cached) throw new Error('Sculpture has not loaded');
  return cached;
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

/**
 * How each letter's extrusion stands in the object: the directions its own x, y and depth axes
 * point. S faces front, M faces up and L faces right.
 *
 * M and L are both lying on their sides. Every combination of quarter turns was searched on a 64³
 * grid; standing them upright cuts the solid into three pieces and starves the S, while this one
 * is a single piece that fills S and M completely and 99.6% of L.
 */
const stand: Record<Letter, Matrix4> = {
  S: new Matrix4().makeBasis(v(1, 0, 0), v(0, 1, 0), v(0, 0, 1)),
  M: new Matrix4().makeBasis(v(0, 0, -1), v(-1, 0, 0), v(0, 1, 0)),
  L: new Matrix4().makeBasis(v(0, 1, 0), v(0, 0, 1), v(1, 0, 0))
};

/** The rotation that turns each letter back to face the lamp. */
const facing = (letter: Letter) => new Quaternion().setFromRotationMatrix(stand[letter]).invert();
export const orientations: Record<Letter, Quaternion> = {
  S: facing('S'),
  M: facing('M'),
  L: facing('L')
};
