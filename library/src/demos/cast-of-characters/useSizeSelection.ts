import {useRef} from 'react';
import {useFocusRing} from 'react-aria';
import {useRadioGroupState} from 'react-stately';
import type {Letter} from './sculptureGeometry';

export const sizes: {value: Letter; label: string}[] = [
  {value: 'S', label: 'Small'},
  {value: 'M', label: 'Medium'},
  {value: 'L', label: 'Large'}
];

/** The only state in this demo: which size is selected, and whether to show focus. */
export function useSizeSelection() {
  let state = useRadioGroupState({defaultValue: 'S'});
  let {isFocusVisible, focusProps} = useFocusRing({within: true});
  let groupRef = useRef<HTMLDivElement>(null);
  return {
    state,
    letter: state.selectedValue as Letter,
    isFocusVisible,
    focusProps,
    groupRef,
    /** Pointer path: what a press on a radio does, for a press on the object. */
    select(letter: Letter) {
      state.setSelectedValue(letter);
      groupRef.current?.querySelector<HTMLInputElement>(`input[value=${letter}]`)?.focus({preventScroll: true});
    }
  };
}
export type SizeSelectionModel = ReturnType<typeof useSizeSelection>;
