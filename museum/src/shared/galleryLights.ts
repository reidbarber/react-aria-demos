import {createContext, useContext} from 'react';
import type {ToggleState} from 'react-stately';

const LightsContext = createContext<ToggleState | null>(null);

export const GalleryLights = LightsContext;

/** Whether the lights are on in the museum, and the state behind the switch that works them. */
export function useGalleryLights() {
  let lights = useContext(LightsContext);
  if (!lights) throw new Error('useGalleryLights needs to be inside GalleryLights');
  return lights;
}
