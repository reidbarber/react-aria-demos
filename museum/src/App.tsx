import {useEffect} from 'react';
import {RouterProvider, useKeyboard} from 'react-aria';
import {useToggleState} from 'react-stately';
import {ExhibitRoom} from './gallery/ExhibitRoom';
import {Gallery} from './gallery/Gallery';
import './gallery/lights.css';
import {LoadingExhibit} from './gallery/LoadingExhibit';
import {useMuseumNavigation} from './gallery/useMuseumNavigation';
import {GalleryLights} from './shared/galleryLights';
import {playSwitchSnap} from './shared/foley';

const MUSEUM_TITLE = 'Museum of Interactions';
const THEME_COLOR = {on: '#5b6a58', off: '#272b38'} as const;

/** The gallery, and whichever exhibit is currently zoomed in. */
export default function App() {
  let {view, galleryRef, openExhibitRef, navigate, pending, cancelPending} = useMuseumNavigation();
  let {exhibit, isOpen, isMoving} = view;
  let cancel = () => {
    if (!pending) return;
    cancelPending();
    galleryRef.current?.querySelector<HTMLAnchorElement>(`a[href="${pending.path}"]`)?.focus({preventScroll: true});
  };
  // React Aria ignores shortcuts from portaled menus and modified or repeating keys.
  let {keyboardProps} = useKeyboard({
    isDisabled: !pending && (!isOpen || isMoving),
    shortcuts: {
      Escape(event) {
        if (event.defaultPrevented) return false;
        if (pending) cancel();
        else navigate(import.meta.env.BASE_URL);
      }
    }
  });

  // The switch exhibit works the lights in the whole building, and they stay how you left them.
  let lights = useToggleState({defaultSelected: true, onChange: playSwitchSnap});

  useEffect(() => {
    document.title = isOpen && exhibit ? `${exhibit.title} · ${MUSEUM_TITLE}` : MUSEUM_TITLE;
  }, [exhibit, isOpen]);

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', lights.isSelected ? THEME_COLOR.on : THEME_COLOR.off);
  }, [lights.isSelected]);

  return (
    <RouterProvider navigate={navigate}>
      <GalleryLights value={lights}>
        <div {...keyboardProps} className="museum" data-lights={lights.isSelected ? 'on' : 'off'}>
          <Gallery ref={galleryRef} activeExhibit={exhibit} isCovered={isOpen} isMoving={isMoving} />
          {pending && <LoadingExhibit key={pending.path} title={pending.title} onCancel={cancel} />}
          {exhibit && <ExhibitRoom key={exhibit.path} ref={openExhibitRef} exhibit={exhibit} isMoving={isMoving} isClosing={!isOpen} />}
        </div>
      </GalleryLights>
    </RouterProvider>
  );
}
