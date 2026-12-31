import {test, expect} from "@playwright/test";
import {libraryBooks} from "../../src/content/discovery";
import {discoveryCopy} from "../../src/content/discovery-copy";
import {draftDiscoveryPresentation} from "../../src/lib/i18n/discovery-presentation";

test("First Coins keeps age-specific narration, practice and canonical completion", async ({page}) => {
  await page.addInitScript(() => {
    const calls: {lang:string; text:string}[] = [];
    (window as unknown as {discoverySpeech:typeof calls}).discoverySpeech = calls;
    Object.defineProperty(window, "speechSynthesis", {
      configurable:true,
      value:{
        cancel(){},
        speak(utterance:{lang:string; text:string; onstart?:()=>void}){
          calls.push({lang:utterance.lang, text:utterance.text});
          utterance.onstart?.();
        },
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      configurable:true,
      value:class {
        lang = "";
        constructor(public text:string){}
      },
    });
  });

  const slug = "first-coins";
  const {item, note, ageAssessments} = draftDiscoveryPresentation("museum", "en", slug);
  const copy = discoveryCopy.en;
  const speech = () => page.evaluate(() =>
    (window as unknown as {discoverySpeech: {lang:string; text:string}[]}).discoverySpeech);
  const discovered = () => page.evaluate(() =>
    JSON.parse(localStorage.getItem("money-quest-discovery-v1") || "[]"));

  await page.goto(`/en/museum/${slug}`);
  await expect(page).toHaveURL(/\/en\/museum\/first-coins$/);
  const article = page.getByRole("article");
  await expect(article.getByRole("heading", {name:item!.title, exact:true, level:1})).toBeVisible();

  const coin = article.locator("[data-explorer-museum-coin-stamp]");
  const stamp = coin.locator('[data-coin-action="stamp"]');
  const pay = coin.locator('[data-coin-action="pay"]');
  const save = coin.locator("[data-coin-save]");
  await expect(article.locator("fieldset")).toHaveCount(0);
  await expect(save).toHaveCount(0);
  const stampInstruction = await stamp.getAttribute("aria-label");
  expect(stampInstruction).toBeTruthy();
  await coin.getByRole("button", {name:"Listen", exact:true}).click();
  await expect.poll(speech).toEqual([{lang:"en-GB", text:stampInstruction}]);
  await coin.getByRole("button", {name:"Stop", exact:true}).click();

  const age = article.getByLabel(copy.chooseChallenge, {exact:true});
  for (const level of [1, 2] as const) {
    await age.selectOption(String(level));
    await expect(coin).toHaveCount(0);
    await expect(article.getByText(note!.challenges[level]!, {exact:true})).toBeVisible();
    const assessment = ageAssessments![level]!;
    const quiz = article.locator("fieldset");
    await expect(quiz.locator("legend")).toHaveText(assessment.question);
    await quiz.getByRole("button", {name:assessment.answers[(assessment.correct + 1) % 3]!, exact:true}).click();
    await expect(article.getByRole("status").filter({hasText:copy.retry})).toBeVisible();
    await quiz.getByRole("button", {name:assessment.answers[assessment.correct]!, exact:true}).click();
    await expect(article.getByRole("status").filter({hasText:assessment.explanation})).toBeVisible();
  }
  await article.getByRole("button", {name:"Listen", exact:true}).last().click();
  await expect.poll(async () => (await speech()).at(-1)?.lang).toBe("en-GB");
  await expect.poll(async () => (await speech()).at(-1)?.text).toContain("Stamped coins made many trades easier.");
  await article.getByRole("button", {name:"Stop", exact:true}).click();

  await age.selectOption("0");
  await expect(article.locator("fieldset")).toHaveCount(0);
  await stamp.click();
  await expect(pay).toBeFocused();
  await pay.press("Enter");
  await expect(save).toBeFocused();
  await save.click();
  await expect(save).toContainText(copy.saved);
  expect(await discovered()).toEqual([`museum:${slug}`]);

  await article.getByText(copy.sources, {exact:true}).click();
  const source = note!.sources![0]!;
  await expect(article.getByRole("link", {name:source.title, exact:true})).toHaveAttribute("href", source.url);
  await page.reload();
  await stamp.click();
  await pay.press("Enter");
  await expect(save).toContainText(copy.saved);
  expect(await discovered()).toEqual([`museum:${slug}`]);
});

test("unillustrated short reads remain inaccessible through direct public URLs",async({page})=>{
 for(const book of libraryBooks)expect((await page.request.get(`/en/library/${book.slug}`)).status()).toBe(404);
});
