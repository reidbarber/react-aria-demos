import {useCallback, useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import type {Exhibit} from './exhibits';
import {createZoomAnimations} from './exhibitZoom';
import {prefersReducedMotion} from './prefersReducedMotion';

interface MuseumView {
  /** The exhibit currently open, or zooming in or out. */
  exhibit: Exhibit | null;
  isOpen: boolean;
  isMoving: boolean;
}

/** Keep the outgoing scene mounted until the zoom finishes, including mid-flight reversals. */
export function useExhibitTransition(initial: Exhibit | null) {
  let galleryRef = useRef<HTMLDivElement>(null);
  let openExhibitRef = useRef<HTMLDivElement>(null);
  let zoomAnimations = useRef<Animation[]>([]);
  let frameId = useRef(0);
  let transitionId = useRef(0);
  let activeZoomId = useRef(0);
  let activeCrossfadeId = useRef(0);

  let [view, setView] = useState<MuseumView>({exhibit: initial, isOpen: !!initial, isMoving: false});
  let currentView = useRef(view);

  let transitionTo = useCallback((next: Exhibit | null) => {
    let requestId = ++transitionId.current;
    let {exhibit, isOpen} = currentView.current;
    if (next === (isOpen ? exhibit : null)) return;

    let commitView = (nextView: MuseumView) => {
      currentView.current = nextView;
      flushSync(() => setView(nextView));
    };

    let stopZoom = () => {
      activeZoomId.current = 0;
      cancelAnimationFrame(frameId.current);
      frameId.current = 0;
      zoomAnimations.current.forEach(animation => animation.cancel());
      zoomAnimations.current = [];
    };

    let findLink = ({path}: Exhibit) => galleryRef.current!.querySelector<HTMLElement>(`a[href="${path}"]`)!;

    /** To the heading of the exhibit you've walked up to, or back to the link you left from. */
    let moveFocus = (exhibit: Exhibit) => {
      let target = next ? openExhibitRef.current!.querySelector('h1')! : findLink(exhibit);
      target.focus({preventScroll: true});
    };

    let crossfade = (exhibit: Exhibit) => {
      let commit = () => {
        if (transitionId.current !== requestId) return;
        commitView({exhibit: next, isOpen: !!next, isMoving: false});
        stopZoom();
        if (!next) findLink(exhibit).scrollIntoView({block: 'nearest'});
        moveFocus(exhibit);
      };

      if (typeof document.startViewTransition === 'function') {
        activeCrossfadeId.current = requestId;
        document.documentElement.dataset.transition = 'switch';
        let clear = () => {
          if (activeCrossfadeId.current === requestId) {
            delete document.documentElement.dataset.transition;
          }
        };
        let transition = document.startViewTransition(commit);
        // A viewport resize can skip the animation even when the view commits successfully.
        void transition.ready.catch(() => {});
        transition.finished.then(clear, clear);
      } else {
        commit();
      }
    };

    let movingExhibit = next ?? exhibit!;
    // Exhibit-to-exhibit history jump, failed chunk, or reduced motion: crisp crossfade.
    if ((next && exhibit && next !== exhibit) || (next && !next.artifact.getLoaded()) || prefersReducedMotion()) {
      crossfade(movingExhibit);
      return;
    }

    let isFresh = !zoomAnimations.current.length;
    commitView({exhibit: movingExhibit, isOpen: !!next, isMoving: true});
    moveFocus(movingExhibit);

    if (isFresh) {
      let link = findLink(movingExhibit);
      if (!next) link.scrollIntoView({block: 'nearest'});
      zoomAnimations.current = createZoomAnimations(galleryRef.current!, openExhibitRef.current!, link, !next);
    }

    activeZoomId.current = requestId;
    let play = () => {
      if (activeZoomId.current !== requestId || !zoomAnimations.current.length) return;
      frameId.current = 0;
      let rate = next ? 1 : -1;
      for (let animation of zoomAnimations.current) {
        animation.playbackRate = rate;
        animation.play();
      }
    };

    zoomAnimations.current[0].onfinish = () => {
      if (activeZoomId.current !== requestId) return;
      // Remove the live stage before resetting its scale.
      commitView({exhibit: next, isOpen: !!next, isMoving: false});
      stopZoom();
    };

    if (isFresh) {
      cancelAnimationFrame(frameId.current);
      frameId.current = requestAnimationFrame(play);
    } else {
      play();
    }
  }, []);

  useEffect(
    () => () => {
      transitionId.current++;
      cancelAnimationFrame(frameId.current);
      zoomAnimations.current.forEach(animation => animation.cancel());
      zoomAnimations.current = [];
    },
    []
  );

  return {view, galleryRef, openExhibitRef, transitionTo};
}
