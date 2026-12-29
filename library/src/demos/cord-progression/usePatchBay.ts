import {useEffect, useRef, useState} from 'react';
import {useFocusRing} from 'react-aria';
import {AudioMixer} from './AudioMixer';

export const cables = [
  {id: 'beat', label: 'Beat', color: '#ffc800'},
  {id: 'bass', label: 'Bass', color: '#ff4b1f'},
  {id: 'chords', label: 'Chords', color: '#4fc38a'},
  {id: 'tune', label: 'Tune', color: '#ff9ccf'}
] as const;

export const sockets = [
  {id: 'speaker', label: 'Speaker'},
  {id: 'echo', label: 'Echo'},
  {id: 'underwater', label: 'Underwater'},
  {id: 'telephone', label: 'Telephone'}
] as const;

export type CableId = (typeof cables)[number]['id'];
export type SocketId = (typeof sockets)[number]['id'];
/** Where each cable is plugged in, if it is. */
export type CableConnections = Record<CableId, SocketId | null>;

interface HeldCable {
  cable: CableId;
  /** What it's over: a socket, or null for thin air. */
  over: SocketId | null;
}

/** The demo's whole state: where each cable is plugged in, and which one is on its way somewhere. */
export function usePatchBay() {
  let [connections, setConnections] = useState<CableConnections>({beat: null, bass: null, chords: null, tune: null});
  let [held, setHeld] = useState<HeldCable | null>(null);
  let mixerRef = useRef<AudioMixer>(null);
  // Always the same four, in the same order.
  let focus = {beat: useFocusRing(), bass: useFocusRing(), chords: useFocusRing(), tune: useFocusRing()};

  useEffect(
    () => () => {
      mixerRef.current?.stop();
      mixerRef.current = null;
    },
    []
  );

  /** Browsers only let sound start while something is being pressed, so this can't wait for an effect. */
  let plug = (cable: CableId, socket: SocketId | null) => {
    if (connections[cable] === socket) return;
    let next = {...connections};
    // One plug to a socket. The one that was there falls out.
    for (let {id} of cables) if (socket && next[id] === socket) next[id] = null;
    next[cable] = socket;
    setConnections(next);
    mixerRef.current ??= new AudioMixer();
    mixerRef.current.play(next);
  };

  return {
    connections,
    held,
    setHeld,
    focus,
    mixerRef,
    plug,
    /** What a press does: on to the next free socket and, after the last one, out. */
    advance(cable: CableId) {
      let from = sockets.findIndex(({id}) => id === connections[cable]) + 1;
      let next = sockets.slice(from).find(({id}) => !Object.values(connections).includes(id));
      plug(cable, next?.id ?? null);
    }
  };
}
export type PatchBayModel = ReturnType<typeof usePatchBay>;
