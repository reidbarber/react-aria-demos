import {useRef, type PointerEvent} from 'react';
import {mergeProps, useMove} from 'react-aria';
import {Chameleon} from './Chameleon';
import {HUE_GRADIENT, type HueWheelModel} from './useHueWheel';

/** In hundredths of the frame, from its middle. */
const RING = 39.2;
const THICK = 7.4;

/** The page is the color you choose. Someone on it would like not to be noticed. */
export function ChameleonScene({model}: {model: HueWheelModel}) {
  let {state, inputRef, isFocusVisible, hue} = model;
  let svg = useRef<SVGSVGElement>(null);
  let finger = useRef({x: 0, y: 0});
  let {moveProps} = useMove({
    onMove({deltaX, deltaY}) {
      finger.current.x += deltaX;
      finger.current.y += deltaY;
      state.setHueFromPoint(finger.current.x, finger.current.y, RING);
    }
  });
  // oxlint-disable-next-line react/refs -- only read once it's pressed, not while rendering
  let ringProps = mergeProps(moveProps, {
    onPointerDown(e: PointerEvent) {
      if (e.button !== 0) return;
      let {left, top, width, height} = svg.current!.getBoundingClientRect();
      finger.current = {x: e.clientX - left - width / 2, y: e.clientY - top - height / 2};
      state.setHueFromPoint(finger.current.x, finger.current.y, RING);
      inputRef.current?.focus({preventScroll: true});
    }
  });
  let {x, y} = state.getThumbPosition(RING);
  return (
    <div className="den">
      <svg className="den-art" viewBox="-50 -50 100 100">
        <Chameleon hue={hue} looksAt={{x, y}} />
      </svg>
      <div className="ring" style={{background: HUE_GRADIENT}} />
      <svg ref={svg} className="den-art" viewBox="-50 -50 100 100">
        <g {...ringProps} className="ring-grip" data-focus-visible={isFocusVisible}>
          <circle r={RING} fill="none" stroke="transparent" strokeWidth={THICK + 4} />
          <circle cx={x} cy={y} r="7.4" className="ring-focus-outer" />
          <circle cx={x} cy={y} r="6.3" className="ring-focus-inner" />
          <circle cx={x} cy={y} r="5.2" className="ring-thumb" />
        </g>
      </svg>
    </div>
  );
}
