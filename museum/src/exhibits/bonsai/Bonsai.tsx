import {useMemo, useRef, type CSSProperties} from 'react';
import {mergeProps, useButton, useCollator, useFocusRing, useHover, useTree, useTreeItem, VisuallyHidden, type AriaButtonProps} from 'react-aria';
import type {Key, Node, TreeState} from 'react-stately';
import {useHoveredKey} from '../../shared/useHoveredKey';
import {BonsaiArt} from './BonsaiArt';
import {BranchKeyboardDelegate} from './BranchKeyboardDelegate';
import {TAG_HEIGHT, tagWidth, type Branch} from './branches';
import {useBonsai} from './useBonsai';

/** The working bonsai: the shared drawing, with a real tree laid over its tags. */
export default function Bonsai() {
  let state = useBonsai();
  let ref = useRef<HTMLDivElement>(null);
  let {hoveredKey: hoveredBranch, onHoverChange} = useHoveredKey<Key>();
  let {collection} = state;
  let collator = useCollator({usage: 'search', sensitivity: 'base'});
  let keyboardDelegate = useMemo(() => new BranchKeyboardDelegate({collection, ref, collator}), [collection, collator]);
  let {gridProps} = useTree({'aria-label': 'Bonsai', keyboardDelegate, keyboardNavigationBehavior: 'tab'}, state, ref);

  return (
    <BonsaiArt expandedKeys={state.expandedKeys} hoveredBranch={hoveredBranch}>
      <div {...gridProps} ref={ref} className="bonsai-tree">
        {[...collection.getKeys()].map(key => (
          <BranchRow
            key={key}
            node={collection.getItem(key)!}
            state={state}
            onHoverChange={onHoverChange(key)}
          />
        ))}
      </div>
    </BonsaiArt>
  );
}

interface BranchRowProps {
  node: Node<Branch>;
  state: TreeState<Branch>;
  onHoverChange: (isHovered: boolean) => void;
}

function BranchRow({node, state, onHoverChange}: BranchRowProps) {
  let ref = useRef<HTMLDivElement>(null);
  let branch = node.value!;
  let isExpandable = node.hasChildNodes;
  let {rowProps, gridCellProps, expandButtonProps} = useTreeItem({node, hasChildItems: isExpandable}, state, ref);
  let {hoverProps} = useHover({onHoverChange, isDisabled: !isExpandable});
  let {isFocusVisible, focusProps} = useFocusRing();

  return (
    <div
      {...mergeProps(rowProps, hoverProps, focusProps)}
      ref={ref}
      className="bonsai-row"
      style={{'--x': branch.tag.x, '--y': branch.tag.y, '--width': tagWidth(branch), '--height': TAG_HEIGHT} as CSSProperties}
      data-expandable={isExpandable}
      data-focus-visible={isFocusVisible}>
      <div {...gridCellProps}>
        {isExpandable && <ExpandButton {...expandButtonProps} />}
        <VisuallyHidden elementType="span">{branch.label}</VisuallyHidden>
      </div>
    </div>
  );
}

/** Covers the whole tag. The keyboard uses the row instead, but a touch screen reader needs a button to find. */
function ExpandButton(props: AriaButtonProps) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useButton(props, ref);
  return <button {...buttonProps} ref={ref} type="button" className="artifact-control bonsai-expand" />;
}
