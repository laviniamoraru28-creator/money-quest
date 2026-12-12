import {expect, test} from '@playwright/test';
import {LOCALES} from '../../src/i18n/config';
import {createDefaultState} from '../../src/lib/local-progress/state';
import {learningAmount, LOCALE_LEARNING_CURRENCY} from '../../src/lib/currency/learning-currency';

for (const locale of LOCALES) {
  test(`${locale}: changing the payment method preserves the practice account and wallet`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 760});
    const currencyCode = LOCALE_LEARNING_CURRENCY[locale];
    const amount = (value: number) => learningAmount(value, locale, currencyCode);
    await page.addInitScript(progress => {
      Object.defineProperty(window, 'speechSynthesis', {value: undefined});
      localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(progress));
    }, {...createDefaultState(), currencyCode, ageBand: 'explorer'});
    await page.goto(`/${locale}/play/world/sky-exchange/lesson/explorer-digital_money-l1`);
    const shop = page.locator('[data-crystal-shop]');
    const account = shop.locator('[data-bank]');
    const terminal = shop.locator('[data-terminal]');
    const back = shop.locator('[data-change-method]');
    const wallet = () => page.evaluate(() => {
      const {walletBalanceMinorUnits, transactions} = JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!);
      return {walletBalanceMinorUnits, transactions};
    });
    await expect(account).toHaveText(amount(4));
    const before = await wallet();
    for (const [balance, price] of [[4, 2], [2, 1]] as const) {
      await shop.locator(`[data-product="${price}"]`).click();
      const card = shop.locator('[data-method="card"]');
      const phone = shop.locator('[data-method="phone"]');
      const cardName = await card.getAttribute('aria-label');
      const phoneName = await phone.getAttribute('aria-label');
      await card.press('Enter');
      await expect(terminal).toHaveAttribute('aria-label', /\S/);
      expect(await terminal.getAttribute('aria-label')).toContain(cardName);
      await expect(back).toHaveAccessibleName(/\S/);
      await back.press('Enter');
      await expect(shop).toHaveAttribute('data-crystal-shop', 'instrument');
      await expect(terminal).toHaveCount(0);
      await expect(account).toHaveText(amount(balance));
      await phone.click();
      await expect(terminal).toBeVisible();
      const summary = await terminal.getAttribute('aria-label');
      expect(summary).toContain(phoneName);
      expect(summary).toContain(`${amount(balance)} − ${amount(price)} = ${amount(balance - price)}`);
      expect(await shop.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await wallet()).toEqual(before);
      await terminal.press('Enter');
      await expect(account).toHaveText(amount(balance - price));
    }
    await expect(shop).toHaveAttribute('data-crystal-shop', 'receipt');
    await expect(back).toHaveCount(0);
    await expect.poll(async () => (await wallet()).transactions.length).toBe(1);
  });
}
