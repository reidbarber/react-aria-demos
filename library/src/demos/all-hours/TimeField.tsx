import {useRef} from 'react';
import {mergeProps, useDateSegment, useFocus, useFocusRing} from 'react-aria';
import type {DateSegment} from 'react-stately';
import type {TimeOfDayModel} from './useTimeOfDay';

/** An ordinary time field. */
export function TimeField({model}: {model: TimeOfDayModel}) {
  let {state, ref, news, field} = model;
  return (
    <div className="time">
      <span {...field.labelProps} className="time-label">
        Time
      </span>
      <div {...field.fieldProps} ref={ref} className="box time-line">
        {state.segments.map((segment, i) => (
          <Segment key={i} segment={segment} model={model} />
        ))}
      </div>
      <p {...field.descriptionProps} className="visually-hidden">
        {news}
      </p>
    </div>
  );
}

function Segment({segment, model}: {segment: DateSegment; model: TimeOfDayModel}) {
  let ref = useRef<HTMLDivElement>(null);
  let {segmentProps} = useDateSegment(segment, model.state, ref);
  let {isFocusVisible, focusProps} = useFocusRing({isTextInput: true});
  let {focusProps: trackProps} = useFocus({onFocusChange: isFocused => model.setFocused(isFocused ? segment.type : null)});
  return (
    <div {...mergeProps(segmentProps, focusProps, trackProps)} ref={ref} className="segment" data-type={segment.type} data-focus-visible={isFocusVisible}>
      {segment.text}
    </div>
  );
}
