import {useRef, type Ref} from 'react';
import {mergeProps, useFocusRing, useHover, useLink, VisuallyHidden} from 'react-aria';
import {useLightSwitch} from '../exhibits/light-switch/useLightSwitch';
import {getExhibit, type Exhibit, type ExhibitSlug} from './exhibits';
import {ExhibitScene} from './ExhibitScene';
import {ExternalLink} from './ExternalLink';
import {GalleryRoom} from './GalleryRoom';
import {ReactAriaLogo} from './ReactAriaLogo';
import {getSizeStyle} from './sizeStyle';
import './gallery.css';

// Left to right, with the smaller pieces up front and the two red ones on opposite sides.
const rows = [
  {name: 'front', slots: ['car-radio', 'bonsai', 'parking-meter']},
  {name: 'middle', slots: ['breadcrumbs', 'file-drawer']},
  {name: 'back', slots: ['bistro', 'toaster', 'accordion']}
] satisfies {name: string; slots: ExhibitSlug[]}[];
const wallSwitch = getExhibit('light-switch');

interface GalleryProps {
  ref: Ref<HTMLDivElement>;
  /** The exhibit you've walked up to, which leaves its place in the gallery. */
  activeExhibit: Exhibit | null;
  isCovered: boolean;
  isMoving: boolean;
}

/**
 * The exhibition gallery: painted walls, oak flooring, white plinths, and placards, all
 * to scale. Selecting an artifact zooms straight in to its pedestal.
 */
export function Gallery({ref, activeExhibit, isCovered, isMoving}: GalleryProps) {
  return (
    <div
      className="gallery"
      ref={ref}
      inert={isCovered}
      aria-hidden={isCovered || undefined}
      data-moving={isMoving}>
      <main className="gallery-room">
        <GalleryRoom />
        <header className="gallery-title">
          <h1>
            Museum <i>of</i> <span>Interactions</span>
          </h1>
          <ExternalLink href="https://react-aria.adobe.com/" className="gallery-credit">
            Powered by <ReactAriaLogo /> <strong>React Aria</strong>
          </ExternalLink>
        </header>

        <ExhibitRows activeExhibit={activeExhibit} />
      </main>
    </div>
  );
}

function ExhibitRows({activeExhibit}: {activeExhibit: Exhibit | null}) {
  return (
    <ul className="exhibits" aria-label="Exhibits on view">
      {rows.map(({name, slots}) =>
        slots.map((slug, index) => {
          let exhibit = getExhibit(slug);
          let side = index === 0 ? 'left' : index === slots.length - 1 ? 'right' : 'center';
          return (
            <li key={exhibit.slug} data-row={name} data-side={side}>
              <Spotlight />
              <ExhibitLink exhibit={exhibit} isActiveExhibit={exhibit === activeExhibit} />
            </li>
          );
        })
      )}
      <li data-row="wall" style={getSizeStyle(wallSwitch)}>
        <WallSwitch exhibit={wallSwitch} isActiveExhibit={wallSwitch === activeExhibit} />
      </li>
    </ul>
  );
}

/** A lamp on the ceiling track, which comes on when you point at the exhibit below it. */
function Spotlight() {
  return (
    <span className="spotlight" aria-hidden="true">
      <span className="spotlight-beam" />
      <span className="spotlight-lamp" />
      <span className="spotlight-pool" />
    </span>
  );
}

/** Nobody points it out, but it's a real switch. Its placard is what you walk up to. */
function WallSwitch({exhibit, isActiveExhibit}: {exhibit: Exhibit; isActiveExhibit: boolean}) {
  let {lean, control} = useLightSwitch('wall-switch');
  return (
    <>
      <ExhibitLink exhibit={exhibit} isActiveExhibit={isActiveExhibit} isSwitchActive={lean !== undefined} />
      {control}
    </>
  );
}

interface ExhibitLinkProps {
  exhibit: Exhibit;
  isActiveExhibit: boolean;
  /** You're pointing at the artifact, where that isn't part of the link. */
  isSwitchActive?: boolean;
}

function ExhibitLink({exhibit, isActiveExhibit, isSwitchActive = false}: ExhibitLinkProps) {
  let ref = useRef<HTMLAnchorElement>(null);
  let {linkProps, isPressed} = useLink({href: exhibit.path, onFocus: exhibit.artifact.load}, ref);
  let {isHovered, hoverProps} = useHover({onHoverStart: exhibit.artifact.load});
  let {isFocusVisible, focusProps} = useFocusRing();
  // Settles back down as you zoom in, to match the exhibit.
  let isLit = (isHovered || isFocusVisible || isPressed) && !isActiveExhibit;

  return (
    <a
      {...mergeProps(linkProps, hoverProps, focusProps)}
      ref={ref}
      className="exhibit-link"
      style={getSizeStyle(exhibit)}
      data-active-exhibit={isActiveExhibit}
      data-lit={isLit}
      data-focus-visible={isFocusVisible}>
      <VisuallyHidden elementType="span">{exhibit.title}</VisuallyHidden>
      <span className="exhibit-distance" aria-hidden="true">
        <ExhibitScene exhibit={exhibit} artwork={<exhibit.Preview isActive={isLit || isSwitchActive} />} isPreview />
      </span>
    </a>
  );
}
