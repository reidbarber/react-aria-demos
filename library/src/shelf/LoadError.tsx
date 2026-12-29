import {useRef} from 'react';
import {mergeProps, useButton, useFocusRing} from 'react-aria';

export function LoadError({title}: {title: string}) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useButton({onPress: () => location.reload()}, ref);
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <div className="load-error">
      <p role="alert">Couldn’t load {title}.</p>
      <button {...mergeProps(buttonProps, focusProps)} ref={ref} data-focus-visible={isFocusVisible}>Reload page</button>
    </div>
  );
}
