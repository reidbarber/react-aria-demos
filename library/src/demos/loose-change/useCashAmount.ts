import {useRef, useState} from 'react';
import {useFocusRing, useLocale, useNumberField} from 'react-aria';
import {useNumberFieldState} from 'react-stately';

const MAX_AMOUNT = 999.99;

/** The demo's whole state: one amount of money. */
export function useCashAmount() {
  let {locale} = useLocale();
  let [value, setValue] = useState(36.41);
  let props = {
    label: 'Amount',
    minValue: 0,
    maxValue: MAX_AMOUNT,
    step: 0.25,
    commitBehavior: 'validate' as const,
    value,
    onChange: (next: number) => setValue(Number.isNaN(next) ? 0 : Math.min(MAX_AMOUNT, Math.max(0, next))),
    formatOptions: {style: 'currency', currency: 'USD'} as const
  };
  let state = useNumberFieldState({...props, locale});
  let inputRef = useRef<HTMLInputElement>(null);
  let {isFocusVisible, focusProps} = useFocusRing({isTextInput: true});
  // The part of the text that's selected, for the page to draw. Null when it isn't being edited.
  let [selection, setSelection] = useState<[number, number] | null>(null);
  let amount = Math.min(MAX_AMOUNT, Math.max(0, state.numberValue || 0));
  return {
    state,
    inputRef,
    field: useNumberField(props, state, inputRef),
    focus: {isFocusVisible, focusProps},
    selection,
    setSelection,
    /** In whole cents, and up to date while typing. */
    cents: Math.round(amount * 100),
    removeCents(cents: number) {
      state.setNumberValue((Math.round(amount * 100) - cents) / 100);
    }
  };
}
export type CashAmountModel = ReturnType<typeof useCashAmount>;
