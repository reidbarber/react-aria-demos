/** How far into the woods you can go, from the start of the trail to the end. */
export const places = [
  {id: 'home', label: 'Home', name: 'home'},
  {id: 'forest', label: 'Forest', name: 'the forest'},
  {id: 'clearing', label: 'Clearing', name: 'the clearing'},
  {id: 'witch', label: 'Witch', name: 'the witch’s house'}
] as const;

export type Place = (typeof places)[number];

export interface Walk {
  /** Where Hansel and Gretel are. There are crumbs all the way back from here. */
  position: number;
  /** Where they just came from. */
  from: number;
  /** Counts the walks they've taken. */
  count: number;
}

/** They start out at the end of the trail, with every crumb still there. */
export const INITIAL_WALK: Walk = {position: places.length - 1, from: places.length - 1, count: 0};

/** In the drawing, places are evenly spaced, each above its own label. */
export const LEG = 51;
export const placeX = (index: number) => 63.5 + index * LEG;

/** Milliseconds to walk from one place to the next. */
export const LEG_TIME = 520;
