import {expect,test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";
import {explorerAiCopy} from "../../src/content/explorer-ai-copy";

const widths=[320,390,768] as const;
const messagesByLocale=Object.fromEntries(LOCALES.map(locale=>[locale,JSON.parse(readFileSync(`messages/${locale}.json`,"utf8"))]));

for(const [localeIndex,locale] of LOCALES.entries()){
 test(`${locale}: AI Explorer is practical, visual and literacy-optional`,async({page},testInfo)=>{
  test.skip(testInfo.project.name!=="desktop-chrome");
  test.setTimeout(120_000);
  const width=widths[localeIndex%widths.length]!;
  await page.setViewportSize({width,height:760});
  await page.addInitScript(progress=>{
   Object.defineProperty(window,"speechSynthesis",{value:undefined});
   localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  },{...createDefaultState(),ageBand:"explorer"});
  await page.goto(`/${locale}/ai-quest`);

  const finish=async()=>{
   await page.getByRole("button",{name:/Continue|Continuă|Continuar|Continuer|Weiter|Continua|Doorgaan|Dalej/i}).click();
  };
  await page.locator('[data-explorer-ai-stage="1"] button').filter({hasText:"💡"}).click();
  await finish();
  await page.locator('[data-explorer-ai-stage="2"] button').filter({hasText:"💧"}).click();
  await finish();
  for(let i=1;i<=3;i++)await page.getByRole("button",{name:`${explorerAiCopy[locale].tapAll} ${i}`,exact:true}).click();
  await finish();
  for(let i=1;i<=4;i++)await page.getByRole("button",{name:`${explorerAiCopy[locale].tapAll} ${i}`,exact:true}).click();
  await page.getByRole("button",{name:"4",exact:true}).click();
  await finish();
  const final=page.locator('[data-explorer-ai-stage="5"]');
  await final.locator("button").filter({hasText:"📦"}).click();
  await final.getByRole("button",{name:explorerAiCopy[locale].share,exact:true}).click();
  await final.locator("button").filter({hasText:"🏠"}).click();
  await final.getByRole("button",{name:explorerAiCopy[locale].keepPrivate,exact:true}).click();
  // Scoped off the Listen-unsupported notice, which now shares this
  // container's role=status with the stage's own feedback (read-aloud-coverage.spec.ts).
  // Filtered by the actual localized copy, not an English-only pattern.
  const unsupportedNotice=messagesByLocale[locale].a11y.readAloudUnsupportedLabel as string;
  const feedback=final.getByRole("status").filter({hasNotText:unsupportedNotice});
  await expect(feedback).toContainText(explorerAiCopy[locale].correct);
  await expect(final.locator('input, textarea, [contenteditable="true"]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}
