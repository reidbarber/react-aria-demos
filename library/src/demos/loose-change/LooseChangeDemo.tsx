import {Stage} from '../../shared/Stage';
import {AmountField} from './AmountField';
import {CashScene} from './CashScene';
import {useCashAmount} from './useCashAmount';
import './loose-change.css';

export default function LooseChangeDemo({title}: {title: string}) {
  let model = useCashAmount();
  return (
    <Stage interactiveArt title={title} slug="loose-change" hooks={['useNumberField', 'useButton']} art={<CashScene model={model} />}>
      <AmountField model={model} />
    </Stage>
  );
}
