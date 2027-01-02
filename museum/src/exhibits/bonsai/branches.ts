export type Species = 'cherry' | 'apricot' | 'maple' | 'trident' | 'fullmoon' | 'elm' | 'pine' | 'juniper';

/** A place along some wood, and how thick it is there. */
export type WoodPoint = readonly [x: number, y: number, thickness: number];

export interface Branch {
  id: string;
  label: string;
  /** From the branch it grows out of, to its tip. */
  wood: WoodPoint[];
  leaves: {species: Species; x: number; y: number; size: number};
  /** The middle of its paper tag, and how wide the writing on it is. The string is straight above. */
  tag: {x: number; y: number; text: number};
  branches?: Branch[];
}

/**
 * Three kinds of tree, grafted onto one trunk. Everything is in the drawing's units, and in order from
 * the top of the tree to the bottom.
 */
export const boughs: Branch[] = [
  {
    id: 'flowering',
    label: 'Flowering',
    wood: [[145, 71, 9], [128, 68, 6.5], [111, 67, 5]],
    leaves: {species: 'cherry', x: 111, y: 66, size: 0.52},
    tag: {x: 117, y: 86, text: 31.4},
    branches: [
      {
        id: 'cherry',
        label: 'Cherry',
        wood: [[113, 67, 5], [86, 69, 3.8], [66, 64, 3], [51, 55, 2]],
        leaves: {species: 'cherry', x: 48, y: 55, size: 1},
        tag: {x: 47, y: 73, text: 22.6}
      },
      {
        id: 'apricot',
        label: 'Apricot',
        wood: [[116, 67, 4.4], [104, 59, 3.4], [96, 48, 2.8], [90, 37, 2]],
        leaves: {species: 'apricot', x: 87, y: 36, size: 0.9},
        tag: {x: 80, y: 52, text: 24.6}
      }
    ]
  },
  {
    id: 'deciduous',
    label: 'Deciduous',
    wood: [[147, 101, 9], [162, 99, 6.5], [176, 103, 5]],
    leaves: {species: 'elm', x: 176, y: 102, size: 0.52},
    tag: {x: 169, y: 124, text: 35},
    branches: [
      {
        id: 'maple',
        label: 'Maple',
        wood: [[172, 102, 5], [188, 98, 4], [207, 91, 3.2]],
        leaves: {species: 'maple', x: 209, y: 91, size: 0.56},
        tag: {x: 212, y: 108, text: 20},
        branches: [
          {
            id: 'trident',
            label: 'Trident',
            wood: [[205, 92, 3.4], [199, 78, 2.7], [203, 66, 2.2], [201, 55, 1.8]],
            leaves: {species: 'trident', x: 202, y: 53, size: 0.94},
            tag: {x: 199, y: 70, text: 23.6}
          },
          {
            id: 'fullmoon',
            label: 'Full moon',
            wood: [[207, 91, 3.4], [225, 85, 2.6], [240, 67, 1.9]],
            leaves: {species: 'fullmoon', x: 242.5, y: 66, size: 0.92},
            tag: {x: 243.5, y: 83.5, text: 31.6}
          }
        ]
      },
      {
        id: 'elm',
        label: 'Elm',
        wood: [[174, 103, 4.4], [196, 119, 3.4], [214, 129, 2.7], [230, 131, 2]],
        leaves: {species: 'elm', x: 233, y: 131, size: 1},
        tag: {x: 233, y: 148, text: 12}
      }
    ]
  },
  {
    id: 'evergreen',
    label: 'Evergreen',
    wood: [[130, 134, 10], [113, 136, 7.5], [96, 141, 6]],
    leaves: {species: 'juniper', x: 95, y: 139, size: 0.56},
    tag: {x: 93, y: 156, text: 33},
    branches: [
      {
        id: 'pine',
        label: 'Pine',
        wood: [[99, 140, 5.4], [80, 137, 4.2], [65, 127, 3.2], [52, 118, 2.2]],
        leaves: {species: 'pine', x: 49, y: 117, size: 1.02},
        tag: {x: 47, y: 134, text: 14}
      },
      {
        id: 'juniper',
        label: 'Juniper',
        wood: [[98, 141, 5.4], [76, 149, 4], [58, 160, 3], [46, 171, 2]],
        leaves: {species: 'juniper', x: 43, y: 171, size: 1},
        tag: {x: 41, y: 187, text: 24.7}
      }
    ]
  }
];

/** Which branches have grown before anyone touches it. */
export const INITIALLY_EXPANDED: ReadonlySet<string | number> = new Set(['deciduous', 'evergreen']);

export const TAG_HEIGHT = 10.6;
/** Room for the writing, and for the mark that says it opens. */
export const tagWidth = ({tag, branches}: Branch) => tag.text + (branches ? 13.8 : 8);
