export type FolderId = 'cards' | 'folders' | 'software' | 'browsers';

export interface Folder {
  id: FolderId;
  label: string;
  heading: string;
  text: string;
}

/** What's in the drawer, by the position of the tab. */
export const folders: Folder[] = [
  {id: 'cards', label: 'Cards', heading: '1897', text: 'James Newton Gunn patents index cards with tabs that stand up above the rest.'},
  {id: 'folders', label: 'Folders', heading: 'One step over', text: 'Each tab sits a little further along than the last, so you can read them all at once.'},
  {id: 'software', label: 'Software', heading: '1982', text: 'WordVision, a word processor for the IBM PC, is one of the first programs with tabs.'},
  {id: 'browsers', label: 'Browsers', heading: '2006', text: 'Internet Explorer 7 arrives with tabs. Now every major browser has them.'}
];

/** The order the folders are standing in, front to back, and any that are on their way to the front. */
export interface Arrangement {
  order: FolderId[];
  /** Where each one was standing when it was picked. */
  arriving: Partial<Record<FolderId, number>>;
}

export const INITIAL_ARRANGEMENT: Arrangement = {order: folders.map(folder => folder.id), arriving: {}};

/** Where the tabs are in the drawing. */
export const TAB = {left: 50, top: 47, width: 44, height: 17, step: 45.3} as const;
export const tabX = (index: number) => TAB.left + index * TAB.step;
