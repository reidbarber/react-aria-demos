import type {CSSProperties, ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {folds, type FoldId} from './folds';
import './accordion.css';

interface AccordionArtProps {
  openFold?: FoldId | null;
  hoveredFold?: FoldId | null;
  /** Lets a little air into every fold. */
  isBreathing?: boolean;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

/** Widths that the stylesheet also uses, to work out where everything is while the bellows move. */
const PLEAT = {width: 20, folds: 4, top: 58, bottom: 197, depth: 2.6};
const PAPER = {width: 76, folds: 6, top: 58, bottom: 197, depth: 5};
/** How far up the drawing the back of the bellows is. */
const BELLOWS_DEPTH = 9;

const WHITE_KEYS = 14;
const KEY_HEIGHT = 11.3;
const KEYS_TOP = 45;
/** Which white keys have a black one after them, from C. */
const HAS_BLACK_KEY = [true, true, false, true, true, true, false];

/**
 * A piano accordion, seen from the audience and a little above. The gallery and the exhibit share this drawing, so
 * zooming in is the same picture getting bigger.
 */
export function AccordionArt({openFold = null, hoveredFold = null, isBreathing = false, children}: AccordionArtProps) {
  let {id, url} = useSvgIds();
  // The stylesheet eases these numbers, and places every part of the drawing from them.
  let air = Object.fromEntries(folds.map((fold, index) => [`--air-${index}`, fold.id === openFold ? 1 : isBreathing ? 0.07 : 0]));

  return (
    <div className="artifact accordion-artifact" style={air as CSSProperties}>
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}red`}>
            <stop offset="0%" stopColor="#7d1018" />
            <stop offset="22%" stopColor="#d23a3a" />
            <stop offset="48%" stopColor="#b5202a" />
            <stop offset="100%" stopColor="#74101a" />
          </linearGradient>
          <linearGradient id={`${id}red-top`} x2="0%" y2="100%">
            <stop stopColor="#8f1720" />
            <stop offset="70%" stopColor="#d8494a" />
            <stop offset="100%" stopColor="#ee7f78" />
          </linearGradient>
          <linearGradient id={`${id}key-top`} x2="0%" y2="100%">
            <stop stopColor="#bdb4a1" />
            <stop offset="100%" stopColor="#f4efe2" />
          </linearGradient>
          <linearGradient id={`${id}inset`} x2="0%" y2="100%">
            <stop stopColor="#000" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}chrome`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="42%" stopColor="#cfccc6" />
            <stop offset="55%" stopColor="#7f7d78" />
            <stop offset="100%" stopColor="#efede8" />
          </linearGradient>
          <linearGradient id={`${id}pleat`}>
            <stop offset="0%" stopColor="#5c5753" />
            <stop offset="45%" stopColor="#34312f" />
            <stop offset="100%" stopColor="#171615" />
          </linearGradient>
          <linearGradient id={`${id}crease`}>
            <stop stopColor="#d0b88d" />
            <stop offset="18%" stopColor="#f4e5c4" />
            <stop offset="49%" stopColor="#fff9e9" />
            <stop offset="51%" stopColor="#ead9b8" />
            <stop offset="88%" stopColor="#d6bf96" />
            <stop offset="100%" stopColor="#ab8e65" />
          </linearGradient>
          {/* Diffuse light softens the folds where the copy is printed. */}
          <linearGradient id={`${id}vellum`} x2="0%" y2="100%">
            <stop stopColor="#fff7e6" stopOpacity="0" />
            <stop offset="23%" stopColor="#fff7e6" stopOpacity="0.78" />
            <stop offset="77%" stopColor="#fff7e6" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#fff7e6" stopOpacity="0" />
          </linearGradient>
          <g id={`${id}guard`}>
            <path d="M-3.4 0L0 -2.6L3.4 0L0 2.8Z" fill={url('chrome')} stroke="#4d4842" strokeWidth="0.45" />
            <path d="M-2.4 0L0 -1.8V1.8Z" fill="white" opacity="0.5" />
          </g>
          <linearGradient id={`${id}ebony`} x2="0%" y2="100%">
            <stop stopColor="#77726d" />
            <stop offset="28%" stopColor="#393632" />
            <stop offset="68%" stopColor="#191817" />
            <stop offset="100%" stopColor="#080706" />
          </linearGradient>
          <linearGradient id={`${id}key`}>
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="9%" stopColor="#fffdf5" />
            <stop offset="70%" stopColor="#f4efe2" />
            <stop offset="100%" stopColor="#cbc4b6" />
          </linearGradient>
          <ShadowFilters id={id} />
        </defs>

        <g className="accordion-shadow">
          <ellipse rx="70" ry="7" fill="#141413" opacity="0.22" filter={url('contact')} />
          <ellipse cy="-0.5" rx="66" ry="3.2" fill="#141413" opacity="0.32" filter={url('contact-close')} />
        </g>

        {folds.map((fold, index) => (
          <g key={fold.id} className="accordion-fold" data-fold={index}>
            <g className="accordion-paper">
              {foldTops(PAPER, ['#d8c49c', '#f3e6c9'])}
              <path d={zigzag(PAPER)} fill="#f6ecd6" />
              {pleats(PAPER, url('crease'))}
              <path d={zigzag(PAPER)} fill={url('vellum')} />
              {(['top', 'bottom'] as const).map(side => (
                <g key={side}>
                  <path d={edge(PAPER, side)} fill="none" stroke="#37332f" strokeWidth="2.6" strokeLinejoin="round" />
                  {getEdge(PAPER, side).map(([x, y], i) =>
                    i % 2 === 1 && <use key={x} href={`#${id}guard`} x={x} y={y} />
                  )}
                </g>
              ))}
            </g>
            {foldTops(PLEAT, ['#24211f', '#57524d'])}
            {pleats(PLEAT, url('pleat'))}
            <path d={edge(PLEAT, 'top')} fill="none" stroke="#d6d3cc" strokeWidth="1.7" strokeLinejoin="round" />
            <path d={edge(PLEAT, 'bottom')} fill="none" stroke="#d6d3cc" strokeWidth="1.7" strokeLinejoin="round" />
            <g className="accordion-tab" data-hovered={hoveredFold === fold.id} data-open={openFold === fold.id}>
              <rect x="3.5" y="82" width="13" height="92" rx="3" stroke="#8d7f63" strokeWidth="0.6" />
              <path className="accordion-tab-plus" d="M10 88.6 v6" />
              <path d="M7 91.6 h6" />
              <text transform="translate(12.8 134) rotate(-90)" textAnchor="middle">
                {fold.label}
              </text>
            </g>
          </g>
        ))}

        {/* Keyboard side */}
        <g className="accordion-treble">
          <path d="M0.5 44 L5 36 H27 V44 Z" fill={url('key-top')} stroke="#635e56" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M23.8 48 L28 38 C29 34.5 32 33 37 33 H49 C51 33 52 34 52 36 L50 46 Z" fill={url('red-top')} stroke="#5a0b12" strokeWidth="0.8" strokeLinejoin="round" />
          <rect x="0" y={KEYS_TOP - 1.5} width="26" height={WHITE_KEYS * KEY_HEIGHT + 3} rx="2" fill="#635e56" />
          {Array.from({length: WHITE_KEYS}, (_, index) => (
            <g key={index} transform={`translate(0.8 ${KEYS_TOP + index * KEY_HEIGHT})`}>
              <rect y="0.25" width="24" height={KEY_HEIGHT - 0.5} rx="1" fill={url('key')} />
              <path d="M0.4 9.4L2 8.5H24V10.9H1Z" fill="#9d8f74" opacity="0.3" />
              <path d="M1.5 8.5V1.4H22" fill="none" stroke="#fff" strokeWidth="0.8" />
            </g>
          ))}
          {Array.from({length: WHITE_KEYS - 1}, (_, index) =>
            HAS_BLACK_KEY[index % 7] ? (
              <g key={index} transform={`translate(9 ${KEYS_TOP + (index + 1) * KEY_HEIGHT})`}>
                <rect x="0.8" y="-2.4" width="15" height="7.6" rx="1.2" fill="#493622" opacity="0.27" />
                <rect y="-3.4" width="16" height="6.8" rx="1" fill="#131211" />
                <path d="M0.5 2.7V-2.7L2 -2V1.7Z" fill="#4c4944" />
                <rect x="2" y="-2.5" width="13" height="4.6" rx="0.6" fill={url('ebony')} />
                <path d="M2.5 -2.2H13" stroke="#b5aea4" strokeWidth="0.45" />
              </g>
            ) : null
          )}
          <path d="M23 52 C23 46 27 43 33 43 H47 C49 43 50 44 50 46 V202 C50 204 49 205 47 205 H33 C27 205 23 202 23 196 Z" fill={url('red')} stroke="#5a0b12" strokeWidth="0.8" />
          <path d="M27.5 54 C27.5 49.5 30 47.4 34 47.4 H45" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          <rect x="30" y="60" width="13" height="128" rx="6.5" fill={url('chrome')} />
          {Array.from({length: 14}, (_, index) => (
            <g key={index}>
              <rect x="32.5" y={66.5 + index * 8.5} width="8" height="4.2" rx="2.1" fill="#3b0a0e" />
              <rect x="32.5" y={66.5 + index * 8.5} width="8" height="2.4" rx="1.2" fill={url('inset')} />
              <path d={`M34 ${71.1 + index * 8.5} h5`} stroke="#fff" strokeWidth="0.6" strokeLinecap="round" opacity="0.8" />
            </g>
          ))}
        </g>

        {/* Bass side */}
        <g className="accordion-bass">
          <path d="M0 50 L-2 40 C-2 38 -1 37 1 37 H12 C19 37 23 39 24.5 44 L27.3 56 Z" fill={url('red-top')} stroke="#5a0b12" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M0 50 C0 48 1 47 3 47 H14 C23 47 28 52 28 61 V191 C28 200 23 205 14 205 H3 C1 205 0 204 0 202 Z" fill={url('red')} stroke="#5a0b12" strokeWidth="0.8" />
          <path d="M5 51.4 H14 C19.5 51.4 23 54 23.6 59" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.42" />
          {Array.from({length: 30}, (_, index) => (
            <g key={index} transform={`translate(${8 + (index % 3) * 6} ${71 + Math.floor(index / 3) * 11 + (index % 3) * 2.4})`}>
              <circle cy="1.1" r="2.1" fill="#4d0a10" opacity="0.75" />
              <circle r="1.9" fill="#fbf4e2" stroke="#8d7f63" strokeWidth="0.3" />
              <circle cx="-0.5" cy="-0.6" r="0.7" fill="#fff" />
            </g>
          ))}
        </g>
      </svg>
      {children}
    </div>
  );
}

type Bellows = typeof PLEAT;

/** Points along one edge, standing out in the middle of each fold. */
function getEdge({width, folds: count, top, bottom, depth}: Bellows, side: 'top' | 'bottom') {
  let step = width / count / 2;
  return Array.from({length: count * 2 + 1}, (_, index) => {
    let peak = index % 2 ? depth : 0;
    return [index * step, side === 'top' ? top - peak : bottom + peak] as const;
  });
}

const toPath = (points: (readonly [number, number])[]) => `M${points.map(point => point.join(' ')).join(' L')}`;
const edge = (bellows: Bellows, side: 'top' | 'bottom') => toPath(getEdge(bellows, side));
const zigzag = (bellows: Bellows) => `${toPath([...getEdge(bellows, 'top'), ...getEdge(bellows, 'bottom').reverse()])} Z`;

/** The tops of the folds, running back from the front edge. They catch the light on alternate sides. */
function foldTops(bellows: Bellows, fills: [string, string]) {
  let top = getEdge(bellows, 'top');
  return (
    <>
      {top.slice(1).map(([x, y], index) => {
        let [lastX, lastY] = top[index];
        return <path key={x} d={`M${lastX} ${lastY} L${x} ${y} V${y - BELLOWS_DEPTH} L${lastX} ${lastY - BELLOWS_DEPTH} Z`} fill={fills[index % 2]} />;
      })}
      <path d={toPath(top.map(([x, y]) => [x, y - BELLOWS_DEPTH] as const))} fill="none" stroke="#a5a099" strokeWidth="0.9" strokeLinejoin="round" />
    </>
  );
}

/** Shades each fold from the side facing the light to the side facing away. */
function pleats(bellows: Bellows, fill: string) {
  let top = getEdge(bellows, 'top');
  let bottom = getEdge(bellows, 'bottom');
  return Array.from({length: bellows.folds}, (_, index) => {
    let start = index * 2;
    return <path key={index} d={`${toPath([...top.slice(start, start + 3), ...bottom.slice(start, start + 3).reverse()])} Z`} fill={fill} />;
  });
}

/** The accordion in the gallery, folded up. It takes a breath when you come near. */
export function AccordionPreview({isActive}: {isActive: boolean}) {
  return <AccordionArt isBreathing={isActive} />;
}
