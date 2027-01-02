import {useEffect, useState} from 'react';
import {useMenuTriggerState} from 'react-stately';
import {playClocheLift} from '../../shared/foley';
import {findDish, INITIAL_SERVICE, type DishId} from './dishes';

export function useBistro(isClosing: boolean) {
  let menuState = useMenuTriggerState({});
  let [service, setService] = useState(INITIAL_SERVICE);
  let [announced, setAnnounced] = useState({count: 0, message: ''});

  // The menu is outside the exhibit, so it has to be put away when the browser's Back button is used.
  // Nothing else can be focused while it's open, so it's gone before the museum moves focus.
  if (isClosing && menuState.isOpen) menuState.close();

  // Wait until the modal menu has unmounted and cleared aria-hidden/inert before updating the live region.
  useEffect(() => {
    if (menuState.isOpen || !service.dish) return;
    let message = `${findDish(service.dish).label} is served.`;
    let count = service.count;
    let frame = requestAnimationFrame(() => setAnnounced({count, message}));
    return () => cancelAnimationFrame(frame);
  }, [menuState.isOpen, service.count, service.dish]);

  return {
    menuState,
    service,
    announced,
    order: (dish: DishId) => {
      playClocheLift();
      setService(({dish: cleared, count}) => ({dish, cleared, count: count + 1}));
    }
  };
}
