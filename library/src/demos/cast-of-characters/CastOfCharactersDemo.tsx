import {Canvas, type RootState} from '@react-three/fiber';
import {useMemo, useRef, useState, type RefObject} from 'react';
import {mergeProps, useHover, useMove, usePress} from 'react-aria';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {Stage} from '../../shared/Stage';
import {Lamp, Sculpture} from './Sculpture';
import {SizeRadios} from './SizeRadios';
import {crossfade, ShiftCamera} from './sceneRendering';
import {SculptureRotation} from './SculptureRotation';
import {sizes, useSizeSelection, type SizeSelectionModel} from './useSizeSelection';
import './cast-of-characters.css';

export default function CastOfCharactersDemo({title}: {title: string}) {
  let model = useSizeSelection();
  return (
    <Stage title={title} slug="cast-of-characters" hooks={['useRadioGroup', 'useMove']} art={<SculptureScene model={model} />}>
      <SizeRadios model={model} />
    </Stage>
  );
}

const DRAG_THRESHOLD = 6;

/** Pointer handling for the sculpture: drag to spin, tap for the next size. */
function useSculpturePointer(model: SizeSelectionModel, rotation: SculptureRotation, sceneRef: RefObject<RootState | null>) {
  let drag = useRef({dx: 0, dy: 0, isDragging: false, didDrag: false, pxPerRadian: 120});
  let {moveProps} = useMove({
    onMoveStart({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current.dx = 0;
      drag.current.dy = 0;
      drag.current.isDragging = false;
      drag.current.didDrag = false;
    },
    onMove({pointerType, deltaX, deltaY}) {
      if (pointerType === 'keyboard') return;
      let d = drag.current;
      if (!d.isDragging) {
        d.dx += deltaX;
        d.dy += deltaY;
        if (Math.hypot(d.dx, d.dy) < DRAG_THRESHOLD) return;
        d.isDragging = true;
        d.didDrag = true;
        rotation.drag(d.dx, d.dy, d.pxPerRadian);
      } else {
        rotation.drag(deltaX, deltaY, d.pxPerRadian);
      }
      sceneRef.current?.invalidate();
    },
    onMoveEnd({pointerType}) {
      if (pointerType === 'keyboard') return;
      let d = drag.current;
      if (!d.isDragging) return;
      d.isDragging = false;
      let letter = rotation.nearest();
      // Only returning to the same radio won't trigger the selection effect.
      if (letter === model.letter) {
        let isInstant = prefersReducedMotion();
        if (isInstant && sceneRef.current) crossfade(sceneRef.current);
        rotation.turnTo(model.letter, isInstant);
      }
      model.select(letter);
      sceneRef.current?.invalidate();
    }
  });
  let {pressProps} = usePress({
    preventFocusOnPress: true,
    shouldCancelOnPointerExit: true,
    onPressStart(e) {
      if (!drag.current.isDragging) drag.current.didDrag = false;
      let {width, height} = e.target.getBoundingClientRect();
      drag.current.pxPerRadian = Math.min(width, height) / 4.2;
    },
    onPress() {
      if (drag.current.didDrag) return;
      let index = sizes.findIndex(s => s.value === model.letter);
      model.select(sizes[(index + 1) % sizes.length].value);
    }
  });
  return mergeProps(pressProps, moveProps);
}

function SculptureScene({model}: {model: SizeSelectionModel}) {
  let [rotation] = useState(() => new SculptureRotation(model.letter));
  let sceneRef = useRef<RootState>(null);
  let {isHovered, hoverProps} = useHover({});
  let camera = useMemo(() => {
    let camera = new ShiftCamera(50, 1, 10, 60);
    camera.position.set(-15, -12.5, 38);
    camera.target = {x: 1.6, y: 1.22, size: 5.6};
    return camera;
  }, []);
  let pointerProps = useSculpturePointer(model, rotation, sceneRef);

  return (
    <div {...mergeProps(pointerProps, hoverProps)} className="sculpture">
      <Canvas
        camera={camera}
        shadows="percentage"
        flat
        frameloop="demand"
        dpr={[1, 2.5]}
        gl={{alpha: true, antialias: true}}
        // The page is scaled while its book opens, which shouldn't change how it's drawn.
        resize={{offsetSize: true}}
        onCreated={state => {
          sceneRef.current = state;
        }}>
        <Lamp size={3.6} distance={9} shadowColor="#14110a" />
        <Sculpture
          rotation={rotation}
          letter={model.letter}
          isHovered={isHovered}
          isFocusVisible={model.isFocusVisible}
          distance={5.15}
          color="#ffffff"
          outlineColor="#14110a"
        />
      </Canvas>
    </div>
  );
}
