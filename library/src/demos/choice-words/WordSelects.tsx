import {useRef, type CSSProperties} from 'react';
import {
  DismissButton,
  FocusScope,
  mergeProps,
  useButton,
  useInteractOutside,
  useListBox,
  useOption,
  usePopover,
  useSelect,
  type AriaListBoxOptions
} from 'react-aria';
import type {Node} from 'react-stately';
import type {WordPosition, SentenceLayout} from './sentenceLayout';
import type {Choice, Option, WordChoicesModel} from './useWordChoices';

/** Three ordinary selects. */
export function WordSelects({model, layout}: {model: WordChoicesModel; layout: SentenceLayout}) {
  return Object.entries(model).map(([id, choice]) => <WordSelect key={id} choice={choice} place={layout.places[id]} row={layout.row} />);
}

function WordSelect({choice, place, row}: {choice: Choice; place: WordPosition; row: number}) {
  let {label, state, triggerRef, focusProps, isFocusVisible} = choice;
  let {labelProps, triggerProps, valueProps, menuProps} = useSelect({label}, state, triggerRef);
  let {buttonProps} = useButton(
    {
      ...triggerProps,
      // The list opens directly under the pointer. Wait for release so that the
      // same gesture cannot also select the option under it.
      onPressStart(e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') triggerProps.onPressStart?.(e);
      },
      onPress(e) {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          // As `useSelect` does on press start, so that closing the list has somewhere to return focus to.
          triggerRef.current?.focus({preventScroll: true});
          state.toggle();
        } else triggerProps.onPress?.(e);
      }
    },
    triggerRef
  );
  return (
    <div
      className="select"
      style={{'--x': `${place.x}px`, '--y': `${place.y}px`, '--w': `${place.width}px`, '--h': `${row}px`, '--first': -choice.current, '--scale': place.scale} as CSSProperties}>
      <span {...labelProps} className="select-label">
        {label}
      </span>
      <button {...mergeProps(buttonProps, focusProps, choice.hover.hoverProps)} ref={triggerRef} className="box" data-focus-visible={isFocusVisible}>
        <span {...valueProps}>{state.selectedItem?.rendered}</span>
        <svg aria-hidden="true" viewBox="0 0 12 8" width="12">
          <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {state.isOpen && <Options choice={choice} menuProps={menuProps} />}
    </div>
  );
}

function Options({choice: {state, triggerRef}, menuProps}: {choice: Choice; menuProps: AriaListBoxOptions<Option>}) {
  let popoverRef = useRef<HTMLDivElement>(null);
  let listRef = useRef<HTMLUListElement>(null);
  let isOutside = (element: Element) => !triggerRef.current?.contains(element);
  let {popoverProps} = usePopover({triggerRef, popoverRef, isNonModal: true, shouldCloseOnInteractOutside: isOutside, placement: 'bottom start', offset: 4}, state);
  // A popover that isn't modal leaves this to us.
  useInteractOutside({
    ref: popoverRef,
    onInteractOutside(e) {
      if (isOutside(e.target as Element)) state.close();
    }
  });
  let {listBoxProps} = useListBox(menuProps, state, listRef);
  return (
    <FocusScope restoreFocus>
      <div {...popoverProps} ref={popoverRef} className="options">
        <DismissButton onDismiss={state.close} />
        <ul {...listBoxProps} ref={listRef}>
          {[...state.collection].map(item => (
            <OptionRow key={item.key} item={item} state={state} />
          ))}
        </ul>
        <DismissButton onDismiss={state.close} />
      </div>
    </FocusScope>
  );
}

function OptionRow({item, state}: {item: Node<Option>; state: Choice['state']}) {
  let ref = useRef<HTMLLIElement>(null);
  let {optionProps, isSelected, isFocused} = useOption({key: item.key}, state, ref);
  return (
    <li {...optionProps} ref={ref} data-focused={isFocused} data-selected={isSelected}>
      {item.rendered}
    </li>
  );
}
