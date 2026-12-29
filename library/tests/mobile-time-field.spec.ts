import {expect, test} from '@playwright/test';

test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, reducedMotion: 'reduce'});

test('the clock eases on keyboard jumps and tracks continuous resizing directly', async ({page}) => {
  await page.goto('/all-hours');
  await page.locator('.road [data-type="hour"]').tap();
  await page.emulateMedia({reducedMotion: 'no-preference'});
  let stage = page.locator('.stage.all-hours');
  let resize = (...heights: number[]) => stage.evaluate((element, heights) => {
    let viewport = window.visualViewport!;
    for (let height of heights) {
      Object.defineProperty(viewport, 'height', {value: height, configurable: true});
      viewport.dispatchEvent(new Event('resize'));
    }
    return element.getAnimations().some(a => a instanceof CSSTransition && a.transitionProperty === 'height');
  }, heights);

  expect(await resize(460)).toBe(true);
  await expect(stage).toHaveCSS('height', '460px');
  expect(await resize(844)).toBe(true);
  await expect(stage).toHaveCSS('height', '844px');
  expect(await resize(820, 790, 750)).toBe(false);
  await expect(stage).toHaveCSS('height', '750px');
});

test('the clock and its controls stay together above the keyboard', async ({page}) => {
  await page.goto('/all-hours');
  let clock = page.locator('.road .time-line');
  let field = page.locator('.time .time-line');
  await expect(page.locator('.stage.all-hours')).toHaveCSS('transition-duration', '0s');
  await page.locator('.road [data-type="hour"]').tap();
  await expect(field.locator('[data-type="hour"]')).toBeFocused();

  // Simulate Safari opening the keyboard and then panning the visual viewport.
  await page.evaluate(() => {
    let viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', {value: 460});
    viewport.dispatchEvent(new Event('resize'));
  });
  let beforePan = (await clock.boundingBox())!;
  expect(beforePan.y + beforePan.height).toBeLessThan(460);
  expect(await field.boundingBox()).toEqual(beforePan);
  await page.evaluate(() => {
    let viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'offsetTop', {value: 80});
    viewport.dispatchEvent(new Event('scroll'));
  });
  expect((await clock.boundingBox())!.y).toBeCloseTo(beforePan.y + 80);
  expect(await clock.boundingBox()).toEqual(await field.boundingBox());
  await page.locator('.road [data-type="minute"]').tap();
  await expect(field.locator('[data-type="minute"]')).toBeFocused();
  await page.locator('.sky').focus();
  await expect(page.locator('.stage.all-hours')).toHaveCSS('height', '844px');
});
