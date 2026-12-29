import '@fontsource-variable/roboto-flex/full.css';
import {useState} from 'react';
import {Stage} from '../../shared/Stage';
import {LetterScene} from './LetterScene';
import {LetterControls} from './LetterControls';
import {useVariableFont} from './useVariableFont';
import './pull-your-weight.css';

export default function PullYourWeightDemo({title}: {title: string}) {
  let model = useVariableFont();
  let [isTyping, setTyping] = useState(false);
  return (
    <Stage slug="pull-your-weight" title={title} hooks={['useSlider', 'useTextField', 'useMove']} art={<LetterScene model={model} isTyping={isTyping} />}>
      <LetterControls model={model} onTypingChange={setTyping} />
    </Stage>
  );
}
