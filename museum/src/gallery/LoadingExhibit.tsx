import {useEffect, useRef, useState} from 'react';
import {useButton} from 'react-aria';

interface LoadingExhibitProps {
  title: string;
  onCancel?: () => void;
}

/** Skip the indicator for fast loads. Direct visits already have a Back link. */
export function LoadingExhibit({title, onCancel}: LoadingExhibitProps) {
  let [show, setShow] = useState(false);
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useButton({onPress: onCancel}, ref);
  useEffect(() => {
    let timer = window.setTimeout(() => setShow(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loading-exhibit" tabIndex={-1}>
      <span role="status">{show && `Loading ${title}…`}</span>
      {show && onCancel && <button {...buttonProps} ref={ref}>Cancel</button>}
    </div>
  );
}
