import {useRef, type CSSProperties} from 'react';
import {mergeProps, useButton, useDrag, useDrop} from 'react-aria';
import {cables, sockets, type PatchBayModel, type SocketId} from './usePatchBay';

type Cable = (typeof cables)[number];

/** Four things to drag, and the places to drop them. */
export function PatchBay({model}: {model: PatchBayModel}) {
  return (
    <div className="bay" data-holding={model.held != null}>
      <Slot id={null} label="Unplugged" row={0} model={model} />
      {sockets.map(({id, label}, i) => (
        <Slot key={id} id={id} label={label} row={i + 1} model={model} />
      ))}
      {cables.map((cable, i) => (
        <Chip key={cable.id} cable={cable} index={i} model={model} />
      ))}
    </div>
  );
}

/** A socket, or the place for cables that aren't in one. */
function Slot({id, label, row, model}: {id: SocketId | null; label: string; row: number; model: PatchBayModel}) {
  let ref = useRef<HTMLDivElement>(null);
  let {held, setHeld, plug, connections} = model;
  let here = `from-${id}`;
  let {dropProps, isDropTarget} = useDrop({
    ref,
    // Anywhere but where it already is.
    getDropOperation: types => (types.has(here) || !types.has('cable') ? 'cancel' : 'move'),
    onDropEnter: () => setHeld(held => held && {...held, over: id}),
    onDropExit: () => setHeld(held => (held?.over === id ? {...held, over: null} : held)),
    onDrop: () => held && plug(held.cable, id)
  });
  let inside = cables.filter(cable => connections[cable.id] === id).map(cable => cable.label);
  return (
    <div
      {...dropProps}
      ref={ref}
      role="group"
      aria-label={id ? `${label} socket, ${inside[0] ? `${inside[0]} plugged in` : 'empty'}` : label}
      tabIndex={-1}
      className="slot-box"
      data-socket={id ?? 'none'}
      data-drop-target={isDropTarget}
      style={{gridRow: row + 1}}>
      <span className="slot-name">{label}</span>
    </div>
  );
}

function Chip({cable, index, model}: {cable: Cable; index: number; model: PatchBayModel}) {
  let ref = useRef<HTMLDivElement>(null);
  let {connections, held, setHeld, advance, focus} = model;
  let {isFocusVisible, focusProps} = focus[cable.id];
  let socket = sockets.findIndex(({id}) => id === connections[cable.id]);
  let {dragProps, dragButtonProps} = useDrag({
    hasDragButton: true,
    getItems: () => [{cable: cable.id, [`from-${connections[cable.id]}`]: cable.id, 'text/plain': cable.label}],
    getAllowedDropOperations: () => ['move'],
    onDragStart: () => setHeld({cable: cable.id, over: null}),
    onDragEnd() {
      setHeld(null);
      ref.current?.focus({preventScroll: true});
    }
  });
  let {buttonProps} = useButton(
    {
      ...dragButtonProps,
      elementType: 'div',
      // The keyboard and screen readers start a drag. A plain press is a way to do it without dragging.
      onPress(e) {
        if (e.pointerType === 'keyboard' || e.pointerType === 'virtual') dragButtonProps.onPress?.(e);
        else advance(cable.id);
      }
    },
    ref
  );
  return (
    <div
      {...mergeProps(dragProps, buttonProps, focusProps)}
      ref={ref}
      aria-label={`${cable.label} cable, ${socket < 0 ? 'unplugged' : `plugged in to ${sockets[socket].label}`}`}
      className="plug-chip"
      data-cable={cable.id}
      data-loose={socket < 0}
      data-dragging={held?.cable === cable.id}
      data-focus-visible={isFocusVisible}
      style={{gridRow: socket + 2, '--index': index, '--color': cable.color} as CSSProperties}>
      {cable.label}
    </div>
  );
}
