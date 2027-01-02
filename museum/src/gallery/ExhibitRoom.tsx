import {Component, useEffect, useRef, useState, type ReactNode, type Ref} from 'react';
import {mergeProps, useFocusRing, useHover, useLink} from 'react-aria';
import {ExhibitScene} from './ExhibitScene';
import type {Exhibit} from './exhibits';
import {LoadingExhibit} from './LoadingExhibit';
import {LoadError} from './LoadError';
import {getSizeStyle} from './sizeStyle';

interface ExhibitRoomProps {
  ref: Ref<HTMLDivElement>;
  exhibit: Exhibit;
  isMoving: boolean;
  isClosing: boolean;
}

/** The zoomed-in exhibit view: back navigation, accessible h1 heading, and the live artifact. */
export function ExhibitRoom({ref, exhibit, isMoving, isClosing}: ExhibitRoomProps) {
  let headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Direct visits have no originating link to move focus from.
    if (document.activeElement === document.body) headingRef.current?.focus({preventScroll: true});
  }, []);

  return (
    <div className="open-exhibit" tabIndex={-1} ref={ref} inert={isClosing} data-moving={isMoving}>
      <main>
        <h1 ref={headingRef} className="visually-hidden" tabIndex={-1}>
          {exhibit.title}
        </h1>
        <BackLink />
        <ExhibitErrorBoundary title={exhibit.title}>
          <ExhibitStage exhibit={exhibit} isClosing={isClosing} />
        </ExhibitErrorBoundary>
      </main>
    </div>
  );
}

class ExhibitErrorBoundary extends Component<{title: string; children: ReactNode}, {hasError: boolean}> {
  state = {hasError: false};

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  componentDidCatch(error: unknown) {
    console.error('Exhibit failed to render', error);
  }

  render() {
    if (this.state.hasError) return <LoadError title={this.props.title} />;
    return this.props.children;
  }
}

/** The working artifact on its plinth. It's usually loaded by now, unless you came straight to its address. */
function ExhibitStage({exhibit, isClosing}: {exhibit: Exhibit; isClosing: boolean}) {
  let [Artifact, setArtifact] = useState(exhibit.artifact.getLoaded);
  let [hasFailed, setFailed] = useState(exhibit.artifact.hasFailed);

  useEffect(() => {
    if (Artifact || hasFailed) return;
    let isCurrent = true;
    void exhibit.artifact.load().then(loaded => {
      if (!isCurrent) return;
      if (loaded) setArtifact(() => loaded);
      else setFailed(true);
    });
    return () => {
      isCurrent = false;
    };
  }, [exhibit, Artifact, hasFailed]);

  if (hasFailed) return <LoadError title={exhibit.title} />;
  if (!Artifact) return <LoadingExhibit title={exhibit.title} />;
  return (
    <div className="exhibit-stage" data-on-wall={exhibit.isOnWall} style={getSizeStyle(exhibit)}>
      <ExhibitScene exhibit={exhibit} artwork={<Artifact isClosing={isClosing} />} />
    </div>
  );
}

function BackLink() {
  let ref = useRef<HTMLAnchorElement>(null);
  let {linkProps, isPressed} = useLink({href: import.meta.env.BASE_URL, 'aria-label': 'Back to gallery'}, ref);
  let {isHovered, hoverProps} = useHover({});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <a
      {...mergeProps(linkProps, hoverProps, focusProps)}
      ref={ref}
      className="back-link"
      data-hovered={isHovered}
      data-pressed={isPressed}
      data-focus-visible={isFocusVisible}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M15.5 10H4.5M9.5 5l-5 5 5 5" />
      </svg>
    </a>
  );
}
