import {useEffect, useRef, type ReactNode} from 'react';
import {mergeProps, useFocusRing, useHover, useLink} from 'react-aria';

interface ExternalLinkProps {
  href: string;
  className: string;
  /** Called when it's hovered, or focused with the keyboard. */
  onNotice?: () => void;
  children: ReactNode;
}

/** A link to another site. It opens in a new tab, and says so. */
export function ExternalLink({href, className, onNotice, children}: ExternalLinkProps) {
  let ref = useRef<HTMLAnchorElement>(null);
  let {linkProps} = useLink({href, target: '_blank', rel: 'noopener'}, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  let isNoticed = isHovered || isFocusVisible;
  useEffect(() => {
    if (isNoticed) onNotice?.();
  }, [isNoticed, onNotice]);
  return (
    <a {...mergeProps(linkProps, hoverProps, focusProps)} ref={ref} className={className} data-hovered={isHovered} data-focus-visible={isFocusVisible}>
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
