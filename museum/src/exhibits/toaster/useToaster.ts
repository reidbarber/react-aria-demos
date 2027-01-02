import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ToastQueue, useToastQueue} from 'react-stately';
import {playToasterLatch, playToasterPop} from '../../shared/foley';
import {assignSlots, POP_DELAY, TOAST_MESSAGES, TOAST_TIMEOUT, type SlotIndex, type ToastContent} from './toasts';

/** One queue of toasts, which both the real ones and the slices in the drawing come from. */
export function useToaster() {
  // One for each slot.
  let [queue] = useState(() => new ToastQueue<ToastContent>({maxVisibleToasts: 2}));
  let toastState = useToastQueue(queue);
  let {visibleToasts} = toastState;
  let slots = useMemo(() => assignSlots(visibleToasts), [visibleToasts]);

  /** The slot with bread down in it, about to pop. */
  let [toastingSlot, setToastingSlot] = useState<SlotIndex | null>(null);
  let popTimer = useRef<number | null>(null);
  let messageIndex = useRef(0);

  useEffect(
    () => () => {
      if (popTimer.current !== null) clearTimeout(popTimer.current);
      popTimer.current = null;
      queue.clear();
    },
    [queue]
  );

  /** Drops a slice, then pops it back up as a toast. */
  let makeToast = useCallback(() => {
    if (popTimer.current !== null) return;

    let [front, back] = assignSlots(queue.visibleToasts);
    let slot: SlotIndex = front ? 1 : 0;
    if (front && back) {
      // Both slots are full, so the oldest slice makes room. Left in the queue, it would be
      // hidden behind the new one and pop up again later.
      let oldest = queue.visibleToasts.at(-1)!;
      slot = oldest.content.slot;
      queue.close(oldest.key);
    }

    playToasterLatch();
    setToastingSlot(slot);
    popTimer.current = window.setTimeout(() => {
      popTimer.current = null;
      setToastingSlot(null);
      let title = TOAST_MESSAGES[messageIndex.current % TOAST_MESSAGES.length];
      messageIndex.current += 1;
      playToasterPop();
      queue.add({title, slot}, {timeout: TOAST_TIMEOUT});
    }, POP_DELAY);
  }, [queue]);

  return {toastState, slots, toastingSlot, makeToast};
}
