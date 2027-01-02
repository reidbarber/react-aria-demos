import type {ReactNode} from 'react';
import type {Exhibit} from './exhibits';
import {Stand} from './Stand';
import {WallLabel} from './WallLabel';
import './exhibit-scene.css';

interface ExhibitSceneProps {
  exhibit: Exhibit;
  artwork: ReactNode;
  /** Seen from across the gallery, where it's a picture inside a link. */
  isPreview?: boolean;
}

/**
 * An artifact on its plinth, with a placard on the front, or on the wall, with its placard next to it. The
 * gallery shows this same scene scaled down, so everything is already in the right place, at the right size,
 * when you zoom in.
 */
export function ExhibitScene({exhibit, artwork, isPreview = false}: ExhibitSceneProps) {
  let contents = (
    <>
      <div className="scene-artwork">
        {exhibit.stand && <Stand {...exhibit.stand} />}
        {artwork}
      </div>
      <div className="scene-label">
        <WallLabel exhibit={exhibit} isPreview={isPreview} />
      </div>
    </>
  );
  return (
    <div className="exhibit-scene" data-on-wall={exhibit.isOnWall}>
      {exhibit.isOnWall ? <div className="scene-wall">{contents}</div> : <><Plinth />{contents}</>}
    </div>
  );
}

function Plinth() {
  return (
    <div className="scene-plinth" aria-hidden="true">
      <span className="plinth-top" />
      <span className="plinth-body" />
      <span className="plinth-shadow-gap" />
    </div>
  );
}
