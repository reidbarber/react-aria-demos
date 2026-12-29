import {Stage} from '../../shared/Stage';
import {PatchBay} from './PatchBay';
import {CableScene} from './CableScene';
import {usePatchBay} from './usePatchBay';
import './cord-progression.css';

export default function CordProgressionDemo({title}: {title: string}) {
  let model = usePatchBay();
  return (
    <Stage slug="cord-progression" title={title} hooks={['useDrag', 'useDrop', 'useButton', 'useMove']} art={<CableScene model={model} />}>
      <PatchBay model={model} />
    </Stage>
  );
}
