import {existsSync} from 'node:fs';
import {expect, test} from '@playwright/test';
import {exhibits} from './fixtures';

for (let {title, slug, year, artifact} of exhibits) {
  test(`${title} opens from the gallery and a direct URL, and restores focus on return`, async ({page}) => {
    let errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto('/');

    await expect(page.getByRole('heading', {level: 1, name: 'Museum of Interactions'})).toBeVisible();
    let exhibitLink = page.getByRole('link', {name: title, exact: true});
    // The placard says the same thing from across the room as it does up close.
    let placard = page.locator('.open-exhibit .wall-label');
    let distantLines = await exhibitLink.locator('.wall-label').locator('p, .label-link').allTextContents();
    await exhibitLink.press('Enter');

    await expect(page).toHaveURL(`/${slug}`);
    let heading = page.getByRole('heading', {level: 1, name: title, exact: true});
    await expect(heading).toBeFocused();
    await expect(page).toHaveTitle(`${title} · Museum of Interactions`);
    await expect(placard.locator('.wall-label-title')).toHaveText(`${title}, ${year}`);
    for (let line of distantLines) await expect(placard).toContainText(line);
    await expect(page.locator(`.open-exhibit ${artifact}`)).toBeVisible();

    // Direct URL with trailing slash (as served by static hosts).
    await page.goto(`/${slug}/`);
    await expect(page.getByRole('heading', {level: 1, name: title, exact: true})).toBeAttached();

    let sourceLink = page.getByRole('link', {name: /View source/});
    await expect(sourceLink).toHaveAttribute(
      'href',
      `https://github.com/reidbarber/react-aria-demos/tree/main/museum/src/exhibits/${slug}`
    );
    expect(existsSync(new URL(`../src/exhibits/${slug}`, import.meta.url))).toBe(true);

    await page.getByRole('link', {name: 'Back to gallery'}).click();
    await expect(page).toHaveURL('/');
    await expect(exhibitLink).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test('direct visits keep the gallery behind the exhibit and Back restores the room', async ({page}) => {
  await page.goto('/bonsai');
  let room = page.locator('.gallery');
  let preview = room.locator('.exhibit-link').filter({hasText: 'Tree'});
  await expect(page.locator('.open-exhibit .scene-artwork')).toBeVisible();
  await expect(preview).toHaveCSS('opacity', '0');
  await expect(room.locator('[data-row="back"] .scene-plinth').first()).toBeInViewport();
  await expect(page.locator('.open-exhibit')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.getByRole('link', {name: 'Back to gallery'}).click();
  await expect(page.locator('.open-exhibit')).toHaveCount(0);
  await expect(room).toHaveCSS('scale', 'none');
  await expect(preview).toHaveCSS('opacity', '1');
  await expect(preview).toBeFocused();
});

test('Escape closes an open menu first, then steps back to the gallery', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/bistro');
  await page.getByRole('button', {name: 'Menu', exact: true}).click();
  await expect(page.getByRole('menu')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page).toHaveURL('/bistro');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('link', {name: 'Menu', exact: true})).toBeFocused();
});

test('an exhibit that fails to load says so, and reloading tries again', async ({page}) => {
  await page.route('**/Toaster.tsx*', route => route.abort());
  await page.goto('/toaster');
  await expect(page.getByRole('alert')).toHaveText('Couldn’t load Toast.');
  await page.unroute('**/Toaster.tsx*');
  await page.getByRole('button', {name: 'Reload page'}).click();
  await expect(page.getByRole('button', {name: 'Push toaster lever'})).toBeVisible();
});

test('zoom transition completes cleanly and handles mid-flight history reversal', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'Toast', exact: true}).click();
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'true');
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'false');

  await page.goBack();
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'true');
  await page.goForward();
  await expect(page.locator('.open-exhibit')).toHaveAttribute('data-moving', 'false');
  await expect(page.getByRole('heading', {level: 1, name: 'Toast', exact: true})).toBeFocused();
});

test('an interrupted view transition cleans up without an unhandled rejection', async ({page}) => {
  let errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/toaster');
  await page.evaluate(() => {
    Object.defineProperty(document, 'startViewTransition', {
      value: (commit: () => void) => {
        commit();
        return {
          ready: Promise.reject(new DOMException('Viewport changed', 'InvalidStateError')),
          finished: Promise.reject(new DOMException('Transition skipped', 'AbortError'))
        };
      }
    });
  });
  await page.getByRole('link', {name: 'Back to gallery'}).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-transition', 'switch');
  expect(errors).toEqual([]);
});

test('Escape works on a direct visit and ignores modified keys', async ({page}) => {
  await page.goto('/toaster');
  await expect(page.getByRole('button', {name: 'Push toaster lever'})).toBeVisible();
  await page.keyboard.press('Shift+Escape');
  await expect(page).toHaveURL('/toaster');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
});

for (let action of ['Escape', 'Cancel']) {
  test(`${action} cancels a slow selection without adding a history entry`, async ({page}) => {
    let {promise, resolve} = Promise.withResolvers<void>();
    await page.route('**/Toaster.tsx*', async route => {
      await promise;
      await route.continue();
    });
    await page.goto('/');
    let length = await page.evaluate(() => history.length);
    let link = page.getByRole('link', {name: 'Toast', exact: true});
    await link.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Loading Toast…');
    await expect(page).toHaveURL('/');
    if (action === 'Escape') await page.keyboard.press('Escape');
    else await page.getByRole('button', {name: 'Cancel'}).click();
    await expect(page.getByRole('status')).toHaveCount(0);
    let loaded = page.waitForResponse('**/Toaster.tsx*');
    resolve();
    await loaded;
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page.getByRole('heading', {level: 1, name: 'Toast'})).toBeFocused();
    expect(await page.evaluate(() => history.length)).toBe(length + 1);
  });
}
