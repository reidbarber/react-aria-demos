import {useEffect, useId, useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {mergeProps, useHover, useMove, usePress} from 'react-aria';
import {SpringValue} from './SpringValue';
import {prefersReducedMotion} from './prefersReducedMotion';
import {cornerAt, cut, EAR, foldAt, peelTo, peelWithCreaseAt, restingAngle, type Point} from './pageFold';
import type {SliderModel} from './useSliderField';

interface PageCornerProps {
  peel: SliderModel;
  /** The page being peeled, and the fields to keep in view behind it. */
  page: RefObject<HTMLElement | null>;
  fields: RefObject<HTMLElement | null>;
  /** Called once the page has stopped moving. */
  onRest: (isFlat: boolean) => void;
}

/** What moves by itself: how far the page is peeled, the tilt of its crease, and its corner at rest. */
const createMotion = (peel: number) => ({peel: new SpringValue(peel), angle: new SpringValue(restingAngle(peel)), ear: new SpringValue(EAR)});
type Motion = ReturnType<typeof createMotion>;

const list = (points: Point[]) => points.map(p => p.map(n => n.toFixed(1)).join(' ')).join(', ');

/** Show a single gentle corner peek on the first page opened in a session. */
let hasPeeked = false;

/** The turned-up corner of the page. It draws the slider's value; press to turn, or drag on touch. */
export function PageCorner({peel, page, fields, onRest}: PageCornerProps) {
  let svg = useRef<SVGSVGElement>(null);
  let grad = useRef<SVGLinearGradientElement>(null);
  let gradId = useId();
  let [motion] = useState(() => createMotion(peel.value));
  let [isPeeking, setPeeking] = useState(false);
  let {isHovered, hoverProps} = useHover({});
  let {value, isDragging, isFocusVisible} = peel;

  useEffect(() => {
    if (hasPeeked || prefersReducedMotion() || value > 0 || isHovered || isDragging || isFocusVisible) return;
    let start = window.setTimeout(() => {
      hasPeeked = true;
      setPeeking(true);
    }, 1350);
    return () => clearTimeout(start);
  }, [value, isHovered, isDragging, isFocusVisible]);

  useEffect(() => {
    if (!isPeeking) return;
    let stop = window.setTimeout(() => setPeeking(false), 680);
    return () => clearTimeout(stop);
  }, [isPeeking]);

  let ear = isDragging ? EAR : isHovered || isFocusVisible ? EAR * 1.35 : isPeeking && value === 0 ? EAR * 1.48 : EAR;

  useLayoutEffect(() => {
    let frame = 0;
    let last = 0;
    let draw = () => {
      let {clientWidth: width, clientHeight: height} = svg.current!;
      let fold = foldAt(motion.peel.value, width, motion.ear.value, motion.angle.value);
      let {flat, bare, flap} = cut(fold, width, height);
      page.current!.style.setProperty('clip-path', `polygon(${flat.map(p => p.map(n => `${n.toFixed(1)}px`).join(' ')).join(', ')})`);
      let set = (name: string, points: Point[]) => svg.current!.querySelectorAll(`[data-shape=${name}]`).forEach(e => e.setAttribute('points', list(points)));
      set('flap', flap);
      set('bare', bare);
      set('cast', flap.map(([x, y]) => [x - 7, y + 5]));
      // Keep the focus ring inset from viewport edges so its stroke never clips.
      set(
        'ring',
        flap.map(([x, y]) => [Math.min(width - 3, Math.max(3, x)), Math.min(height - 3, Math.max(3, y))])
      );
      if (grad.current) {
        let tip = cornerAt(fold, width, height);
        let [mx, my] = [(width + tip[0]) / 2, (height + tip[1]) / 2];
        let [dx, dy] = [tip[0] - mx, tip[1] - my];
        let len = Math.hypot(dx, dy) || 1;
        let reach = Math.min(len, 220);
        grad.current.setAttribute('x1', mx.toFixed(1));
        grad.current.setAttribute('y1', my.toFixed(1));
        grad.current.setAttribute('x2', (mx + (dx / len) * reach).toFixed(1));
        grad.current.setAttribute('y2', (my + (dy / len) * reach).toFixed(1));
      }
      // Centered in what's uncovered, once it fits there.
      if (fields.current) {
        let room = [fold.x + (height / 2) * Math.tan(fold.angle), width];
        let own = fields.current.offsetWidth;
        let left = Math.min((room[0] + room[1] - own) / 2, width - own - Math.max(20, width * 0.05));
        fields.current.style.setProperty('--left', `${left.toFixed(1)}px`);
      }
    };
    let step = (now: number) => {
      let dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 20);
      last = now;
      // Under a finger the page has to keep up. Otherwise it swings.
      if (isDragging || prefersReducedMotion()) motion.peel.jump(value);
      if (prefersReducedMotion()) {
        motion.angle.jump(isDragging ? motion.angle.value : restingAngle(value));
        motion.ear.jump(ear);
      }
      let isPeeling = motion.peel.step(value, dt, 90, 17);
      let isLifting = motion.ear.step(ear, dt, 260, 18);
      // A drag tilts the crease itself.
      let isTilting = isDragging || motion.angle.step(restingAngle(motion.peel.value), dt, 200);
      draw();
      if (!isPeeling) onRest(value === 0);
      frame = isPeeling || isLifting || isTilting ? requestAnimationFrame(step) : 0;
    };
    draw();
    frame = requestAnimationFrame(step);
    let observer = new ResizeObserver(draw);
    observer.observe(svg.current!);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value, ear, isDragging, motion, page, fields, onRest]);

  let cornerProps = useCornerInteraction(peel, svg, motion);
  return (
    <svg className="flap" ref={svg} data-open={value > 0} data-dragging={isDragging} data-focus-visible={isFocusVisible} aria-hidden="true">
      <defs>
        <linearGradient ref={grad} id={gradId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" className="flap-stop-crease" />
          <stop offset="28%" className="flap-stop-bend" />
          <stop offset="100%" className="flap-stop-tip" />
        </linearGradient>
      </defs>
      <polygon data-shape="cast" className="flap-cast" />
      <g {...mergeProps(cornerProps, hoverProps)} className="flap-grip">
        <polygon data-shape="bare" className="flap-bare" />
        <polygon data-shape="flap" className="flap-paper" fill={`url(#${gradId})`} />
        <polygon data-shape="ring" className="flap-ring" />
      </g>
    </svg>
  );
}

const DRAG_THRESHOLD = 8;

/** Press to open or close, or drag to peel, across mouse, pen, and touch. */
function useCornerInteraction({state, value, inputRef}: SliderModel, svg: RefObject<SVGSVGElement | null>, motion: Motion) {
  let drag = useRef({
    startPeel: 0,
    peel: 0,
    held: [0, 0] as Point,
    isCrease: false,
    isDragging: false,
    didDrag: false,
    dx: 0,
    dy: 0,
    speed: 0,
    time: 0
  });

  let {moveProps} = useMove({
    onMoveStart({pointerType}) {
      if (pointerType === 'keyboard') return;
      drag.current = {
        startPeel: value,
        peel: value,
        held: [0, 0],
        isCrease: false,
        isDragging: false,
        didDrag: false,
        dx: 0,
        dy: 0,
        speed: 0,
        time: 0
      };
    },
    onMove({pointerType, deltaX, deltaY}) {
      if (pointerType === 'keyboard') return;
      let d = drag.current;
      let {clientWidth: width, clientHeight: height} = svg.current!;
      if (!d.isDragging) {
        d.dx += deltaX;
        d.dy += deltaY;
        if (Math.hypot(d.dx, d.dy) < DRAG_THRESHOLD) return;
        // Pick the page up from the exact crease position currently drawn, with no jump.
        let fold = foldAt(motion.peel.value, width, motion.ear.value, motion.angle.value);
        motion.ear.jump(EAR);
        let corner = cornerAt(fold, width, height);
        d.isCrease = corner[0] < 0;
        d.held = d.isCrease ? [fold.x + d.dx, d.dy] : [corner[0] + d.dx, corner[1] + d.dy];
        d.peel = peelWithCreaseAt(fold.x, width);
        d.isDragging = true;
        d.didDrag = true;
        state.setThumbDragging(0, true);
      } else {
        d.held = [d.held[0] + deltaX, d.held[1] + deltaY];
      }
      let before = d.peel;
      if (d.isCrease) {
        d.peel = peelWithCreaseAt(d.held[0], width);
        motion.angle.jump(restingAngle(d.peel));
      } else {
        let {peel, angle} = peelTo(d.held, width, height);
        d.peel = peel;
        motion.angle.jump(angle);
      }
      d.speed = d.speed * 0.6 + (d.peel - before) * 0.4;
      d.time = performance.now();
      state.setThumbPercent(0, d.peel);
    },
    onMoveEnd({pointerType}) {
      if (pointerType === 'keyboard') return;
      let d = drag.current;
      if (!d.isDragging) return;
      d.isDragging = false;
      let flick = performance.now() - d.time < 100 && Math.abs(d.speed) > 0.01 ? Math.sign(d.speed) : 0;
      let shouldOpen = flick !== 0 ? flick > 0 : d.startPeel < 0.5 ? d.peel > 0.25 : d.peel >= 0.75;
      inputRef.current?.focus({preventScroll: true});
      state.setThumbPercent(0, shouldOpen ? 1 : 0);
      state.setThumbDragging(0, false);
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
      inputRef.current?.focus({preventScroll: true});
      state.setThumbPercent(0, value < 0.5 ? 1 : 0);
    }
  });

  return mergeProps(pressProps, moveProps);
}
