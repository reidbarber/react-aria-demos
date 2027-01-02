import {useEffect, useRef, useState} from 'react';
import {mergeProps, useButton, useFocusRing, useFocusWithin, useHover, useToast, useToastRegion, VisuallyHidden} from 'react-aria';
import type {QueuedToast, ToastState} from 'react-stately';
import type {ToastContent} from './toasts';

interface ToastRegionProps {
  state: ToastState<ToastContent>;
  /** You're pointing at a toast, or focus is in it. */
  onHighlight: (key: string, isHighlighted: boolean) => void;
}

/** The landmark that toasts pop up in, which F6 goes to. */
export function ToastRegion({state, onHighlight}: ToastRegionProps) {
  let ref = useRef<HTMLDivElement>(null);
  let {regionProps} = useToastRegion({'aria-label': 'Toaster notifications'}, state, ref);
  let {isFocusVisible, focusProps} = useFocusRing();

  return (
    <div {...mergeProps(regionProps, focusProps)} ref={ref} className="toast-region" data-focus-visible={isFocusVisible}>
      {state.visibleToasts.map(toast => (
        <ToastCard key={toast.key} toast={toast} state={state} onHighlight={onHighlight} />
      ))}
    </div>
  );
}

interface ToastCardProps extends ToastRegionProps {
  toast: QueuedToast<ToastContent>;
}

/**
 * A live toast, laid over the slice that popped with it. Its words are drawn on the bread, so the real
 * ones are only for screen readers. Its close button floats off the corner of the slice.
 */
function ToastCard({toast, state, onHighlight}: ToastCardProps) {
  let ref = useRef<HTMLDivElement>(null);
  let {toastProps, contentProps, titleProps, closeButtonProps} = useToast({toast}, state, ref);
  let [isFocusWithin, setFocusWithin] = useState(false);
  let {isHovered, hoverProps} = useHover({});
  let {focusWithinProps} = useFocusWithin({onFocusWithinChange: setFocusWithin});
  let {isFocusVisible, focusProps} = useFocusRing();
  let isHighlighted = isHovered || isFocusWithin;

  useEffect(() => {
    onHighlight(toast.key, isHighlighted);
    return () => onHighlight(toast.key, false);
  }, [toast.key, isHighlighted, onHighlight]);

  return (
    <div
      {...mergeProps(toastProps, hoverProps, focusWithinProps, focusProps)}
      ref={ref}
      className="toast-card"
      data-slot={toast.content.slot}
      data-focus-visible={isFocusVisible}>
      <VisuallyHidden {...contentProps}>
        <span {...titleProps}>{toast.content.title}</span>
      </VisuallyHidden>
      <CloseButton {...closeButtonProps} />
    </div>
  );
}

function CloseButton(props: ReturnType<typeof useToast>['closeButtonProps']) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps, isPressed} = useButton(props, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      ref={ref}
      type="button"
      className="toast-close"
      data-hovered={isHovered}
      data-pressed={isPressed}
      data-focus-visible={isFocusVisible}>
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d="M3 3l8 8M11 3l-8 8" />
      </svg>
    </button>
  );
}
