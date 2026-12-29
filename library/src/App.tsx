import {useEffect} from 'react';
import {RouterProvider} from 'react-aria';
import {OpenBook} from './shelf/OpenBook';
import {Shelf} from './shelf/Shelf';
import {useBookNavigation} from './shelf/useBookNavigation';

const LIBRARY_TITLE = 'Library of Interactions';

/** The shelf, and whichever book the address says is open. */
export default function App() {
  let {view, shelfRef, openBookRef, navigate} = useBookNavigation();
  let {book, isOpen, isMoving} = view;

  useEffect(() => {
    document.title = isOpen && book ? `${book.title} · ${LIBRARY_TITLE}` : LIBRARY_TITLE;
  }, [book, isOpen]);

  return (
    <RouterProvider navigate={navigate}>
      <Shelf ref={shelfRef} taken={book} isCovered={isOpen} isMoving={isMoving} />
      {book && <OpenBook key={book.path} ref={openBookRef} book={book} isMoving={isMoving} isClosing={!isOpen} />}
    </RouterProvider>
  );
}
