import {useLayoutEffect, useRef, type CSSProperties} from 'react';
import {Stage} from '../../shared/Stage';
import {isDarkAt, skyAt} from './dayCycle';
import {StreetScene} from './StreetScene';
import {TimeField} from './TimeField';
import {useTimeOfDay} from './useTimeOfDay';
import './all-hours.css';

export default function AllHoursDemo({title}: {title: string}) {
  let model = useTimeOfDay();
  let sky = useRef<HTMLDivElement>(null);
  let editing = model.focused !== null;

  // iOS can both shrink and pan the visible area without resizing the fixed page.
  // Keep the painted clock and its transparent controls in the same viewport.
  useLayoutEffect(() => {
    let viewport = window.visualViewport;
    if (!editing || !viewport) return;
    let style = sky.current!.style;
    let height = document.documentElement.clientHeight;
    let lastResize = -Infinity;
    let reset = () => {
      style.removeProperty('--visible-top');
      style.removeProperty('--visible-height');
      style.removeProperty('--keyboard-duration');
    };
    let update = () => {
      if (viewport.scale !== 1) return reset();
      // Ease single jumps, but follow successive keyboard animation frames directly.
      if (height !== viewport.height) {
        let now = performance.now();
        let streaming = now - lastResize < 80;
        style.setProperty('--keyboard-duration', streaming ? '0ms' : '220ms');
        lastResize = now;
        height = viewport.height;
      }
      style.setProperty('--visible-top', `${viewport.offsetTop}px`);
      style.setProperty('--visible-height', `${viewport.height}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      reset();
    };
  }, [editing]);

  return (
    <div ref={sky} className="under-sky" data-dark={isDarkAt(model.hour)} style={{'--bg': skyAt(model.hour)} as CSSProperties}>
      <Stage interactiveArt title={title} slug="all-hours" hooks={['useTimeField', 'useMove']} art={<StreetScene model={model} />}>
        <TimeField model={model} />
      </Stage>
    </div>
  );
}
