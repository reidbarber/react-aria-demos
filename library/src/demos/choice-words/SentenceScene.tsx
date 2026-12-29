import type {CSSProperties, Ref} from 'react';
import {sentence, type Choice, type WordChoicesModel} from './useWordChoices';
import type {WordPosition, SentenceLayout} from './sentenceLayout';

interface SentenceSceneProps {
  ref: Ref<HTMLDivElement>;
  model: WordChoicesModel;
  layout: SentenceLayout;
  open: string | null;
}

const at = ({x, y, width, scale}: WordPosition) => ({width, scale, translate: `${x}px ${y}px`});

/** The sentence, as big as the page. */
export function SentenceScene({ref, model, layout, open}: SentenceSceneProps) {
  return (
    <div className="sentence" ref={ref} data-open={open != null} style={{fontSize: layout.size, '--row': `${layout.row}px`} as CSSProperties}>
      {sentence.map(({id, text}) => {
        let style = at(layout.places[id]);
        return typeof text === 'string' ? (
          <span key={id} className="word" style={style}>
            {text}
          </span>
        ) : (
          <Reel key={id} choice={model[id as keyof WordChoicesModel]} style={style} />
        );
      })}
    </div>
  );
}

/** All of a choice's words, one above another, seen through a slot in the sentence. */
function Reel({choice, style}: {choice: Choice; style: CSSProperties}) {
  let {state, options, current, focused, isFocusVisible} = choice;
  return (
    <span
      className="slot"
      style={style}
      data-open={state.isOpen}
      data-hovered={choice.hover.isHovered}
      data-focus-visible={isFocusVisible}>
      <span className="window">
        <span className="reel" style={{translate: `0 calc(${-current} * var(--row))`}}>
          {options.map((option, i) => (
            <span key={option} className="option" data-focused={i === focused}>
              {option}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
