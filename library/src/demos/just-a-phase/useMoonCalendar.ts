import {createCalendar, getLocalTimeZone, today, type CalendarDate} from '@internationalized/date';
import {useState} from 'react';
import {useCalendar, useFocusRing, useLocale} from 'react-aria';
import {useCalendarState} from 'react-stately';

/** The demo's whole state: one date in a calendar. */
export function useMoonCalendar() {
  let {locale} = useLocale();
  let [now] = useState(() => today(getLocalTimeZone()));
  let [date, setDate] = useState(() => now);
  // Moving to a date is enough to choose it, so that the arrow keys turn the moon.
  let props = {'aria-label': 'Night', value: date, onChange: setDate, focusedValue: date, onFocusChange: setDate};
  let state = useCalendarState<CalendarDate>({...props, locale, createCalendar});
  let prevFocus = useFocusRing();
  let nextFocus = useFocusRing();
  return {
    now,
    date,
    state,
    prevFocus,
    nextFocus,
    calendar: useCalendar(props, state),
    /** From the page: choose a date without moving focus away from the moon. */
    goTo(date: CalendarDate) {
      setDate(date);
    }
  };
}
export type MoonCalendarModel = ReturnType<typeof useMoonCalendar>;
