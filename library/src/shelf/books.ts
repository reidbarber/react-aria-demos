import {createElement, useEffect, useState, type ComponentType} from 'react';
import {LoadError} from './LoadError';
import {LooseChangeCover, InPlainSightCover, AllHoursCover, PullYourWeightCover, JustAPhaseCover, CordProgressionCover, CastOfCharactersCover, ChoiceWordsCover} from './covers';

type PageComponent = ComponentType<{title: string}>;

export interface Book {
  path: string;
  title: string;
  coverColor: string;
  /** Dark enough to need light text. */
  isDark?: boolean;
  Cover: ComponentType<{title: string}>;
  Page: PageComponent;
  /** Fetches the page and its assets ahead of time. */
  load: () => Promise<unknown>;
  isLoaded: () => boolean;
}

/**
 * Wraps a lazy demo so once `load()` finishes, `Page` renders synchronously without suspending—
 * keeping the real page painted behind the swinging cover instead of popping in after it opens.
 */
function createLazyPage(loader: () => Promise<{default: PageComponent}>) {
  let loaded: PageComponent | null = null;
  let promise: Promise<PageComponent | null> | null = null;
  let load = () => (promise ??= loader().then(
    pageModule => (loaded = pageModule.default),
    error => {
      console.error('Could not load book', error);
      promise = null;
      return null;
    }
  ));
  let isLoaded = () => loaded !== null;

  // A direct URL (or a failed speculative load) may still need to fetch the page.
  function Page(props: {title: string}) {
    let [Component, setComponent] = useState(() => loaded);
    useEffect(() => {
      if (Component) return;
      let active = true;
      void load().then(page => {
        if (active) setComponent(() => page ?? LoadError);
      });
      return () => { active = false; };
    }, [Component]);
    return Component && createElement(Component, props);
  }
  return {Page, load, isLoaded};
}

const castOfCharacters = createLazyPage(async () => {
  let [pageModule, geometryModule] = await Promise.all([import('../demos/cast-of-characters/CastOfCharactersDemo'), import('../demos/cast-of-characters/sculptureGeometry')]);
  await geometryModule.loadSculpture();
  return pageModule;
});
const looseChange = createLazyPage(() => import('../demos/loose-change/LooseChangeDemo'));
const pullYourWeight = createLazyPage(async () => {
  let pageModule = await import('../demos/pull-your-weight/PullYourWeightDemo');
  await document.fonts.load('700 100px "Roboto Flex Variable"');
  return pageModule;
});
const cordProgression = createLazyPage(() => import('../demos/cord-progression/CordProgressionDemo'));
const allHours = createLazyPage(() => import('../demos/all-hours/AllHoursDemo'));
const choiceWords = createLazyPage(async () => {
  let [pageModule, layout] = await Promise.all([import('../demos/choice-words/ChoiceWordsDemo'), import('../demos/choice-words/sentenceLayout')]);
  await layout.loadFonts();
  return pageModule;
});
const inPlainSight = createLazyPage(() => import('../demos/in-plain-sight/InPlainSightDemo'));
const justAPhase = createLazyPage(() => import('../demos/just-a-phase/JustAPhaseDemo'));

const bookPath = (slug: string) => import.meta.env.BASE_URL + slug;

export const books: Book[] = [
  {path: bookPath('cord-progression'), title: 'Cord Progression', coverColor: '#b9a2ff', Cover: CordProgressionCover, ...cordProgression},
  {path: bookPath('cast-of-characters'), title: 'Cast of Characters', coverColor: '#ffc800', Cover: CastOfCharactersCover, ...castOfCharacters},
  {path: bookPath('all-hours'), title: 'All Hours', coverColor: '#33205c', isDark: true, Cover: AllHoursCover, ...allHours},
  {path: bookPath('pull-your-weight'), title: 'Pull Your Weight', coverColor: '#ff4b1f', Cover: PullYourWeightCover, ...pullYourWeight},
  {path: bookPath('in-plain-sight'), title: 'In Plain Sight', coverColor: '#b2ef6c', Cover: InPlainSightCover, ...inPlainSight},
  {path: bookPath('choice-words'), title: 'Choice Words', coverColor: '#ff9ccf', Cover: ChoiceWordsCover, ...choiceWords},
  {path: bookPath('loose-change'), title: 'Loose Change', coverColor: '#0f6b50', isDark: true, Cover: LooseChangeCover, ...looseChange},
  {path: bookPath('just-a-phase'), title: 'Just a Phase', coverColor: '#1f2657', isDark: true, Cover: JustAPhaseCover, ...justAPhase}
];

export function findBookByPath(path: string) {
  let pathname = path.replace(/\/$/, '');
  return books.find(book => book.path === pathname) ?? null;
}
