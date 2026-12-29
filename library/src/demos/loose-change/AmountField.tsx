import {useRef, type SyntheticEvent} from 'react';
import {mergeProps, useButton, useFocusRing, useHover, type AriaButtonProps} from 'react-aria';
import type {CashAmountModel} from './useCashAmount';

/** An ordinary number field, for money. */
export function AmountField({model}: {model: CashAmountModel}) {
  let {field, focus, inputRef, setSelection} = model;
  let track = ({currentTarget: input}: SyntheticEvent<HTMLInputElement>) => setSelection([input.selectionStart!, input.selectionEnd!]);
  return (
    <div className="amount-field">
      <label {...field.labelProps}>Amount</label>
      <div {...field.groupProps} className="amount-group">
        <StepButton {...field.decrementButtonProps}>−</StepButton>
        <input
          {...mergeProps(field.inputProps, focus.focusProps, {
            onSelect: track,
            onFocus: track,
            onBlur: () => setSelection(null)
          })}
          ref={inputRef}
          data-focus-visible={focus.isFocusVisible}
        />
        <StepButton {...field.incrementButtonProps}>+</StepButton>
      </div>
    </div>
  );
}

function StepButton(props: AriaButtonProps) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps, isPressed} = useButton(props, ref);
  let {isHovered, hoverProps} = useHover({isDisabled: props.isDisabled});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      ref={ref}
      className="box"
      data-hovered={isHovered}
      data-pressed={isPressed}
      data-focus-visible={isFocusVisible}>
      {props.children}
    </button>
  );
}
