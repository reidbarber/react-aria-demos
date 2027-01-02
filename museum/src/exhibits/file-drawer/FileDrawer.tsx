import {useRef, type CSSProperties, type ReactNode} from 'react';
import {mergeProps, useFocusRing, useHover, useTab, useTabList, useTabPanel, VisuallyHidden} from 'react-aria';
import type {TabListState} from 'react-stately';
import {useHoveredKey} from '../../shared/useHoveredKey';
import {FileDrawerArt} from './FileDrawerArt';
import {folders, TAB, tabX, type Folder, type FolderId} from './folders';
import {useFileDrawer} from './useFileDrawer';

/** The working drawer: the shared drawing, with real tabs laid over the ones on the folders. */
export default function FileDrawer() {
  let {state, selected, arrangement, onArrive} = useFileDrawer();
  let {hoveredKey: hoveredFolder, onHoverChange} = useHoveredKey<FolderId>();
  let ref = useRef<HTMLDivElement>(null);
  let {tabListProps} = useTabList({'aria-label': 'Folders'}, state, ref);

  return (
    <FileDrawerArt
      arrangement={arrangement}
      raisedFolder={hoveredFolder === selected ? null : hoveredFolder}
      onArrive={onArrive}
      renderPanel={(folder, contents) => (
        <FolderPanel folder={folder} state={state}>
          {contents}
        </FolderPanel>
      )}>
      <div {...tabListProps} ref={ref}>
        {folders.map((folder, index) => (
          <FolderTab
            key={folder.id}
            folder={folder}
            index={index}
            rank={arrangement.order.indexOf(folder.id)}
            state={state}
            onHoverChange={onHoverChange(folder.id)}
          />
        ))}
      </div>
    </FileDrawerArt>
  );
}

interface FolderTabProps {
  folder: Folder;
  index: number;
  /** How far back its folder is standing. */
  rank: number;
  state: TabListState<Folder>;
  onHoverChange: (isHovered: boolean) => void;
}

function FolderTab({folder, index, rank, state, onHoverChange}: FolderTabProps) {
  let ref = useRef<HTMLDivElement>(null);
  let {tabProps} = useTab({key: folder.id}, state, ref);
  let {hoverProps} = useHover({onHoverChange});
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <div
      {...mergeProps(tabProps, hoverProps, focusProps)}
      ref={ref}
      className="artifact-control folder-tab"
      style={{'--x': tabX(index), '--y': TAB.top, '--width': TAB.width, '--height': TAB.height, '--rank': rank} as CSSProperties}
      data-focus-visible={isFocusVisible}>
      <VisuallyHidden elementType="span">{folder.label}</VisuallyHidden>
    </div>
  );
}

/** Every folder keeps its writing, even behind the others. Only the one in front can be read or reached. */
function FolderPanel({folder, state, children}: {folder: Folder; state: TabListState<Folder>; children: ReactNode}) {
  let ref = useRef<HTMLDivElement>(null);
  let {tabPanelProps} = useTabPanel({id: folder.id}, state, ref);
  let {isFocusVisible, focusProps} = useFocusRing();
  return (
    <div
      {...mergeProps(tabPanelProps, focusProps)}
      ref={ref}
      className="folder-panel"
      inert={folder.id !== state.selectedKey}
      data-focus-visible={isFocusVisible}>
      {children}
    </div>
  );
}
