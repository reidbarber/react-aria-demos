import {ExternalLink} from '../shared/ExternalLink';
import {ReactAriaLogo} from './ReactAriaLogo';
import {usePlaqueSway} from './usePlaqueSway';

const EDGE = 'M4 0H244a4 4 0 0 1 4 4V40a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z';

/** A small sign, hung by both ends from the edge of the bottom shelf. */
export function Plaque() {
  let {ref, push} = usePlaqueSway<HTMLElement>();
  let strings = (
    <>
      <span className="plaque-string" />
      <span className="plaque-string" />
    </>
  );
  return (
    <footer ref={ref}>
      <ExternalLink href="https://react-aria.adobe.com/" className="plaque" onNotice={push}>
        <span className="plaque-shadow">
          <span className="plaque-hanging">
            {strings}
            <svg viewBox="0 0 248 44" aria-hidden="true">
              <path d={EDGE} />
            </svg>
          </span>
        </span>
        <span className="plaque-hanging">
          <svg viewBox="0 0 248 44" aria-hidden="true">
            <path className="plaque-ring" d={EDGE} stroke="#14110a" strokeWidth="14" />
            <path className="plaque-ring" d={EDGE} stroke="#fff" strokeWidth="8" />
            <path className="plaque-face" d={EDGE} />
            {/* The knots. */}
            <circle cx="13" cy="10" r="3" fill="#14110a" />
            <circle cx="235" cy="10" r="3" fill="#14110a" />
          </svg>
          {strings}
          <span className="plaque-words">
            Powered by <ReactAriaLogo /> <strong>React Aria</strong>
          </span>
        </span>
        <span className="plaque-pin" />
        <span className="plaque-pin" />
      </ExternalLink>
    </footer>
  );
}
