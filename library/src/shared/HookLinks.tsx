import {useId} from 'react-aria';
import {ExternalLink} from './ExternalLink';

/** Where each hook is explained. The smaller ones, like `useRadio`, are on the page of the one they belong to. */
const PAGES = {
  useButton: 'Button/useButton',
  useCalendar: 'Calendar/useCalendar',
  useColorWheel: 'ColorWheel/useColorWheel',
  useDrag: 'useDrag',
  useDrop: 'useDrop',
  useListBox: 'ListBox/useListBox',
  useMove: 'useMove',
  useNumberField: 'NumberField/useNumberField',
  usePopover: 'Popover/usePopover',
  useRadioGroup: 'RadioGroup/useRadioGroup',
  useSelect: 'Select/useSelect',
  useSlider: 'Slider/useSlider',
  useTextField: 'TextField/useTextField',
  useTimeField: 'TimeField/useTimeField'
};
export type HookName = keyof typeof PAGES;

const SOURCE = 'https://github.com/reidbarber/react-aria-demos/tree/main/library/src/demos/';

/** What a demo is made with, and its code. Only there while its page is peeled back. */
export function HookLinks({hooks, slug}: {hooks: HookName[]; slug: string}) {
  let id = useId();
  return (
    <div className="hooks">
      <span className="hooks-label" id={id}>
        Made with
      </span>
      <ul aria-labelledby={id}>
        {hooks.map(hook => (
          <li key={hook}>
            <ExternalLink href={`https://react-aria.adobe.com/${PAGES[hook]}`} className="hook">
              {hook}
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M1.5 8.5l7-7M3 1.5h5.5V7" />
              </svg>
            </ExternalLink>
          </li>
        ))}
      </ul>
      <ExternalLink href={SOURCE + slug} className="source">
        View source
      </ExternalLink>
    </div>
  );
}
