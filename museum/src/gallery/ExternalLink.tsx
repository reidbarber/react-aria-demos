import {useRef, type ReactNode} from 'react';
import {mergeProps, useFocusRing, useHover, useLink, VisuallyHidden} from 'react-aria';

interface ExternalLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/** A link to another site that opens in a new tab and announces that to assistive tech. */
export function ExternalLink({href, className, children}: ExternalLinkProps) {
  let ref = useRef<HTMLAnchorElement>(null);
  let {linkProps} = useLink({href, target: '_blank', rel: 'noopener'}, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <a {...mergeProps(linkProps, hoverProps, focusProps)} ref={ref} className={className} data-hovered={isHovered} data-focus-visible={isFocusVisible}>
      {children}
      <VisuallyHidden elementType="span"> (opens in a new tab)</VisuallyHidden>
    </a>
  );
}
