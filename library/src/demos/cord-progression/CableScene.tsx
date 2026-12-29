import {useEffect, useRef, useState, type RefObject} from 'react';
import {mergeProps, useMove, usePress} from 'react-aria';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {Rope, type Point} from './Rope';
import {cables, sockets, type CableId, type PatchBayModel, type SocketId} from './usePatchBay';

// Everything is in hundredths of the frame.
const xs = [14, 38, 62, 86];
const BOX_BOTTOM = 24;
const SOCKET_Y = 83;
const PLUG = 11.5; // from the cable's end to the plug's shoulder, which seats into the socket
const REACH = 13; // how near a plug has to be let go to go in
const SLACK = [25, 31, 21, 28];

const inSocket = (id: SocketId): Point => ({x: xs[sockets.findIndex(s => s.id === id)], y: SOCKET_Y - PLUG});

/** Where the finger has a plug, while it has one. */
interface Finger extends Point {
  cable: CableId;
}

/** Four boxes with cables hanging out of them, and four sockets. */
export function CableScene({model}: {model: PatchBayModel}) {
  let svg = useRef<SVGSVGElement>(null);
  let fingerRef = useRef<Finger | null>(null);
  let [ropes] = useState(() => Object.fromEntries(cables.map(({id}, i) => [id, new Rope({x: xs[i], y: BOX_BOTTOM}, SLACK[i])])) as Record<CableId, Rope>);
  let [initialPaths] = useState(() => Object.fromEntries(cables.map(({id}) => [id, ropes[id].path])) as Record<CableId, string>);
  useCables(svg, ropes, fingerRef, model);
  let {connections, held, focus} = model;
  return (
    <svg ref={svg} className="patch" viewBox="0 0 100 100">
      <rect className="panel" x="-400" y="73" width="900" height="500" />
      {sockets.map(({id, label}, i) => {
        let inside = cables.find(cable => connections[cable.id] === id);
        return (
          <g key={id} transform={`translate(${xs[i]} ${SOCKET_Y})`} data-target={held?.over === id} className="socket">
            <circle r="7.2" className="socket-ring" style={inside && {fill: inside.color}} />
            <circle r="4.5" className="socket-hole" />
            <text y="13.4">{label}</text>
          </g>
        );
      })}
      {cables.map(({id, label, color}, i) => (
        <g key={id} transform={`translate(${xs[i]} 14)`}>
          <g data-box={id} fill={color}>
            <Box id={id} />
            <text y={id === 'tune' ? 6.8 : 1.5}>{label}</text>
          </g>
        </g>
      ))}
      {cables.map(({id, color}, i) => (
        <g key={id}>
          <path data-cable={id} className="cable-shadow" transform="translate(0.7 1.4)" d={initialPaths[id]} />
          <path data-cable={id} className="cable-outline" d={initialPaths[id]} />
          <path data-cable={id} className="cable" stroke={color} d={initialPaths[id]} />
          <path data-cable={id} data-sheen={id} className="cable-sheen" d={initialPaths[id]} />
          <rect x={xs[i] - 1.9} y={BOX_BOTTOM - 0.8} width="3.8" height="2.4" rx="0.8" className="plug-collar" />
        </g>
      ))}
      {cables.map(({id, color}) => (
        <Plug key={id} id={id} color={color} isFocusVisible={focus[id].isFocusVisible} svg={svg} ropes={ropes} fingerRef={fingerRef} model={model} />
      ))}
    </svg>
  );
}

function Box({id}: {id: CableId}) {
  if (id === 'beat') return <circle r="10.5" />;
  if (id === 'bass') return <rect x="-10" y="-10" width="20" height="20" />;
  if (id === 'chords') return <path d="M-10.5-10h6v20h-6zM-3-10h6v20h-6zM4.5-10h6v20h-6z M-10.5-3.8h21v7.6h-21z" />;
  return <path d="M0-11.5 12.2 10h-24.4z" />;
}

interface PlugProps {
  id: CableId;
  color: string;
  isFocusVisible: boolean;
  svg: RefObject<SVGSVGElement | null>;
  ropes: Record<CableId, Rope>;
  fingerRef: RefObject<Finger | null>;
  model: PatchBayModel;
}

/** Another way to move a cable: pick up its plug and take it to a socket. */
function Plug({id, color, isFocusVisible, svg, ropes, fingerRef, model}: PlugProps) {
  // In pixels. A press is allowed to be a little shaky.
  let drag = useRef({travel: 0, isDragging: false, didDrag: false});
  let {moveProps} = useMove({
    onMoveStart({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current = {travel: 0, isDragging: true, didDrag: false};
      let {x, y} = ropes[id].end;
      fingerRef.current = {cable: id, x, y};
      model.setHeld({cable: id, over: model.connections[id]});
    },
    onMove({pointerType, deltaX, deltaY}) {
      if (pointerType === 'keyboard') return;
      drag.current.travel += Math.hypot(deltaX, deltaY);
      if (drag.current.travel >= 6) drag.current.didDrag = true;
      let {x, y} = fingerRef.current!;
      let scale = 100 / svg.current!.getBoundingClientRect().width;
      fingerRef.current = {cable: id, x: x + deltaX * scale, y: y + deltaY * scale};
      let over = nearest(fingerRef.current);
      model.setHeld(held => (held?.over === over ? held : {cable: id, over}));
    },
    onMoveEnd({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current.isDragging = false;
      if (drag.current.didDrag) model.plug(id, nearest(fingerRef.current!));
      model.setHeld(null);
      fingerRef.current = null;
    }
  });
  let {pressProps} = usePress({
    preventFocusOnPress: true,
    shouldCancelOnPointerExit: true,
    onPressStart() {
      if (!drag.current.isDragging) drag.current.didDrag = false;
    },
    onPress() {
      if (drag.current.didDrag) return;
      model.advance(id);
    }
  });
  let [initialTransform] = useState(() => {
    let {x, y} = ropes[id].end;
    return `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
  });
  return (
    <g {...mergeProps(pressProps, moveProps)} data-plug={id} className="plug" data-seated="false" data-focus-visible={isFocusVisible} transform={initialTransform}>
      <rect className="plug-grip" x="-8" y="-5" width="16" height="25" />
      <rect className="plug-ring-outer" x="-3.3" y="1.6" width="6.6" height={PLUG - 0.6} rx="2" />
      <rect className="plug-ring-inner" x="-3.3" y="1.6" width="6.6" height={PLUG - 0.6} rx="2" />
      <g className="plug-pin-group">
        <rect className="plug-pin" x="-1.3" y={PLUG - 0.8} width="2.6" height="6.2" rx="1" />
        <rect className="plug-tip-band" x="-1.3" y={PLUG + 3} width="2.6" height="0.8" />
      </g>
      <rect className="plug-body" x="-3.3" y="1.6" width="6.6" height={PLUG - 0.6} rx="2" fill={color} />
      <path className="plug-grip-lines" d="M-1.9 5.4h3.8M-1.9 7.6h3.8" />
      <rect x="-2.1" y="-1.3" width="4.2" height="3.3" rx="1" className="plug-collar" />
      <rect x="-2.5" y="1.1" width="5" height="1.1" rx="0.4" className="plug-ferrule" />
    </g>
  );
}

function nearest(plug: Point) {
  let near = sockets
    .map(({id}) => ({id, distance: Math.hypot(inSocket(id).x - plug.x, inSocket(id).y - plug.y)}))
    .sort((a, b) => a.distance - b.distance)[0];
  return near.distance < REACH ? near.id : null;
}

/** Moves the cables. Where each one should be comes from the cable connections; how it gets there is physics. */
function useCables(svg: RefObject<SVGSVGElement | null>, ropes: Record<CableId, Rope>, fingerRef: RefObject<Finger | null>, model: PatchBayModel) {
  let {connections, held, mixerRef} = model;
  let latest = useRef({connections, held});
  let ends = useRef<Partial<Record<CableId, Point>>>({});
  let wake = useRef(() => {});

  useEffect(() => {
    latest.current = {connections, held};
    wake.current();
  }, [connections, held]);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let isFirst = true;
    let levels: Partial<Record<CableId, number>> = {};
    let find = (name: string, id: CableId) => svg.current!.querySelector(`[data-${name}="${id}"]`)!;

    let goal = (id: CableId): Point | null => {
      let {connections, held} = latest.current;
      if (fingerRef.current?.cable === id) return fingerRef.current;
      if (held?.cable === id) {
        // On its way by keyboard, or from behind the page: it hovers over wherever it would go.
        if (held.over) return {...inSocket(held.over), y: inSocket(held.over).y - 9};
        return {x: xs[cables.findIndex(c => c.id === id)], y: 42};
      }
      return connections[id] ? inSocket(connections[id]) : null;
    };

    let step = (now: number) => {
      let isStill = prefersReducedMotion();
      let dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
      last = now;
      let isMoving = false;
      for (let {id} of cables) {
        let rope = ropes[id];
        let to = goal(id);
        let isHeld = fingerRef.current?.cable === id;
        let from = ends.current[id] ?? {...rope.end};
        let end: Point | null = null;
        if (to) {
          let share = isHeld || isStill ? 1 : 1 - Math.exp(-dt * 16);
          end = {x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share};
          if (Math.hypot(to.x - end.x, to.y - end.y) > 0.01) isMoving = true;
        }
        ends.current[id] = end ?? undefined;
        if (isHeld) isMoving = true;
        if (isStill) {
          // Nothing else moves while a plug is held.
          if (isHeld || !fingerRef.current) rope.settle(end, isHeld ? 150 : 900);
        } else {
          if (isFirst) rope.pluck(1.0);
          let level = mixerRef.current?.level(id) ?? 0;
          // Each new note goes down the cable.
          if (level > (levels[id] ?? 0) + 0.25) rope.pluck(level * 0.35);
          levels[id] = Math.max(level, (levels[id] ?? 0) - dt * 4);
          rope.step(dt, end);
          if (rope.energy > 0.0015 || latest.current.connections[id]) isMoving = true;
        }
        let scale = 1 + (levels[id] ?? 0) * 0.09;
        find('box', id).setAttribute('transform', `scale(${scale.toFixed(3)})`);
        let d = rope.path;
        svg.current!.querySelectorAll(`[data-cable="${id}"]`).forEach(el => el.setAttribute('d', d));
        let isSeated = Boolean(latest.current.connections[id] && !isHeld && latest.current.held?.cable !== id && to && Math.hypot(to.x - rope.end.x, to.y - rope.end.y) < 3.5);
        let sheen = find('sheen', id) as SVGPathElement;
        sheen.style.opacity = isSeated ? (isStill ? '0.32' : (0.28 + (levels[id] ?? 0) * 0.42).toFixed(2)) : '';
        let tilt = end ? 0 : rope.tilt;
        let plugEl = find('plug', id) as SVGGElement;
        plugEl.dataset.seated = String(isSeated);
        plugEl.setAttribute('transform', `translate(${rope.end.x.toFixed(2)} ${rope.end.y.toFixed(2)}) rotate(${tilt.toFixed(1)})`);
      }
      isFirst = false;
      frame = isMoving && (!isStill || fingerRef.current) ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    wake.current();
    return () => cancelAnimationFrame(frame);
  }, [svg, ropes, fingerRef, mixerRef]);
}
