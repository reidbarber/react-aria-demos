import {useRef} from 'react';
import {mergeProps, useButton, useFocusRing, useHover, useMeter, VisuallyHidden} from 'react-aria';
import {formatMinutes, LIMIT} from './meter';
import {ParkingMeterArt} from './ParkingMeterArt';
import {useParkingMeter} from './useParkingMeter';

/** The working meter: the shared drawing, with a real meter over the dial, and a button over the coin slot. */
export default function ParkingMeter() {
  let {minutes, nickels, announcement, message, insertNickel} = useParkingMeter();
  let {meterProps, labelProps} = useMeter({
    label: 'Time left',
    value: minutes,
    minValue: 0,
    maxValue: LIMIT,
    valueLabel: minutes === 0 ? 'Expired' : formatMinutes(minutes)
  });

  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps, isPressed} = useButton({'aria-label': 'Insert a nickel', onPress: insertNickel}, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();

  return (
    <ParkingMeterArt minutes={minutes} nickels={nickels} coin={isPressed ? 'pressed' : isHovered ? 'nudged' : 'waiting'}>
      <div {...meterProps} className="parking-dial">
        <VisuallyHidden elementType="span" {...labelProps}>
          Time left
        </VisuallyHidden>
      </div>
      <button
        {...mergeProps(buttonProps, hoverProps, focusProps)}
        ref={ref}
        type="button"
        className="artifact-control nickel-button"
        data-focus-visible={isFocusVisible}
      />
      <VisuallyHidden role="status">
        <span key={announcement}>{message}</span>
      </VisuallyHidden>
    </ParkingMeterArt>
  );
}
