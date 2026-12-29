import {useRef} from 'react';
import {useColorWheel, useFocusRing, useLocale} from 'react-aria';
import {useColorWheelState} from 'react-stately';

/** The size of the plain wheel, in pixels. The one on the page is as big as the page. */
export const OUTER_RADIUS = 110;
export const INNER_RADIUS = 78;

/** The demo's whole state: one color on a wheel. */
export function useHueWheel() {
  let {locale} = useLocale();
  let state = useColorWheelState({defaultValue: 'hsl(88, 80%, 68%)'});
  let inputRef = useRef<HTMLInputElement>(null);
  let {isFocusVisible, focusProps} = useFocusRing();
  let name = state.value.getHueName(locale);
  return {
    state,
    inputRef,
    isFocusVisible,
    focusProps,
    wheel: useColorWheel({'aria-label': 'Color', outerRadius: OUTER_RADIUS, innerRadius: INNER_RADIUS}, state, inputRef),
    hue: state.hue,
    color: colorAt(state.hue),
    name: name[0].toUpperCase() + name.slice(1)
  };
}
export type HueWheelModel = ReturnType<typeof useHueWheel>;

/** Any hue, vivid and light enough for dark ink, gently lifted around pure blue where HSL dips darker. */
export function colorAt(hue: number) {
  let h = ((hue % 360) + 360) % 360;
  let fromBlue = Math.min(Math.abs(h - 240), 360 - Math.abs(h - 240));
  let lightness = 68 + 6 * Math.exp(-((fromBlue / 48) ** 2));
  return `hsl(${h.toFixed(1)} 80% ${lightness.toFixed(1)}%)`;
}

/** The whole wheel. It starts at the right and goes clockwise, like the hook does. */
export const HUE_GRADIENT = `conic-gradient(from 90deg, ${Array.from({length: 13}, (_, i) => colorAt(i * 30)).join(', ')})`;
