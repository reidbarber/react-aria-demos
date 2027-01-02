import {LightSwitchArt} from './LightSwitchArt';
import {useLightSwitch} from './useLightSwitch';

/** The working switch: the shared drawing, with a real one laid over the plate. */
export default function LightSwitch() {
  let {isOn, lean, control} = useLightSwitch('artifact-control light-switch');
  return (
    <LightSwitchArt isOn={isOn} lean={lean}>
      {control}
    </LightSwitchArt>
  );
}
