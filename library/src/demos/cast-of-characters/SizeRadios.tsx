import {useRef} from 'react';
import {mergeProps, useFocusRing, useRadio, useRadioGroup, VisuallyHidden} from 'react-aria';
import type {RadioGroupState} from 'react-stately';
import type {Letter} from './sculptureGeometry';
import {sizes, type SizeSelectionModel} from './useSizeSelection';

export function SizeRadios({model}: {model: SizeSelectionModel}) {
  let {radioGroupProps, labelProps} = useRadioGroup({label: 'Size', orientation: 'vertical'}, model.state);
  return (
    <div {...mergeProps(radioGroupProps, model.focusProps)} ref={model.groupRef} className="sizes">
      <span {...labelProps} className="sizes-label">
        Size
      </span>
      <div className="sizes-options">
        {sizes.map(size => (
          <SizeRadio key={size.value} {...size} state={model.state} />
        ))}
      </div>
    </div>
  );
}

function SizeRadio({value, label, state}: {value: Letter; label: string; state: RadioGroupState}) {
  let ref = useRef<HTMLInputElement>(null);
  let {inputProps, labelProps, isSelected} = useRadio({value, children: label}, state, ref);
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <label {...labelProps}>
      <VisuallyHidden>
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className="dot" data-selected={isSelected} data-focus-visible={isFocusVisible} aria-hidden="true" />
      {label}
    </label>
  );
}
