import {
  Color,
  InstancedBufferGeometry,
  Mesh,
  PerspectiveCamera,
  ShaderMaterial,
  type BufferGeometry
} from 'three';
import type {RootState} from '@react-three/fiber';

/**
 * A camera that looks straight at the wall while standing off to one side, like the shift lens
 * architects use. Anything parallel to the wall keeps its true shape; anything in front of it is
 * seen at an angle.
 */
export class ShiftCamera extends PerspectiveCamera {
  /** The square of the z = 0 plane that should fill the shorter side of the canvas. */
  target = {x: 0, y: 0, size: 5};

  updateProjectionMatrix() {
    if (!this.target) return; // called by the base constructor
    let {x, y, size} = this.target;
    let halfW = (size / 2) * Math.max(1, this.aspect);
    let halfH = (size / 2) * Math.max(1, 1 / this.aspect);
    let k = this.near / this.position.z;
    let cx = x - this.position.x;
    let cy = y - this.position.y;
    this.projectionMatrix.makePerspective(
      (cx - halfW) * k,
      (cx + halfW) * k,
      (cy + halfH) * k,
      (cy - halfH) * k,
      this.near,
      this.far,
      this.coordinateSystem
    );
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
}

const OUTLINE_COPIES = 12;

/**
 * An even outline around any mesh: the mesh itself, stamped a dozen times in a ring behind the
 * original. Works in screen space, so sharp edges and messy normals don't matter.
 */
export function createOutline(source: BufferGeometry, color: string) {
  let geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', source.attributes.position);
  geometry.setIndex(source.index);
  geometry.instanceCount = OUTLINE_COPIES;
  let material = new ShaderMaterial({
    uniforms: {
      width: {value: 0},
      aspect: {value: 1},
      color: {value: new Color(color)}
    },
    vertexShader: `
      uniform float width;
      uniform float aspect;
      void main() {
        float angle = float(gl_InstanceID) * ${((Math.PI * 2) / OUTLINE_COPIES).toFixed(6)};
        vec4 center = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * center;
        gl_Position.xy += vec2(cos(angle) / aspect, sin(angle)) * min(1.0, aspect) * width * 2.0 * gl_Position.w;
        // Sit well behind the mesh, so only the outer silhouette shows.
        center.z -= 1.9;
        vec4 behind = projectionMatrix * center;
        gl_Position.z = behind.z / behind.w * gl_Position.w;
      }`,
    fragmentShader: `
      uniform vec3 color;
      void main() {
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`
  });
  let mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    if (camera instanceof PerspectiveCamera) material.uniforms.aspect.value = camera.aspect;
  };
  return {
    mesh,
    /** As a fraction of the canvas's shorter side. */
    setWidth(width: number) {
      material.uniforms.width.value = width;
      mesh.visible = width > 0.0005;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    }
  };
}

/** Reduced motion: freeze the current picture on top of the canvas and fade it away. */
export function crossfade({gl, scene, camera}: RootState) {
  let source = gl.domElement;
  if (!source.width || !source.height) return;
  gl.render(scene, camera);
  let still = document.createElement('canvas');
  still.width = source.width;
  still.height = source.height;
  still.getContext('2d')!.drawImage(source, 0, 0);
  still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  source.after(still);
  still.animate({opacity: [1, 0]}, {duration: 200, easing: 'ease'}).finished.finally(() => still.remove());
}
