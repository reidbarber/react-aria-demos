import {useRef, type CSSProperties} from 'react';
import {mergeProps, useMove, usePress} from 'react-aria';
import type {SliderModel} from '../../shared/useSliderField';
import type {VariableFontModel} from './useVariableFont';

/** The poster: one letter, and a handle on each edge you can pull. */
export function LetterScene({model, isTyping}: {model: VariableFontModel; isTyping: boolean}) {
  let {char, shape, places, sliders, setAnchor} = model;
  let isDragging = Object.values(sliders).some(s => s.isDragging);
  let onDragChange = (dragging: boolean) => setAnchor(dragging ? places.left : null);
  let {pressProps} = usePress({preventFocusOnPress: true, onPress: () => model.letterRef.current?.focus({preventScroll: true})});
  return (
    <div className="letter" data-dragging={isDragging}>
      <svg {...pressProps} viewBox="0 0 100 100">
        <text
          fontSize={places.size}
          style={{
            transform: `translate(${places.x}px, ${places.baseline}px)`,
            fontVariationSettings: `'opsz' 144, 'wght' ${shape.weight}, 'wdth' ${shape.width}, 'slnt' ${-shape.slant}`
          }}>
          {char}
        </text>
        {isTyping && <rect className="caret" x={places.left} y={places.baseline + 3} width={Math.max(8, places.right - places.left)} height={2.4} />}
      </svg>
      <Handle slider={sliders.width} at={places.side} travel={places.travel.side} lean={shape.slant} name="side" onDragChange={onDragChange} />
      <Handle slider={sliders.weight} at={places.stem} travel={places.travel.stem} lean={shape.slant} name="stem" onDragChange={onDragChange} />
      <Handle slider={sliders.slant} at={places.top} travel={places.travel.top} lean={0} name="top" onDragChange={onDragChange} />
    </div>
  );
}

interface HandleProps {
  slider: SliderModel;
  at: {x: number; y: number};
  /** How far this edge moves between the slider's two ends. */
  travel: number;
  lean: number;
  name: string;
  onDragChange: (isDragging: boolean) => void;
}

/**
 * Another way to move a slider: by an edge of the letter. The slider's own thumb is behind the page,
 * on a track of a different length, so this turns the finger's distance into the edge's.
 */
function Handle({slider, at, travel, lean, name, onDragChange}: HandleProps) {
  let ref = useRef<HTMLDivElement>(null);
  let percent = useRef(0);
  let focus = () => slider.inputRef.current?.focus({preventScroll: true});
  let {moveProps} = useMove({
    onMoveStart() {
      percent.current = slider.percent;
      slider.state.setThumbDragging(0, true);
      onDragChange(true);
    },
    onMove({deltaX}) {
      percent.current += deltaX / ((travel / 100) * ref.current!.parentElement!.clientWidth);
      slider.state.setThumbPercent(0, Math.min(1, Math.max(0, percent.current)));
    },
    onMoveEnd() {
      slider.state.setThumbDragging(0, false);
      onDragChange(false);
      focus();
    }
  });
  let {pressProps} = usePress({preventFocusOnPress: true, shouldCancelOnPointerExit: true, onPress: focus});
  return (
    <div
      {...mergeProps(pressProps, moveProps)}
      ref={ref}
      className="handle"
      data-name={name}
      data-active={slider.isDragging}
      data-focus-visible={slider.isFocusVisible}
      style={{'--x': at.x, '--y': at.y, '--lean': `${lean}deg`} as CSSProperties}>
      <span className="pill" />
    </div>
  );
}
