import {useRef} from 'react';
import {mergeProps, useFocusRing, useHover, useSwitch, VisuallyHidden} from 'react-aria';
import {useGalleryLights} from '../../shared/galleryLights';

/** The real switch, to lay over a drawn one, and which way that one leans. It works from across the gallery too. */
export function useLightSwitch(className: string) {
  let lights = useGalleryLights();
  let ref = useRef<HTMLInputElement>(null);
  let {labelProps, inputProps, isPressed} = useSwitch({children: 'Gallery lights'}, lights, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();

  return {
    lean: isPressed ? ('pressed' as const) : isHovered ? ('hovered' as const) : undefined,
    isOn: lights.isSelected,
    control: (
      <label {...mergeProps(labelProps, hoverProps)} className={className} data-focus-visible={isFocusVisible}>
        <VisuallyHidden>
          <input {...mergeProps(inputProps, focusProps)} ref={ref} />
          Gallery lights
        </VisuallyHidden>
      </label>
    )
  };
}
