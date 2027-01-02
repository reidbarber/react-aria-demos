import type {QueuedToast} from 'react-stately';

export type SlotIndex = 0 | 1;

export interface ToastContent {
  title: string;
  /** The slot this slice pops from. It stays there until it's dismissed. */
  slot: SlotIndex;
}

type ToasterToast = QueuedToast<ToastContent>;

/** The slices standing in the front and back slots. */
export type ToasterSlots = [ToasterToast | null, ToasterToast | null];

/** Long enough to see the lever and the bread go down before the toast pops. */
export const POP_DELAY = 380;

export const TOAST_TIMEOUT = 7000;

/** Browned into the bread, so they have to be short enough to fit across a slice. */
export const TOAST_MESSAGES = ['Toast is ready', 'Warm and crisp', 'Golden brown', 'Freshly popped', 'Extra crispy'] as const;

export function assignSlots(visibleToasts: ToasterToast[]): ToasterSlots {
  let inSlot = (slot: SlotIndex) => visibleToasts.find(toast => toast.content.slot === slot) ?? null;
  return [inSlot(0), inSlot(1)];
}
