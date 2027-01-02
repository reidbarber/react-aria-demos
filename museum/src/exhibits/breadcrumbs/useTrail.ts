import {useState} from 'react';
import {playTrailStep} from '../../shared/foley';
import {INITIAL_WALK, places} from './places';

export function useTrail() {
  let [walk, setWalk] = useState(INITIAL_WALK);
  let {position, from, count} = walk;
  let {name} = places[position];
  return {
    walk,
    /** The trail so far. */
    crumbs: places.slice(0, position + 1),
    /** The next place, if there is one. */
    next: position + 1 < places.length ? position + 1 : null,
    /** For screen readers. Everyone else can see what the bird did. */
    message: count === 0 ? '' : position < from ? `Back to ${name}. A bird ate the crumbs you left behind.` : `On to ${name}, dropping crumbs along the way.`,
    goTo: (index: number) => {
      if (index === position) return;
      playTrailStep(index < position);
      setWalk(current => (current.position === index ? current : {position: index, from: current.position, count: current.count + 1}));
    }
  };
}
