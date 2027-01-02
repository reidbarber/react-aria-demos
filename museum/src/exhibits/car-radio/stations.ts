export type StationId = 'jazz' | 'rock' | 'waltz' | 'latin' | 'news';

export interface Station {
  id: StationId;
  label: string;
  /** Where the needle stops, from one end of the dial to the other. */
  dial: number;
}

export const stations: Station[] = [
  {id: 'jazz', label: 'Jazz', dial: 0.071},
  {id: 'rock', label: 'Rock', dial: 0.357},
  {id: 'waltz', label: 'Waltz', dial: 0.5},
  {id: 'latin', label: 'Latin', dial: 0.786},
  {id: 'news', label: 'News', dial: 0.929}
];
