import {useRef, useState, type ReactNode} from 'react';
import {useKeyboard} from 'react-aria';
import {PageCorner} from './PageCorner';
import {HookLinks, type HookName} from './HookLinks';
import {SliderField} from './SliderField';
import {useSliderField} from './useSliderField';

interface StageProps {
  title: string;
  /** The demo's folder name, which is also its class name. */
  slug: string;
  /** The React Aria hooks it's made with, most important first. */
  hooks: HookName[];
  /** Only pages with controls embedded in the artwork opt in. */
  interactiveArt?: boolean;
  art: ReactNode;
  /** The demo's real controls. The same elements serve both sides of the page. */
  children: ReactNode;
}

/**
 * A page of the book. Peel it back, and behind it are the controls that were running it all along.
 *
 * While the page lies flat, those controls are transparent and laid over the art, so exploring by
 * touch with a screen reader finds them where they appear to be.
 */
export function Stage({title, slug, hooks, art, interactiveArt = false, children}: StageProps) {
  let page = useRef<HTMLDivElement>(null);
  let fields = useRef<HTMLDivElement>(null);
  let [isFlat, setFlat] = useState(true);
  let peel = useSliderField({
    label: 'Peel back the page',
    minValue: 0,
    maxValue: 1,
    step: 0.001,
    keyboardStep: 0.1,
    defaultValue: 0,
    format: {style: 'percent'}
  });
  let controlsOverlayArt = isFlat && peel.value === 0;
  let {keyboardProps} = useKeyboard({
    onKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        peel.state.setThumbPercent(0, peel.value < 0.5 ? 1 : 0);
      } else {
        e.continuePropagation();
      }
    }
  });
  return (
    <div className={`stage ${slug}`}>
      <div className="art" aria-hidden={!interactiveArt || !controlsOverlayArt} inert={interactiveArt && !controlsOverlayArt} ref={page}>
        {art}
      </div>
      <PageCorner peel={peel} page={page} fields={fields} onRest={setFlat} />
      <form className="controls" aria-label={title} data-place={controlsOverlayArt ? 'over' : 'behind'} onSubmit={e => e.preventDefault()}>
        <div className="fields" ref={fields}>
          <p className="sheet-title" aria-hidden="true">
            {title}
          </p>
          {children}
          <HookLinks hooks={hooks} slug={slug} />
        </div>
      </form>
      <div {...keyboardProps} className="peel-control" data-place="over" data-side={peel.value > 0.5 ? 'left' : 'right'}>
        <SliderField slider={peel} />
      </div>
    </div>
  );
}
