import {createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject} from 'react';
import {DismissButton, Overlay, usePopover, type AriaPopoverProps} from 'react-aria';
import type {OverlayTriggerState} from 'react-stately';

/** Holds a menu and any submenus, so that pressing in one doesn't count as pressing outside the others. */
const GroupContext = createContext<{ref: RefObject<HTMLDivElement | null>; element: HTMLDivElement | null} | null>(null);

/**
 * The real menu goes as soon as it's closed, so nothing waits for it. What you see closing is a picture of it.
 */
function createExitSnapshot(sheet: HTMLElement) {
  let picture = sheet.cloneNode(true) as HTMLElement;
  let {scrollTop} = sheet;
  for (let element of [picture, ...picture.querySelectorAll('*')]) {
    for (let name of element.getAttributeNames()) {
      if (/^(id|role|tabindex|aria-.*)$/.test(name)) element.removeAttribute(name);
    }
  }
  picture.inert = true;
  picture.ariaHidden = 'true';
  picture.dataset.leaving = 'true';

  queueMicrotask(() => {
    // Strict Mode only pretends to close it. And when you leave the exhibit, the menu doesn't stay behind.
    if (sheet.isConnected || !document.querySelector('.open-exhibit:not([inert])')) return;
    document.body.append(picture);
    picture.scrollTop = scrollTop;
    let remove = () => picture.remove();
    Promise.all(picture.getAnimations().map(animation => animation.finished)).then(remove, remove);
  });
}

interface MenuPopoverProps extends Omit<AriaPopoverProps, 'popoverRef' | 'groupRef'> {
  state: OverlayTriggerState;
  popoverRef?: RefObject<HTMLDivElement | null>;
  minHeight?: number;
  ignoresPointer?: boolean;
  disableFocusManagement?: boolean;
  direction?: 'left' | 'right' | 'below';
  children: ReactNode;
}

/** A sheet of the menu. */
export function MenuPopover({
  state,
  children,
  popoverRef,
  minHeight,
  ignoresPointer = false,
  disableFocusManagement,
  direction,
  ...props
}: MenuPopoverProps) {
  let ownRef = useRef<HTMLDivElement>(null);
  let ref = popoverRef ?? ownRef;
  let parentGroup = useContext(GroupContext);
  let groupRef = useRef<HTMLDivElement>(null);
  let [element, setElement] = useState<HTMLDivElement | null>(null);
  let group = useMemo(() => ({ref: groupRef, element}), [element]);
  let onGroupMount = useCallback((node: HTMLDivElement | null) => {
    groupRef.current = node;
    setElement(node);
  }, []);
  let {popoverProps, underlayProps} = usePopover({...props, popoverRef: ref, groupRef: parentGroup?.ref ?? groupRef}, state);

  useLayoutEffect(() => {
    let sheet = ref.current;
    return () => {
      if (sheet) createExitSnapshot(sheet);
    };
  }, [ref]);

  // It unfolds from wherever the page in the drawing is behind it, which depends on the room around it.
  let {triggerRef} = props;
  useLayoutEffect(() => {
    if (parentGroup || !ref.current || !triggerRef.current) return;
    let sheet = ref.current.getBoundingClientRect();
    let page = triggerRef.current.getBoundingClientRect();
    let folds = {left: page.left - sheet.left, right: sheet.right - page.right, bottom: sheet.bottom - page.bottom};
    for (let [side, fold] of Object.entries(folds)) ref.current.style.setProperty(`--fold-${side}`, `${Math.max(0, fold)}px`);
  });

  let sheet = (
    <div
      {...popoverProps}
      ref={ref}
      style={{...popoverProps.style, minHeight, pointerEvents: ignoresPointer ? 'none' : undefined}}
      className="bistro-popover"
      data-direction={direction}>
      {!parentGroup && <DismissButton onDismiss={state.close} />}
      {children}
      <DismissButton onDismiss={state.close} />
    </div>
  );

  if (parentGroup) {
    return (
      <Overlay portalContainer={parentGroup.element ?? undefined} disableFocusManagement={disableFocusManagement}>
        {sheet}
      </Overlay>
    );
  }
  return (
    <Overlay disableFocusManagement={disableFocusManagement}>
      <div {...underlayProps} className="bistro-underlay" />
      <div ref={onGroupMount} className="bistro-sheets">
        <GroupContext value={group}>{sheet}</GroupContext>
      </div>
    </Overlay>
  );
}
