import {useCallback, useEffect, useRef, useState} from 'react';
import {findExhibitByPath, type Exhibit} from './exhibits';
import {useExhibitTransition} from './useExhibitTransition';

export function useMuseumNavigation() {
  let {view, galleryRef, openExhibitRef, transitionTo} = useExhibitTransition(findExhibitByPath(location.pathname));
  let [pending, setPending] = useState<Exhibit | null>(null);
  let requestId = useRef(0);

  let invalidateRequest = useCallback(() => {
    requestId.current++;
  }, []);

  let cancelPending = useCallback(() => {
    invalidateRequest();
    setPending(null);
  }, [invalidateRequest]);

  let navigate = useCallback(
    (path: string) => {
      if (path === location.pathname) return;
      let next = findExhibitByPath(path);
      let id = ++requestId.current;
      let commit = () => {
        if (id !== requestId.current) return;
        setPending(null);
        history.pushState(null, '', path);
        transitionTo(next);
      };

      // Keep the gallery and its URL until the artwork is ready to zoom.
      if (next && !next.artifact.getLoaded()) {
        setPending(next);
        void next.artifact.load().then(commit);
      } else {
        commit();
      }
    },
    [transitionTo]
  );

  useEffect(() => {
    let onPopState = () => {
      cancelPending();
      let next = findExhibitByPath(location.pathname);
      if (next && !next.artifact.getLoaded()) {
        let id = ++requestId.current;
        setPending(next);
        void next.artifact.load().then(() => {
          if (id !== requestId.current) return;
          setPending(null);
          transitionTo(next);
        });
      } else {
        transitionTo(next);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      invalidateRequest();
      window.removeEventListener('popstate', onPopState);
    };
  }, [cancelPending, invalidateRequest, transitionTo]);

  return {view, galleryRef, openExhibitRef, navigate, pending, cancelPending};
}
