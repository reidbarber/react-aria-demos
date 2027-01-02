import {useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject} from 'react';
import {mergeProps, useButton, useFocusRing, useHover, useMenuTrigger, VisuallyHidden, type AriaMenuOptions} from 'react-aria';
import type {RootMenuTriggerState} from 'react-stately';
import {BistroArt} from './BistroArt';
import {DishMenu} from './DishMenu';
import type {DishId} from './dishes';
import {MenuPopover} from './MenuPopover';
import {useBistro} from './useBistro';

/** The working table: the shared drawing, with a real menu button laid over the menu. */
export default function Bistro({isClosing}: {isClosing: boolean}) {
  let {menuState, service, announced, order} = useBistro(isClosing);
  let ref = useRef<HTMLButtonElement>(null);
  let {menuTriggerProps, menuProps} = useMenuTrigger({}, menuState, ref);
  let {buttonProps} = useButton(menuTriggerProps, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  let {isHeld, holdProps} = useMenuTriggerHold();

  return (
    <BistroArt service={service} cover={menuState.isOpen ? 'open' : isHovered ? 'ajar' : 'closed'}>
      <button
        {...mergeProps(buttonProps, hoverProps, focusProps, holdProps)}
        ref={ref}
        type="button"
        className="artifact-control bistro-button"
        data-focus-visible={isFocusVisible}>
        <VisuallyHidden elementType="span">Menu</VisuallyHidden>
      </button>
      {menuState.isOpen && <MenuPage state={menuState} triggerRef={ref} menuProps={menuProps} isHeld={isHeld} onOrder={order} />}
      <VisuallyHidden role="status">
        <span key={announced.count}>{announced.message}</span>
      </VisuallyHidden>
    </BistroArt>
  );
}

/** Ignore pointer input until the opening pointer lifts, even if it leaves the button. */
function useMenuTriggerHold() {
  let [pointerId, setPointerId] = useState<number | null>(null);
  useEffect(() => {
    if (pointerId === null) return;
    let release = (event: globalThis.PointerEvent) => {
      if (event.pointerId === pointerId) setPointerId(null);
    };
    let reset = () => setPointerId(null);
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', release, true);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', release, true);
      window.removeEventListener('blur', reset);
    };
  }, [pointerId]);
  return {
    isHeld: pointerId !== null,
    holdProps: {
      onPointerDown: (event: PointerEvent) => {
        if (event.button === 0 && pointerId === null) setPointerId(event.pointerId);
      }
    }
  };
}

interface MenuPageProps {
  state: RootMenuTriggerState;
  triggerRef: RefObject<HTMLButtonElement | null>;
  menuProps: Omit<AriaMenuOptions<object>, 'items' | 'children'>;
  /** The press that opened the menu isn't over. */
  isHeld: boolean;
  onOrder: (dish: DishId) => void;
}

/**
 * Lies right where the drawn page is, so the dishes are in the menu. It needs to be wider than that to
 * be read, so it reaches out to the left, away from the plate. On a phone there's only room to the right.
 */
function MenuPage({state, triggerRef, menuProps, isHeld, onOrder}: MenuPageProps) {
  let [drawnPage, setDrawnPage] = useState({width: 0, height: 0});
  useLayoutEffect(() => {
    let measure = () => {
      if (!triggerRef.current) return;
      let {width, height} = triggerRef.current.getBoundingClientRect();
      setDrawnPage({width, height});
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [triggerRef]);

  return (
    // It opens under the pointer, so letting go of the button mustn't order whatever is there.
    <MenuPopover
      state={state}
      triggerRef={triggerRef}
      placement="left top"
      offset={-drawnPage.width}
      minHeight={drawnPage.height}
      ignoresPointer={isHeld}>
      <p className="bistro-heading" aria-hidden="true">
        Menu
      </p>
      <DishMenu {...menuProps} root={state} onOrder={onOrder} autoFocus={state.focusStrategy ?? true} onClose={state.close} />
    </MenuPopover>
  );
}
