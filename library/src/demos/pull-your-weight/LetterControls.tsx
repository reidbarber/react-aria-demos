import type {CSSProperties} from 'react';
import {mergeProps, useFocusRing, useTextField} from 'react-aria';
import {SliderField} from '../../shared/SliderField';
import {isLetter} from './fitLetter';
import type {VariableFontModel} from './useVariableFont';

/** Where a control lies over the poster, in hundredths of it. */
const over = (left: number, top: number, width: number, height: number) =>
  ({'--x': left, '--y': top, '--w': width, '--h': height}) as CSSProperties;
const overHandle = ({x, y}: {x: number; y: number}) => over(x - 6, y - 6, 12, 12);

/** Three sliders and a one-character text field. */
export function LetterControls({model, onTypingChange}: {model: VariableFontModel; onTypingChange: (isTyping: boolean) => void}) {
  let {sliders, places} = model;
  return (
    <>
      <SliderField slider={sliders.width} style={overHandle(places.side)} />
      <SliderField slider={sliders.weight} style={overHandle(places.stem)} />
      <SliderField slider={sliders.slant} style={overHandle(places.top)} />
      <LetterField model={model} onTypingChange={onTypingChange} />
      <p role="status" className="visually-hidden">
        {model.announcement}
      </p>
    </>
  );
}

/** The way to change the letter by touch, by voice, or with a screen reader's typing keys. */
function LetterField({model, onTypingChange}: {model: VariableFontModel; onTypingChange: (isTyping: boolean) => void}) {
  let {char, setChar, letterRef, places} = model;
  let {labelProps, inputProps} = useTextField(
    {
      label: 'Letter',
      value: char,
      autoComplete: 'off',
      autoCorrect: 'off',
      spellCheck: 'false',
      onChange(value) {
        // Always one character: whichever was just typed next to the old one.
        let typed = [...value].filter(isLetter);
        let next = typed.length > 1 && typed[0] !== char ? typed[0] : typed.at(-1);
        if (next) setChar(next);
      },
      onFocus: () => letterRef.current?.select(),
      onFocusChange: onTypingChange
    },
    letterRef
  );
  let {isFocusVisible, focusProps} = useFocusRing({isTextInput: true});
  return (
    <div className="letter-field" style={over(places.left, places.baseline - 24, Math.max(12, places.right - places.left), 24)}>
      <label {...labelProps}>Letter</label>
      <input {...mergeProps(inputProps, focusProps)} ref={letterRef} data-focus-visible={isFocusVisible} />
    </div>
  );
}
