export type FoldId = 'bellows' | 'reeds' | 'name';

export interface Fold {
  id: FoldId;
  label: string;
  text: string;
}

/** The parts of the bellows that open, left to right, and what's written inside. */
export const folds: Fold[] = [
  {id: 'bellows', label: 'Bellows', text: 'Pull, and air rushes in. Squeeze, and it rushes out. Either way, it has to pass the reeds.'},
  {id: 'reeds', label: 'Reeds', text: 'Thin strips of metal that hum as air slips past. Each one is cut to play a single note.'},
  {id: 'name', label: 'Name', text: 'From “Akkord”, German for chord. It first appears in Cyrill Demian’s 1829 patent, in Vienna.'}
];
