import type {Exhibit} from './exhibits';
import {HookLinks} from './HookLinks';
import './wall-label.css';

/** The placard on the front of a plinth. From across the gallery it's the same one, only too far away to use. */
export function WallLabel({exhibit, isPreview}: {exhibit: Exhibit; isPreview: boolean}) {
  return (
    <div className="wall-label" role={isPreview ? undefined : 'complementary'} aria-label={isPreview ? undefined : 'Exhibit placard'}>
      <p className="wall-label-title">
        <em>{exhibit.title}</em>, {exhibit.year}
      </p>
      <p className="wall-label-medium">{exhibit.medium}</p>
      <p className="wall-label-origin">{exhibit.origin}</p>
      <p className="wall-label-note">{exhibit.note}</p>
      <HookLinks hooks={exhibit.hooks} slug={exhibit.slug} isPreview={isPreview} />
    </div>
  );
}
