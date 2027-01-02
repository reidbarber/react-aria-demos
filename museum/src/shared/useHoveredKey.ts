import {useState} from 'react';
import type {Key} from 'react-stately';

/** A late hover end from one control mustn't clear the next control's highlight. */
export function useHoveredKey<K extends Key>() {
  let [hoveredKey, setHoveredKey] = useState<K | null>(null);
  let onHoverChange = (key: K) => (isHovered: boolean) => {
    setHoveredKey(current => (isHovered ? key : current === key ? null : current));
  };
  return {hoveredKey, onHoverChange, clearHover: () => setHoveredKey(null)};
}
