import {useMemo, useState} from 'react';
import {useTreeState, type Key} from 'react-stately';
import {playBranchRustle} from '../../shared/foley';
import {boughs, INITIALLY_EXPANDED} from './branches';
import {BranchCollection} from './BranchCollection';

/** Which branches have grown. Folding one away keeps track of the ones growing from it. */
export function useBonsai() {
  let [expandedKeys, setExpandedKeys] = useState<Set<Key>>(() => new Set(INITIALLY_EXPANDED));
  let collection = useMemo(() => new BranchCollection(boughs, expandedKeys), [expandedKeys]);
  return useTreeState({
    collection,
    expandedKeys,
    onExpandedChange: keys => {
      playBranchRustle();
      setExpandedKeys(keys);
    },
    selectionMode: 'none'
  });
}
