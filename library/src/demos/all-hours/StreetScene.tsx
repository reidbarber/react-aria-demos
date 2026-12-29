import {memo, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {mergeProps, useFocusRing, useMove, usePress} from 'react-aria';
import type {DateSegment} from 'react-stately';
import {SpringValue} from '../../shared/SpringValue';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {random} from '../../shared/random';
import {MoonSurface} from '../../shared/MoonSurface';
import {daylightAt, HOUR_WIDTH, mix, moonAt, skyAt, sunAt, zenithAt} from './dayCycle';
import {Street} from './Street';
import type {TimeOfDayModel} from './useTimeOfDay';

/** A street, at the time on the road. Pull the sun or the moon along, or anything else, to change it. */
export function StreetScene({model}: {model: TimeOfDayModel}) {
  let {state, hour, news, focused, focus, goTo} = model;
  let drag = useRef(0);
  let sky = useRef<HTMLDivElement>(null);
  let {now, hold, release} = useClock(hour);
  let {isFocusVisible, focusProps} = useFocusRing();
  let {moveProps} = useMove({
    onMoveStart({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current = now;
    },
    onMove({pointerType, deltaX, deltaY, shiftKey}) {
      if (pointerType === 'keyboard') {
        let dir = deltaX !== 0 ? deltaX : -deltaY;
        goTo(hour + dir * (shiftKey ? 1 : 0.25));
        return;
      }
      // The sun stays under the finger.
      drag.current += deltaX / sky.current!.clientWidth / HOUR_WIDTH;
      hold(drag.current);
      goTo(drag.current);
    },
    onMoveEnd({pointerType}) {
      if (pointerType !== 'keyboard') release();
    }
  });
  let light = daylightAt(now);
  let timeLabel = state.segments.map(segment => segment.text).join('');
  return (
    <div className="scene">
      <div
        {...mergeProps(moveProps, focusProps)}
        ref={sky}
        tabIndex={0}
        role="application"
        aria-roledescription="sky"
        aria-label={`Sky, ${timeLabel}, ${news}`}
        className="sky"
        data-focus-visible={isFocusVisible}
        style={{background: `linear-gradient(to bottom, ${zenithAt(now)}, ${skyAt(now)} 78%)`}}>
        <Stars opacity={1 - light} />
        <Riser at={sunAt(now)}>
          <circle r="1" fill={mix('#ff6b3d', '#ffd23f', Math.min(1, (sunAt(now)?.y ?? 0) * 2))} />
        </Riser>
        <Riser at={moonAt(now)}>
          <FullMoon />
        </Riser>
        <Clouds hour={now} light={light} />
        <Street hour={now} light={light} />
      </div>
      <div className="road" aria-hidden="true" style={{background: mix('#1c1230', '#4b4358', light)}}>
        <div className="time-line">
          {state.segments.map((segment, i) => (
            <RoadSegment
              key={i}
              segment={segment}
              isFocused={segment.type === focused}
              onPress={() => {
                if (segment.type === 'dayPeriod') goTo(hour + 12);
                focus(segment.type);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function RoadSegment({segment, isFocused, onPress}: {segment: DateSegment; isFocused: boolean; onPress: () => void}) {
  let {pressProps} = usePress({isDisabled: !segment.isEditable, preventFocusOnPress: true, onPress});
  return (
    <span {...pressProps} className="segment" data-type={segment.type} data-focused={isFocused}>
      {segment.text}
    </span>
  );
}

/** The time it looks like. It runs through every hour on the way to the chosen one, whichever way around is shorter. */
function useClock(hour: number) {
  let [clock] = useState(() => new SpringValue(hour));
  let [now, setNow] = useState(hour);
  let isHeld = useRef(false);

  useEffect(() => {
    if (isHeld.current) return;
    let frame = 0;
    let last = 0;
    let goal = clock.value + ((((hour - clock.value) % 24) + 36) % 24) - 12;
    let step = (time: number) => {
      if (isHeld.current) return;
      let dt = Math.min(last ? (time - last) / 1000 : 1 / 60, 1 / 20);
      last = time;
      if (prefersReducedMotion()) clock.jump(goal);
      // A quarter of a minute away is close enough. Creeping up on it would keep the lights waiting.
      let isMoving = clock.step(goal, dt, 30) && (Math.abs(goal - clock.value) > 0.004 || Math.abs(clock.velocity) > 0.1);
      if (!isMoving) clock.jump(hour);
      setNow(clock.value);
      frame = isMoving ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [clock, hour]);

  return {
    now: ((now % 24) + 24) % 24,
    hold(at: number) {
      isHeld.current = true;
      clock.jump(at);
      setNow(at);
    },
    release() {
      isHeld.current = false;
    }
  };
}

/** The sun or the moon. */
function Riser({at, children}: {at: {x: number; y: number} | null; children: ReactNode}) {
  if (!at) return null;
  return (
    <svg className="riser" aria-hidden="true" viewBox="-1 -1 2 2" style={{left: `${at.x * 100}%`, top: `${74 - at.y * 60}%`}}>
      {children}
    </svg>
  );
}

const FullMoon = memo(function FullMoon() {
  return (
    <g style={{'--sun': 0} as CSSProperties}>
      <circle r="1" fill="var(--cream)" />
      <MoonSurface isLit />
    </g>
  );
});

const STARS = Array.from({length: 60}, (_, i) => ({left: `${random(i + 1) * 100}%`, top: `${random(i + 71) * 72}%`, width: `${1.5 + random(i + 141) * 2.5}px`, animationDelay: `${-random(i + 211) * 6}s`}));

const Stars = memo(function Stars({opacity}: {opacity: number}) {
  return (
    <div className="stars" aria-hidden="true" style={{opacity}}>
      {STARS.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
});

/** [where it starts, how high, how big] */
const CLOUDS = [[0.08, 16, 1], [0.42, 7, 0.7], [0.74, 24, 1.25], [0.95, 11, 0.8]];

function Clouds({hour, light}: {hour: number; light: number}) {
  let color = mix(skyAt(hour), '#ffffff', 0.18 + 0.55 * light);
  return CLOUDS.map(([start, top, size], i) => (
    <svg key={i} aria-hidden="true" viewBox="0 -6 120 46" fill={color} style={{left: `${((start + hour * 0.045 * size) % 1.3) * 100 - 15}%`, top: `${top}%`, width: `${22 * size}svh`}}>
      <path d="M18 40a16 16 0 0 1 2-32 24 24 0 0 1 42-4 18 18 0 0 1 28 10 13 13 0 0 1 12 26z" />
    </svg>
  ));
}
