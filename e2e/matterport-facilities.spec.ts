import { test, expect } from '@playwright/test';
import { deployPrefix } from '../scripts/deploy-base.mjs';

const guide = deployPrefix + '/matterport/facilities/';
const sample = 'https://my.matterport.com/show/?m=iv6KVjdHh2e';

const rooms = [
  { name: '開閉操作室', model: 'vYNCrjgmwy7', slug: 'operating-room' },
  { name: '操作室・エンジンルーム', model: 'V6LDQn5Vb5J', slug: 'engine-room' },
];

test('現地ARの開始前に位置合わせ図を読み、2つの紹介ページを行き来できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto(deployPrefix + '/ar/onsite/');
  await page.getByRole('link', { name: '柱と橋の合わせ方を図で見る' }).click();
  await expect(page).toHaveURL(/\/ar\/$/);
  await expect(page.getByRole('img')).toHaveJSProperty('naturalWidth', 1440);
  await expect(page.getByRole('link', { name: '現地ARを開く' })).toHaveAttribute('href', deployPrefix + '/ar/onsite/');
  await expect(page.getByRole('link', { name: '平面ARを開く' })).toHaveAttribute('href', deployPrefix + '/ar/place');
  await page.getByRole('link', { name: 'Matterportで室内を見学する' }).click();
  await expect(page.getByRole('figure').getByRole('link')).toHaveCount(2);
  await page.getByRole('link', { name: 'ARで実物とモデルを重ねる' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('閉伊川水門をARで見る');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('水門を回しても施設の目印が追従し、施設名から見学できる @webgl', async ({ page }) => {
  test.slow(); // Loads the full model and exercises damped camera movement on software WebGL in CI.
  await page.setViewportSize({ width: 1000, height: 760 });
  await page.route('https://my.matterport.com/**', route => route.fulfill({ body: 'Showcase' }));
  await page.goto(deployPrefix + '/matterport/');
  await page.getByRole('link', { name: '3Dを回して施設の位置を見る' }).click();
  const pins = page.locator('[data-model-pin]');
  const pinX = () => pins.evaluateAll(items => items.map(el => parseFloat((el as HTMLElement).style.getPropertyValue('--x'))));
  await expect(pins.first().getByRole('link')).toBeVisible();
  const initial = await pinX();
  expect(initial[0]).toBeGreaterThan(50);
  expect(initial[1]).toBeGreaterThan(initial[0]);

  await page.locator('#animation').click();
  await page.locator('#adjustments summary').click();
  await page.getByLabel('水門の全幅').fill('0.32');
  await expect.poll(async () => (await pinX())[1]).toBeGreaterThan(initial[1] + 2);
  await page.getByLabel('水門の全幅').fill('0.2');
  await page.getByLabel('水門の向き').fill('180');
  await expect.poll(async () => Math.max(...await pinX())).toBeLessThan(50);
  await page.locator('#adjustments summary').click();
  const canvas = (await page.locator('#viewport canvas').boundingBox())!;
  await page.mouse.move(canvas.x + canvas.width * .5, canvas.y + canvas.height * .55);
  await page.mouse.down();
  // OrbitControls maps a horizontal drag of half the canvas height to a half turn.
  await page.mouse.move(canvas.x + canvas.width * .5 + canvas.height / 2, canvas.y + canvas.height * .55, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => Math.min(...await pinX())).toBeGreaterThan(50);
  await page.setViewportSize({ width: 844, height: 390 });
  const label = page.getByRole('link', { name: rooms[1].name, exact: true });
  await label.click();
  await expect(page).toHaveURL('https://my.matterport.com/show/?m=' + rooms[1].model + '&play=1');
});

test('案内図の施設名から対応するMatterportを直接開き、戻って次の施設を選べる', async ({ page }) => {
  const visits: string[] = [];
  await page.route('https://my.matterport.com/**', route => {
    visits.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: 'Showcase' });
  });
  for (const entry of [deployPrefix + '/matterport/', guide]) {
    await page.goto(entry);
    const figure = page.getByRole('figure', { name: '閉伊川水門の施設案内図' });
    await expect(figure.getByRole('img')).toHaveJSProperty('naturalWidth', 1440);
    await expect(figure.getByRole('link')).toHaveCount(2);
    for (const room of rooms) {
      const pin = figure.getByRole('link', { name: room.name, exact: true });
      const url = 'https://my.matterport.com/show/?m=' + room.model + '&play=1';
      await pin.locator('span').click();
      await expect(page).toHaveURL(url);
      await page.goBack();
      await expect(figure).toBeVisible();
    }
  }
  expect(visits).toHaveLength(4);
  for (const room of rooms) {
    await page.goto(guide + room.slug + '/');
    await expect(page.getByRole('link', { name: 'Matterportで開く' })).toHaveAttribute('href', 'https://my.matterport.com/show/?m=' + room.model);
  }
});

test('スマートフォン幅でも図上のピンを直接タップできる @touch', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.route('https://my.matterport.com/**', route => route.fulfill({ body: 'Showcase' }));
  for (const room of rooms) {
    await page.goto(deployPrefix + '/matterport/');
    const figure = page.getByRole('figure');
    const pin = figure.getByRole('link', { name: room.name });
    const drawing = (await figure.getByRole('img').boundingBox())!;
    const target = (await pin.boundingBox())!;
    const isTower = room.slug === 'operating-room';
    // Compare the visible dot to the roof or annex face in the reference diagram.
    const x = (target.x + target.width / 2 - drawing.x) / drawing.width;
    const y = (target.y + (isTower ? target.height : 0) - drawing.y) / drawing.height;
    expect(x).toBeGreaterThan(isTower ? .74 : .82);
    expect(x).toBeLessThan(isTower ? .80 : .89);
    expect(y).toBeGreaterThan(isTower ? .18 : .40);
    expect(y).toBeLessThan(isTower ? .30 : .57);
    const box = await pin.locator('span').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await pin.tap({ position: { x: target.width / 2, y: isTower ? target.height - 1 : 1 } });
    await expect(page).toHaveURL('https://my.matterport.com/show/?m=' + room.model + '&play=1');
  }
});

test('公開済みスキャンを選んで読み込み、施設を移るとその施設の説明に切り替わる', async ({ page }) => {
  const visits: string[] = [];
  await page.route('https://my.matterport.com/**', route => {
    visits.push(route.request().url());
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<p>見学画面</p>' });
  });
  await page.goto(guide);
  await expect(page.getByRole('link', { name: '宮古の公開スキャン' })).toHaveAttribute('aria-current', 'page');
  expect(visits).toEqual([]);
  await page.getByRole('button', { name: '3Dで見学する' }).click();
  await expect(page.locator('#cover')).toBeHidden();
  await expect(page.frameLocator('#tour').getByText('見学画面')).toBeVisible();
  expect(visits).toEqual([sample]);
  await page.getByRole('button', { name: '見学を閉じる' }).click();
  await expect(page.locator('#tour')).not.toHaveAttribute('src', /.+/);
  for (const name of ['管理橋', '水門の扉']) {
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.getByText('この施設の3Dスキャンは準備中です。')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Matterportで開く' })).toHaveCount(0);
  }
  expect(visits).toEqual([sample]);
});

test('スマホで施設別に視点付きURLを仮登録し、再訪して解除できる', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('https://my.matterport.com/**', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '試験用のツアー' }));
  await page.goto(guide + 'bridge/');
  const input = page.getByLabel('Matterportの共有URL');
  const preview = page.getByRole('button', { name: 'プレビューする' });
  await page.getByRole('button', { name: '共有URLを入力' }).click();
  await expect(input).toBeFocused();
  await input.fill('https://example.org/show/?m=123');
  await preview.click();
  expect(await input.evaluate((el: HTMLInputElement) => el.validity.customError)).toBe(true);
  await expect(page.locator('#tour')).not.toHaveAttribute('src', /.+/);
  const deepLink = sample + '&ss=8&sr=1.1%2C0.2';
  await input.fill(deepLink);
  await preview.click();
  await expect(page.frameLocator('#tour').getByText('試験用のツアー')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Matterportで開く' })).toHaveAttribute('href', deepLink);
  await page.getByRole('link', { name: '水門の扉', exact: true }).click();
  await expect(input).toHaveValue('');
  await page.getByRole('link', { name: '管理橋', exact: true }).click();
  await expect(input).toHaveValue(deepLink);
  await page.reload();
  await expect(input).toHaveValue(deepLink);
  await page.getByRole('button', { name: '入力したURLを解除' }).click();
  await page.reload();
  await expect(input).toHaveValue('');
  await expect(page.getByText('この施設の3Dスキャンは準備中です。')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
