import {expect, test} from '@playwright/test';

test.describe('reduced motion and touch', () => {
  test.use({reducedMotion: 'reduce', hasTouch: true});

  test('middle, back and wall placards open their own exhibit even behind the front row', async ({page}) => {
    for (let viewport of [{width: 768, height: 1024}, {width: 375, height: 667}, {width: 1025, height: 768}]) {
      await page.setViewportSize(viewport);
      for (let slug of ['breadcrumbs', 'file-drawer', 'bistro', 'toaster', 'accordion', 'light-switch']) {
        await page.goto('/');
        let label = page.locator(`.exhibit-link[href="/${slug}"] .wall-label`);
        let box = (await label.boundingBox())!;
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page).toHaveURL(`/${slug}`);
      }
    }
  });

  test('Toast respects reduced motion and responds to touch on mobile', async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await page.goto('/toaster');

    let lever = page.getByRole('button', {name: 'Push toaster lever'});
    let region = page.getByRole('region', {name: /Toaster notifications/});
    let close = region.getByRole('button', {name: 'Close'});
    await lever.tap();
    await expect(close).toHaveCount(1);
    await expect(page.locator('.open-exhibit .toast-steam')).toHaveCSS('animation-name', 'none');
    await lever.tap();
    await expect(close).toHaveCount(2);

    // Big enough to tap, inside the screen, and clear of each other.
    let [back, front] = await close.evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().toJSON() as DOMRect));
    let handle = (await lever.boundingBox())!;
    for (let {x, width, height} of [back, front, handle]) {
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(28);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(390);
    }
    expect(back.bottom).toBeLessThanOrEqual(front.top);

    // The slice fades out instead of falling.
    await close.first().tap();
    await expect(close).toHaveCount(1);
    await expect(page.locator('.toaster-leaving')).toHaveCount(0);
    await close.tap();
    await expect(region).toHaveCount(0);
  });

  for (let [device, viewport] of Object.entries({phone: {width: 390, height: 844}, 'phone on its side': {width: 844, height: 390}})) {
    test(`the radio and the accordion work by touch on a ${device}`, async ({page}) => {
      await page.setViewportSize(viewport);
      await page.goto('/car-radio');
      let presets = page.locator('.preset');
      let caps = page.locator('.open-exhibit .car-radio-preset');
      let pilot = page.locator('.open-exhibit .car-radio-lamp').last();
      await expect(pilot).toHaveCSS('opacity', '0');
      for (let index of [2, 0]) {
        let before = (await caps.nth(index).boundingBox())!;
        await presets.nth(index).tap();
        await expect(page.getByRole('radio').nth(index)).toBeChecked();
        await expect(pilot).toHaveCSS('opacity', '1');
        let after = (await caps.nth(index).boundingBox())!;
        expect(after.width).toBeLessThan(before.width);
        expect(after.y + after.height / 2).toBeCloseTo(before.y + before.height / 2, 1);
      }
      await page.getByRole('button', {name: 'Power'}).tap();
      await expect(pilot).toHaveCSS('opacity', '0');

      await page.goto('/accordion');
      for (let name of ['Bellows', 'Reeds', 'Name']) {
        let button = page.getByRole('button', {name, exact: true});
        await button.tap();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        let {width} = (await button.boundingBox())!;
        expect(width).toBeGreaterThanOrEqual(24);
        // Everything written inside fits, and so does the accordion.
        let panel = page.getByRole('group', {name, exact: true});
        expect(await panel.evaluate(element => element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth)).toBe(true);
        let box = (await page.locator('.open-exhibit .accordion-bass').boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      }
    });

    test(`the breadcrumbs and the tabs work by touch on a ${device}`, async ({page}) => {
      await page.setViewportSize(viewport);
      await page.goto('/breadcrumbs');
      await page.getByRole('link', {name: 'Home', exact: true}).tap();
      await expect(page.locator('.crumbs').getByRole('listitem')).toHaveCount(1);
      for (let count of [2, 3, 4]) {
        await page.getByRole('button', {name: /^Go on to/}).tap();
        await expect(page.locator('.crumbs').getByRole('listitem')).toHaveCount(count);
      }

      await page.goto('/file-drawer');
      for (let name of ['Browsers', 'Software', 'Folders', 'Cards']) {
        await page.getByRole('tab', {name}).tap();
        await expect(page.getByRole('tab', {name})).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('.folder[data-arriving="true"]')).toHaveCount(0);
        // The writing fits above the front of the drawer.
        let writing = page.locator('[role="tabpanel"]:not([inert]) .folder-writing');
        expect(await writing.evaluate(element => element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth)).toBe(true);
      }
    });

    test(`the switch, the meter, the tree and the menu work by touch on a ${device}`, async ({page}) => {
      await page.setViewportSize(viewport);
      await page.goto('/light-switch');
      let lights = page.getByRole('switch', {name: 'Gallery lights'});
      await page.locator('.light-switch').tap();
      await expect(lights).not.toBeChecked();
      await page.locator('.light-switch').tap();
      await expect(lights).toBeChecked();

      await page.goto('/parking-meter');
      let meter = page.getByRole('meter', {name: 'Time left'});
      let insert = page.getByRole('button', {name: 'Insert a nickel'});
      let coinSlot = (await insert.boundingBox())!;
      expect(Math.min(coinSlot.width, coinSlot.height)).toBeGreaterThanOrEqual(40);
      await expect(page.locator('.open-exhibit .parking-flag')).toHaveCSS('transition-property', 'none');
      await insert.tap();
      await expect(meter).toHaveAttribute('aria-valuenow', '15');
      await expect(page.locator('.open-exhibit .parking-meter-artifact')).toHaveAttribute('data-expired', 'false');

      await page.goto('/bonsai');
      let row = (name: string) => page.getByRole('row', {name, exact: true});
      for (let name of ['Flowering', 'Maple']) {
        await row(name).tap();
        await expect(row(name)).toHaveAttribute('aria-expanded', 'true');
      }
      // Anywhere on a tag works, right up to its ends.
      for (let [index, end] of [0.06, 0.3, 0.7, 0.94].entries()) {
        let {width, height} = (await row('Evergreen').boundingBox())!;
        await row('Evergreen').tap({position: {x: width * end, y: height / 2}});
        await expect(row('Evergreen')).toHaveAttribute('aria-expanded', String(index % 2 === 1));
      }
      await expect(page.getByRole('row')).toHaveCount(11);
      // Grown right away, on the screen, and with no tag covering another.
      await expect(page.locator('.open-exhibit .bonsai-tag').first()).toHaveCSS('transition-property', 'none');
      let tags = await page.getByRole('row').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().toJSON() as DOMRect));
      for (let [index, tag] of tags.entries()) {
        expect(tag.left).toBeGreaterThanOrEqual(0);
        expect(tag.right).toBeLessThanOrEqual(viewport.width);
        for (let other of tags.slice(index + 1)) {
          expect(tag.left < other.right && other.left < tag.right && tag.top < other.bottom && other.top < tag.bottom).toBe(false);
        }
      }

      await page.goto('/bistro');
      for (let [index, path] of [['Steak frites'], ['Desserts', 'Crème brûlée']].entries()) {
        await page.getByRole('button', {name: 'Menu', exact: true}).tap();
        for (let name of path) {
          let item = page.getByRole('menuitem', {name});
          await expect(item).toBeInViewport({ratio: 1});
          expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(40);
          await item.tap();
        }
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByRole('status')).toHaveText(`${path.at(-1)} is served.`);
        // Lifted and swapped without any animation.
        await expect(page.locator('.open-exhibit .bistro-cloche')).toHaveCSS('animation-name', 'none');
        await expect(page.locator('.open-exhibit .bistro-dish[data-cleared]')).toHaveCount(index);
      }
    });
  }
});
