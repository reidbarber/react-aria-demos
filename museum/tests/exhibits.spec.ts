import {expect, test} from '@playwright/test';

test('pushing the lever pops toasts that pause on focus, and closing one sends its slice behind the toaster', async ({page}) => {
  await page.clock.install();
  await page.goto('/toaster');

  let lever = page.getByRole('button', {name: 'Push toaster lever'});
  let region = page.getByRole('region', {name: /Toaster notifications/});
  let toasts = region.getByRole('alertdialog');
  let fresh = page.locator('.open-exhibit .toaster-slice use[href$="fresh"]');
  await expect(fresh).toHaveCount(2);

  await lever.press('Enter');
  await expect(toasts).toHaveCount(1);
  await expect(page.locator('.open-exhibit .toaster-slice[data-slot="0"] use')).toHaveAttribute('href', /toasted$/);
  await expect(page.locator('.open-exhibit .toaster-slice[data-slot="1"] use')).toHaveAttribute('href', /fresh$/);
  await expect(region.getByRole('alert')).toContainText('Toast is ready');
  // It's written on the bread too.
  await expect(page.locator('.open-exhibit .toast-message')).toHaveText(['Toast isready']);
  await lever.click();
  await expect(toasts).toHaveCount(2);

  // Focusing a toast pauses the timers.
  await toasts.first().focus();
  await page.clock.runFor(10_000);
  await expect(toasts).toHaveCount(2);

  await region.getByRole('button', {name: 'Close'}).first().click();
  await expect(toasts).toHaveCount(1);
  await expect(page.locator('.toaster-leaving')).toHaveCount(2);
  await expect(page.locator('.toaster-leaving')).toHaveCount(0);

  await region.getByRole('button', {name: 'Close'}).click();
  await expect(region).toHaveCount(0);
  await expect(fresh).toHaveCount(2);
});

test('a toast goes away by itself when nobody is using it', async ({page}) => {
  await page.clock.install();
  await page.goto('/toaster');
  await page.getByRole('button', {name: 'Push toaster lever'}).press('Enter');
  await expect(page.getByRole('alertdialog')).toHaveCount(1);
  await page.clock.runFor(10_000);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
});

test('a slice makes room for a new one for good, and the other stays in its slot', async ({page}) => {
  await page.goto('/toaster');
  let lever = page.getByRole('button', {name: 'Push toaster lever'});
  let toast = (name: string) => page.getByRole('alertdialog', {name});
  let popToast = async (name: string) => {
    await lever.click();
    await expect(toast(name)).toBeVisible();
  };

  await popToast('Toast is ready');
  await popToast('Warm and crisp');
  await expect(toast('Toast is ready')).toHaveAttribute('data-slot', '0');
  await expect(toast('Warm and crisp')).toHaveAttribute('data-slot', '1');

  await popToast('Golden brown');
  await expect(toast('Toast is ready')).toHaveCount(0);
  await expect(toast('Golden brown')).toHaveAttribute('data-slot', '0');
  await expect(toast('Warm and crisp')).toHaveAttribute('data-slot', '1');

  await toast('Warm and crisp').getByRole('button', {name: 'Close'}).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(1);
  await expect(toast('Golden brown')).toBeVisible();
});

test('one station is on at a time, and the power knob remembers it', async ({page}) => {
  await page.goto('/car-radio');
  let group = page.getByRole('radiogroup', {name: 'Station'});
  let radio = (name: string) => group.getByRole('radio', {name});
  let power = page.getByRole('button', {name: 'Power'});
  let pushedIn = page.locator('.open-exhibit .car-radio-preset[data-position="in"]');
  await expect(group.getByRole('radio', {checked: true})).toHaveCount(0);
  await expect(power).toHaveAttribute('aria-pressed', 'false');

  // The first press picks a station and switches the radio on.
  await page.locator('.preset').filter({hasText: 'Latin'}).click();
  await expect(radio('Latin')).toBeChecked();
  await expect(power).toHaveAttribute('aria-pressed', 'true');
  await expect(pushedIn).toHaveText('Latin');

  await radio('Latin').press('ArrowRight');
  await expect(radio('News')).toBeChecked();
  await radio('News').press('ArrowRight');
  await expect(radio('Jazz')).toBeChecked();
  await expect(pushedIn).toHaveText('Jazz');

  // Buttons stay where they are when it's off, and pushing the same one switches it back on.
  await power.press('Enter');
  await expect(power).toHaveAttribute('aria-pressed', 'false');
  await expect(radio('Jazz')).toBeChecked();
  await page.locator('.preset').filter({hasText: 'Jazz'}).click();
  await expect(power).toHaveAttribute('aria-pressed', 'true');
});

test('the power knob starts at the station under the needle', async ({page}) => {
  await page.goto('/car-radio');
  await page.getByRole('button', {name: 'Power'}).click();
  await expect(page.getByRole('radio', {name: 'Jazz'})).toBeChecked();
});

test('each radio station loads its audio clip without errors', async ({page}) => {
  let errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/car-radio');
  for (let name of ['Jazz', 'Rock', 'Waltz', 'Latin', 'News']) {
    let audio = page.waitForResponse(response => response.url().endsWith(`/${name.toLowerCase()}.mp3`) && response.status() === 200);
    await page.locator('.preset').filter({hasText: name}).click();
    let response = await audio;
    expect((await response.body()).byteLength).toBeGreaterThan(10_000);
  }
  expect(errors).toEqual([]);
});

test('the volume knob turns by dragging, pressing either side, and with the keyboard', async ({page}) => {
  await page.goto('/car-radio');
  let volume = page.getByRole('slider', {name: 'Volume', exact: true});
  let knob = page.locator('.volume-knob');
  let pointer = page.locator('.open-exhibit .car-radio-knob').last();
  await expect(volume).toHaveValue('0.6');
  await expect(volume).toHaveAttribute('aria-valuetext', '60%');
  await expect(pointer).toHaveCSS('rotate', '26deg');

  await volume.press('ArrowRight');
  await expect(volume).toHaveValue('0.65');
  await volume.press('End');
  await expect(volume).toHaveValue('1');
  await expect(pointer).toHaveCSS('rotate', '130deg');

  let {x, y, width, height} = (await knob.boundingBox())!;
  await page.mouse.click(x + width * 0.2, y + height / 2);
  await expect(volume).toHaveValue('0.9');
  await page.mouse.click(x + width * 0.8, y + height / 2);
  await expect(volume).toHaveValue('1');

  // Down and to the left both turn it down.
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 40, y + height / 2, {steps: 4});
  await page.mouse.move(x + width / 2 - 40, y + height / 2 + 40, {steps: 4});
  await page.mouse.up();
  await expect(volume).toHaveValue('0.5');
  await expect(volume).toBeFocused();
});

test('opening a fold squeezes the last one shut, and the bellows stay in one piece', async ({page}) => {
  await page.goto('/accordion');
  let accordion = page.locator('.open-exhibit .accordion-artifact');
  let fold = (name: string) => page.getByRole('button', {name, exact: true});
  let panel = (name: string) => page.getByRole('group', {name, exact: true});
  // From the left end to the right one, every gap between neighbors.
  let getGaps = () => accordion.evaluate(element => {
    let edges = [...element.querySelectorAll('.accordion-treble, .accordion-fold, .accordion-bass')]
      .map(part => part.getBoundingClientRect())
      .sort((a, b) => a.left - b.left);
    return edges.slice(1).map((edge, index) => (edge.left - edges[index].right) / element.getBoundingClientRect().width);
  });

  await fold('Reeds').press('Enter');
  await expect(fold('Reeds')).toHaveAttribute('aria-expanded', 'true');
  await expect(panel('Reeds')).toContainText('Thin strips of metal');

  await fold('Name').click();
  for (let gap of await getGaps()) expect(gap).toBeLessThan(0.01);
  await expect(fold('Reeds')).toHaveAttribute('aria-expanded', 'false');
  await expect(panel('Name')).toContainText('German for chord');
  await expect(panel('Reeds')).toHaveCount(0);
  await expect(page.locator('.fold-panel[hidden]')).toHaveCount(2);

  await fold('Name').press('Space');
  await expect(page.locator('.fold-panel[hidden]')).toHaveCount(3);
});

test('going back along the trail loses the crumbs after it, and going on drops new ones', async ({page}) => {
  await page.goto('/breadcrumbs');
  let trail = page.getByRole('navigation', {name: 'Breadcrumbs'});
  let crumb = (name: string) => trail.getByRole('link', {name, exact: true});
  let onward = page.getByRole('button', {name: /^Go on to/});
  let crumbs = page.locator('.open-exhibit .trail-crumb');
  let left = page.locator('.open-exhibit .trail-crumb[data-eaten="false"]');
  await expect(trail.getByRole('listitem')).toHaveCount(4);
  await expect(crumb('Witch')).toHaveAttribute('aria-current', 'page');
  await expect(crumbs).toHaveCount(15);
  await expect(left).toHaveCount(15);
  await expect(onward).toHaveCount(0);

  // Focus stays on the crumb you followed, now that it's the current one.
  await crumb('Forest').press('Enter');
  await expect(trail.getByRole('listitem')).toHaveCount(2);
  await expect(crumb('Forest')).toHaveAttribute('aria-current', 'page');
  await expect(crumb('Forest')).toBeFocused();
  await expect(left).toHaveCount(5);
  await expect(page.getByRole('status')).toContainText('Back to the forest');
  // The bird gets to them in the end.
  await expect(crumbs.last()).toHaveCSS('opacity', '0');
  await expect(crumbs.nth(5)).toHaveCSS('opacity', '0');
  await expect(crumbs.nth(4)).toHaveCSS('opacity', '1');

  // It's the next stop from there, and stays put until there's nowhere left to go.
  await page.keyboard.press('Tab');
  await expect(onward).toHaveAccessibleName('Go on to the clearing');
  await expect(onward).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(onward).toHaveAccessibleName('Go on to the witch’s house');
  await expect(onward).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(onward).toHaveCount(0);
  await expect(crumb('Witch')).toBeFocused();
  await expect(left).toHaveCount(15);
});

test('picking a tab lifts its folder over the others to the front', async ({page}) => {
  await page.goto('/file-drawer');
  let tab = (name: string) => page.getByRole('tab', {name});
  // The folders behind it keep their writing, but nobody can get to it.
  let panel = page.locator('[role="tabpanel"]:not([inert])');
  let folders = page.locator('.open-exhibit .folder');
  let getLayers = () => folders.evaluateAll(elements => elements.map(element => Number(getComputedStyle(element).zIndex)));
  await expect(tab('Cards')).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveCount(1);
  await expect(panel).toContainText('James Newton Gunn');

  // It starts out behind the rest, and ends up in front.
  await tab('Browsers').click();
  let [start, end] = await folders.last().evaluate(folder => {
    let lift = folder.getAnimations().find(animation => animation instanceof CSSAnimation)!;
    lift.pause();
    return [10, 500].map(time => {
      lift.currentTime = time;
      return [...folder.parentElement!.querySelectorAll('.folder')].map(element => Number(getComputedStyle(element).zIndex));
    });
  });
  expect(Math.min(...start.slice(0, 3))).toBeGreaterThan(start[3]);
  expect(Math.max(...end.slice(0, 3))).toBeLessThan(end[3]);
  await folders.last().evaluate(folder => folder.getAnimations().forEach(animation => animation.play()));
  await expect(panel).toHaveCount(1);
  await expect(panel).toContainText('Internet Explorer 7');

  // Moving quickly through them with the arrow keys leaves the last one in front.
  await tab('Browsers').press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(tab('Software')).toBeFocused();
  await expect(tab('Software')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.folder[data-arriving="true"]')).toHaveCount(0);
  let layers = await getLayers();
  expect(layers.indexOf(Math.max(...layers))).toBe(2);
  await page.keyboard.press('Tab');
  await expect(panel).toBeFocused();
  await expect(panel).toContainText('WordVision');
});

test('the switch works the lights in the whole museum, and they stay off when you walk away', async ({page}) => {
  await page.goto('/light-switch');
  let museum = page.locator('.museum');
  let theme = page.locator('meta[name="theme-color"]');
  let lights = page.getByRole('switch', {name: 'Gallery lights'});
  let toggles = page.locator('.light-switch-artifact');
  await expect(lights).toBeChecked();
  await expect(museum).toHaveAttribute('data-lights', 'on');
  await expect(theme).toHaveAttribute('content', '#5b6a58');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(lights).toBeFocused();
  await page.keyboard.press('Space');
  await expect(lights).not.toBeChecked();
  await expect(museum).toHaveAttribute('data-lights', 'off');
  await expect(theme).toHaveAttribute('content', '#272b38');
  await expect(page.locator('.gallery-title')).toHaveCSS('color', 'rgb(236, 233, 225)');
  // The one in the gallery is the same switch.
  await expect(toggles).toHaveCount(2);
  for (let toggle of await toggles.all()) await expect(toggle).toHaveAttribute('data-on', 'false');

  await page.getByRole('link', {name: 'Back to gallery'}).click();
  await expect(page.locator('.open-exhibit')).toHaveCount(0);
  await expect(museum).toHaveAttribute('data-lights', 'off');

  // Anything else you walk up to is lit, so it can be read.
  let toaster = page.getByRole('link', {name: 'Toast', exact: true});
  await expect(toaster.locator('.exhibit-scene')).toHaveCSS('filter', /brightness/);
  await toaster.click();
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'false');
  await expect(page.locator('.open-exhibit .exhibit-scene')).toHaveCSS('filter', 'none');
  await page.getByRole('link', {name: 'Back to gallery'}).click();

  await page.getByRole('link', {name: 'Switch', exact: true}).click();
  await expect(lights).not.toBeChecked();
  await page.locator('.light-switch').click();
  await expect(lights).toBeChecked();
  await expect(museum).toHaveAttribute('data-lights', 'on');
  await expect(theme).toHaveAttribute('content', '#5b6a58');
});

test('the switch on the wall works from across the gallery, and its placard is the way in', async ({page}) => {
  for (let viewport of [{width: 1440, height: 900}, {width: 768, height: 1024}, {width: 390, height: 844}, {width: 844, height: 390}]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    let museum = page.locator('.museum');
    let lights = page.getByRole('switch', {name: 'Gallery lights'});
    let plate = page.locator('.wall-switch');
    let {width, height} = (await plate.boundingBox())!;
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);

    await plate.click();
    await expect(page).toHaveURL('/');
    await expect(lights).not.toBeChecked();
    await expect(museum).toHaveAttribute('data-lights', 'off');
    await lights.press('Space');
    await expect(museum).toHaveAttribute('data-lights', 'on');

    // It's on the bare wall to the left of the door, clear of the title and everything else on show.
    let hung = page.locator('[data-row="wall"]');
    let [switchBox, labelBox] = [(await hung.locator('.light-switch-mount').boundingBox())!, (await hung.locator('.wall-label').boundingBox())!];
    let others = await page.locator('.gallery-title h1, .gallery-credit, .gallery :is(.toaster-lever, .accordion-treble, .accordion-bass, .folder, .plinth-top), .room-casing').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().toJSON() as DOMRect));
    let door = (await page.locator('.room-casing').first().boundingBox())!;
    for (let box of [switchBox, labelBox]) {
      expect(box.x).toBeGreaterThan(0);
      expect(box.x + box.width).toBeLessThan(door.x);
      for (let other of others) {
        expect(box.x < other.right && other.left < box.x + box.width && box.y < other.bottom && other.top < box.y + box.height).toBe(false);
      }
    }

    await page.getByRole('link', {name: 'Switch', exact: true}).click();
    await expect(page).toHaveURL('/light-switch');
  }
});

test('a nickel buys fifteen minutes, which run out', async ({page}) => {
  await page.clock.install();
  await page.goto('/parking-meter');
  let meter = page.getByRole('meter', {name: 'Time left'});
  let button = page.getByRole('button', {name: 'Insert a nickel'});
  let artifact = page.locator('.open-exhibit .parking-meter-artifact');
  await expect(meter).toHaveAttribute('aria-valuetext', 'Expired');
  await expect(meter).toHaveAttribute('aria-valuemax', '60');
  await expect(artifact).toHaveAttribute('data-expired', 'true');

  await button.press('Enter');
  await expect(meter).toHaveAttribute('aria-valuenow', '15');
  await expect(meter).toHaveAttribute('aria-valuetext', '15 minutes');
  await expect(page.getByRole('status')).toHaveText('15 minutes on the meter.');
  await expect(artifact).toHaveAttribute('data-expired', 'false');

  await page.clock.runFor(2000);
  await expect(meter).toHaveAttribute('aria-valuenow', '13');
  // Time going by isn't announced.
  await expect(page.getByRole('status')).toHaveText('15 minutes on the meter.');

  // It only holds an hour.
  for (let nickel = 0; nickel < 4; nickel++) await button.click();
  await expect(meter).toHaveAttribute('aria-valuenow', '60');

  await page.clock.runFor(61_000);
  await expect(meter).toHaveAttribute('aria-valuetext', 'Expired');
  await expect(page.getByRole('status')).toHaveText('Time expired.');
  await expect(artifact).toHaveAttribute('data-expired', 'true');
});

test('expanding a node grows its branch, and collapsing it folds the leaves away', async ({page}) => {
  await page.goto('/bonsai');
  let tree = page.getByRole('treegrid', {name: 'Bonsai'});
  let row = (name: string) => tree.getByRole('row', {name, exact: true});
  let art = page.locator('.open-exhibit .bonsai-artifact');
  // The crown is always there. Everything else is in order from the top of the tree.
  let leaves = art.locator('.bonsai-leaves[data-grown="true"]');
  await expect(tree.getByRole('row')).toHaveText(['Flowering', 'Deciduous', 'Maple', 'Elm', 'Evergreen', 'Pine', 'Juniper']);
  await expect(leaves).toHaveCount(8);
  await expect(row('Flowering')).toHaveAttribute('aria-expanded', 'false');
  await expect(row('Elm')).not.toHaveAttribute('aria-expanded');

  // Screen readers are told where each one is among its siblings.
  let getPosition = (name: string) => row(name).evaluate(element => ['level', 'posinset', 'setsize'].map(key => Number(element.getAttribute(`aria-${key}`))));
  expect(await getPosition('Evergreen')).toEqual([1, 3, 3]);
  expect(await getPosition('Elm')).toEqual([2, 2, 2]);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(row('Flowering')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(row('Flowering')).toHaveAttribute('aria-expanded', 'true');
  await expect(leaves).toHaveCount(10);
  await page.keyboard.press('ArrowDown');
  await expect(row('Cherry')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(row('Flowering')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(row('Cherry')).toHaveCount(0);
  await expect(leaves).toHaveCount(8);

  // Typing the start of a name goes to it, and Enter opens it.
  await page.keyboard.type('map');
  await expect(row('Maple')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(leaves).toHaveCount(10);
  expect(await getPosition('Full moon')).toEqual([3, 2, 2]);

  // Folding a branch takes everything growing from it, which comes back the way it was.
  await row('Deciduous').click();
  await expect(leaves).toHaveCount(6);
  await expect(art.locator('.bonsai-leaves[data-grown="false"]').first()).toHaveCSS('visibility', 'hidden');
  await row('Deciduous').click();
  await expect(row('Trident')).toBeVisible();
  await expect(leaves).toHaveCount(10);
});
