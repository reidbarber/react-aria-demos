import {useRef, type CSSProperties, type Ref} from 'react';
import {mergeProps, useFocusRing, useHover, useLink} from 'react-aria';
import type {Book} from './books';

interface OpenBookProps {
  ref: Ref<HTMLDivElement>;
  book: Book;
  /** Zooming in or out, so its cover and edges can be seen. */
  isMoving: boolean;
  isClosing: boolean;
}

export function OpenBook({ref, book, isMoving, isClosing}: OpenBookProps) {
  return (
    <div className="open" ref={ref} inert={isClosing} data-dark={!!book.isDark} data-moving={isMoving} style={{'--bg': book.coverColor} as CSSProperties}>
      {isMoving && <div className="open-paper" />}
      <main>
        <h1 className="visually-hidden" tabIndex={-1}>
          {book.title}
        </h1>
        <BackLink />
        <book.Page title={book.title} />
      </main>
      {isMoving && (
        <div className="open-cover" aria-hidden="true">
          <span className="cover">
            <book.Cover title={book.title} />
          </span>
          <span className="cover-inside" />
        </div>
      )}
    </div>
  );
}

function BackLink() {
  let ref = useRef<HTMLAnchorElement>(null);
  let {linkProps, isPressed} = useLink({href: import.meta.env.BASE_URL, 'aria-label': 'Back to the shelf'}, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <a {...mergeProps(linkProps, hoverProps, focusProps)} ref={ref} className="back-link" data-hovered={isHovered} data-pressed={isPressed} data-focus-visible={isFocusVisible}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M15.5 10H4.5M9.5 5l-5 5 5 5" />
      </svg>
    </a>
  );
}
