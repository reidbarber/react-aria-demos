import {ListKeyboardDelegate} from 'react-aria';
import type {Key} from 'react-stately';
import type {Branch} from './branches';

/**
 * Up and Down go through the branches in order. A list would look at where they are on the screen, and
 * take one growing above the branch it's on to mean that the whole list is upside down.
 */
export class BranchKeyboardDelegate extends ListKeyboardDelegate<Branch> {
  getKeyBelow(key: Key) {
    return this.getNextKey(key);
  }

  getKeyAbove(key: Key) {
    return this.getPreviousKey(key);
  }
}
