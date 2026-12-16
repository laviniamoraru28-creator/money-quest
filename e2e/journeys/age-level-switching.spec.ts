import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {LESSON_STRUCTURES} from '../../src/content/curriculum/structures';
import {GAME_STRUCTURES} from '../../src/game-engine/structures';

const messages = JSON.parse(readFileSync('messages/en.json', 'utf8'));

/**
 * Regression coverage for the age-band redirect: both the lesson page
 * and the game page bake the currently-selected age band into their
 * own URL (`{band}-{topic}-l1`, `game-{band}-{key}`). If a child
 * switches levels (via /play's "Change level") while an activity for
 * the OLD band is still open in the page, that stale URL must redirect
 * to the SAME topic/game under the NEW band — not keep rendering the
 * old band's content under the new band's "Your level" label. The
 * lesson page had this fix already (see fix/lesson-age-band-routing);
 * the game page's own equivalent gap is what this file locks in.
 */
async function chooseLevel(page: import('@playwright/test').Page, label: RegExp) {
  await page.goto('/en/play');
  const picker = page.getByRole('combobox', {name: messages.play.chooseYourLevel, exact: true});
  const initial = page.getByRole('button', {name: label});
  await initial.or(picker).first().waitFor();
  if (await picker.isVisible()) await picker.selectOption(label.test('Builder 9-11') ? 'builder' : 'strategist');
  else await initial.click();
}

test('switching from Builder to Strategist redirects an open lesson to the new band', async ({page}) => {
  const lesson = LESSON_STRUCTURES.find((l) => l.topicId === 'money_basics' && l.ageBand === 'builder')!;
  await chooseLevel(page, /Builder.*9-11/);
  await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  // Both "examples" and "lesson" sections stay mounted at once (toggled via
  // `hidden`, see lesson-sequence-integrity.spec.ts), so scope to the one
  // actually shown on load rather than querying both sections' headings.
  await expect(page.locator('[data-lesson-section="lesson"] h1')).toHaveText(messages.curriculum[lesson.id].title);

  await chooseLevel(page, /Strategist.*12-14/);
  // Revisit the now-stale Builder lesson URL directly.
  await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  const strategistLesson = LESSON_STRUCTURES.find((l) => l.topicId === 'money_basics' && l.ageBand === 'strategist')!;
  await expect(page).toHaveURL(new RegExp(`/lesson/${strategistLesson.id}$`));
  await expect(page.locator('[data-lesson-section="lesson"] h1')).toHaveText(messages.curriculum[strategistLesson.id].title);
});

test('switching from Builder to Strategist redirects an open game to the new band', async ({page}) => {
  const game = GAME_STRUCTURES.find((g) => g.key === 'needs-or-wants')!;
  await chooseLevel(page, /Builder.*9-11/);
  const builderHref = `/en/play/world/${game.worldId}/game/game-builder-${game.key}`;
  await page.goto(builderHref);
  await expect(page.getByRole('combobox', {name: messages.play.chooseYourLevel, exact: true})).toHaveValue('builder');

  await chooseLevel(page, /Strategist.*12-14/);
  // Revisit the now-stale Builder game URL directly.
  await page.goto(builderHref);
  await expect(page).toHaveURL(new RegExp(`/game/game-strategist-${game.key}$`));
  await expect(page.getByRole('combobox', {name: messages.play.chooseYourLevel, exact: true})).toHaveValue('strategist');
  // The rendered round must be the Strategist variant's own content, not a
  // leftover Builder round under the new label.
  const strategistVariant = game.variants.find((v) => v.ageBand === 'strategist')!;
  const strategistRounds = messages.games[game.key].variants.find((v: {ageBand: string}) => v.ageBand === 'strategist').rounds;
  await expect(page.getByText(strategistRounds[0].prompt, {exact: false})).toBeVisible();
  void strategistVariant;
});

test('switching to a band with no variant for the open game shows "not available", not stale content', async ({page}) => {
  // bank-builder only has explorer variants — switching away from Explorer
  // while it is open must not keep rendering it under the wrong label.
  const game = GAME_STRUCTURES.find((g) => g.key === 'bank-builder')!;
  await page.goto('/en/play');
  await page.getByRole('button', {name: /Explorer.*6-8/}).click();
  const explorerHref = `/en/play/world/${game.worldId}/game/game-explorer-${game.key}`;
  await page.goto(explorerHref);
  await expect(page.getByRole('combobox', {name: messages.play.chooseYourLevel, exact: true})).toHaveValue('explorer');

  await chooseLevel(page, /Builder.*9-11/);
  await page.goto(explorerHref);
  await expect(page).toHaveURL(new RegExp(`/game/game-explorer-${game.key}$`));
  await expect(page.getByText(messages.play.gameNotAvailable, {exact: true})).toBeVisible();
});

test('homepage level cards replace the previously selected age band', async ({page}) => {
  for(const [label,band] of [[/Builder Ages 9-11/,"builder"],[/Strategist Ages 12-14/,"strategist"]] as const){
    await page.goto("/en");
    await page.getByRole("link",{name:label}).click();

    // Owner-approved simplification (issue #79): a returning visitor (the
    // second iteration here, now that Builder has already been entered
    // once) takes the fast path straight to the map, and a quest already
    // visited (Money Quest, from the first iteration) renders as a direct
    // link rather than a button into its intro screen - see Adventure.tsx.
    // Only the first iteration sees the avatar/enter ceremony at all.
    const map = page.getByRole("main",{name:"World map"});
    const avatar2 = page.getByRole("button",{name:"Avatar 2",exact:true});
    await map.or(avatar2).first().waitFor();
    if (await avatar2.isVisible()) {
      await avatar2.click();
      await page.getByRole("button",{name:"Enter the world",exact:true}).click();
      await page.getByRole("button",{name:"World map",exact:true}).click();
    }
    await map.waitFor();

    const moneyButton = map.getByRole("button",{name:"Money Quest",exact:true});
    const moneyLink = map.getByRole("link",{name:"Money Quest",exact:true});
    await moneyButton.or(moneyLink).first().waitFor();
    if (await moneyButton.isVisible()) {
      await moneyButton.click();
      await page.getByRole("link",{name:"Start adventure",exact:true}).click();
    } else {
      await moneyLink.click();
    }

    await page.getByRole("link",{name:/Coin Cove/}).click();
    await expect(page.locator(`main a[href$="/${band}-money_basics-l1"]`)).toBeVisible();
  }
});
