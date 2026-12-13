import {test,expect} from '@playwright/test';
import {completeExplorerMoneyBasics} from '../fixtures/explorer-money-basics';
import {LOCALES} from '../../src/i18n/config';

const moneyBasics = '/play/world/coin-cove/lesson/explorer-money_basics-l1';

test('Romanian Money Basics opens from the island and unlocks the next activity after practice', async ({page}) => {
  await page.setViewportSize({width:375,height:812});
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.goto('/ro/play/world/coin-cove');
  const lessonLink = page.locator(`main a[href$="${moneyBasics}"]`);
  await expect(lessonLink).toBeVisible();
  await expect(page.locator('[data-explorer-mini-shop]')).toHaveCount(0);
  await lessonLink.click();
  const pictures = page.locator('[data-explorer-discover]');
  await expect(pictures).toBeVisible();
  await expect(page.locator('[data-explorer-comic-lesson], [data-builder-comic-lesson]')).toHaveCount(0);
  await expect(pictures.locator('img, [data-learning-cash]')).toHaveCount(3);
  await expect(page.locator('[data-explorer-mini-shop]')).toHaveCount(0);
  await pictures.locator('[data-match="coin"]').click();
  await expect(pictures.getByRole('status')).toHaveText(/\S/);
  await completeExplorerMoneyBasics(page, 'ro');
  await expect(page.locator('#mission-result')).toBeVisible();
  await page.getByRole('button',{name:'Următoarea activitate',exact:true}).click();
  await expect(page).toHaveURL(/game-explorer-earn-your-coins$/);

});

for (const locale of LOCALES) test(`${locale}: sorting labels and answer controls fit narrow screens`,async({page},info)=>{
  test.skip(info.project.name==='desktop-chrome','checks narrow viewports in mobile projects');
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.goto(`/${locale}/play/world/market-town/lesson/explorer-needs_wants-l1`);
  const sort=page.locator('[data-explorer-picture-sort]');
  await expect(sort).toBeVisible();
  for(const width of [320,360,375,390]){
    await page.setViewportSize({width,height:812});
    const fits=await sort.evaluate(section=>{
      const labels=Array.from(section.querySelectorAll<HTMLElement>('.answer-label'));
      return document.documentElement.scrollWidth<=innerWidth && labels.length>0 && labels.every(label=>{
        const button=label.closest('button')!.getBoundingClientRect();
        const bounds=label.getBoundingClientRect();
        return bounds.left>=button.left-1 && bounds.right<=button.right+1 && label.scrollWidth<=label.clientWidth+1 && getComputedStyle(label,'::first-letter').textTransform==='uppercase';
      });
    });
    expect(fits,`${locale} at ${width}px`).toBe(true);
  }
});

test('Romanian savings jar shows its lid, preserves feedback, and continues on request',async({page},info)=>{
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.setViewportSize({width:360,height:812});
  await page.goto('/ro/play/world/golden-vault/lesson/explorer-saving-l1');
  await page.locator('#currency-select').selectOption('RON');
  const jar=page.locator('[data-explorer-saving-jar]');
  const container=jar.getByRole('img',{name:/Ai strâns/});
  await expect(container).toBeVisible();
  await expect(jar.locator('[data-savings-jar-lid]')).toBeVisible();
  await jar.screenshot({path:info.outputPath('explorer-savings-jar-ro.png')});
  const money=jar.locator('button[draggable]');
  await expect(money).toHaveCount(11);
  const notes=await jar.getByRole('button',{name:'Bancnotă 1 leu',exact:true}).all();
  expect(notes).toHaveLength(4);
  await expect(money.locator('[data-learning-cash][data-currency="RON"]')).toHaveCount(11);
  await jar.getByRole('button',{name:'Bancnotă 5 lei',exact:true}).click();
  for(const note of notes)await note.click();
  await expect(jar.getByText('1 leu rămas',{exact:true})).toBeVisible();
  await expect(jar.getByRole('button',{name:'Monedă 10 bani',exact:true})).toHaveCount(5);
  await expect(jar.getByRole('button',{name:'Monedă 50 bani',exact:true})).toHaveCount(1);
  for(const coin of await money.all())if(await coin.isEnabled())await coin.click();
  await expect(jar.getByRole('progressbar')).toHaveAttribute('aria-valuenow','10');
  await expect(jar.getByRole('status').filter({hasText:'Ai umplut primul borcan pentru bicicletă!'})).toBeVisible();
  await jar.getByRole('button',{name:'Continuă',exact:true}).click();
  const plan = page.locator('[data-saving-plan]');
  await expect(plan.locator('[data-redeem]')).toHaveCount(0);
  for (let deposit = 0; deposit < 2; deposit++) {
    await plan.locator('[data-saving-coin]').click();
    await plan.locator('[data-saving-bank]').click();
  }
  await plan.locator('[data-redeem]').click();
  await expect(page.locator('#mission-result')).toBeVisible();
});


test('Romanian Explorer prices and rewards respect a GBP wallet',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer',currencyCode:'GBP'})));
  await page.goto('/ro/play/world/market-town/game/game-explorer-smart-shopper');
  await expect(page.getByRole('button',{name:/Ghiozdan simplu, rezistent.*15,00.*(?:GBP|£)/})).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(' lei');

  await page.goto('/ro/play/world/sky-exchange/lesson/explorer-digital_money-l1');
  // digital_money is now CrystalShop's practical two-purchase tap-to-pay
  // simulation, not a picture-choice quiz - data-product/data-method/
  // data-terminal are plain HTML attributes, not translated text, so
  // this needs no Romanian-specific labels.
  const shop=page.locator('[data-crystal-shop]');
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await shop.locator('[data-product="2"]').click();
  await shop.locator('[data-method="card"]').click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await shop.locator('[data-product="1"]').click();
  await shop.locator('[data-method="card"]').click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','receipt');
  const reward=page.getByText('Monede virtuale câștigate',{exact:true}).locator('..');
  await expect(reward).toContainText(/5,00.*(?:GBP|£)/);
  await expect(page.getByRole('main')).not.toContainText(' lei');
  const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
  expect(progress.currencyCode).toBe('GBP');
});

test('CrystalShop recovers from an unaffordable choice without losing progress or balance',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.goto('/en/play/world/sky-exchange/lesson/explorer-digital_money-l1');
  const shop=page.locator('[data-crystal-shop]');
  await shop.locator('[data-product="2"]').click();
  await shop.locator('[data-method="card"]').click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await expect(shop.locator('[data-bank]')).toHaveText('£2');
  // The second purchase offers one unaffordable option (£3) alongside
  // the affordable one (£1) - picking the unaffordable one must show a
  // recovery message, not progress, lose the balance, or get stuck.
  await shop.locator('[data-product="3"]').click();
  await expect(shop.getByRole('status')).not.toHaveText('');
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await expect(shop.locator('[data-bank]')).toHaveText('£2');
  // The child can still complete the practice with the affordable option.
  await shop.locator('[data-product="1"]').click();
  await shop.locator('[data-method="phone"]').click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','receipt');
  await expect(page.locator('#mission-result')).toContainText('Virtual coins earned');
});

test('CrystalShop reward is idempotent across reload and a full replay',async({page})=>{
  await page.goto('/en/play/world/sky-exchange/lesson/explorer-digital_money-l1');
  await page.evaluate(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.reload();
  const complete=async(instrument:'card'|'phone')=>{
    const shop=page.locator('[data-crystal-shop]');
    await shop.locator('[data-product="2"]').click();
    await shop.locator(`[data-method="${instrument}"]`).click();
    await shop.locator('[data-terminal]').click();
    await shop.locator('[data-product="1"]').click();
    await shop.locator(`[data-method="${instrument}"]`).click();
    await shop.locator('[data-terminal]').click();
  };
  await complete('card');
  await expect(page.locator('#mission-result')).toContainText('Virtual coins earned');
  const afterFirstComplete=await page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
  expect(afterFirstComplete.completedActivityIds).toContain('explorer-digital_money-l1');
  expect(afterFirstComplete.transactions).toHaveLength(1);

  await page.reload();
  await expect(page.locator('#mission-result')).toContainText("You've already completed this quest!");
  // Replaying the whole practice after reload must not re-award - the
  // panel correctly keeps showing "already completed" (completing an
  // already-completed activity is a safe no-op, not a second reward
  // moment), and the wallet/transaction log stay exactly as they were.
  await complete('phone');
  await expect(page.locator('#mission-result')).toContainText("You've already completed this quest!");
  const afterReplay=await page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
  expect(afterReplay.walletBalanceMinorUnits).toBe(afterFirstComplete.walletBalanceMinorUnits);
  expect(afterReplay.transactions).toHaveLength(1);
});


test('Romanian Explorer shows one discount scenario and one lab forward action',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.goto('/ro/play/world/market-town/game/game-explorer-smart-shopping-detective');
  await expect(page.getByText(/70% REDUCERE DOAR ASTĂZI/)).toHaveCount(1);

  await page.goto('/ro/brain-lab');
  await page.getByRole('button',{name:/Caută și altă explicație/}).click();
  const article=page.getByRole('article');
  const choices=article.locator('[data-explorer-picture-choice] button[aria-pressed]');
  await expect(choices).toHaveCount(3);
  const order=await choices.allTextContents();
  await article.getByRole('button',{name:'Poate nu te-a văzut',exact:true}).click();
  await expect(choices).toHaveText(order);
  await expect(article.getByText(/Bravo! Poate că prietenul tău nu te-a văzut/)).toBeVisible();
  await expect(page.getByRole('button',{name:/^(Înainte|Următorul)$/})).toHaveCount(1);
});

test('Romanian Explorer shows countable investment gains and losses at 320px', async ({page}) => {
  await page.setViewportSize({width:320,height:812});
  await page.addInitScript(()=>localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'})));
  await page.goto('/ro/play/world/sky-exchange/lesson/explorer-investing_basics-l1');
  const scene = page.locator('[data-investment-practice]');
  const value = scene.locator('[data-practice-value]');
  for (const amount of [3,4,2]) {
    await expect(value.locator('[aria-hidden="true"]')).toHaveText('🪙'.repeat(amount));
    await expect(value.locator('.sr-only')).toHaveText(String(amount));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await scene.locator('[data-investment-next]').press('Enter');
  }
  await expect(page.locator('#mission-result')).toBeVisible();
});

test('Explorer Leadership credit requires both contributors and restores the finished scene', async ({page}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('moneyquest_local_progress_v1')) {
      localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify({ageBand:'explorer'}));
    }
  });
  await page.goto('/ro/leadership-quest/lab');
  const opener = page.getByRole('button', {name:/A Cui a Fost Ideea/i});
  await opener.click();
  const scene = page.locator('[data-credit-practice]');
  const artist = scene.locator('[data-contributor="art"]');
  const gardener = scene.locator('[data-contributor="plant"]');
  await gardener.click();
  await expect(scene.getByRole('status')).toHaveText('↻');
  await artist.press('Enter');
  await expect(artist).toBeDisabled();
  await expect(gardener).toBeEnabled();
  await gardener.press('Enter');
  await expect(scene.getByRole('status')).toHaveText('✓');
  await page.reload();
  await opener.click();
  await expect(artist).toBeDisabled();
  await expect(gardener).toBeDisabled();
  await expect(scene.getByRole('status')).toHaveText('✓');
});

test('Explorer offers help before sharing a teammate’s task', async ({page}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('moneyquest_local_progress_v1')) {
      localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify({ageBand:'explorer'}));
    }
  });
  await page.goto('/en/leadership-quest/lab');
  const open = page.getByRole('button', {name:/A Tired Teammate/i});
  await open.click();
  const scene = page.locator('[data-team-help]');
  await expect(scene.locator('[data-help-step="share"]')).toHaveCount(0);
  await scene.locator('[data-help-step="offer"]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('👍');
  await scene.locator('[data-help-step="share"]').click();
  await expect(scene.getByRole('status')).toContainText('🙂 📦 · 🧒 📦');
  await page.reload();
  await open.click();
  await expect(scene.locator('[data-help-step]')).toHaveCount(0);
  await expect(scene.getByRole('status')).toContainText('🙂 📦 · 🧒 📦');
});


test('Explorer Leadership shows the chosen avatar and uses a static scene with Reduced Motion', async ({page}) => {
  await page.setViewportSize({width:320,height:812});
  await page.addInitScript(() => {
    localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify({ageBand:'explorer'}));
    localStorage.setItem('moneyquest_avatar_v1', '2');
    localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({
      presentation:'calm',
      reducedMotion:true,
      focusMode:false,
      nightView:false,
      imageSize:'full',
      textSize:'normal',
      highContrast:false,
    }));
  });
  await page.goto('/en/leadership-quest/missions/meet-your-team');
  const avatar = page.locator('[data-leadership-player-avatar]');
  await expect(avatar.locator('img')).toHaveAttribute(
    'src',
    '/cinematic/avatars/avatar-02/portrait.webp',
  );
  await expect(avatar.locator('video')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
