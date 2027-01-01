import {expect, type Page} from '@playwright/test';

export async function openBuilderTask(page: Page, stage: string) {
  const comic = page.locator(`[data-builder-comic="${stage}"]`);
  const next = comic.locator('[data-panel-next]');
  await expect(comic).toHaveAttribute('data-scene', '1');
  await next.click();
  await expect(comic).toHaveAttribute('data-scene', '2');
  await next.click();
  await expect(page.locator(`[data-builder-activity="${stage}"]`)).toBeVisible();
}
