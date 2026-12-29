import {useCallback, useEffect, useRef} from 'react';
import {SpringValue} from '../shared/SpringValue';
import {prefersReducedMotion} from '../shared/prefersReducedMotion';

/** In degrees. Any further back, and it's touching what's behind it. */
const FURTHEST_BACK = -9.5;

/**
 * Something hanging by strings, swinging toward you and away. Each push sets it off, and `--sway` on
 * the element is its angle, positive toward you.
 */
export function usePlaqueSway<T extends HTMLElement>() {
  let ref = useRef<T>(null);
  let angle = useRef(new SpringValue());
  let frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  let push = useCallback(() => {
    if (prefersReducedMotion()) return;
    let a = angle.current;
    // Along with the way it's already going, so that it never stops short.
    a.velocity = a.velocity < 0 ? Math.max(a.velocity - 60, -140) : Math.min(a.velocity + 105, 140);
    let last = performance.now();
    let step = (now: number) => {
      a.step(0, Math.min(Math.max(now - last, 1) / 1000, 1 / 20), 34, 1.7);
      last = now;
      if (a.value < FURTHEST_BACK) {
        a.value = FURTHEST_BACK;
        a.velocity = Math.abs(a.velocity) * 0.4;
      }
      let isStill = Math.abs(a.value) < 0.1 && Math.abs(a.velocity) < 0.8;
      if (isStill) a.jump(0);
      ref.current!.style.setProperty('--sway', `${a.value.toFixed(3)}deg`);
      frame.current = isStill ? 0 : requestAnimationFrame(step);
    };
    if (!frame.current) frame.current = requestAnimationFrame(step);
  }, []);
  return {ref, push};
}
