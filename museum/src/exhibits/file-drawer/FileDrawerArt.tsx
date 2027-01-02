import type {CSSProperties, ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {folders, INITIAL_ARRANGEMENT, TAB, tabX, type Arrangement, type Folder, type FolderId} from './folders';
import './file-drawer.css';

interface FileDrawerArtProps {
  arrangement?: Arrangement;
  /** Lifted a little, to show it's the one you'd get. */
  raisedFolder?: FolderId | null;
  onArrive?: (id: FolderId) => void;
  /** Wraps what's written on a folder. */
  renderPanel?: (folder: Folder, contents: ReactNode) => ReactNode;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

// Light reaches the front of the stack. The other cards sit in progressively deeper shade.
const MANILA = ['#ffebbd', '#e8c88a', '#d7ae70', '#c49658'];
const defaultRenderPanel = (_: Folder, contents: ReactNode) => contents;

/**
 * An oak card file with its folders standing in it. The gallery and the exhibit share this drawing,
 * so zooming in is the same picture getting bigger. Each folder is its own layer, so it can be lifted
 * out from behind the others and put down in front.
 */
export function FileDrawerArt({arrangement = INITIAL_ARRANGEMENT, raisedFolder = null, onArrive, renderPanel = defaultRenderPanel, children}: FileDrawerArtProps) {
  let {id, url} = useSvgIds();
  let {order, arriving} = arrangement;

  return (
    <div className="artifact file-drawer-artifact">
      {children}
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}oak`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d9a565" />
            <stop offset="18%" stopColor="#c48b4c" />
            <stop offset="85%" stopColor="#ad7539" />
            <stop offset="100%" stopColor="#8a5926" />
          </linearGradient>
          <linearGradient id={`${id}brass`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbeab5" />
            <stop offset="40%" stopColor="#d3aa52" />
            <stop offset="62%" stopColor="#8f6a24" />
            <stop offset="100%" stopColor="#dcb965" />
          </linearGradient>
          <linearGradient id={`${id}slot`} x2="0%" y2="100%">
            <stop stopColor="#582707" stopOpacity="0" />
            <stop offset="100%" stopColor="#582707" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id={`${id}cup`} x2="0%" y2="100%">
            <stop stopColor="#fff3bc" />
            <stop offset="30%" stopColor="#deb358" />
            <stop offset="65%" stopColor="#92651d" />
            <stop offset="90%" stopColor="#eac573" />
            <stop offset="100%" stopColor="#916121" />
          </linearGradient>
          <ShadowFilters id={id} />
        </defs>
        <ellipse cx="140" cy="206" rx="104" ry="7" fill="#141413" opacity="0.2" filter={url('contact')} />
        <ellipse cx="140" cy="205.5" rx="104" ry="3.5" fill="#141413" opacity="0.32" filter={url('contact-close')} />
        {/* Inside the drawer, behind the folders */}
        <path d="M45 126 H235 L245 143 H35 Z" fill="#3d2712" />
        <path d="M45 126 L35 143 H42 L52 126 Z M235 126 L245 143 H238 L228 126 Z" fill="#b57f42" />
      </svg>

      {folders.map((folder, index) => {
        let rank = order.indexOf(folder.id);
        let from = arriving[folder.id];
        return (
          <div
            key={folder.id}
            className="folder"
            style={{'--rank': rank, '--from': from ?? rank} as CSSProperties}
            data-raised={raisedFolder === folder.id}
            data-arriving={from !== undefined}
            onAnimationEnd={event => {
              if (event.target === event.currentTarget) onArrive?.(folder.id);
            }}>
            <svg viewBox={VIEW_BOX} aria-hidden="true">
              <path d={getOutline(tabX(index))} fill={MANILA[rank]} stroke="#a57f3e" strokeWidth="0.8" />
              <path d={`M${tabX(index) + 7} ${TAB.top + 1.6} H${tabX(index) + TAB.width - 7}`} stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
              <path d="M52 137 H228" stroke="#a57f3e" strokeWidth="0.5" opacity="0.5" />
              <text x={tabX(index) + TAB.width / 2} y={TAB.top + 11.4} textAnchor="middle">
                {folder.label}
              </text>
              <g transform="translate(180 78)" className="folder-sketch">
                <Sketch id={folder.id} />
              </g>
            </svg>
            {renderPanel(
              folder,
              <div className="folder-writing">
                <p className="folder-heading">{folder.heading}</p>
                <p>{folder.text}</p>
              </div>
            )}
          </div>
        );
      })}

      <svg className="file-drawer-front" viewBox={VIEW_BOX} aria-hidden="true">
        <rect x="46" y="130" width="188" height="11" fill={url('slot')} />
        <rect x="34" y="140" width="212" height="66" rx="3" fill={url('oak')} stroke="#6f4519" strokeWidth="0.8" />
        {GRAIN.map(d => (
          <path key={d} d={d} fill="none" stroke="#7d4f20" strokeWidth="0.7" opacity="0.32" />
        ))}
        <path d="M37 142 H243" stroke="#ffe7b6" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M36 142L41 147 M244 142L239 147 M36 204L41 199 M244 204L239 199" stroke="#71431b" opacity="0.7" />
        <rect x="40" y="146" width="200" height="54" rx="2" fill="none" stroke="#7d4f20" strokeWidth="0.8" opacity="0.65" />
        <path d="M41 199H239" stroke="#ffda92" opacity="0.52" />

        {/* Rolled brass label holder with two slotted fasteners. */}
        <rect x="103" y="152" width="74" height="19" rx="2.5" fill="#63350f" opacity="0.6" />
        <rect x="103" y="150.5" width="74" height="18.5" rx="2" fill={url('brass')} stroke="#775518" strokeWidth="0.6" />
        <rect x="112" y="153.2" width="56" height="13" rx="0.8" fill="#fbf4e2" stroke="#916121" strokeWidth="0.5" />
        {[107.5, 172.5].map(x => (
          <g key={x} transform={`translate(${x} 160)`}>
            <circle r="1.9" fill={url('cup')} stroke="#613812" strokeWidth="0.45" />
            <path d="M-1.15 0.8L1.15 -0.8" stroke="#62401a" strokeWidth="0.6" />
          </g>
        ))}
        <text x="140" y="162.7" textAnchor="middle">Tabs</text>

        {/* The flared pull casts a crescent of shadow under the lip. */}
        <ellipse cx="140" cy="191" rx="23" ry="6" fill="#492109" opacity="0.58" filter={url('contact-close')} />
        <path d="M118 186Q140 208 162 186Z" fill="#3d1f0b" />
        <path d="M116 190Q118 175 140 175Q162 175 164 190Q140 195 116 190Z" fill={url('cup')} stroke="#704718" strokeWidth="0.8" />
        <path d="M118 189Q140 193 162 189" fill="none" stroke="#ffe69f" strokeWidth="1" />
      </svg>
    </div>
  );
}

const GRAIN = [
  'M35 151 Q70 149 101 153 M180 155 Q207 151 245 153',
  'M35 164 C80 160 90 168 107 165 M173 166 C200 162 220 169 245 164',
  'M35 176 C70 180 95 172 118 178 M162 178 C190 172 215 181 245 175',
  'M35 188 C60 184 90 192 118 188 M162 189 C185 193 215 185 245 190',
  'M35 199 C80 196 120 203 160 199 S220 197 245 201'
];

/** One sheet of card, with a rounded tab standing up from the top edge. */
function getOutline(tab: number) {
  let {top, width, height} = TAB;
  let edge = top + height;
  let right = tab + width;
  return `M46 158 V${edge + 3} Q46 ${edge} 49 ${edge} H${tab - 2} C${tab + 1} ${edge} ${tab + 1.5} ${edge - 2} ${tab + 2} ${edge - 5} L${tab + 3} ${top + 4} Q${tab + 3.6} ${top} ${tab + 7} ${top} H${right - 7} Q${right - 3.6} ${top} ${right - 3} ${top + 4} L${right - 2} ${edge - 5} C${right - 1.5} ${edge - 2} ${right - 1} ${edge} ${right + 2} ${edge} H231 Q234 ${edge} 234 ${edge + 3} V158 Z`;
}

/** A delicate archival patent-style ink drawing in the corner of each folder. */
function Sketch({id}: {id: FolderId}) {
  switch (id) {
    case 'cards':
      return (
        <>
          <path d="M7 11 V6 H19 V11 H41 V35 H7 Z" strokeWidth="0.6" opacity="0.35" transform="translate(-3 2)" />
          <path d="M4 9 V4.5 Q4 3.5 5 3.5 H15 Q16 3.5 16.5 4.5 L17.5 9 H40 V34 H4 Z" />
          <path d="M4 13.5 H40" strokeWidth="0.7" opacity="0.7" />
          <path d="M9 18.5 H35 M9 23.5 H35 M9 28.5 H26" strokeWidth="0.85" />
          <circle cx="10.5" cy="6.6" r="0.7" fill="#7a5a28" stroke="none" />
        </>
      );
    case 'folders':
      return (
        <>
          <path d="M18 11 V7.5 Q18 6.5 19 6.5 H28 Q29 6.5 29.5 7.5 L30.5 11 H39 V32" strokeWidth="0.85" opacity="0.55" />
          <path d="M11 14 V10.5 Q11 9.5 12 9.5 H21 Q22 9.5 22.5 10.5 L23.5 14 H37 V33" strokeWidth="0.95" opacity="0.75" />
          <path d="M4 35 V14 Q4 13 5 13 H14 Q15 13 15.5 14 L16.5 17 H36 V35 Z" />
          <path d="M4 21 H36" strokeWidth="0.65" opacity="0.55" />
        </>
      );
    case 'software':
      return (
        <>
          <path d="M6 4 H38 V26 H6 Z" />
          <path d="M9.5 7.5 H34.5 V22.5 H9.5 Z" strokeWidth="0.85" />
          <path d="M15 26 V29.5 H29 V26" strokeWidth="0.9" />
          <path d="M4 35 L7 30.5 H37 L40 35 Z" />
          <path d="M10 32.8 H34" strokeWidth="0.7" opacity="0.6" />
          <path d="M13 12.5 H25 M13 16.5 H21 M13 19.5 H16" strokeWidth="0.85" />
          <path d="M17.5 18.2 V20.4" strokeWidth="1.2" />
        </>
      );
    case 'browsers':
      return (
        <>
          <path d="M4 7 H40 V34 H4 Z" />
          <path d="M4 14.5 H40" />
          <path d="M7 14.5 V10.5 Q7 9.5 8 9.5 H18 Q19 9.5 19.5 10.5 L20.5 14.5" />
          <path d="M21 14.5 V10.5 Q21 9.5 22 9.5 H31 Q32 9.5 32.5 10.5 L33.5 14.5" opacity="0.65" />
          <path d="M8 18.5 H36" strokeWidth="0.7" opacity="0.55" />
          <path d="M9 23.5 H34 M9 28 H27" strokeWidth="0.85" />
        </>
      );
  }
}

/** The drawer in the gallery. The front folder rises when you come near. */
export function FileDrawerPreview({isActive}: {isActive: boolean}) {
  return <FileDrawerArt raisedFolder={isActive ? INITIAL_ARRANGEMENT.order[0] : null} />;
}
