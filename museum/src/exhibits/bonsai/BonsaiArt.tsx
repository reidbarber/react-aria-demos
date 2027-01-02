import {memo, type CSSProperties, type ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import type {Key} from 'react-stately';
import {boughs, INITIALLY_EXPANDED, TAG_HEIGHT, tagWidth, type Branch, type Species, type WoodPoint} from './branches';
import './bonsai.css';

interface BonsaiArtProps {
  expandedKeys?: ReadonlySet<Key>;
  hoveredBranch?: Key | null;
  /** A little air moves through the leaves. */
  isRustling?: boolean;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

type Foliage = Species | 'crown';

/** Every branch, and the ones it grows from, furthest first. */
interface PlacedBranch {
  branch: Branch;
  parents: string[];
  spinePath: string;
  limbPath: string;
}
const placedBranches: PlacedBranch[] = [];
(function place(branches: Branch[], parents: string[]) {
  for (let branch of branches) {
    placedBranches.push({branch, parents, spinePath: spine(branch.wood), limbPath: limb(branch.wood)});
    if (branch.branches) place(branch.branches, [...parents, branch.id]);
  }
})(boughs, []);

/**
 * A bonsai in a glazed pot. The gallery and the exhibit share this drawing, so zooming in is the same
 * picture getting bigger. Every branch is always in it, folded away until the ones it grows from open.
 */
export function BonsaiArt({expandedKeys = INITIALLY_EXPANDED, hoveredBranch = null, isRustling = false, children}: BonsaiArtProps) {
  let {id, url} = useSvgIds();
  let places = placedBranches.map(({branch, parents, spinePath, limbPath}) => ({
    branch,
    spinePath,
    limbPath,
    isExpanded: expandedKeys.has(branch.id),
    // Further out takes longer to grow, and is the first to fold.
    growth: {'data-grown': parents.every(parent => expandedKeys.has(parent)), style: {'--depth': Math.max(0, parents.length - 1)} as CSSProperties}
  }));

  return (
    <div className="artifact bonsai-artifact" data-rustling={isRustling}>
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}bark`}>
            <stop stopColor="#8b6a4c" />
            <stop offset="40%" stopColor="#6f5138" />
            <stop offset="100%" stopColor="#3f2b1d" />
          </linearGradient>
          <linearGradient id={`${id}glaze`} x2="0%" y2="100%">
            <stop stopColor="#4d7f97" />
            <stop offset="35%" stopColor="#2f5f7a" />
            <stop offset="100%" stopColor="#1b3d54" />
          </linearGradient>
          <linearGradient id={`${id}sheen`}>
            <stop stopColor="#fff" stopOpacity="0" />
            <stop offset="22%" stopColor="#fff" stopOpacity="0.34" />
            <stop offset="42%" stopColor="#fff" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#00101c" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={`${id}moss`} x2="0%" y2="100%">
            <stop stopColor="#8aa050" />
            <stop offset="100%" stopColor="#4d6330" />
          </linearGradient>
          <linearGradient id={`${id}tag`} x2="0%" y2="100%">
            <stop stopColor="#fffaf0" />
            <stop offset="100%" stopColor="#eddfc2" />
          </linearGradient>
          <ShadowFilters id={id} />
          {(Object.keys(SPRIGS) as Foliage[]).map(species => (
            <g key={species} id={`${id}${species}`}>
              {SPRIGS[species]}
            </g>
          ))}
          {/* Wood is uncovered from the inside out */}
          {places.map(({branch, spinePath, growth}) => (
            <mask key={branch.id} id={`${id}${branch.id}-growth`} maskUnits="userSpaceOnUse" x="0" y="-30" width="280" height="250">
              <path {...growth} className="bonsai-growth" d={spinePath} pathLength="1" fill="none" stroke="#fff" strokeWidth="13" />
            </mask>
          ))}
        </defs>

        <ellipse cx="142" cy="206" rx="72" ry="7" fill="#141413" opacity="0.22" filter={url('contact')} />
        <ellipse cx="142" cy="205.5" rx="58" ry="3.4" fill="#141413" opacity="0.36" filter={url('contact-close')} />

        {/* The feet of the pot, and moss over the soil */}
        <path d="M96 200H112L109 206H98ZM172 200H188L186 206H175Z" fill="#142f41" />
        <path d="M90 181 Q98 174 116 175 Q142 169 168 175 Q186 174 194 181 Z" fill={url('moss')} />
        <path d="M100 178.4h1M109 177h1.2M118 178.6h.8M165 177.6h1M174 178.8h1.2M183 178.2h.9M157 178.8h.8" stroke="#c3d183" strokeWidth="1" strokeLinecap="round" />

        {/* Everything that grows from behind the trunk */}
        {places.map(({branch, spinePath, limbPath}) => (
          <g key={branch.id} mask={url(`${branch.id}-growth`)}>
            <path d={limbPath} fill={url('bark')} stroke="#38261a" strokeWidth="0.5" />
            <path d={spinePath} transform="translate(0 -0.7)" fill="none" stroke="#a98562" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}

        <path d={ROOTS} fill={url('bark')} stroke="#38261a" strokeWidth="0.5" />
        <path d={TRUNK_LIMB} fill={url('bark')} stroke="#38261a" strokeWidth="0.6" />
        <path d={BARK_LIGHT} fill="none" stroke="#b08e6b" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
        <path d={BARK_DARK} fill="none" stroke="#2d1d12" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />

        {/* The front of the pot */}
        <path d="M88 184 H196 L189 199 Q188 202 184 202 H100 Q96 202 95 199 Z" fill={url('glaze')} stroke="#142f41" strokeWidth="0.7" />
        <path d="M88 184 H196 L189 199 Q188 202 184 202 H100 Q96 202 95 199 Z" fill={url('sheen')} />
        <rect x="84" y="179.5" width="116" height="7" rx="2.4" fill={url('glaze')} stroke="#142f41" strokeWidth="0.7" />
        <path d="M87 181.2H197" stroke="#b9dcec" strokeWidth="0.9" strokeLinecap="round" opacity="0.75" />

        {/* Strings come down from under the leaves, a double thread looped through each tag. */}
        {places.map(({branch: {id: key, leaves, tag: {x, y}}, growth}) => (
          <path
            key={key}
            {...growth}
            className="bonsai-string"
            d={`M${x - 0.9} ${leaves.y - 2} Q${x - 1.3} ${y - 11} ${x} ${y - TAG_HEIGHT / 2 - 1.2} Q${x + 1.3} ${y - 11} ${x + 0.9} ${leaves.y - 2}`}
          />
        ))}

        <g transform="translate(149 43)">
          <g className="bonsai-leaves" data-grown="true">
            <Leaves species="crown" size={1.2} seed={3} href={`#${id}crown`} />
          </g>
        </g>
        {places.map(({branch: {id: key, leaves}, growth}, index) => (
          <g key={key} transform={`translate(${leaves.x} ${leaves.y})`}>
            <g {...growth} className="bonsai-leaves">
              <Leaves species={leaves.species} size={leaves.size} seed={index + 11} href={`#${id}${leaves.species}`} />
            </g>
          </g>
        ))}

        {/* Paper tags, swinging gently on their strings when pointed at */}
        {places.map(({branch, isExpanded, growth}) => {
          let width = tagWidth(branch);
          let {x, y} = branch.tag;
          let [left, right, top, bottom] = [x - width / 2, x + width / 2, y - TAG_HEIGHT / 2, y + TAG_HEIGHT / 2];
          let paper = `M${left + 1.5} ${top} H${x - 4} Q${x - 2.6} ${top} ${x - 2.2} ${top - 1.4} A2.3 2.3 0 0 1 ${x + 2.2} ${top - 1.4} Q${x + 2.6} ${top} ${x + 4} ${top} H${right - 1.5} L${right} ${top + 1.5} V${bottom - 1.5} L${right - 1.5} ${bottom} H${left + 1.5} L${left} ${bottom - 1.5} V${top + 1.5} Z`;
          return (
            <g key={branch.id} {...growth} className="bonsai-tag" data-hovered={hoveredBranch === branch.id} data-expanded={isExpanded}>
              <g className="bonsai-tag-size" style={{transformOrigin: `${x}px ${y}px`}}>
                <g className="bonsai-tag-sway" style={{transformOrigin: `${x}px ${top - 1.2}px`}}>
                  <path d={paper} transform="translate(0.7 1.3)" fill="#1a140c" opacity="0.26" />
                  <path className="bonsai-tag-paper" d={paper} fill={url('tag')} stroke="#a08a63" strokeWidth="0.45" />
                  <circle cx={x} cy={top - 1.2} r="0.95" fill="#4a3a26" stroke="#b5562f" strokeWidth="0.6" />
                  <text x={x + (branch.branches ? 3.4 : 0)} y={y + 2.45} textAnchor="middle">
                    {branch.label}
                  </text>
                  {branch.branches && (
                    <g className="bonsai-tag-mark" transform={`translate(${left + 5.4} ${y})`}>
                      <path d="M-2.2 0H2.2" />
                      <path className="bonsai-tag-plus" d="M0 -2.2V2.2" />
                    </g>
                  )}
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}

const TRUNK: WoodPoint[] = [[141, 182, 33], [136, 168, 23], [128, 150, 20], [127, 132, 18], [136, 116, 16], [147, 101, 14], [149, 86, 11], [144, 71, 9.5], [143, 57, 7], [149, 44, 4], [152, 34, 2]];
const TRUNK_LIMB = limb(TRUNK);
const ROOTS = 'M128 172 C122 177 112 177 106 180.5 H176 C170 177 160 177 155 171 Z';
const BARK_LIGHT = 'M128 173C124 164 121 152 121.5 140M127 121C132 113 140 106 142 96M145 88C146 80 142 74 141 65M133 160C129 153 128 146 129 138';
const BARK_DARK = 'M150 176C144 168 138 158 136 147M136 135C137 126 145 119 151 108M153 96C154 88 152 80 148 72M142 178C139 172 137 168 134 164M133 128C135 123 138 119 142 115';

/** A smooth line through the middle of some wood. */
function spine(points: WoodPoint[]) {
  return smooth(points.map(([x, y]) => [x, y]));
}

/** Its outline, tapering toward a rounded tip. */
function limb(points: WoodPoint[]) {
  let sides = points.map(([x, y, thickness], index) => {
    let [x1, y1] = points[Math.max(0, index - 1)];
    let [x2, y2] = points[Math.min(points.length - 1, index + 1)];
    let length = Math.hypot(x2 - x1, y2 - y1);
    let [dx, dy] = [((y1 - y2) / length) * (thickness / 2), ((x2 - x1) / length) * (thickness / 2)];
    return [[x + dx, y + dy], [x - dx, y - dy]] as const;
  });
  let back = sides.map(side => side[1]).reverse();
  let tip = points.at(-1)![2] / 2;
  return `${smooth(sides.map(side => side[0]))} A${tip} ${tip} 0 0 0 ${back[0].map(round).join(' ')} ${smooth(back).replace(/^M\S+ \S+/, '')} Z`;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

/** Catmull-Rom, which goes through every point, written as cubic curves. */
function smooth(points: (readonly [number, number])[]) {
  let at = (index: number) => points[Math.min(points.length - 1, Math.max(0, index))];
  let curves = points.slice(1).map((end, index) => {
    let [before, start, after] = [at(index - 1), at(index), at(index + 2)];
    let handles = [0, 1].map(axis => start[axis] + (end[axis] - before[axis]) / 6)
      .concat([0, 1].map(axis => end[axis] - (after[axis] - start[axis]) / 6));
    return `C${[...handles, ...end].map(round).join(' ')}`;
  });
  return `M${points[0].map(round).join(' ')} ${curves.join(' ')}`;
}

/** What one little cluster of each looks like. They take their color from where they are in the pad. */
const SPRIGS: Record<Foliage, ReactNode> = {
  crown: <path d="M0 0C-4 -0.4 -5.4 -3 -3.6 -4.8C-4 -7.4 -0.6 -8.6 0.8 -6.8C3.4 -7.6 5.4 -5 4 -3C4.6 -1 2 0.4 0 0Z" />,
  juniper: <path d="M0 0.6L-1.2 -1.4L-4.6 -1.2L-2.8 -3L-5 -5L-2.2 -4.8L-2.6 -7.6L-0.3 -5.6L1.4 -8L1.8 -5.2L4.8 -6L3 -3.6L5 -2L1.8 -1.8Z" />,
  pine: <path d="M0 0.5L-6.4 -1.4L-1.6 -1.7L-5.8 -4.8L-1.1 -2.9L-3.2 -7.6L-0.4 -3.4L0 -8.6L0.5 -3.4L3.4 -7.5L1.2 -2.9L5.9 -4.7L1.7 -1.7L6.4 -1.2Z" />,
  elm: <path d="M0 0C-3.6 0 -5 -2.6 -4.8 -4.6C-2.4 -4.8 -0.4 -3 0 0ZM0 0C3.6 0 5 -2.6 4.8 -4.6C2.4 -4.8 0.4 -3 0 0ZM0 -1C-2.2 -3.4 -1.6 -6.4 0 -7.8C1.6 -6.4 2.2 -3.4 0 -1Z" />,
  maple: <path d="M0 1L-0.5 -1.2L-4.4 0.2L-2.8 -2L-6 -4L-2.6 -4.2L-3.4 -7L-1 -5.4L0 -8.8L1 -5.4L3.4 -7L2.6 -4.2L6 -4L2.8 -2L4.4 0.2L0.5 -1.2Z" />,
  trident: <path d="M0 1L-0.7 -1.6C-2.8 -1.6 -4.2 -3 -5.6 -5.6C-3.6 -5 -2.4 -5 -1.8 -4.8C-1.8 -6.6 -1 -7.8 0 -9C1 -7.8 1.8 -6.6 1.8 -4.8C2.4 -5 3.6 -5 5.6 -5.6C4.2 -3 2.8 -1.6 0.7 -1.6Z" />,
  fullmoon: <path d="M0 0.6L-0.5 -1L-3 0L-3.2 -1.6L-5.4 -2.4L-4 -4L-4.6 -6.2L-2.4 -6L-1.4 -8L0 -6.6L1.4 -8L2.4 -6L4.6 -6.2L4 -4L5.4 -2.4L3.2 -1.6L3 0L0.5 -1Z" />,
  cherry: <Blossom center="#a92f5f" />,
  apricot: <Blossom center="#c9474c" />
};

function Blossom({center}: {center: string}) {
  return (
    <g transform="translate(0 -4)">
      {[0, 72, 144, 216, 288].map(angle => (
        <path key={angle} d="M0 0C-3.2 -1.4 -2.8 -5 -0.7 -5.1L0 -4.4L0.7 -5.1C2.8 -5 3.2 -1.4 0 0Z" transform={`rotate(${angle})`} />
      ))}
      <circle r="1.1" fill={center} />
    </g>
  );
}

/** From the shade underneath to where the light falls. */
const COLORS: Record<Foliage, [string, string, string, string]> = {
  crown: ['#264a2c', '#3a6a3a', '#578a48', '#82ae5e'],
  juniper: ['#234a42', '#356a5a', '#4f8b72', '#80b594'],
  pine: ['#173f2c', '#25593a', '#3d7a4a', '#6aa35f'],
  elm: ['#5c6d1f', '#83942c', '#aab842', '#d3db70'],
  maple: ['#7c1a1a', '#ab2a22', '#d2472d', '#ef7747'],
  trident: ['#92390f', '#c25a17', '#e4812a', '#f8ae54'],
  fullmoon: ['#946208', '#c58c14', '#e8b52e', '#fbd968'],
  cherry: ['#b0537c', '#d67ba0', '#f0a5c0', '#fdd3e0'],
  apricot: ['#b39a93', '#dcc5bd', '#f5e5df', '#fffaf6']
};

/**
 * A cloud of leaves, the way they're pruned: flat underneath, and domed on top. It's scattered the same
 * way every time.
 */
const Leaves = memo(function Leaves({species, size, seed, href}: {species: Foliage; size: number; seed: number; href: string}) {
  let random = seededRandom(seed);
  let [width, height] = [23 * size, 20 * size];
  let colors = COLORS[species];
  let sprigs = Array.from({length: Math.round(16 + 26 * size)}, (_, index) => {
    // Back to front is top to bottom, so each one overlaps the one behind it.
    let level = 1 - (index + random() * 0.6) / (17 + 26 * size);
    let reach = Math.sqrt(1 - (level * 0.96) ** 2) * width * 0.95;
    let x = (random() * 2 - 1) * reach;
    let light = level * 0.72 + random() * 0.34 - (x / width) * 0.14;
    return {x, y: 4 - level * (height - 5), angle: (x / width) * 46 + random() * 30 - 15, scale: (0.72 + random() * 0.34) * (0.55 + 0.45 * size), color: colors[Math.min(3, Math.max(0, Math.floor(light * 4)))]};
  });
  return (
    <>
      <path transform="scale(0.84 0.72)" d={`M${-width} 1C${-width * 1.04} ${-height * 0.5} ${-width * 0.55} ${-height} 0 ${-height}S${width * 1.04} ${-height * 0.5} ${width} 1Q${width * 0.6} 5 ${width * 0.25} 2.6T${-width * 0.4} 3.4T${-width} 1Z`} fill={colors[0]} />
      {sprigs.map(({x, y, angle, scale, color}, index) => (
        <use key={index} href={href} fill={color} transform={`translate(${round(x)} ${round(y)}) rotate(${round(angle)}) scale(${round(scale)})`} />
      ))}
    </>
  );
});

function seededRandom(seed: number) {
  let value = seed * 7919;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** The bonsai in the gallery. Its leaves stir when you come near. */
export function BonsaiPreview({isActive}: {isActive: boolean}) {
  return <BonsaiArt isRustling={isActive} />;
}
