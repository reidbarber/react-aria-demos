export const exhibits = [
  {title: 'Tree', slug: 'bonsai', year: '1857', artifact: '.bonsai-artifact'},
  {title: 'Radio Group', slug: 'car-radio', year: 'c. 1936', artifact: '.car-radio-artifact'},
  {title: 'Meter', slug: 'parking-meter', year: '1935', artifact: '.parking-meter-artifact'},
  {title: 'Breadcrumbs', slug: 'breadcrumbs', year: '1812', artifact: '.trail-artifact'},
  {title: 'Tabs', slug: 'file-drawer', year: '1897', artifact: '.file-drawer-artifact'},
  {title: 'Menu', slug: 'bistro', year: '1830s', artifact: '.bistro-artifact'},
  {title: 'Toast', slug: 'toaster', year: '1921', artifact: '.toaster-artifact'},
  {title: 'Accordion', slug: 'accordion', year: '1829', artifact: '.accordion-artifact'},
  // This one's on the wall.
  {title: 'Switch', slug: 'light-switch', year: '1918', artifact: '.light-switch-artifact'}
];
export const onPlinths = exhibits.filter(({slug}) => slug !== 'light-switch');
