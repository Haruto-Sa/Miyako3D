import { test, expect } from '@playwright/test';
import { deployPrefix } from '../scripts/deploy-base.mjs';

const guide = deployPrefix + '/matterport/facilities/';
const sample = 'https://my.matterport.com/show/?m=iv6KVjdHh2e';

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
  for (const name of ['管理橋', '操作室', '水門の扉']) {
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
