import {getWeeksInMonth, type CalendarDate} from '@internationalized/date';
import {useRef} from 'react';
import {mergeProps, useButton, useCalendarCell, useCalendarGrid, useFocusRing, useHover, useLocale, type AriaButtonProps, type CalendarAria, type FocusRingAria} from 'react-aria';
import type {CalendarState} from 'react-stately';
import {phaseName} from './moonPhase';
import './calendar.css';

interface CalendarProps extends CalendarAria {
  state: CalendarState;
  prevFocus: FocusRingAria;
  nextFocus: FocusRingAria;
}

/** One month, with buttons for the ones either side of it. */
export function Calendar({state, prevFocus, nextFocus, calendarProps, prevButtonProps, nextButtonProps, title}: CalendarProps) {
  return (
    <div {...calendarProps} className="calendar">
      <div className="calendar-header">
        <PageButton {...prevButtonProps} focus={prevFocus}>
          ←
        </PageButton>
        <span aria-hidden="true">{title}</span>
        <PageButton {...nextButtonProps} focus={nextFocus}>
          →
        </PageButton>
      </div>
      <CalendarGrid state={state} />
    </div>
  );
}

function PageButton({focus, ...props}: AriaButtonProps & {focus: FocusRingAria}) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps, isPressed} = useButton(props, ref);
  let {isHovered, hoverProps} = useHover({isDisabled: props.isDisabled});
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focus.focusProps)}
      ref={ref}
      className="calendar-page"
      data-hovered={isHovered}
      data-pressed={isPressed}
      data-focus-visible={focus.isFocusVisible}>
      {props.children}
    </button>
  );
}

function CalendarGrid({state}: {state: CalendarState}) {
  let {locale} = useLocale();
  let {gridProps, headerProps, weekDays} = useCalendarGrid({}, state);
  let weeks = getWeeksInMonth(state.visibleRange.start, locale);
  return (
    <table {...gridProps}>
      <thead {...headerProps}>
        <tr>
          {weekDays.map((day, i) => (
            <th key={i}>{day}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({length: weeks}, (_, week) => (
          <tr key={week}>
            {state.getDatesInWeek(week).map((date, i) => (date ? <Cell key={i} state={state} date={date} /> : <td key={i} />))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cell({state, date}: {state: CalendarState; date: CalendarDate}) {
  let ref = useRef<HTMLDivElement>(null);
  let {cellProps, buttonProps, isSelected, isOutsideVisibleRange, formattedDate} = useCalendarCell({date}, state, ref);
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <td {...cellProps}>
      <div
        {...mergeProps(buttonProps, focusProps)}
        ref={ref}
        aria-label={`${buttonProps['aria-label']}, ${phaseName(date)}`}
        hidden={isOutsideVisibleRange}
        className="calendar-cell"
        data-selected={isSelected}
        data-focus-visible={isFocusVisible}>
        {formattedDate}
      </div>
    </td>
  );
}
