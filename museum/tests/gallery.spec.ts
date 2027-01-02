import {expect, test} from '@playwright/test';
import {exhibits, onPlinths} from './fixtures';

test('the placard links remain reachable in short landscape viewports', async ({page}) => {
  await page.setViewportSize({width: 844, height: 390});
  for (let {slug} of exhibits) {
    await page.goto(`/${slug}`);
    let source = page.getByRole('link', {name: 'View source'});
    await source.scrollIntoViewIfNeeded();
    await expect(source).toBeInViewport({ratio: 1});
  }
});

test('the stand scale changes smoothly across landscape and square aspect ratios', async ({page}) => {
  await page.goto('/');
  let front = page.locator('[data-row="front"] .scene-plinth').first();
  for (let width of [768, 1024]) {
    await page.setViewportSize({width, height: 768});
    let before = (await front.boundingBox())!;
    await page.setViewportSize({width: width + 1, height: 768});
    expect(Math.abs((await front.boundingBox())!.width - before.width)).toBeLessThan(1);
  }
});

test('the walls, floor and lamps stay joined up in any window', async ({page}) => {
  await page.goto('/');
  for (let viewport of [{width: 1440, height: 900}, {width: 1920, height: 800}, {width: 768, height: 1024}, {width: 390, height: 844}, {width: 844, height: 390}]) {
    await page.setViewportSize(viewport);
    let wall = page.locator('.room > rect').first();
    await expect.poll(async () => {
      let back = (await wall.boundingBox())!;
      let [left, right] = await page.locator('.room-skirting-side').evaluateAll(sides => sides.map(side => side.getBoundingClientRect().toJSON() as DOMRect));
      let skirting = (await page.locator('.room-skirting').boundingBox())!;
      return Math.max(
        Math.abs(left.right - back.x), Math.abs(right.left - back.x - back.width), Math.abs(left.left), Math.abs(right.right - viewport.width),
        Math.abs(skirting.x - back.x), Math.abs(skirting.y + skirting.height - back.y - back.height)
      );
    }).toBeLessThan(0.5);
    let credit = (await page.locator('.gallery-credit').boundingBox())!;
    let lamp = (await page.locator('.spotlight-lamp').first().boundingBox())!;
    let title = (await page.locator('.gallery-title h1').boundingBox())!;
    let accordionTop = (await page.locator('.gallery .accordion-treble').boundingBox())!.y;
    expect(title.y).toBeGreaterThan(lamp.y + lamp.height);
    // It's on one line, unless the window is taller than it is wide.
    let lines = await page.locator('.gallery-title h1').evaluate(heading => heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight));
    expect(Math.round(lines)).toBe(viewport.width >= viewport.height ? 1 : 2);
    // The accordion is the tallest thing in the back row.
    expect(accordionTop).toBeGreaterThan(credit.y + credit.height - 12);
  }
});

test('there is a doorway in each side wall, and they mirror each other', async ({page}) => {
  await page.goto('/');
  for (let viewport of [{width: 1440, height: 900}, {width: 768, height: 1024}, {width: 390, height: 844}, {width: 844, height: 390}]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => {
      let back = (await page.locator('.room > rect').first().boundingBox())!;
      let [left, right] = await page.locator('.room-casing').evaluateAll(doors => doors.map(door => door.getBoundingClientRect().toJSON() as DOMRect));
      let isInWalls = left.left > 0 && left.right < back.x && right.left > back.x + back.width && right.right < viewport.width;
      return isInWalls ? Math.max(Math.abs(left.left - (viewport.width - right.right)), Math.abs(left.width - right.width), Math.abs(left.top - right.top), Math.abs(left.bottom - right.bottom)) : Infinity;
    }).toBeLessThan(0.5);
  }
});

test('nothing stands in the doorways', async ({page}) => {
  await page.goto('/');
  for (let viewport of [{width: 320, height: 568}, {width: 390, height: 844}, {width: 768, height: 1024}, {width: 800, height: 1000}, {width: 900, height: 900}]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => {
      let jamb = (await page.locator('.room-jamb').first().boundingBox())!;
      let feet = await page.locator('[data-row="back"] .scene-plinth').evaluateAll(plinths => plinths.map(plinth => plinth.getBoundingClientRect().bottom));
      // The far side of the door, which the back row is past.
      return Math.max(...feet) - (jamb.y + jamb.height);
    }).toBeLessThan(1);
  }
});

test('pointing at or focusing an exhibit turns on only its spotlight', async ({page}) => {
  await page.goto('/');
  let beam = (name: string) => page.getByRole('listitem').filter({has: page.getByRole('link', {name, exact: true})}).locator('.spotlight-beam');
  await expect(beam('Toast')).toHaveCSS('opacity', '0');
  await page.getByRole('link', {name: 'Toast', exact: true}).hover();
  await expect(beam('Toast')).toHaveCSS('opacity', '1');
  await expect(beam('Tabs')).toHaveCSS('opacity', '0');
  await page.mouse.move(2, 2);
  await expect(beam('Toast')).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(beam('Radio Group')).toHaveCSS('opacity', '1');
});

test('every placard fits above the fold and the pedestal extends below it', async ({page}) => {
  let scene = page.locator('.open-exhibit .exhibit-scene');
  for (let {slug} of exhibits) {
    await page.goto(`/${slug}`);
    for (let viewport of [{width: 320, height: 568}, {width: 390, height: 844}, {width: 1280, height: 720}]) {
      await page.setViewportSize(viewport);
      await expect(scene.locator('.wall-label')).toBeInViewport({ratio: 1});
      if (slug === 'light-switch') {
        let plate = (await scene.locator('.light-switch').boundingBox())!;
        let label = (await scene.locator('.wall-label').boundingBox())!;
        expect(Math.min(plate.x, plate.y, label.x, label.y)).toBeGreaterThan(0);
        // Beside it or under it, and never on top of it. Neither covers the door behind them.
        expect(Math.max(plate.x - label.x - label.width, label.y - plate.y - plate.height)).toBeGreaterThan(8);
        let door = (await page.locator('.room-casing').first().boundingBox())!;
        expect(Math.max(plate.x + plate.width, label.x + label.width)).toBeLessThan(door.x);
        continue;
      }
      let face = (await scene.locator('.plinth-body').boundingBox())!;
      expect(face.y + face.height).toBeGreaterThanOrEqual(viewport.height);
    }
  }
});

test('artifacts are to scale in the gallery, and you walk up closer to the small ones', async ({page}) => {
  // How wide each one really is in centimeters, on a plinth that's 45.
  let placards: number[] = [];
  let plinths: number[] = [];
  let widths = {'car-radio': ['.scene-stand > rect:last-of-type', 22.2], bonsai: ['.scene-stand > rect:last-of-type', 28], accordion: ['.accordion-treble', 10]} as const;
  for (let [slug, [part, width]] of Object.entries(widths)) {
    await page.goto('/');
    let measure = async (root: string) => {
      let plinth = (await page.locator(`${root} .plinth-body`).boundingBox())!.width;
      return {size: ((await page.locator(`${root} ${part}`).first().boundingBox())!.width / plinth) * 45, plinth};
    };
    let far = await measure(`.exhibit-link[href="/${slug}"]`);
    expect(Math.abs(far.size - width)).toBeLessThan(0.6);
    await page.goto(`/${slug}`);
    await expect(page.locator('.open-exhibit .scene-artwork')).toBeVisible();
    let near = await measure('.open-exhibit');
    expect(near.size).toBeCloseTo(far.size, 1);
    placards.push((await page.locator('.open-exhibit .wall-label').boundingBox())!.width);
    plinths.push(near.plinth);
  }
  expect(plinths[0]).toBeGreaterThan(1.5 * plinths[1]);
  // The placards are for reading, so those are always the same size.
  expect(Math.max(...placards) - Math.min(...placards)).toBeLessThan(0.5);
});

for (let [name, viewport] of Object.entries({desktop: {width: 1440, height: 900}, phone: {width: 390, height: 844}})) {
  test(`the gallery shows three staggered rows on a ${name}`, async ({page}) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    let plinths = page.locator('.gallery .scene-plinth');
    await expect(plinths).toHaveCount(8);
    let bases = await plinths.evaluateAll(elements =>
      elements.map(element => Math.round(element.getBoundingClientRect().bottom))
    );
    let rows = [...new Set(bases)].sort((a, b) => a - b);
    expect(rows.map(row => bases.filter(y => y === row).length)).toEqual([3, 2, 3]);
    await expect(page.locator('.exhibits').getByRole('listitem')).toHaveCount(exhibits.length);
  });

  test(`the placard fits on the front of the plinth in both views on a ${name}`, async ({page}) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({reducedMotion: 'reduce'});
    for (let {title, artifact} of onPlinths) {
      await page.goto('/');
      for (let view of ['.gallery', '.open-exhibit']) {
        if (view === '.open-exhibit') await page.getByRole('link', {name: title, exact: true}).click();
        let scene = page.locator(`${view} .exhibit-scene`).filter({has: page.locator(artifact)});
        await expect(scene.locator('.wall-label')).toBeVisible();
        expect(await scene.evaluate(element => {
          let label = element.querySelector('.wall-label')!.getBoundingClientRect();
          let face = element.querySelector('.plinth-body')!.getBoundingClientRect();
          return label.left > Math.max(0, face.left) && label.right < Math.min(innerWidth, face.right)
            && label.top > Math.max(0, face.top) && label.bottom < Math.min(innerHeight, face.bottom);
        })).toBe(true);
      }
    }
  });

  for (let {title, artifact} of exhibits) {
    test(`${title} zooms from its gallery position on a ${name}`, async ({page}) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      let parts = `${artifact}, .wall-label, .scene-plinth, .plinth-top`;
      let link = page.getByRole('link', {name: title, exact: true});
      let measure = (root: Element, selector: string) =>
        [...root.querySelectorAll(selector)].map(element => element.getBoundingClientRect().toJSON());
      let initial = await link.evaluate(measure, parts);
      await link.click();
      let frames = await page.locator('.exhibit-stage').evaluate((stage, selector) => {
        // Moving closer, and turning to face you.
        let zoom = stage.getAnimations({subtree: true}).filter(animation => !(animation instanceof CSSTransition));
        return [0, 0.5, 1].map(progress => {
          for (let animation of zoom) {
            animation.pause();
            animation.currentTime = progress * Number(animation.effect!.getTiming().duration);
          }
          return [...stage.querySelectorAll(selector)].map(element => element.getBoundingClientRect().toJSON());
        });
      }, parts);
      // Cropping the stage during the zoom cuts the bottom off the moving stand.
      await expect(page.locator('.exhibit-stage')).toHaveCSS('overflow', 'visible');
      expect(initial).toHaveLength(title === 'Switch' ? 2 : 4);
      for (let [index, rect] of initial.entries()) {
        // Height too, so the plinth and placard are the ones you were looking at.
        for (let key of ['x', 'y', 'width', 'height']) {
          expect(Math.abs(frames[0][index][key] - rect[key])).toBeLessThan(0.5);
        }
        expect(frames[1][index].width).toBeGreaterThan(rect.width);
        expect(frames[1][index].width).toBeLessThan(frames[2][index].width);
      }
    });
  }
}
