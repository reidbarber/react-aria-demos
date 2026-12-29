import {expect, test} from '@playwright/test';

test('the corner returns to rest after an interrupted peek', async ({page}) => {
  await page.goto('/all-hours');
  let flap = page.locator('.flap-paper');
  await flap.waitFor();
  let rest = await flap.getAttribute('points');
  await expect(flap).not.toHaveAttribute('points', rest!);
  await page.getByRole('slider', {name: 'Peel back the page'}).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(flap).toHaveAttribute('points', rest!);
});

test.describe('reduced motion', () => {
  test.use({reducedMotion: 'reduce', hasTouch: true});

  test('Loose Change ignores right clicks and updates the amount by keyboard and touch', async ({page}) => {
    await page.goto('/loose-change');
    let bill = page.getByRole('button', {name: 'Remove $20'});
    await expect(bill).toBeInViewport();
    await expect(page.locator('.amount-step').first()).toHaveCSS('transition-duration', '0s');
    await expect(page.locator('.back-link svg')).toHaveCSS('transition-duration', '0s');
    let amount = page.locator('.amount-text');
    await page.getByRole('button', {name: 'Remove 1¢', exact: true}).click({button: 'right'});
    await expect(amount).toHaveText('$36.41');
    await bill.press('Enter');
    await expect(amount).toHaveText('$16.41');
    await page.getByRole('button', {name: /Increase/}).tap();
    await expect(amount).toHaveText('$16.50');
  });

  test('peeling the page hides the cash buttons until the page is closed', async ({page}) => {
    await page.goto('/loose-change');
    let bill = page.getByRole('button', {name: 'Remove $20'});
    let corner = page.getByRole('slider', {name: 'Peel back the page'});
    await expect(bill).toBeInViewport();
    await page.setViewportSize({width: 390, height: 844});
    await expect(bill).toBeInViewport();

    await corner.press('End');
    await expect(page.locator('.art')).toHaveAttribute('inert', '');
    await expect(page.getByRole('button', {name: /Remove/})).toHaveCount(0);
    await corner.press('Home');
    await expect(bill).toBeInViewport();
  });

  test('a failed sculpture fetch can be retried from the shelf', async ({page}) => {
    await page.route('**/sculpture.bin', route => route.fulfill({status: 503}));
    await page.goto('/cast-of-characters');
    await expect(page.getByRole('alert')).toContainText('Couldn’t load');
    await page.unroute('**/sculpture.bin');
    await page.getByRole('link', {name: 'Back to the shelf'}).click();
    await page.getByRole('link', {name: 'Cast of Characters'}).click();
    await expect(page.locator('.sculpture canvas')).toBeVisible();
    await page.getByRole('radio', {name: 'Small'}).press('ArrowDown');
    await expect(page.getByRole('radio', {name: 'Medium'})).toBeChecked();
  });

  test('calendar artwork lines up with the interactive dates', async ({page}) => {
    await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
    await page.goto('/just-a-phase');
    let selected = page.locator('.small-moon[data-selected="true"]');
    // Tap the artwork's coordinates to catch misalignment with the DOM calendar.
    let day = page.locator('.small-moon').filter({hasText: /^12$/});
    let box = await day.boundingBox();
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(selected).toHaveText('12');
    await page.keyboard.press('ArrowRight');
    await expect(selected).toHaveText('13');
  });

  test('word choices work by mouse, touch and keyboard', async ({page}) => {
    await page.setViewportSize({width: 800, height: 540});
    await page.goto('/choice-words');
    let button = page.getByRole('button', {name: /Kind of home/});
    await button.click();
    await expect(page.getByText('Show', {exact: true})).toBeInViewport({ratio: 0.99});
    await page.getByRole('option', {name: 'houses'}).click();
    await expect(button).toHaveText('houses');
    await button.tap();
    await page.getByRole('option', {name: 'studios'}).tap();
    await expect(button).toHaveText('studios');
    await button.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(button).toHaveText('houseboats');
  });

  for (let input of ['click', 'tap'] as const) {
    test(`choosing a word by ${input} after opening the book leaves focus on that word`, async ({page}) => {
      await page.goto('/');
      await page.getByRole('link', {name: 'Choice Words'}).click();
      await expect(page.getByRole('heading', {name: 'Choice Words'})).toBeFocused();
      let button = page.getByRole('button', {name: /Kind of home/});
      await button[input]();
      await page.getByRole('option', {name: 'houseboats'})[input]();
      await expect(button).toHaveText('houseboats');
      await expect(button).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', {name: /Highest price/})).toBeFocused();
    });
  }
});
