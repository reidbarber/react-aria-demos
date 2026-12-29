import type {CSSProperties} from 'react';
import {mergeProps} from 'react-aria';
import {Stage} from '../../shared/Stage';
import {ChameleonScene} from './ChameleonScene';
import {INNER_RADIUS, OUTER_RADIUS, HUE_GRADIENT, useHueWheel, type HueWheelModel} from './useHueWheel';
import './in-plain-sight.css';

export default function InPlainSightDemo({title}: {title: string}) {
  let model = useHueWheel();
  return (
    <div className="painted" style={{'--bg': model.color} as CSSProperties}>
      <Stage slug="in-plain-sight" title={title} hooks={['useColorWheel', 'useMove']} art={<ChameleonScene model={model} />}>
        <PlainWheel model={model} />
      </Stage>
    </div>
  );
}

/** An ordinary color wheel. */
function PlainWheel({model}: {model: HueWheelModel}) {
  let {wheel, inputRef, focusProps, isFocusVisible, name, color} = model;
  let {style, ...trackProps} = wheel.trackProps;
  return (
    <div className="plain-wheel">
      <span className="wheel-label">
        Color <output aria-hidden="true">{name}</output>
      </span>
      <div className="wheel">
        <div {...trackProps} className="wheel-track" style={{...style, background: HUE_GRADIENT, '--hole': `${(INNER_RADIUS / OUTER_RADIUS) * 100}%`} as CSSProperties} />
        <div {...wheel.thumbProps} className="wheel-thumb" data-focus-visible={isFocusVisible} style={{...wheel.thumbProps.style, background: color}}>
          <input {...mergeProps(wheel.inputProps, focusProps)} ref={inputRef} />
        </div>
      </div>
    </div>
  );
}
