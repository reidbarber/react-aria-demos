import type {ComponentType} from 'react';
import {AccordionPreview} from '../exhibits/accordion/AccordionArt';
import {BistroPreview} from '../exhibits/bistro/BistroArt';
import {BonsaiPreview} from '../exhibits/bonsai/BonsaiArt';
import {TrailPreview} from '../exhibits/breadcrumbs/TrailArt';
import {CarRadioPreview} from '../exhibits/car-radio/CarRadioArt';
import {FileDrawerPreview} from '../exhibits/file-drawer/FileDrawerArt';
import {LightSwitchPreview} from '../exhibits/light-switch/LightSwitchArt';
import {ParkingMeterPreview} from '../exhibits/parking-meter/ParkingMeterArt';
import {ToasterPreview} from '../exhibits/toaster/ToasterArt';
import type {HookName} from './HookLinks';
import {lazyArtifact, type LazyArtifact} from './lazyArtifact';
import type {StandDetails} from './Stand';

interface ExhibitDetails {
  /** Its address, and the folder its source is in. */
  slug: string;
  /** Name of the UI pattern shown on the placard. */
  title: string;
  /** When the thing it's named after came about. */
  year: string;
  medium: string;
  /** Where the pattern got its name. */
  origin: string;
  /** How to use it. */
  note: string;
  hooks: HookName[];
  /** How tall the real thing is in centimeters, and how tall it's drawn, which puts them all at the same scale. */
  height: {real: number; drawn: number};
  /** It's part of the building, rather than on a plinth. */
  isOnWall?: boolean;
  /** What it's displayed on, if it doesn't sit straight on the plinth. */
  stand?: StandDetails;
  /** How it looks from across the gallery. */
  Preview: ComponentType<{isActive: boolean}>;
  /** The one that works, for when you've walked up to it. */
  artifact: LazyArtifact;
}

export interface Exhibit extends ExhibitDetails {
  path: string;
  /** The size it's shown at, compared to its drawing. */
  scale: number;
}

/** The plinths are 45 cm wide, and take up 233 units of a drawing. */
const UNITS_PER_CM = 233 / 45;

const exhibitDefinitions = [
  {
    slug: 'bonsai',
    title: 'Tree',
    year: '1857',
    medium: 'Grafted bonsai, stoneware, paper tags',
    origin: 'A mathematician, Arthur Cayley, gave branching diagrams this name.',
    note: 'Open a tag to grow its branch.',
    hooks: ['useTree', 'useTreeItem'],
    height: {real: 35, drawn: 180},
    stand: {kind: 'table', width: 146, height: 9},
    Preview: BonsaiPreview,
    artifact: lazyArtifact(() => import('../exhibits/bonsai/Bonsai'))
  },
  {
    slug: 'car-radio',
    title: 'Radio Group',
    year: 'c. 1936',
    medium: 'Painted steel, chrome, Bakelite',
    origin: 'Named after car radios, where pushing one button pops the last one out.',
    note: 'Push a button to tune it, or turn a knob.',
    hooks: ['useRadioGroup', 'useRadio'],
    height: {real: 15, drawn: 158},
    stand: {kind: 'block', width: 234, height: 15},
    Preview: CarRadioPreview,
    artifact: lazyArtifact(() => import('../exhibits/car-radio/CarRadio'))
  },
  {
    slug: 'parking-meter',
    title: 'Meter',
    year: '1935',
    medium: 'Enameled steel, glass, nickels',
    origin: 'From the Greek for “measure”. Carl Magee’s parking meter measured time.',
    note: 'Insert a nickel to buy 15 minutes.',
    hooks: ['useMeter'],
    height: {real: 35, drawn: 180},
    Preview: ParkingMeterPreview,
    artifact: lazyArtifact(() => import('../exhibits/parking-meter/ParkingMeter'))
  },
  {
    slug: 'breadcrumbs',
    title: 'Breadcrumbs',
    year: '1812',
    medium: 'Walnut, painted paper, bread',
    origin: 'Named after the trail Hansel leaves in the Brothers Grimm’s fairy tale.',
    note: 'Follow the crumbs back, ahead of the bird.',
    hooks: ['useBreadcrumbs', 'useBreadcrumbItem'],
    height: {real: 28, drawn: 172},
    Preview: TrailPreview,
    artifact: lazyArtifact(() => import('../exhibits/breadcrumbs/Trail'))
  },
  {
    slug: 'file-drawer',
    title: 'Tabs',
    year: '1897',
    medium: 'Oak, brass, manila card',
    origin: 'Named after the tabs on index cards, which James Newton Gunn patented.',
    note: 'Pick a tab to pull its folder forward.',
    hooks: ['useTabList', 'useTab', 'useTabPanel'],
    height: {real: 22, drawn: 159},
    Preview: FileDrawerPreview,
    artifact: lazyArtifact(() => import('../exhibits/file-drawer/FileDrawer'))
  },
  {
    slug: 'bistro',
    title: 'Menu',
    year: '1830s',
    medium: 'Silver plate, porcelain, leatherette',
    origin: 'French for “small, detailed”. English borrowed it for a list of dishes.',
    note: 'Order a dish to lift the cloche.',
    hooks: ['useMenu', 'useSubmenuTrigger'],
    height: {real: 20.5, drawn: 105},
    Preview: BistroPreview,
    artifact: lazyArtifact(() => import('../exhibits/bistro/Bistro'))
  },
  {
    slug: 'toaster',
    title: 'Toast',
    year: '1921',
    medium: 'Chrome-plated steel, bread',
    origin: 'Named for the way it pops up, like bread from Charles Strite’s toaster.',
    note: 'Push the lever to make toast.',
    hooks: ['useToast', 'useToastRegion'],
    height: {real: 21, drawn: 132},
    Preview: ToasterPreview,
    artifact: lazyArtifact(() => import('../exhibits/toaster/Toaster'))
  },
  {
    slug: 'accordion',
    title: 'Accordion',
    year: '1829',
    medium: 'Celluloid, card, steel reeds',
    origin: 'From “Akkord”, German for chord. Cyrill Demian patented it in Vienna.',
    note: 'Open a fold to read what’s inside.',
    hooks: ['useDisclosure', 'useDisclosureGroupState'],
    height: {real: 33, drawn: 172},
    Preview: AccordionPreview,
    artifact: lazyArtifact(() => import('../exhibits/accordion/Accordion'))
  },
  {
    slug: 'light-switch',
    title: 'Switch',
    year: '1918',
    medium: 'Bakelite, neon',
    origin: 'Named after the one on the wall. William J. Newton patented a toggle like this.',
    note: 'Flip it to turn the gallery lights on and off.',
    hooks: ['useSwitch'],
    height: {real: 11.4, drawn: 118},
    isOnWall: true,
    Preview: LightSwitchPreview,
    artifact: lazyArtifact(() => import('../exhibits/light-switch/LightSwitch'))
  }
] as const satisfies readonly ExhibitDetails[];

export type ExhibitSlug = (typeof exhibitDefinitions)[number]['slug'];

const exhibits: Exhibit[] = exhibitDefinitions.map(exhibit => ({
  ...exhibit,
  path: import.meta.env.BASE_URL + exhibit.slug,
  scale: (exhibit.height.real * UNITS_PER_CM) / exhibit.height.drawn
}));

export function findExhibitByPath(path: string) {
  let pathname = path.replace(/\/$/, '');
  return exhibits.find(exhibit => exhibit.path === pathname) ?? null;
}

export function getExhibit(slug: ExhibitSlug): Exhibit {
  return exhibits.find(exhibit => exhibit.slug === slug)!;
}
