import {useRef, useState, type CSSProperties} from 'react';
import {mergeProps, useFocusRing, useHover, useMove, usePress, useRadio, useRadioGroup, useSlider, useSliderThumb, useToggleButton, VisuallyHidden} from 'react-aria';
import type {RadioGroupState, SliderState, ToggleState} from 'react-stately';
import {useHoveredKey} from '../../shared/useHoveredKey';
import {CarRadioArt} from './CarRadioArt';
import {KNOB, PRESET, presetX} from './layout';
import {stations, type Station, type StationId} from './stations';
import {useCarRadio} from './useCarRadio';

/** The working radio: the shared drawing, with real radio buttons laid over the presets. */
export default function CarRadio({isClosing}: {isClosing: boolean}) {
  let {presets, power, volume, station: currentStation, isOn} = useCarRadio(isClosing);
  let [pressedStation, setPressedStation] = useState<StationId | null>(null);
  let {hoveredKey: hoveredStation, onHoverChange: onStationHoverChange} = useHoveredKey<StationId>();
  let {hoveredKey: hoveredKnob, onHoverChange: onKnobHoverChange} = useHoveredKey<'power' | 'volume'>();
  let {radioGroupProps} = useRadioGroup({'aria-label': 'Station', orientation: 'horizontal'}, presets);

  return (
    <CarRadioArt
      station={currentStation}
      pressedStation={pressedStation}
      hoveredStation={hoveredStation}
      hoveredKnob={hoveredKnob}
      isOn={isOn}
      volume={volume.getThumbPercent(0)}>
      <PowerKnob state={power} onHoverChange={onKnobHoverChange('power')} />
      <div {...radioGroupProps}>
        {stations.map((station, index) => (
          <Preset
            key={station.id}
            station={station}
            index={index}
            state={presets}
            // Pushing the preset that's already in doesn't change the station, but it does switch the radio back on.
            onPress={() => station.id === currentStation && power.setSelected(true)}
            onPressChange={isPressed => setPressedStation(current => (isPressed ? station.id : current === station.id ? null : current))}
            onHoverChange={onStationHoverChange(station.id)}
          />
        ))}
      </div>
      <VolumeKnob state={volume} onHoverChange={onKnobHoverChange('volume')} />
    </CarRadioArt>
  );
}

interface PresetProps {
  station: Station;
  index: number;
  state: RadioGroupState;
  onPress: () => void;
  onPressChange: (isPressed: boolean) => void;
  onHoverChange: (isHovered: boolean) => void;
}

function Preset({station, index, state, onPress, onPressChange, onHoverChange}: PresetProps) {
  let ref = useRef<HTMLInputElement>(null);
  let {inputProps, labelProps} = useRadio({value: station.id, children: station.label, onPress, onPressChange}, state, ref);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <label
      {...mergeProps(labelProps, hoverProps)}
      className="artifact-control preset"
      style={{'--x': presetX(index), '--y': PRESET.top, '--width': PRESET.width, '--height': PRESET.height} as CSSProperties}
      data-focus-visible={isFocusVisible}>
      <VisuallyHidden>
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
        {station.label}
      </VisuallyHidden>
    </label>
  );
}

function PowerKnob({state, onHoverChange}: {state: ToggleState; onHoverChange: (isHovered: boolean) => void}) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useToggleButton({'aria-label': 'Power'}, state, ref);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      ref={ref}
      type="button"
      className="artifact-control radio-knob"
      style={{'--x': KNOB.power, '--y': KNOB.y, '--radius': KNOB.radius} as CSSProperties}
      data-focus-visible={isFocusVisible}
    />
  );
}

/** How far you drag to turn it all the way, in pixels. */
const FULL_TURN = 160;

/**
 * A slider you turn. Dragging right or up makes it louder, and so does pressing the right side of it,
 * for anyone who can't drag. The range input inside takes care of the keyboard and screen readers.
 */
function VolumeKnob({state, onHoverChange}: {state: SliderState; onHoverChange: (isHovered: boolean) => void}) {
  let ref = useRef<HTMLDivElement>(null);
  let inputRef = useRef<HTMLInputElement>(null);
  let {groupProps} = useSlider({'aria-label': 'Volume'}, state, ref);
  let {inputProps} = useSliderThumb({index: 0, trackRef: ref, inputRef}, state);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();
  // Where the pointer has turned it to, between the steps.
  let position = useRef(0);
  let travel = useRef(0);
  let hasMoved = useRef(false);

  let {moveProps} = useMove({
    onMoveStart() {
      position.current = state.getThumbPercent(0);
      travel.current = 0;
    },
    onMove({deltaX, deltaY}) {
      position.current = Math.min(Math.max(position.current + (deltaX - deltaY) / FULL_TURN, 0), 1);
      travel.current += Math.hypot(deltaX, deltaY);
      if (!hasMoved.current) {
        if (travel.current < 4) return;
        hasMoved.current = true;
        state.setThumbDragging(0, true);
      }
      state.setThumbPercent(0, position.current);
    },
    onMoveEnd() {
      if (hasMoved.current) state.setThumbDragging(0, false);
    }
  });
  let {pressProps} = usePress({
    onPressStart() {
      hasMoved.current = false;
      inputRef.current?.focus({preventScroll: true});
    },
    onPress({x, target}) {
      if (hasMoved.current) return;
      if (x > target.getBoundingClientRect().width / 2) state.incrementThumb(0, 0.1);
      else state.decrementThumb(0, 0.1);
    }
  });

  return (
    <div {...groupProps}>
      <div
        ref={ref}
        {...mergeProps(pressProps, moveProps, hoverProps)}
        className="artifact-control radio-knob volume-knob"
        style={{'--x': KNOB.volume, '--y': KNOB.y, '--radius': KNOB.radius} as CSSProperties}
        data-focus-visible={isFocusVisible}
      />
      <VisuallyHidden>
        <input {...mergeProps(inputProps, focusProps)} ref={inputRef} />
      </VisuallyHidden>
    </div>
  );
}
