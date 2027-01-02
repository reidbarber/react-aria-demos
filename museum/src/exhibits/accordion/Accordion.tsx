import {useRef} from 'react';
import {mergeProps, useButton, useDisclosure, useFocusRing, useHover, VisuallyHidden} from 'react-aria';
import {useDisclosureState, type DisclosureGroupState} from 'react-stately';
import {useHoveredKey} from '../../shared/useHoveredKey';
import {AccordionArt} from './AccordionArt';
import {folds, type Fold, type FoldId} from './folds';
import {useAccordion} from './useAccordion';

/** The working accordion: the shared drawing, with a real disclosure laid over each fold. */
export default function Accordion() {
  let {groupState, openFold} = useAccordion();
  let {hoveredKey: hoveredFold, onHoverChange} = useHoveredKey<FoldId>();
  return (
    <AccordionArt openFold={openFold} hoveredFold={hoveredFold}>
      {folds.map((fold, index) => (
        <FoldDisclosure
          key={fold.id}
          fold={fold}
          index={index}
          groupState={groupState}
          onHoverChange={onHoverChange(fold.id)}
        />
      ))}
    </AccordionArt>
  );
}

interface FoldDisclosureProps {
  fold: Fold;
  index: number;
  groupState: DisclosureGroupState;
  onHoverChange: (isHovered: boolean) => void;
}

function FoldDisclosure({fold, index, groupState, onHoverChange}: FoldDisclosureProps) {
  let buttonRef = useRef<HTMLButtonElement>(null);
  let panelRef = useRef<HTMLDivElement>(null);
  let state = useDisclosureState({
    isExpanded: groupState.expandedKeys.has(fold.id),
    onExpandedChange: () => groupState.toggleKey(fold.id)
  });
  let {buttonProps: triggerProps, panelProps} = useDisclosure({}, state, panelRef);
  let {buttonProps} = useButton(triggerProps, buttonRef);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();

  return (
    <div className="fold" data-fold={index}>
      <h2>
        <button
          {...mergeProps(buttonProps, hoverProps, focusProps)}
          ref={buttonRef}
          type="button"
          className="artifact-control fold-button"
          data-focus-visible={isFocusVisible}>
          <VisuallyHidden elementType="span">{fold.label}</VisuallyHidden>
        </button>
      </h2>
      <div className="fold-opening">
        <div {...panelProps} ref={panelRef} className="fold-panel" data-expanded={state.isExpanded}>
          <p>{fold.text}</p>
        </div>
      </div>
    </div>
  );
}
