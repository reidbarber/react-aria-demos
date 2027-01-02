import type {ComponentType} from 'react';

type Artifact = ComponentType<{
  /** You're on your way back to the gallery. */
  isClosing: boolean;
}>;

/**
 * A working artifact that can be fetched before you walk up to it. Once it's here it renders right away,
 * without suspending, so there's something to look at while the gallery zooms in.
 */
export function lazyArtifact(importModule: () => Promise<{default: Artifact}>) {
  let artifact: Artifact | null = null;
  let promise: Promise<Artifact | null> | null = null;
  let failed = false;
  return {
    getLoaded: () => artifact,
    hasFailed: () => failed,
    /** Resolves to null if it couldn't be fetched. The next call tries again. */
    load: () => {
      if (!promise) {
        failed = false;
        promise = importModule().then(
          module => (artifact = module.default),
          error => {
            console.error('Could not load exhibit', error);
            failed = true;
            promise = null;
            return null;
          }
        );
      }
      return promise;
    }
  };
}

export type LazyArtifact = ReturnType<typeof lazyArtifact>;
