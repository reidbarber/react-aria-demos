import {useEffect, useRef, type CSSProperties, type RefObject} from 'react';
import {mergeProps, useBreadcrumbItem, useBreadcrumbs, useButton, useFocusRing, useHover, VisuallyHidden} from 'react-aria';
import {useHoveredKey} from '../../shared/useHoveredKey';
import {places, placeX, type Place} from './places';
import {TrailArt} from './TrailArt';
import {useTrail} from './useTrail';

/** The working diorama: the shared drawing, with real breadcrumbs laid over the places you've been. */
export default function Trail() {
  let {walk, crumbs, next, message, goTo} = useTrail();
  let {hoveredKey: hoveredPlace, onHoverChange, clearHover} = useHoveredKey<number>();
  let {navProps} = useBreadcrumbs({});
  let currentRef = useRef<HTMLSpanElement>(null);
  let shouldMoveFocus = useRef(false);

  let isAtEnd = walk.position === places.length - 1;

  // At the end of the trail there's nowhere further to go, so the button is gone. Focus carries on
  // to where it led.
  useEffect(() => {
    if (isAtEnd && shouldMoveFocus.current) currentRef.current?.focus({preventScroll: true});
    shouldMoveFocus.current = false;
  }, [isAtEnd]);

  return (
    <TrailArt walk={walk} hoveredPlace={hoveredPlace}>
      <nav {...navProps}>
        <ol className="crumbs">
          {crumbs.map((place, index) => (
            <Crumb
              key={place.id}
              ref={index === walk.position ? currentRef : undefined}
              place={place}
              index={index}
              isCurrent={index === walk.position}
              onPress={() => goTo(index)}
              onHoverChange={onHoverChange(index)}
            />
          ))}
        </ol>
      </nav>
      {next !== null && (
        <OnwardButton
          index={next}
          onPress={() => {
            shouldMoveFocus.current = next === places.length - 1;
            clearHover();
            goTo(next);
          }}
          onHoverChange={onHoverChange(next)}
        />
      )}
      <VisuallyHidden role="status">
        {message}
      </VisuallyHidden>
    </TrailArt>
  );
}

interface CrumbProps {
  ref?: RefObject<HTMLSpanElement | null>;
  place: Place;
  index: number;
  isCurrent: boolean;
  onPress: () => void;
  onHoverChange: (isHovered: boolean) => void;
}

function Crumb({ref: currentRef, place, index, isCurrent, onPress, onHoverChange}: CrumbProps) {
  let ownRef = useRef<HTMLSpanElement>(null);
  let ref = currentRef ?? ownRef;
  let {itemProps} = useBreadcrumbItem({children: place.label, isCurrent, onPress, elementType: 'span'}, ref);
  let {hoverProps} = useHover({onHoverChange, isDisabled: isCurrent});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <li>
      <span
        {...mergeProps(itemProps, hoverProps, focusProps)}
        // The one you just pressed is now the current one. It keeps focus, but isn't a stop on the way through.
        tabIndex={isCurrent ? -1 : itemProps.tabIndex}
        ref={ref}
        className="artifact-control place"
        style={{'--x': placeX(index)} as CSSProperties}
        data-current={isCurrent}
        data-focus-visible={isFocusVisible}>
        <VisuallyHidden elementType="span">{place.label}</VisuallyHidden>
      </span>
    </li>
  );
}

interface OnwardButtonProps {
  /** The place it goes to. */
  index: number;
  onPress: () => void;
  onHoverChange: (isHovered: boolean) => void;
}

function OnwardButton({index, onPress, onHoverChange}: OnwardButtonProps) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useButton({'aria-label': `Go on to ${places[index].name}`, onPress}, ref);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      ref={ref}
      type="button"
      className="artifact-control place"
      style={{'--x': placeX(index)} as CSSProperties}
      data-focus-visible={isFocusVisible}
    />
  );
}
