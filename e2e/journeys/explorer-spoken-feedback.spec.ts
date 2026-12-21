import {expect, test, type Locator} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES, REGIONAL_LOCALES} from "../../src/i18n/config";
import {explorerAiCopy} from "../../src/content/explorer-ai-copy";
import {explorerBusinessReflection} from "../../src/content/explorer-business-reflection";
import {createDefaultState} from "../../src/lib/local-progress/state";
import lessons from "../../src/content/ai-quest/lessons.json";

for (const locale of LOCALES) test(`${locale}: Explorer narration follows decisions and recovery`, async ({page}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  test.setTimeout(60000);
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
  const x = explorerAiCopy[locale];
  const c = lessons[locale];
  await page.setViewportSize({width:320, height:780});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.addInitScript(state => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value: class {constructor(public text:string) {}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      cancel(){},
      speak(u: SpeechSynthesisUtterance) {
        document.body.dataset.heard = (document.body.dataset.heard ?? "") + u.text + " ";
        document.body.dataset.language = u.lang;
        u.onend?.call(u, {} as SpeechSynthesisEvent);
      }
    }});
  }, {...createDefaultState(), ageBand:"explorer"});
  const listen = async (area: Locator, ...expected: string[]) => {
    await page.evaluate(() => {document.body.dataset.heard = "";});
    await area.getByRole("button",{name:messages.a11y.listenToLessonLabel,exact:true}).click();
    const heard = await page.locator("body").getAttribute("data-heard");
    for (const part of expected) expect(heard).toContain(part);
    await expect(page.locator("body")).toHaveAttribute("data-language", REGIONAL_LOCALES[locale]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  };
  await page.goto(`/${locale}/ai-quest`);
  const stage = page.locator("[data-explorer-ai-stage]");
  for (let i=0; i<5; i++) {
    await expect(stage).toHaveAttribute("data-explorer-ai-stage",String(i+1));
    await listen(stage,x.actions[i]!,[c.definition,c.posterTask,c.countHint,c.compare,c.privacy][i]!);
    const pick = (label:string) => stage.getByRole("button",{name:label,exact:true}).click();
    if(i<2) {
      await pick(i===0?c.decideForAll:c.vaguePrompt);
      await listen(stage,messages.common.tryAgain);
      await pick(i===0?c.suggestIdeas:c.clearPrompt);
    } else if (i<4) {
      for(let n=1;n<=i+1;n++) await pick(`${x.tapAll} ${n}`);
      if(i===3) {
        await pick("3");
        await listen(stage,messages.common.tryAgain);
        await pick("4");
      }
    } else {
      const options=messages.entrepreneurQuest.aiLab.privacy.quizOptions;
      await pick(options["real-address"]);
      await pick(x.share);
      await listen(stage,x.retry,options["real-address"]);
      await pick(x.keepPrivate);
      await pick(options["product-name"]);
      await pick(x.share);
    }
    await listen(stage,x.correct);
    if(i<4) await pick(messages.entrepreneurQuest.continueButton);
  }

  await page.goto(`/${locale}/entrepreneur-quest/build`);
  const area=page.locator("[data-explorer-reflection]");
  const copy=explorerBusinessReflection[locale];
  const labels=copy.choices["find-a-problem"].map(choice=>choice.label);
  await listen(area,copy.instruction,...labels);
  for(const label of labels){
    const choice=area.getByRole("button",{name:label,exact:true});
    await choice.press("Enter");
    await expect(choice).toHaveAttribute("aria-pressed","true");
    await listen(area,label,messages.entrepreneurQuest.saveAndContinueButton);
  }
});
