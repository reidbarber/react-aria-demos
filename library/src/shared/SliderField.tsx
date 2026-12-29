import type {CSSProperties} from 'react';
import {VisuallyHidden} from 'react-aria';
import type {SliderModel} from './useSliderField';

interface SliderFieldProps {
  slider: SliderModel;
  style?: CSSProperties;
}

export function SliderField({slider, style}: SliderFieldProps) {
  let {groupProps, trackProps, labelProps, outputProps, thumbProps, inputProps} = slider.dom;
  return (
    <div {...groupProps} className="slider" style={style}>
      <label {...labelProps}>{slider.label}</label>
      <output {...outputProps}>{slider.state.getThumbValueLabel(0)}</output>
      <div {...trackProps} ref={slider.trackRef} className="rail">
        <div className="fill" style={{width: `${slider.percent * 100}%`}} />
        <div {...thumbProps} className="knob" data-focus-visible={slider.isFocusVisible}>
          <VisuallyHidden>
            <input {...inputProps} ref={slider.inputRef} />
          </VisuallyHidden>
        </div>
      </div>
    </div>
  );
}
