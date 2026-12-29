import {useFrame, useThree} from '@react-three/fiber';
import {useEffect, useMemo, useRef} from 'react';
import type {Mesh} from 'three';
import {SpringValue} from '../../shared/SpringValue';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {getSculpture, type Letter} from './sculptureGeometry';
import {createOutline, crossfade} from './sceneRendering';
import type {SculptureRotation} from './SculptureRotation';

const OUTLINE_WIDTH = 0.016;

interface SculptureProps {
  rotation: SculptureRotation;
  letter: Letter;
  isHovered: boolean;
  isFocusVisible: boolean;
  /** Distance from the wall. */
  distance: number;
  color: string;
  outlineColor: string;
}

/** The solid. The wall that catches its shadow is the z = 0 plane. */
export function Sculpture({rotation, letter, isHovered, isFocusVisible, distance, color, outlineColor}: SculptureProps) {
  let {solid, indexed} = getSculpture();
  let invalidate = useThree(state => state.invalidate);
  let get = useThree(state => state.get);
  let mesh = useRef<Mesh>(null);
  let lift = useMemo(() => new SpringValue(), []);
  let hoverLift = useMemo(() => new SpringValue(), []);
  let outline = useMemo(() => createOutline(indexed, outlineColor), [indexed, outlineColor]);
  let prevLetter = useRef(letter);
  let prevFocus = useRef(isFocusVisible);

  useEffect(() => () => outline.dispose(), [outline]);

  useEffect(() => {
    let isInstant = prefersReducedMotion();
    if (isInstant && prevLetter.current !== letter) crossfade(get());
    prevLetter.current = letter;
    rotation.turnTo(letter, isInstant);
    invalidate();
  }, [letter, rotation, get, invalidate]);

  useEffect(() => {
    if (prefersReducedMotion()) {
      if (prevFocus.current !== isFocusVisible) crossfade(get());
      lift.jump(isFocusVisible ? 1 : 0);
    }
    prevFocus.current = isFocusVisible;
    invalidate();
  }, [isFocusVisible, lift, get, invalidate]);

  useEffect(() => {
    if (prefersReducedMotion()) hoverLift.jump(0);
    invalidate();
  }, [isHovered, hoverLift, invalidate]);

  useFrame((_, delta) => {
    let dt = Math.min(delta, 1 / 20);
    let isTurning = rotation.step(dt, letter);
    let isLifting = lift.step(isFocusVisible ? 1 : 0, dt, 420, 30);
    let hoverGoal = isHovered && !prefersReducedMotion() ? 1 : 0;
    let isHovering = hoverLift.step(hoverGoal, dt, 240, 24);
    let {current} = mesh;
    if (!current) return;
    current.quaternion.copy(rotation.current);
    // Moving toward the lamp doesn't change the shadow, so focus and hover can use it.
    current.position.z = distance + Math.max(lift.value * 0.35, hoverLift.value * 0.14);
    outline.setWidth(lift.value * OUTLINE_WIDTH);
    if (isTurning || isLifting || isHovering) invalidate();
  });

  return (
    <mesh ref={mesh} geometry={solid} position={[0, 0, distance]} quaternion={rotation.current} castShadow receiveShadow>
      <meshLambertMaterial color={color} />
      <primitive object={outline.mesh} />
    </mesh>
  );
}

/**
 * Colored light from the sides, so faces turned toward the lamp are white and the rest are red.
 * Then the lamp itself: parallel rays, square on to the wall. Its shadow map is the shadow you read.
 */
export function Lamp({size, distance, shadowColor}: {size: number; distance: number; shadowColor: string}) {
  let half = size / 2;
  return (
    <>
      <ambientLight color="#7a1408" intensity={1.6} />
      <directionalLight position={[-10, 1, 0]} color="#ff3a12" intensity={2.6} />
      <directionalLight position={[0, -10, 0]} color="#ff7a5c" intensity={2.6} />
      <directionalLight
        position={[0, 0, distance]}
        intensity={Math.PI}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-half}
        shadow-camera-right={half}
        shadow-camera-top={half}
        shadow-camera-bottom={-half}
        shadow-camera-near={1}
        shadow-camera-far={distance + 0.5}
        shadow-bias={-0.001}
        shadow-normalBias={0}
        shadow-radius={2.5}
      />
      <mesh receiveShadow>
        <planeGeometry args={[size, size]} />
        <shadowMaterial color={shadowColor} opacity={1} />
      </mesh>
    </>
  );
}
