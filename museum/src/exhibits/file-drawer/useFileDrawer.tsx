import {useState} from 'react';
import {Item, useTabListState} from 'react-stately';
import {prefersReducedMotion} from '../../gallery/prefersReducedMotion';
import {playFolderSlide} from '../../shared/foley';
import {folders, INITIAL_ARRANGEMENT, type Folder, type FolderId} from './folders';

/** Which folder is picked, and the order that's left them all standing in. */
export function useFileDrawer() {
  let state = useTabListState<Folder>({
    items: folders,
    children: folder => <Item textValue={folder.label}>{folder.label}</Item>,
    defaultSelectedKey: INITIAL_ARRANGEMENT.order[0],
    onSelectionChange: () => playFolderSlide()
  });
  let selected = state.selectedKey as FolderId;

  // The selected folder is always in front. The rest stay in whatever order they were left.
  let [arrangement, setArrangement] = useState(INITIAL_ARRANGEMENT);
  if (arrangement.order[0] !== selected) {
    let {order, arriving} = arrangement;
    arrangement = {
      order: [selected, ...order.filter(id => id !== selected)],
      arriving: prefersReducedMotion() ? {} : {...arriving, [selected]: order.indexOf(selected)}
    };
    setArrangement(arrangement);
  }

  return {
    state,
    selected,
    arrangement,
    onArrive: (id: FolderId) =>
      setArrangement(current => {
        if (!(id in current.arriving)) return current;
        let {[id]: _, ...rest} = current.arriving;
        return {order: current.order, arriving: rest};
      })
  };
}
