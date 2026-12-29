import {useCallback, useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {prefersReducedMotion} from '../shared/prefersReducedMotion';
import {findBookByPath, type Book} from './books';
import {createZoomAnimations} from './bookZoom';

interface LibraryView {
  /** The book that is open, or on its way in or out. */
  book: Book | null;
  isOpen: boolean;
  isMoving: boolean;
}

export function useBookNavigation() {
  let shelfRef = useRef<HTMLDivElement>(null);
  let openBookRef = useRef<HTMLDivElement>(null);
  let zoomAnimations = useRef<Animation[]>([]);
  let frameId = useRef(0);
  let navigationId = useRef(0);
  // A pending load can supersede a navigation without stopping the current zoom.
  let activeZoomId = useRef(0);
  let activeTransitionId = useRef(0);
  let [view, setView] = useState<LibraryView>(() => {
    let book = findBookByPath(location.pathname);
    return {book, isOpen: !!book, isMoving: false};
  });
  let currentView = useRef(view);

  /** Opens a book, or closes the open one. Changing direction halfway turns it around. */
  let navigateToBook = useCallback((next: Book | null) => {
    let requestId = ++navigationId.current;

    let commitView = (view: LibraryView) => {
      currentView.current = view;
      flushSync(() => setView(view));
    };
    let stopZoom = () => {
      activeZoomId.current = 0;
      cancelAnimationFrame(frameId.current);
      frameId.current = 0;
      zoomAnimations.current.forEach(animation => animation.cancel());
      zoomAnimations.current = [];
      if (shelfRef.current) shelfRef.current.style.transformOrigin = '';
    };
    let restoreFocus = (targetBook: Book) => {
      let target = next ? openBookRef.current!.querySelector('h1') : shelfRef.current!.querySelector<HTMLElement>(`a[href="${targetBook.path}"]`);
      target!.focus({preventScroll: true});
    };

    /** Simple crossfade for book-to-book history jumps and `prefers-reduced-motion`. */
    let crossfade = (target: Book | null, focusBook: Book) => {
      let commit = () => {
        if (navigationId.current !== requestId) return;
        stopZoom();
        commitView({book: target, isOpen: !!target, isMoving: false});
        if (!target) shelfRef.current!.querySelector(`a[href="${focusBook.path}"]`)?.scrollIntoView({block: 'nearest'});
        restoreFocus(focusBook);
      };
      if (typeof document.startViewTransition === 'function') {
        activeTransitionId.current = requestId;
        document.documentElement.dataset.transition = 'switch';
        document.startViewTransition(commit).finished.finally(() => {
          if (activeTransitionId.current === requestId) delete document.documentElement.dataset.transition;
        });
      } else {
        commit();
      }
    };

    let start = () => {
      if (navigationId.current !== requestId) return;
      let {book, isOpen} = currentView.current;
      if (next === (isOpen ? book : null)) return;

      // Book-to-book history jump, or reduced motion: use a crisp native crossfade.
      if ((next && book && next !== book) || prefersReducedMotion()) {
        crossfade(next, next ?? book!);
        return;
      }

      let movingBook = next ?? book!;
      let isFresh = !zoomAnimations.current.length;
      commitView({book: movingBook, isOpen: !!next, isMoving: true});
      restoreFocus(movingBook);

      if (isFresh) {
        let link = shelfRef.current!.querySelector(`a[href="${movingBook.path}"]`)!;
        // It may have been opened from its address, further down than the shelf has been scrolled.
        if (!next) link.scrollIntoView({block: 'nearest'});
        zoomAnimations.current = createZoomAnimations(shelfRef.current!, openBookRef.current!, link, !next);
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
        stopZoom();
        commitView({book: next, isOpen: !!next, isMoving: false});
      };

      // On a fresh open/close, wait one frame so layout and compositor layer promotion finish before moving.
      // When reversing mid-flight, flip direction immediately without pausing.
      if (isFresh) {
        cancelAnimationFrame(frameId.current);
        frameId.current = requestAnimationFrame(play);
      } else {
        play();
      }
    };

    // Preload the page and its assets before opening so React renders synchronously behind the cover.
    if (next && !next.isLoaded()) {
      void next.load().then(start);
    } else {
      start();
    }
  }, []);

  useEffect(() => {
    let onPopState = () => navigateToBook(findBookByPath(location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navigateToBook]);

  function navigate(path: string) {
    history.pushState(null, '', path);
    navigateToBook(findBookByPath(location.pathname));
  }

  return {view, shelfRef, openBookRef, navigate};
}
