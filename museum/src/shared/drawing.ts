import {useId} from 'react';

/** Every artifact is drawn in this space. The controls laid over a drawing are placed in the same units. */
export const VIEW_BOX = '10 -26 260 240';

/** Keeps the gradients and filters in one drawing apart from those in any other on the page. */
export function useSvgIds() {
  let id = useId();
  return {id, url: (name: string) => `url(#${id}${name})`};
}
