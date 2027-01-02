import {ExternalLink} from './ExternalLink';

/** React Aria documentation paths for each hook featured in the museum. */
const PAGES = {
  useBreadcrumbItem: 'Breadcrumbs/useBreadcrumbs',
  useBreadcrumbs: 'Breadcrumbs/useBreadcrumbs',
  useDisclosure: 'Disclosure/useDisclosure',
  useDisclosureGroupState: 'Disclosure/useDisclosure',
  useMenu: 'Menu/useMenu',
  useMeter: 'Meter/useMeter',
  useRadio: 'RadioGroup/useRadioGroup',
  useRadioGroup: 'RadioGroup/useRadioGroup',
  useSubmenuTrigger: 'Menu/useMenu',
  useSwitch: 'Switch/useSwitch',
  useTab: 'Tabs/useTabList',
  useTabList: 'Tabs/useTabList',
  useTabPanel: 'Tabs/useTabList',
  useToast: 'Toast/useToast',
  useToastRegion: 'Toast/useToast',
  // These don't have pages of their own.
  useTree: 'Tree',
  useTreeItem: 'Tree'
} as const;

export type HookName = keyof typeof PAGES;

const SOURCE = 'https://github.com/reidbarber/react-aria-demos/tree/main/museum/src/exhibits/';

interface HookLinksProps {
  hooks: HookName[];
  slug: string;
  /** Drawn on the gallery's placards, which are inside links of their own. */
  isPreview: boolean;
}

/** Quiet credit links at the foot of an exhibit's wall label. */
export function HookLinks({hooks, slug, isPreview}: HookLinksProps) {
  if (isPreview) {
    return (
      <div className="label-credit">
        <div className="label-hooks">
          {hooks.map(hook => <span key={hook} className="label-link">{hook}</span>)}
        </div>
        <span className="label-source">View source</span>
      </div>
    );
  }

  return (
    <div className="label-credit">
      <ul className="label-hooks" aria-label="React Aria hooks">
        {hooks.map(hook => (
          <li key={hook}>
            <ExternalLink href={`https://react-aria.adobe.com/${PAGES[hook]}`} className="label-link">
              {hook}
            </ExternalLink>
          </li>
        ))}
      </ul>
      <ExternalLink href={SOURCE + slug} className="label-source">View source</ExternalLink>
    </div>
  );
}
