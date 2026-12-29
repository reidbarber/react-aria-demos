import {useRef} from 'react';
import {mergeProps, useFocusRing, useNumberFormatter, useSlider, useSliderThumb} from 'react-aria';
import {useSliderState} from 'react-stately';

interface SliderFieldOptions {
  label: string;
  minValue: number;
  maxValue: number;
  step: number;
  /** How far an arrow key goes, when that should be further than the smallest step of a drag. */
  keyboardStep?: number;
  defaultValue: number;
  format?: Intl.NumberFormatOptions;
}

/**
 * One slider's state and behavior. The art reads `state` and shows `isFocusVisible`;
 * <SliderField> renders the DOM.
 */
export function useSliderField({label, format, keyboardStep, ...options}: SliderFieldOptions) {
  let numberFormatter = useNumberFormatter(format);
  let sliderState = useSliderState({...options, label, numberFormatter});
  // The hooks read the arrow keys' step from here. Values still snap to the real one.
  let state = {...sliderState, step: keyboardStep ?? options.step};
  let trackRef = useRef<HTMLDivElement>(null);
  let inputRef = useRef<HTMLInputElement>(null);
  let {groupProps, trackProps, labelProps, outputProps} = useSlider({...options, label}, state, trackRef);
  let {thumbProps, inputProps, isDragging} = useSliderThumb({index: 0, trackRef, inputRef}, state);
  let {isFocusVisible, focusProps} = useFocusRing();
  return {
    label,
    state,
    value: state.values[0],
    percent: state.getThumbPercent(0),
    isDragging,
    isFocusVisible,
    trackRef,
    inputRef,
    dom: {groupProps, trackProps, labelProps, outputProps, thumbProps, inputProps: {...mergeProps(inputProps, focusProps), step: options.step}}
  };
}
export type SliderModel = ReturnType<typeof useSliderField>;
