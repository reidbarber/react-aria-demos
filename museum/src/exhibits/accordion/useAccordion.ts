import {useEffect, useRef} from 'react';
import {useDisclosureGroupState} from 'react-stately';
import {folds} from './folds';
import {Reeds} from './Reeds';

function createReeds() {
  if (typeof AudioContext === 'undefined') return null;
  try {
    return new Reeds();
  } catch {
    return null;
  }
}

/** Which fold is open, if any. Air has to come from somewhere, so opening one squeezes the others shut. */
export function useAccordion() {
  let reeds = useRef<Reeds | null>(null);
  let groupState = useDisclosureGroupState({
    onExpandedChange(keys) {
      // Browsers only allow sound after a press, so there are no reeds until the first one.
      reeds.current ??= createReeds();
      let opened = folds.find(fold => keys.has(fold.id));
      if (opened) reeds.current?.pull(opened.id);
      else reeds.current?.squeeze();
    }
  });

  useEffect(
    () => () => {
      reeds.current?.close();
      reeds.current = null;
    },
    []
  );

  let openFold = folds.find(fold => groupState.expandedKeys.has(fold.id))?.id ?? null;
  return {groupState, openFold};
}
