import type {CSSProperties} from 'react';
import type {Exhibit} from './exhibits';

/** For whatever an exhibit's scene is in, to know how big the artifact is. */
export function getSizeStyle({scale, height, stand}: Exhibit) {
  return {
    '--artifact-scale': scale,
    '--artifact-height': height.drawn,
    '--stand-height': stand?.height ?? 0
  } as CSSProperties;
}
