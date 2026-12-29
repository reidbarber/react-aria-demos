import {getLocalTimeZone, getWeeksInMonth, type CalendarDate} from '@internationalized/date';
import {memo, useEffect, useId, useRef, useState, type CSSProperties, type RefObject} from 'react';
import {mergeProps, useDateFormatter, useFocusRing, useFocusVisible, useHover, useLocale, useMove} from 'react-aria';
import {SpringValue} from '../../shared/SpringValue';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {random} from '../../shared/random';
import {eveningOf, litAt, litPath, LUNATION, phaseAt} from './moonPhase';
import {MoonSurface} from '../../shared/MoonSurface';
import type {MoonCalendarModel} from './useMoonCalendar';

const DAY = 86_400_000;

/** Lights a moon as it is on a night, which can be partway through one. */
function light(sky: HTMLDivElement, moon: SVGSVGElement, night: number) {
  let phase = phaseAt(night * DAY);
  let lit = litAt(phase).toFixed(3);
  moon.querySelectorAll('.moon-lit').forEach(path => path.setAttribute('d', litPath(phase)));
  moon.style.setProperty('--sun', Math.sin((phase * Math.PI) / 180).toFixed(3));
  moon.style.setProperty('--lit', lit);
  sky.style.setProperty('--lit', lit);
}

interface MoonCalendarSceneProps {
  model: MoonCalendarModel;
  words: {name: string; detail: string};
}

/** One night's moon, and the month it's in. */
export function MoonCalendarScene({model, words}: MoonCalendarSceneProps) {
  let sky = useRef<HTMLDivElement>(null);
  let [initialLit] = useState(() => litAt(phaseAt(eveningOf(model.date))).toFixed(3));
  return (
    <div ref={sky} className="sky" style={{'--lit': initialLit} as CSSProperties}>
      <MoonStars />
      <BigMoon model={model} words={words} sky={sky} />
      <div className="night" aria-hidden="true">
        <p className="night-words">
          <strong>{words.name}</strong>
          <span>{words.detail}</span>
        </p>
        <Month model={model} />
      </div>
    </div>
  );
}

const STARS = Array.from({length: 56}, (_, i) => ({
  left: `${random(i + 11) * 100}%`,
  top: `${random(i + 83) * 100}%`,
  width: `${1.5 + random(i + 157) * 2.4}px`,
  animationDelay: `${-random(i + 229) * 6}s`
}));

const MoonStars = memo(function MoonStars() {
  return (
    <div className="moon-stars" aria-hidden="true">
      {STARS.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
});

/** Turns through every night on the way to the chosen one. Pulling the shadow across it goes there by hand. */
function BigMoon({model, words, sky}: {model: MoonCalendarModel; words: {name: string; detail: string}; sky: RefObject<HTMLDivElement | null>}) {
  let {date, goTo} = model;
  let ref = useRef<SVGSVGElement>(null);
  let goal = eveningOf(date) / DAY;
  let [night] = useState(() => new SpringValue(goal));
  let [isHeld, setHeld] = useState(false);
  let drag = useRef({days: 0, from: date});
  let id = useId();
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();

  useEffect(() => {
    let frame = 0;
    let last = 0;
    // From far away, start a whole number of moons closer: it looks the same, and it's a shorter trip.
    let far = Math.trunc((goal - night.value) / LUNATION);
    if (Math.abs(far) > 1) night.jump(night.value + (far - Math.sign(far)) * LUNATION);
    let step = (now: number) => {
      let dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 20);
      last = now;
      if (prefersReducedMotion()) night.jump(goal);
      let isMoving = night.step(goal, dt, 70);
      light(sky.current!, ref.current!, night.value);
      frame = isMoving ? requestAnimationFrame(step) : 0;
    };
    // While it's held, the finger draws it.
    if (!isHeld) frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [goal, isHeld, night, sky]);

  let {moveProps} = useMove({
    onMoveStart({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current = {days: 0, from: date};
      setHeld(true);
    },
    onMove({pointerType, deltaX, deltaY, shiftKey}) {
      if (pointerType === 'keyboard') {
        let dir = deltaX !== 0 ? deltaX : -deltaY;
        goTo(date.add({days: dir * (shiftKey ? 7 : 1)}));
        return;
      }
      let d = drag.current;
      // The shadow crosses the moon once from new to full. It goes from right to left.
      d.days -= (deltaX / ref.current!.clientWidth) * (LUNATION / 2);
      night.jump(eveningOf(d.from) / DAY + d.days);
      light(sky.current!, ref.current!, night.value);
      goTo(d.from.add({days: Math.round(d.days)}));
    },
    onMoveEnd({pointerType}) {
      if (pointerType !== 'keyboard') setHeld(false);
    }
  });
  let haloId = useId();
  let [initial] = useState(() => {
    let phase = phaseAt(goal * DAY);
    return {
      path: litPath(phase),
      vars: {'--sun': Math.sin((phase * Math.PI) / 180).toFixed(3), '--lit': litAt(phase).toFixed(3)} as CSSProperties
    };
  });
  return (
    <div
      {...mergeProps(moveProps, hoverProps, focusProps)}
      tabIndex={0}
      role="application"
      aria-roledescription="moon"
      aria-label={`Moon, ${words.name}, ${words.detail}`}
      className="big-moon"
      data-hovered={isHovered}
      data-dragging={isHeld}
      data-focus-visible={isFocusVisible}>
      <svg ref={ref} viewBox="-1 -1 2 2" style={initial.vars} aria-hidden="true">
        <defs>
          <radialGradient id={haloId}>
            <stop offset="68%" stopColor="var(--cream)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--cream)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="1.42" fill={`url(#${haloId})`} className="moon-halo" />
        <clipPath id={id}>
          <path className="moon-lit" d={initial.path} />
        </clipPath>
        <circle r="1" className="moon-dark" />
        <MoonSurface isLit={false} />
        <path className="moon-lit" d={initial.path} />
        <g clipPath={`url(#${id})`}>
          <MoonSurface isLit />
        </g>
      </svg>
    </div>
  );
}

/** The calendar, with a moon for each night. */
function Month({model: {state, now, date, prevFocus, nextFocus}}: {model: MoonCalendarModel}) {
  let {locale} = useLocale();
  let {isFocusVisible} = useFocusVisible();
  let title = useDateFormatter({month: 'long', year: 'numeric'});
  let letter = useDateFormatter({weekday: 'narrow'});
  let zone = getLocalTimeZone();
  let {start} = state.visibleRange;
  let weeks = Array.from({length: getWeeksInMonth(start, locale)}, (_, week) => state.getDatesInWeek(week));
  return (
    <div>
      <div className="month-header">
        <span data-focus-visible={prevFocus.isFocusVisible}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M15 10H5M9.5 5.5 5 10l4.5 4.5" />
          </svg>
        </span>
        {title.format(start.toDate(zone))}
        <span data-focus-visible={nextFocus.isFocusVisible}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 10h10M10.5 5.5 15 10l-4.5 4.5" />
          </svg>
        </span>
      </div>
      <div className="month-days">
        {(weeks[1] as CalendarDate[]).map(day => (
          <span key={day.day}>{letter.format(day.toDate(zone))}</span>
        ))}
      </div>
      <div className="month-nights">
        {weeks.flat().map((night, i) =>
          night && night.month === start.month ? (
            <span
              key={i}
              className="small-moon"
              data-selected={night.compare(date) === 0}
              data-today={night.compare(now) === 0}
              data-focus-visible={state.isFocused && isFocusVisible && night.compare(date) === 0}>
              <svg viewBox="-1 -1 2 2">
                <circle r="1" className="moon-dark" />
                <path d={litPath(phaseAt(eveningOf(night)))} className="moon-lit" />
              </svg>
              {night.day}
            </span>
          ) : (
            <span key={i} />
          )
        )}
      </div>
    </div>
  );
}
