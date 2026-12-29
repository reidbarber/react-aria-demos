import {useLayoutEffect, useRef, useState} from 'react';
import {Stage} from '../../shared/Stage';
import {fitOpenMenu, layoutSentence} from './sentenceLayout';
import {sentence, useWordChoices} from './useWordChoices';
import {WordSelects} from './WordSelects';
import {SentenceScene} from './SentenceScene';
import './choice-words.css';

export default function ChoiceWordsDemo({title}: {title: string}) {
  let model = useWordChoices();
  let sceneRef = useRef<HTMLDivElement>(null);
  let [[width, height], setSize] = useState([innerWidth, innerHeight]);
  useLayoutEffect(() => {
    let observer = new ResizeObserver(() => setSize([sceneRef.current!.clientWidth, sceneRef.current!.clientHeight]));
    observer.observe(sceneRef.current!);
    return () => observer.disconnect();
  }, []);

  let choices = Object.entries(model);
  let selectedIndexes = Object.fromEntries(choices.map(([id, choice]) => [id, choice.selected]));
  let [openChoiceId, choice] = choices.find(([, choice]) => choice.state.isOpen) ?? [null, null];
  let layout = layoutSentence(sentence, selectedIndexes, openChoiceId, width, height);
  if (openChoiceId && choice) layout = fitOpenMenu(layout, openChoiceId, choice.current, choice.options.length, height);

  return (
    <Stage title={title} slug="choice-words" hooks={['useSelect', 'useListBox', 'usePopover', 'useButton']} art={<SentenceScene ref={sceneRef} model={model} layout={layout} open={openChoiceId} />}>
      <WordSelects model={model} layout={layout} />
    </Stage>
  );
}
