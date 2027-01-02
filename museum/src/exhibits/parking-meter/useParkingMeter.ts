import {useEffect, useReducer, useRef} from 'react';
import {playCoinInsert, playMeterExpire} from '../../shared/foley';
import {formatMinutes, LIMIT, NICKEL} from './meter';

/** Time goes by quicker in here: a minute every second. */
const MS_PER_SIMULATED_MINUTE = 1000;

interface Parking {
  minutes: number;
  /** Counts the nickels, so each one can be seen going in. */
  nickels: number;
  /** Bumped on each spoken event so repeated messages at the 60-minute cap still announce. */
  announcement: number;
  /** For screen readers, when something happens. The minutes going by are in the meter itself. */
  message: string;
}

const EXPIRED: Parking = {minutes: 0, nickels: 0, announcement: 0, message: ''};

function parkingMeterReducer({minutes, nickels, announcement, message}: Parking, action: 'pay' | 'tick'): Parking {
  if (action === 'pay') {
    let wasFull = minutes >= LIMIT;
    minutes = Math.min(minutes + NICKEL, LIMIT);
    return {
      minutes,
      nickels: nickels + 1,
      announcement: announcement + 1,
      message: wasFull ? `Meter is full at ${formatMinutes(LIMIT)}.` : `${formatMinutes(minutes)} on the meter.`
    };
  }
  minutes = Math.max(minutes - 1, 0);
  if (minutes === 0) return {minutes, nickels, announcement: announcement + 1, message: 'Time expired.'};
  return {minutes, nickels, announcement, message};
}

/** How much time is left. The needle, the flag and the real meter all come from this. */
export function useParkingMeter() {
  let [parking, dispatch] = useReducer(parkingMeterReducer, EXPIRED);
  let isRunning = parking.minutes > 0;
  let {nickels} = parking;
  let wasRunning = useRef(false);

  // Each nickel winds the clock again, so its first minute is a whole one.
  useEffect(() => {
    if (!isRunning) return;
    let timer = setInterval(() => dispatch('tick'), MS_PER_SIMULATED_MINUTE);
    return () => clearInterval(timer);
  }, [isRunning, nickels]);

  useEffect(() => {
    if (wasRunning.current && !isRunning) playMeterExpire();
    wasRunning.current = isRunning;
  }, [isRunning]);

  return {
    ...parking,
    insertNickel: () => {
      playCoinInsert();
      dispatch('pay');
    }
  };
}
