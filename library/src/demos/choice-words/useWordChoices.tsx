import {useMemo, useRef} from 'react';
import {useFocusRing, useFocusVisible, useHover} from 'react-aria';
import {Item, useSelectState} from 'react-stately';
import type {Word} from './sentenceLayout';

export interface Option {
  id: string;
}

const choices = {
  home: {label: 'Kind of home', options: ['apartments', 'houses', 'studios', 'houseboats', 'mansions']},
  price: {label: 'Highest price', options: ['$1,000', '$1,500', '$2,000', '$3,000', '$1 million']},
  near: {label: 'Near', options: ['a park', 'the beach', 'good tacos', 'my mom', 'nowhere']}
};

export const sentence: Word[] = [
  {id: 'show', text: 'Show'},
  {id: 'me', text: 'me'},
  {id: 'home', text: choices.home.options},
  {id: 'under', text: 'under'},
  {id: 'price', text: choices.price.options},
  {id: 'by', text: 'near'},
  {id: 'near', text: choices.near.options},
  {id: 'stop', text: '.', isAttached: true}
];

/** One word you can choose. The page draws `index`, `isOpen` and focus from here. */
function useChoice({label, options}: {label: string; options: string[]}, start: number) {
  let items = useMemo(() => options.map(id => ({id})), [options]);
  let state = useSelectState<Option>({
    label,
    items,
    children: item => <Item>{item.id}</Item>,
    defaultSelectedKey: options[start]
  });
  let triggerRef = useRef<HTMLButtonElement>(null);
  let {isFocusVisible, focusProps} = useFocusRing();
  let {isFocusVisible: isKeyboard} = useFocusVisible();
  let {focusedKey} = state.selectionManager;
  let selected = options.indexOf(String(state.selectedKey));
  let focused = state.isOpen && focusedKey != null ? options.indexOf(String(focusedKey)) : -1;
  return {
    label,
    options,
    state,
    triggerRef,
    hover: useHover({}),
    isFocusVisible,
    focusProps,
    selected,
    focused,
    /** The one in line with the sentence. Arrow keys roll the words past; a pointer moves over them. */
    current: isKeyboard && focused >= 0 ? focused : selected
  };
}
export type Choice = ReturnType<typeof useChoice>;

/** The demo's whole state: three choices. */
export function useWordChoices() {
  return {
    home: useChoice(choices.home, 0),
    price: useChoice(choices.price, 2),
    near: useChoice(choices.near, 0)
  };
}
export type WordChoicesModel = ReturnType<typeof useWordChoices>;
