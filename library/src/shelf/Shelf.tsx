import {useRef, type CSSProperties, type Ref} from 'react';
import {mergeProps, useFocusRing, useHover, useLink} from 'react-aria';
import {books, type Book} from './books';
import {Plaque} from './Plaque';
import './shelf.css';

interface ShelfProps {
  ref: Ref<HTMLDivElement>;
  /** The book that is open, or on its way in or out. */
  taken: Book | null;
  /** Covered by an open book. */
  isCovered: boolean;
  /** Zooming in or out with an opening/closing book. */
  isMoving: boolean;
}

export function Shelf({ref, taken, isCovered, isMoving}: ShelfProps) {
  return (
    <div className="shelf" ref={ref} inert={isCovered} aria-hidden={isCovered || undefined} data-moving={isMoving}>
      <main>
        <Sign />
        <ul className="books">
          {books.map(book => (
            <li key={book.path}>
              <BookLink book={book} isTaken={book === taken} />
            </li>
          ))}
        </ul>
      </main>
      <Plaque />
    </div>
  );
}

const SIGN_THICK = 0.3;
const SIGN_GAP = 0.48;
const SIGN_SETBACK = 0.0625;
const SIGN_STEPS = 24;

const em = (n: number) => `${+n.toFixed(3)}em`;

/** Extrusion slices moving back along the oblique projection (-0.5625, -0.4375). */
function signExtrusion(depth: number) {
  let steps = Math.round((depth / SIGN_THICK) * SIGN_STEPS);
  return Array.from({length: steps}, (_, i) => {
    let d = ((i + 1) / SIGN_STEPS) * SIGN_THICK;
    return `${em(-0.5625 * d)} ${em(-0.4375 * d)} #b85437`;
  }).join(', ');
}

/** Wall shadow slices from back face to front face, for a letter of `depth` aligned at the back. */
function signWallShadow(depth: number) {
  let total = SIGN_THICK + SIGN_GAP;
  let steps = Math.round((depth / SIGN_THICK) * SIGN_STEPS) + 1;
  return Array.from({length: steps}, (_, i) => {
    let t = SIGN_THICK * (1 - i / SIGN_STEPS);
    return `${em(-0.9625 * total + 0.4 * t)} ${em(0.0625 * total - 0.5 * t)} var(--ink)`;
  }).join(', ');
}

const SIGN_STYLE = {
  '--thick': `${SIGN_THICK}em`,
  '--gap': `${SIGN_GAP}em`,
  '--setback': `${SIGN_SETBACK}em`,
  '--sign-body': signExtrusion(SIGN_THICK),
  '--sign-body-top': signExtrusion(SIGN_THICK - SIGN_SETBACK),
  '--sign-wall': signWallShadow(SIGN_THICK),
  '--sign-wall-top': signWallShadow(SIGN_THICK - SIGN_SETBACK),
  '--sign-shelf': Array.from({length: SIGN_STEPS + 1}, (_, i) => {
    let t = (i / SIGN_STEPS) * SIGN_THICK;
    return `${em(0.4 * t)} ${em(-0.5 * t)} var(--ink)`;
  }).join(', ')
} as CSSProperties;

/** Solid letters, standing on a shelf of their own. */
function Sign() {
  let words = (
    <>
      <span>Library of </span>
      <span>Interactions</span>
    </>
  );
  return (
    <header className="sign" style={SIGN_STYLE}>
      <span className="sign-shadow" aria-hidden="true">
        <span className="on-wall">{words}</span>
        <span className="on-shelf">{words}</span>
      </span>
      <h1>{words}</h1>
    </header>
  );
}

function BookLink({book, isTaken}: {book: Book; isTaken: boolean}) {
  let ref = useRef<HTMLAnchorElement>(null);
  // Start loading on touch-down, but keep the book still until the tap commits.
  let {linkProps} = useLink({href: book.path, onFocus: book.load, onPressStart: book.load}, ref);
  let {isHovered, hoverProps} = useHover({onHoverStart: book.load});
  let {isFocusVisible, focusProps} = useFocusRing();
  let isUpright = isHovered || isFocusVisible || isTaken;
  return (
    <a
      {...mergeProps(linkProps, hoverProps, focusProps)}
      ref={ref}
      className="book"
      data-dark={!!book.isDark}
      data-upright={isUpright}
      data-hovered={isHovered}
      data-taken={isTaken}
      data-focus-visible={isFocusVisible}
      style={{'--bg': book.coverColor} as CSSProperties}>
      <Shadow />
      <span className="book-space">
        <span className="book-body">
          <span className="book-spine" />
          <span className="book-top" />
          <span className="cover">
            <book.Cover title={book.title} />
          </span>
        </span>
      </span>
    </a>
  );
}

/** Cast from the book's own shape, so it's right however far the book is leaning. */
function Shadow() {
  return (
    <span className="book-space book-shadows" aria-hidden="true">
      {['on-wall', 'on-shelf'].map(surface => (
        <span className={surface} key={surface}>
          <span className="squash">
            <span className="book-body">
              {['front', 'back', 'left', 'right', 'top', 'bottom'].map(side => (
                <span className="side" key={side} />
              ))}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}
