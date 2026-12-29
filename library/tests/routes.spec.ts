import {existsSync} from 'node:fs';
import {expect, test} from '@playwright/test';

const routes = [
  ['Cord Progression', '/cord-progression'],
  ['Cast of Characters', '/cast-of-characters'],
  ['All Hours', '/all-hours'],
  ['Pull Your Weight', '/pull-your-weight'],
  ['In Plain Sight', '/in-plain-sight'],
  ['Choice Words', '/choice-words'],
  ['Loose Change', '/loose-change'],
  ['Just a Phase', '/just-a-phase']
];

for (let [title, path] of routes) {
  test(`${title} opens from its shelf link and a direct URL`, async ({page}) => {
    await page.emulateMedia({reducedMotion: 'reduce'});
    let cover = page.getByRole('link', {name: title});
    let form = page.getByRole('form', {name: title});
    await page.goto('/');
    await cover.press('Enter');
    await expect(page).toHaveURL(path);
    await expect(form).toBeVisible();
    await expect(page.getByRole('heading', {name: title})).toBeFocused();

    // Static hosts serve directory indexes with a trailing slash.
    await page.goto(path + '/');
    await expect(form).toBeVisible();
    await expect(page.getByRole('heading', {level: 1})).toHaveText(title);
    let source = page.getByRole('link', {name: 'View source'});
    await expect(source).toBeHidden();
    await page.getByRole('slider', {name: 'Peel back the page'}).press('End');
    await expect(source).toHaveAttribute('href', `https://github.com/reidbarber/react-aria-demos/tree/main/library/src/demos${path}`);
    expect(existsSync(new URL(`../src/demos${path}`, import.meta.url))).toBe(true);
    await page.getByRole('link', {name: 'Back to the shelf'}).click();
    await expect(page).toHaveURL('/');
    await expect(cover).toBeFocused();
  });
}

test.describe('touch navigation', () => {
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, reducedMotion: 'no-preference'});

  test('books stay still under a finger and zoom without a separate lean on tap', async ({page}) => {
    await page.goto('/');
    let cover = page.getByRole('link', {name: 'All Hours'});
    let finger = {pointerType: 'touch', pointerId: 2, width: 8, height: 8};
    await cover.dispatchEvent('pointerdown', finger);
    await expect(cover).toHaveAttribute('data-upright', 'false');
    await cover.dispatchEvent('pointercancel', finger);
    await expect(page).toHaveURL('/');

    await cover.tap();
    let shelf = page.locator('.shelf');
    await expect(shelf).toHaveAttribute('data-moving', 'true');
    expect(await shelf.evaluate(el => el.getAnimations()[0].effect!.getTiming().delay)).toBe(0);
    await expect(shelf).toHaveAttribute('data-moving', 'false');
    await expect(page.getByRole('heading', {name: 'All Hours'})).toBeFocused();
  });
});

test('duplicate history events and reversals let the zoom finish', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'All Hours'}).click();
  await expect(page.locator('.open')).toHaveAttribute('data-moving', 'true');
  await page.evaluate(() => window.dispatchEvent(new PopStateEvent('popstate')));
  await expect(page.locator('.open')).toHaveAttribute('data-moving', 'false');
  await page.goBack();
  await expect(page.locator('.open')).toHaveAttribute('data-moving', 'true');
  await page.goForward();
  await expect(page.locator('.open')).toHaveAttribute('data-moving', 'false');
  await expect(page.getByRole('heading', {name: 'All Hours'})).toBeFocused();
});

test('an obsolete crossfade cannot close a reopened book', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/all-hours');
  await page.getByRole('form', {name: 'All Hours'}).waitFor();
  await page.evaluate(() => {
    // Navigate back to the book between the snapshot and the update callback.
    Object.defineProperty(document, 'startViewTransition', {value: (commit: () => void) => {
      history.replaceState(null, '', '/all-hours');
      window.dispatchEvent(new PopStateEvent('popstate'));
      commit();
      return {finished: Promise.resolve()};
    }});
  });
  await page.getByRole('link', {name: 'Back to the shelf'}).click();
  await expect(page.getByRole('heading', {name: 'All Hours'})).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-transition', 'switch');
});
