import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {mergeProps, useButton, useFocusRing, useHover} from 'react-aria';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {BILL, CashPile, type Piece} from './CashPile';
import type {CashAmountModel} from './useCashAmount';

/** The amount, and exactly that much money. Press some of it to take it away. */
export function CashScene({model}: {model: CashAmountModel}) {
  let {cents, removeCents} = model;
  let root = useRef<HTMLDivElement>(null);
  let [pile] = useState(() => new CashPile());
  let [pieces, setPieces] = useState<Piece[]>([]);
  // The one that was pressed, so that it's the one that goes.
  let pressed = useRef<number | null>(null);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let refresh = true;
    let step = (now: number) => {
      let dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
      last = now;
      let isMoving = !prefersReducedMotion() && pile.step(dt);
      if (prefersReducedMotion()) pile.settle();
      let next = pile.pieces;
      // Refresh disabled states once when pieces start leaving, then only on membership changes.
      if (refresh) {
        setPieces([...next]);
        refresh = false;
      } else {
        setPieces(shown => shown.length === next.length ? shown : [...next]);
      }
      draw(root.current!, pile);
      frame = isMoving ? requestAnimationFrame(step) : 0;
    };
    let observer = new ResizeObserver(() => {
      if (!pile.resize(root.current!.clientWidth, root.current!.clientHeight)) return;
      pile.setAmount(cents, null);
      refresh = true;
      frame ||= requestAnimationFrame(step);
    });
    pile.resize(root.current!.clientWidth, root.current!.clientHeight);
    pile.setAmount(cents, pressed.current);
    pressed.current = null;
    observer.observe(root.current!);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [cents, pile]);

  // The final frame can run before React mounts new buttons, especially with reduced motion.
  useLayoutEffect(() => draw(root.current!, pile), [pieces, pile]);

  return (
    <>
      <div ref={root} className="pile">
        {pieces.map(piece => (
          <MoneyButton
            key={piece.id}
            piece={piece}
            unit={pile.unit}
            onTake={restoreFocus => {
              pressed.current = piece.id;
              removeCents(piece.money.cents);
              if (restoreFocus) model.inputRef.current?.focus({preventScroll: true});
            }}
          />
        ))}
      </div>
      <Amount model={model} />
    </>
  );
}

function draw(root: HTMLDivElement, pile: CashPile) {
  for (let button of root.children) {
    let piece = pile.pieces.find(({id}) => id === Number(button.getAttribute('data-id')));
    if (piece) (button as HTMLElement).style.transform = `translate(${piece.x}px, ${piece.y}px) translate(-50%, -50%) rotate(${piece.angle}rad)`;
  }
}

function MoneyButton({piece, unit, onTake}: {piece: Piece; unit: number; onTake: (restoreFocus: boolean) => void}) {
  let ref = useRef<HTMLButtonElement>(null);
  let {buttonProps} = useButton({isDisabled: piece.isLeaving, onPress: e => onTake(e.pointerType === 'keyboard' || e.pointerType === 'virtual')}, ref);
  let {isHovered, hoverProps} = useHover({isDisabled: piece.isLeaving});
  let {isFocusVisible, focusProps} = useFocusRing();
  let width = piece.radius ? 2 * piece.radius : unit;
  let height = piece.radius ? width : unit * BILL;
  let label = piece.radius ? piece.money.text : `$${piece.money.text}`;
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      ref={ref}
      className="piece"
      data-id={piece.id}
      data-hovered={isHovered}
      data-focus-visible={isFocusVisible}
      aria-label={`Remove ${label}`}
      style={{width, height, borderRadius: piece.radius ? '50%' : '2%'}}>
      <svg aria-hidden="true" viewBox={`${-width / unit / 2} ${-height / unit / 2} ${width / unit} ${height / unit}`}>
        {'radius' in piece.money ? (
          <>
            <circle r={piece.money.radius} fill={piece.money.color} className="coin" />
            <circle r={piece.money.radius * 0.84} className="coin-edge" />
            <text className="coin-text" y={piece.money.radius * 0.23} fontSize={piece.money.radius * 0.66}>
              {piece.money.text}
            </text>
          </>
        ) : (
          <>
            <rect x="-0.5" y={-BILL / 2} width="1" height={BILL} rx="0.02" className="bill" />
            <rect x="-0.46" y={-BILL / 2 + 0.04} width="0.92" height={BILL - 0.08} rx="0.01" className="bill-edge" />
            <ellipse rx="0.19" ry="0.15" className="bill-middle" />
            <text y="0.068" fontSize="0.19" className="bill-value">
              {piece.money.text}
            </text>
            <text x="-0.36" y="-0.07" fontSize="0.075">
              {piece.money.text}
            </text>
            <text x="0.36" y="0.125" fontSize="0.075">
              {piece.money.text}
            </text>
          </>
        )}
      </svg>
    </button>
  );
}

/** The field's own text, with its caret and selection. */
function Amount({model}: {model: CashAmountModel}) {
  let {state, selection} = model;
  let text = state.inputValue;
  let [from, to] = selection ?? [0, 0];
  return (
    <div className="amount" aria-hidden="true">
      <span className="amount-step" data-disabled={!state.canDecrement}>
        −
      </span>
      <span className="amount-text" data-editing={selection != null} style={{fontSize: `min(1em, ${(88 / Math.max(6, text.length)).toFixed(2)}vw)`}}>
        {text.slice(0, from)}
        {selection && (from === to ? <i className="amount-caret" /> : <mark>{text.slice(from, to)}</mark>)}
        {text.slice(selection ? to : 0)}
      </span>
      <span className="amount-step" data-disabled={!state.canIncrement}>
        +
      </span>
    </div>
  );
}
