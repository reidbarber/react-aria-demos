import {expect, test} from '@playwright/test';

test('ordering lifts the cloche, and the next order comes down over the last one', async ({page}) => {
  await page.goto('/bistro');
  let button = page.getByRole('button', {name: 'Menu', exact: true});
  let item = (name: string) => page.getByRole('menuitem', {name});
  let plate = page.locator('.open-exhibit .bistro-artifact');
  let dish = plate.locator('.bistro-dish:not([data-cleared])');
  let cleared = plate.locator('.bistro-dish[data-cleared]');
  let getClocheY = async () => (await plate.locator('.bistro-dome').boundingBox())!.y;
  let closedY = await getClocheY();
  await expect(dish).toHaveCount(0);

  await button.press('Enter');
  await expect(item('Onion soup')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(dish).toHaveCount(0);

  await button.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Croque monsieur is served.');
  await expect(dish).toHaveCount(1);
  await expect.poll(getClocheY).toBeLessThan(closedY - 100);

  // Desserts are in a submenu. Left goes back to the main one.
  await button.press('ArrowUp');
  await expect(item('Desserts')).toBeFocused();
  await expect(item('Desserts')).toHaveAttribute('aria-haspopup', 'menu');
  await page.keyboard.press('ArrowRight');
  await expect(item('Crème brûlée')).toBeFocused();
  await expect(item('Desserts')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('menu')).toHaveCount(1);
  await expect(item('Desserts')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await expect(item('Tarte Tatin')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Tarte Tatin is served.');

  // The last dish is there until the cloche is down.
  let swap = await plate.evaluate(element => {
    let animations = element.getAnimations({subtree: true}).filter(animation => animation instanceof CSSAnimation);
    let [last, next] = [element.querySelector('.bistro-dish[data-cleared]')!, element.querySelector('.bistro-dish:not([data-cleared])')!];
    return [100, 700, 1400].map(time => {
      for (let animation of animations) {
        animation.pause();
        animation.currentTime = time;
      }
      return [last, next].map(dish => getComputedStyle(dish).visibility).concat(getComputedStyle(element.querySelector('.bistro-cloche')!).transform);
    });
  });
  expect(swap[0].slice(0, 2)).toEqual(['visible', 'hidden']);
  expect(swap[1]).toEqual(['hidden', 'visible', 'none']);
  await expect(cleared).toHaveCount(1);
});

test('only a picture of the menu is left while it closes', async ({page}) => {
  await page.goto('/bistro');
  let button = page.getByRole('button', {name: 'Menu', exact: true});
  let picture = page.locator('[data-leaving]');
  await button.press('Enter');
  await expect(page.getByRole('menu')).toHaveCount(1);
  await expect(picture).toHaveCount(0);
  let closing = await page.evaluate(async () => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
    while (!document.querySelector('[data-leaving]')) await new Promise(requestAnimationFrame);
    let picture = document.querySelector<HTMLElement>('[data-leaving]')!;
    return {
      menus: document.querySelectorAll('[role="menu"]').length,
      isHidden: picture.inert && picture.ariaHidden === 'true',
      leftovers: picture.querySelectorAll('[id], [role], [tabindex]').length
    };
  });
  expect(closing).toEqual({menus: 0, isHidden: true, leftovers: 0});
  await expect(button).toBeFocused();
  await expect(picture).toHaveCount(0);

  await page.emulateMedia({reducedMotion: 'reduce'});
  await button.press('Enter');
  await expect(page.getByRole('menu')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  expect(await picture.count()).toBe(0);
});

test('the dishes are on the page of the menu, and leave the plate in view', async ({page}) => {
  for (let viewport of [{width: 1440, height: 900}, {width: 1024, height: 768}]) {
    await page.setViewportSize(viewport);
    await page.goto('/bistro');
    let button = page.getByRole('button', {name: 'Menu', exact: true});
    let drawnPage = (await button.boundingBox())!;
    let cloche = (await page.locator('.open-exhibit .bistro-dome').boundingBox())!;
    await button.click();
    let dessertsItem = page.getByRole('menuitem', {name: 'Desserts'});
    await expect(dessertsItem).toHaveAttribute('data-submenu-direction', viewport.width >= 1240 ? 'left' : 'below');
    await dessertsItem.click();
    await expect(page.getByRole('menu')).toHaveCount(2);
    let [dishes, desserts] = await page.locator('.bistro-popover').evaluateAll(sheets => sheets.map(sheet => sheet.getBoundingClientRect().toJSON() as DOMRect));
    expect(Math.abs(dishes.right - drawnPage.x - drawnPage.width)).toBeLessThan(1);
    expect(Math.abs(dishes.top - drawnPage.y)).toBeLessThan(1);
    expect(dishes.height).toBeGreaterThanOrEqual(drawnPage.height - 1);
    for (let sheet of [dishes, desserts]) expect(sheet.right).toBeLessThanOrEqual(cloche.x);
  }
});

test('the menu works with a mouse, and closes when you press outside it or leave', async ({page}) => {
  await page.goto('/bistro');
  let button = page.getByRole('button', {name: 'Menu', exact: true});
  // Right-clicking the button must not leave the menu ignoring pointer clicks later.
  await button.dispatchEvent('pointerdown', {button: 2});
  await button.press('Enter');
  await page.getByRole('menuitem', {name: 'Onion soup'}).click();
  await expect(page.getByRole('status')).toHaveText('Onion soup is served.');

  // It opens under the pointer, and letting go there, even after a while, doesn't order anything.
  await button.click({delay: 400});
  await page.waitForTimeout(200);
  await expect(page.getByRole('menu')).toHaveCount(1);
  await expect(page.getByRole('status')).toHaveText('Onion soup is served.');
  await page.getByRole('menuitem', {name: 'Desserts'}).hover();
  await expect(page.getByRole('menu')).toHaveCount(2);
  await page.getByRole('menuitem', {name: 'Steak frites'}).hover();
  await expect(page.getByRole('menu')).toHaveCount(1);
  await page.getByRole('menuitem', {name: 'Desserts'}).hover();
  await page.getByRole('menuitem', {name: 'Chocolate mousse'}).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Chocolate mousse is served.');

  await button.click();
  await page.getByRole('menuitem', {name: 'Desserts'}).click();
  await expect(page.getByRole('menu')).toHaveCount(2);
  await page.mouse.click(20, 500);
  await expect(page.getByRole('menu')).toHaveCount(0);

  await page.getByRole('link', {name: 'Back to gallery'}).click();
  await page.getByRole('link', {name: 'Menu', exact: true}).click();
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'false');
  await button.click();
  await expect(page.getByRole('menu')).toHaveCount(1);
  await page.goBack();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.locator('.open-exhibit')).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Menu', exact: true})).toBeFocused();
});

test('reordering the same dish refreshes the existing status region', async ({page}) => {
  await page.goto('/bistro');
  let button = page.getByRole('button', {name: 'Menu', exact: true});
  let order = async () => {
    await button.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(button).toBeFocused();
  };
  await order();
  let status = page.getByRole('status');
  await expect(status).toHaveText('Onion soup is served.');
  let first = await status.evaluateHandle(region => region.firstChild);
  await order();
  await expect(status).toHaveText('Onion soup is served.');
  expect(await status.evaluate((region, previous) => region.firstChild !== previous, first)).toBe(true);
});

test('a second pointer cannot release the menu trigger for the first', async ({page}) => {
  await page.goto('/bistro');
  let button = page.getByRole('button', {name: 'Menu', exact: true});
  await button.hover();
  await page.mouse.down();
  let menu = page.getByRole('menu');
  await expect(menu).toHaveCSS('pointer-events', 'none');
  await page.locator('body').dispatchEvent('pointerup', {pointerId: 42, pointerType: 'touch'});
  await expect(menu).toHaveCSS('pointer-events', 'none');
  await page.mouse.up();
  await expect(menu).toHaveCSS('pointer-events', 'auto');
});
