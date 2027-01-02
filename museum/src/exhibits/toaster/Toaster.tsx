import {useCallback, useRef, useState} from 'react';
import {mergeProps, useButton, useFocusRing, useHover} from 'react-aria';
import {ToasterArt, type LeavingSlice, type SliceView} from './ToasterArt';
import {ToastRegion} from './ToastRegion';
import type {SlotIndex, ToasterSlots} from './toasts';
import {useToaster} from './useToaster';

/** The working toaster: the shared drawing, with the real toasts and lever laid over it. */
export default function Toaster() {
  let {toastState, slots, toastingSlot, makeToast} = useToaster();
  let {leaving, servings, onLeft} = useLeavingSlices(slots);
  let [highlightedToast, setHighlightedToast] = useState<string | null>(null);
  let onHighlight = useCallback(
    (key: string, isHighlighted: boolean) => setHighlightedToast(current => (isHighlighted ? key : current === key ? null : current)),
    []
  );

  let leverRef = useRef<HTMLButtonElement>(null);
  let {buttonProps, isPressed} = useButton({'aria-label': 'Push toaster lever', onPress: makeToast}, leverRef);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  let isLeverDown = isPressed || toastingSlot !== null;
  // Bread goes down with the lever, before it's let go. If both slices are toasts, one has to be
  // dismissed first.
  let loadedSlot = toastingSlot ?? (isPressed ? slots.indexOf(null) : null);

  let getSlice = (slot: SlotIndex): SliceView => {
    let toast = slots[slot];
    let serving = servings[slot];
    if (toast) return {position: 'popped', message: toast.content.title, isRaised: toast.key === highlightedToast, serving};
    return {position: loadedSlot === slot ? 'down' : 'peek', isGlowing: toastingSlot === slot, serving};
  };

  return (
    <ToasterArt
      slices={[getSlice(0), getSlice(1)]}
      leaving={leaving}
      onLeft={onLeft}
      lever={isLeverDown ? 'down' : isHovered ? 'nudged' : 'up'}>
      {/* Only there along with a toast, so that it isn't a landmark with nothing in it. */}
      {toastState.visibleToasts.length > 0 && <ToastRegion state={toastState} onHighlight={onHighlight} />}
      {/* Covers the lever's whole travel, so it can't slide out from under a held pointer. */}
      <button
        {...mergeProps(buttonProps, hoverProps, focusProps)}
        ref={leverRef}
        type="button"
        className="artifact-control lever-button"
        data-down={isLeverDown}
        data-focus-visible={isFocusVisible}
      />
    </ToasterArt>
  );
}

/** Keeps drawing a toast's slice after it's dismissed, until it has fallen out of sight. */
function useLeavingSlices(slots: ToasterSlots) {
  let [state, setState] = useState({slots, leaving: [] as LeavingSlice[], servings: [0, 0]});
  if (state.slots !== slots) {
    let dismissed = ([0, 1] as const).flatMap(slot => {
      let toast = state.slots[slot];
      return toast && toast.key !== slots[slot]?.key ? [{key: toast.key, slot, message: toast.content.title}] : [];
    });
    state = {
      slots,
      leaving: [...state.leaving, ...dismissed],
      servings: state.servings.map((count, slot) => count + dismissed.filter(slice => slice.slot === slot).length)
    };
    setState(state);
  }
  let onLeft = (key: string) => setState(current => ({...current, leaving: current.leaving.filter(slice => slice.key !== key)}));
  return {leaving: state.leaving, servings: state.servings, onLeft};
}
