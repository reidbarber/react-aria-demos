import {useEffect, useRef, useState} from 'react';
import {useSliderField} from '../../shared/useSliderField';
import {fitLetter, isLetter, slant, weight, width} from './fitLetter';

/** The letter's whole state: three sliders and one character. */
export function useVariableFont() {
  let [char, setChar] = useState('R');
  let [anchor, setAnchor] = useState<number | null>(null);
  // Said aloud after a letter is typed somewhere other than the text field.
  let [announcement, setAnnouncement] = useState('');
  let letterRef = useRef<HTMLInputElement>(null);
  let sliders = {
    width: useSliderField({
      label: 'Width',
      ...width,
      step: 1,
      defaultValue: 100,
      format: {style: 'unit', unit: 'percent'}
    }),
    weight: useSliderField({label: 'Weight', ...weight, step: 10, defaultValue: 700, format: {useGrouping: false}}),
    slant: useSliderField({
      label: 'Slant',
      ...slant,
      step: 0.5,
      defaultValue: 0,
      format: {style: 'unit', unit: 'degree', unitDisplay: 'long'}
    })
  };
  let shape = {width: sliders.width.value, weight: sliders.weight.value, slant: sliders.slant.value};

  useTyping(next => {
    setChar(next);
    setAnnouncement(next);
  });

  let chooseChar = (next: string) => {
    setChar(next);
    setAnnouncement('');
  };

  return {char, setChar: chooseChar, setAnchor, announcement, letterRef, sliders, shape, places: fitLetter(char, shape, anchor)};
}
export type VariableFontModel = ReturnType<typeof useVariableFont>;

// Controls that use the typed characters themselves.
const TYPES_ITSELF = 'input:not([type=range], [type=checkbox], [type=radio]), textarea, select, [contenteditable]';

/** Any printable key changes the letter, unless something else is using that key. */
function useTyping(onType: (char: string) => void) {
  let latest = useRef(onType);
  useEffect(() => {
    latest.current = onType;
  });
  useEffect(() => {
    let onKeyDown = (e: KeyboardEvent) => {
      // By now focused controls have had their turn: this listens at the window, on the way up.
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !isLetter(e.key)) return;
      if ((e.target as Element).closest?.(TYPES_ITSELF)) return;
      latest.current(e.key);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
