import {useEffect, useRef, useState} from 'react';
import {useRadioGroupState, useSliderState, useToggleState} from 'react-stately';
import {RadioReceiver} from './RadioReceiver';
import {stations, type StationId} from './stations';

const percent = new Intl.NumberFormat('en', {style: 'percent'});

function createReceiver(volume: number) {
  if (typeof AudioContext === 'undefined') return null;
  try {
    return new RadioReceiver(volume);
  } catch {
    return null;
  }
}

/**
 * Everything the radio knows: which preset is pushed in, whether it's switched on, and how loud it is.
 * The needle, the knobs, the light in the dial, and the sound all follow from these.
 */
export function useCarRadio(isClosing: boolean) {
  let [isOn, setOn] = useState(false);
  let receiver = useRef<RadioReceiver | null>(null);
  let levelRef = useRef(0.6);
  // Create and resume audio inside the user gesture so stricter autoplay policies allow playback.
  let wake = () => {
    receiver.current ??= createReceiver(levelRef.current);
    receiver.current?.resume();
  };

  let presets = useRadioGroupState({
    onChange() {
      wake();
      setOn(true);
    }
  });
  let station = presets.selectedValue as StationId | null;
  let power = useToggleState({
    isSelected: isOn,
    onChange(nextOn) {
      if (nextOn) wake();
      setOn(nextOn);
      // Nothing has been picked yet, so it comes on wherever the needle already is.
      if (nextOn && !station) presets.setSelectedValue(stations[0].id);
    }
  });

  let volume = useSliderState({
    defaultValue: 0.6,
    minValue: 0,
    maxValue: 1,
    step: 0.05,
    numberFormatter: percent,
    onChange() {
      receiver.current?.resume();
    }
  });
  let level = volume.getThumbValue(0);

  useEffect(() => {
    // Browsers only allow sound after a press, so there's no receiver until the first one.
    if (isOn && station && !isClosing) receiver.current ??= createReceiver(levelRef.current);
    receiver.current?.tune(isOn && !isClosing ? station : null);
  }, [isOn, station, isClosing]);
  useEffect(() => {
    levelRef.current = level;
    receiver.current?.setVolume(level);
  }, [level]);
  useEffect(
    () => () => {
      receiver.current?.close();
      receiver.current = null;
    },
    []
  );

  return {presets, power, volume, station, isOn};
}
