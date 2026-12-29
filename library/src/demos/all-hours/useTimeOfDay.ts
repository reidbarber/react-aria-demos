import {Time} from '@internationalized/date';
import {useRef, useState} from 'react';
import {useLocale, useTimeField} from 'react-aria';
import {useTimeFieldState} from 'react-stately';
import {newsAt} from './dayCycle';

/** The demo's whole state: one time of day. */
export function useTimeOfDay() {
  let {locale} = useLocale();
  let [time, setTime] = useState<Time | null>(() => new Time(3));
  // While a part of it is missing, the street stays at the last time it had.
  let [hour, setHour] = useState(3);
  let change = (time: Time | null) => {
    setTime(time);
    if (time) setHour(time.hour + time.minute / 60);
  };
  let [focused, setFocused] = useState<string | null>(null);
  let ref = useRef<HTMLDivElement>(null);
  let news = newsAt(hour);
  let props = {label: 'Time', description: news, value: time, onChange: change};
  let state = useTimeFieldState<Time>({...props, locale});
  return {
    state,
    ref,
    hour,
    news,
    field: useTimeField(props, state, ref),
    /** The part of the time that's being edited. */
    focused,
    setFocused,
    goTo(hour: number) {
      let minutes = ((Math.round(hour * 60) % 1440) + 1440) % 1440;
      change(new Time(Math.floor(minutes / 60), minutes % 60));
    },
    /** From the page: edit a part of the time. */
    focus: (type: string) => ref.current!.querySelector<HTMLElement>(`[data-type="${type}"]`)!.focus({preventScroll: true})
  };
}
export type TimeOfDayModel = ReturnType<typeof useTimeOfDay>;
