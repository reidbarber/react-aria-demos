import {useRef, useSyncExternalStore, type RefObject} from 'react';
import {useMenu, useMenuItem, useSubmenuTrigger, type AriaMenuItemProps, type AriaMenuOptions} from 'react-aria';
import {Item, useSubmenuTriggerState, useTreeState, type Node, type RootMenuTriggerState, type TreeState} from 'react-stately';
import {menu, type Course, type Dish, type DishId} from './dishes';
import {MenuPopover} from './MenuPopover';

type MenuEntry = Dish | Course;

interface DishMenuProps extends Omit<AriaMenuOptions<MenuEntry>, 'items'> {
  ref?: RefObject<HTMLUListElement | null>;
  entries?: MenuEntry[];
  /** Keeps track of every menu that's open. */
  root: RootMenuTriggerState;
  onOrder: (dish: DishId) => void;
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    onStoreChange => {
      let media = matchMedia(query);
      media.addEventListener('change', onStoreChange);
      return () => media.removeEventListener('change', onStoreChange);
    },
    () => matchMedia(query).matches
  );
}

const renderItem = (entry: MenuEntry) => <Item textValue={entry.label}>{entry.label}</Item>;

export function DishMenu({ref: givenRef, entries = menu, root, onOrder, ...props}: DishMenuProps) {
  let ownRef = useRef<HTMLUListElement>(null);
  let ref = givenRef ?? ownRef;
  let state = useTreeState<MenuEntry>({items: entries, children: renderItem, selectionMode: 'none'});
  let {menuProps} = useMenu({...props, onAction: key => onOrder(key as DishId)}, state, ref);

  return (
    <ul {...menuProps} ref={ref} className="bistro-menu">
      {[...state.collection].map(node =>
        'dishes' in node.value! ? (
          <CourseItem key={node.key} node={node} course={node.value} state={state} root={root} menuRef={ref} onOrder={onOrder} />
        ) : (
          <DishItem key={node.key} node={node} state={state} detail={node.value!.price} />
        )
      )}
    </ul>
  );
}

type SubmenuDirection = 'left' | 'right' | 'below';

interface DishItemProps extends Omit<AriaMenuItemProps, 'key'> {
  ref?: RefObject<HTMLLIElement | null>;
  node: Node<MenuEntry>;
  state: TreeState<MenuEntry>;
  detail?: string;
  submenuDirection?: SubmenuDirection;
}

function DishItem({ref: givenRef, node, state, detail, submenuDirection, ...props}: DishItemProps) {
  let ownRef = useRef<HTMLLIElement>(null);
  let ref = givenRef ?? ownRef;
  let {menuItemProps, labelProps, descriptionProps, isFocused, isPressed} = useMenuItem({...props, key: node.key}, state, ref);
  let isExpanded = props['aria-expanded'] === 'true';
  return (
    <li
      {...menuItemProps}
      ref={ref}
      className="bistro-item"
      data-highlighted={isFocused || isExpanded}
      data-pressed={isPressed}
      data-submenu-direction={submenuDirection}>
      <span {...labelProps}>{node.rendered}</span>
      <span className="bistro-leader" aria-hidden="true" />
      {detail ? (
        <span {...descriptionProps}>{detail}</span>
      ) : (
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path d="M3 1.5L6.8 5L3 8.5" />
        </svg>
      )}
    </li>
  );
}

interface CourseItemProps {
  node: Node<MenuEntry>;
  course: Course;
  state: TreeState<MenuEntry>;
  root: RootMenuTriggerState;
  menuRef: RefObject<HTMLUListElement | null>;
  onOrder: (dish: DishId) => void;
}

/* Open left when wide enough, beside on short landscape, and tucked left-below on mid-width screens so both the plate and placard stay clear. */
const LEFT = {placement: 'left top', offset: 6, crossOffset: -10} as const;
const BESIDE = {placement: 'right top', offset: 4, crossOffset: -8} as const;
const BELOW_LEFT = {placement: 'bottom left', offset: 6, crossOffset: -84} as const;
const BELOW = {placement: 'bottom right', offset: 6, crossOffset: 14} as const;

/** An item that opens another menu. */
function CourseItem({node, course, state, root, menuRef, onOrder}: CourseItemProps) {
  let ref = useRef<HTMLLIElement>(null);
  let submenuRef = useRef<HTMLUListElement>(null);
  let hasLeftRoom = useMediaQuery('(min-width: 1240px)');
  let isShort = useMediaQuery('(max-height: 560px)');
  let isMedium = useMediaQuery('(min-width: 820px)');
  let placement = hasLeftRoom ? LEFT : isShort ? BESIDE : isMedium ? BELOW_LEFT : BELOW;
  let direction: SubmenuDirection = hasLeftRoom ? 'left' : isShort ? 'right' : 'below';
  let submenu = useSubmenuTriggerState({triggerKey: node.key}, root);
  let {
    submenuTriggerProps: {isOpen, ...itemProps},
    submenuProps,
    popoverProps
  } = useSubmenuTrigger<MenuEntry>({parentMenuRef: menuRef, submenuRef}, submenu, ref);

  return (
    <>
      <DishItem {...itemProps} ref={ref} node={node} state={state} submenuDirection={direction} />
      {isOpen && (
        <MenuPopover {...popoverProps} state={submenu} triggerRef={ref} direction={direction} {...placement}>
          <DishMenu {...submenuProps} ref={submenuRef} entries={course.dishes} root={root} onOrder={onOrder} />
        </MenuPopover>
      )}
    </>
  );
}
