import {useDateFormatter} from 'react-aria';
import {getLocalTimeZone} from '@internationalized/date';
import {Calendar} from './Calendar';
import {Stage} from '../../shared/Stage';
import {MoonCalendarScene} from './MoonCalendarScene';
import {eveningOf, fullMoonName, litAt, phaseAt, phaseName} from './moonPhase';
import {useMoonCalendar} from './useMoonCalendar';
import './just-a-phase.css';

export default function JustAPhaseDemo({title}: {title: string}) {
  let model = useMoonCalendar();
  let {date, state, prevFocus, nextFocus, calendar} = model;
  let day = useDateFormatter({weekday: 'long', month: 'long', day: 'numeric'}).format(date.toDate(getLocalTimeZone()));
  let special = fullMoonName(date);
  let words = {name: phaseName(date), detail: special ? `${day} · ${special}` : `${day}, ${Math.round(litAt(phaseAt(eveningOf(date))) * 100)}% lit`};
  return (
    <Stage interactiveArt title={title} slug="just-a-phase" hooks={['useCalendar', 'useButton', 'useMove']} art={<MoonCalendarScene model={model} words={words} />}>
      <div className="night">
        <p className="night-words">
          <strong>{words.name}</strong>
          <span>{words.detail}</span>
        </p>
        <Calendar state={state} prevFocus={prevFocus} nextFocus={nextFocus} {...calendar} />
      </div>
    </Stage>
  );
}
