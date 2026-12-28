import {expect,test} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState as createLocalProgress} from "../../src/lib/local-progress/state";
import {createDefaultState as createEntrepreneurState} from "../../src/lib/entrepreneur-quest/state";
import {formatCurrency} from "../../src/lib/currency/format";
import {EQ_STAGES} from "../../src/content/entrepreneur-quest/structures";
import {explorerBusinessReflection} from "../../src/content/explorer-business-reflection";

const widths=[320,390,768] as const;

for(const [localeIndex,locale] of LOCALES.entries())test(`${locale}: Explorer builds the first business decisions without typing`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop-chrome");
 test.setTimeout(45_000);
 await page.setViewportSize({width:widths[localeIndex%widths.length]!,height:760});
 const initial=createEntrepreneurState();
 await page.addInitScript(([progress,eq])=>{
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  if(!localStorage.getItem("moneyquest_local_progress_v1"))localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  if(!localStorage.getItem("moneyquest_entrepreneur_quest_v1"))localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:eq}}));
 },[{...createLocalProgress(),ageBand:"explorer"},initial]);
 await page.goto(`/${locale}/entrepreneur-quest/build`);

 const problem=page.locator('[data-explorer-reflection="find-a-problem"]');
 await expect(problem.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 const problemChoice=problem.locator("[data-visual-choice]").first();
 await problemChoice.focus();await problemChoice.press("Enter");
 await expect(problemChoice).toHaveAttribute("aria-pressed","true");
 await problem.locator("[data-explorer-reflection-continue]").click();

 const idea=page.locator('[data-explorer-reflection="create-an-idea"]');
 await expect(idea.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await idea.locator("[data-visual-choice]").nth(1).click();
 await idea.locator("[data-explorer-reflection-continue]").click();
 const firstDecisions=await page.evaluate(()=>JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!).byBand.explorer);
 expect(firstDecisions.business.problem).toBe(explorerBusinessReflection[locale].choices["find-a-problem"][0].label);
 expect(firstDecisions.business.ideaDescription).toBe(explorerBusinessReflection[locale].choices["create-an-idea"][1].label);
 expect(firstDecisions.completedStageIds).toEqual(expect.arrayContaining(["find-a-problem","create-an-idea"]));

 const stageFive=createEntrepreneurState();
 stageFive.completedStageIds=EQ_STAGES.filter(stage=>stage.order<5).map(stage=>stage.id);
 await page.evaluate(eq=>localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:eq}})),stageFive);
 await page.reload();
 const name=page.locator('[data-explorer-reflection="name-your-business"]');
 await expect(name.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await name.locator("[data-visual-choice]").nth(2).click();
 await name.locator("[data-explorer-reflection-continue]").click();
 await expect(page.locator('[data-explorer-reflection="name-your-business"]')).toHaveCount(0);

 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!).byBand.explorer);
 expect(saved.business.businessName).toBe(explorerBusinessReflection[locale].choices["name-your-business"][2].label);
 expect(saved.completedStageIds).toContain("name-your-business");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const band of ["builder","strategist"] as const)test(`${band} keeps authored text reflection`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop-chrome");
 const eq=createEntrepreneurState();
 await page.addInitScript(({progress,state,ageBand})=>{
  localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{[ageBand]:state}}));
 },{progress:{...createLocalProgress(),ageBand:band},state:eq,ageBand:band});
 await page.goto("/en/entrepreneur-quest/build");
 // Builder now gets a two-panel comic intro before every EQ stage - skip
 // past it to reach the actual authored reflection field underneath.
 // Strategist never gets this intro, so only wait for it on Builder.
 if(band==="builder")await page.locator("[data-skip-opening]").click();
 await expect(page.locator("textarea")).toBeVisible();
 await expect(page.locator("[data-explorer-reflection]")).toHaveCount(0);
});

for (const locale of LOCALES) test(`${locale}: Explorer sees and saves a pictured logo at 320 px`, async ({page}) => {
 const state = createEntrepreneurState();
 const stage = EQ_STAGES.find(({id}) => id === "create-your-logo")!;
 state.completedStageIds = EQ_STAGES.filter(({order}) => order < stage.order).map(({id}) => id);
 await page.setViewportSize({width:320,height:760});
 await page.addInitScript(([progress, eq]) => {
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  if (!localStorage.getItem("moneyquest_local_progress_v1"))
   localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress));
  if (!localStorage.getItem("moneyquest_entrepreneur_quest_v1"))
   localStorage.setItem("moneyquest_entrepreneur_quest_v1", JSON.stringify({byBand:{explorer:eq}}));
 }, [{...createLocalProgress(),ageBand:"explorer"},state]);
 await page.goto(`/${locale}/entrepreneur-quest/build`);
 const logo = page.locator("[data-explorer-logo]");
 const shape = logo.locator('[data-logo-shape="star"]');
 const color = logo.locator('[data-logo-color="gold"]');
 const symbol = logo.locator("[data-logo-symbol]").last();
 await expect(logo.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await expect(shape.locator("svg polygon")).toBeVisible();
 await shape.press("Enter");
 await color.press("Enter");
 await symbol.press("Enter");
 await expect(shape).toHaveAttribute("aria-pressed","true");
 await expect(color).toHaveAttribute("aria-pressed","true");
 await expect(logo.locator('[data-logo-preview="star"] svg polygon')).toHaveClass("fill-gold");
 await expect(symbol).toHaveAttribute("aria-pressed","true");
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 await page.reload();
 await expect(shape).toHaveAttribute("aria-pressed","true");
 await expect(color).toHaveAttribute("aria-pressed","true");
 await expect(symbol).toHaveAttribute("aria-pressed","true");
 await expect(logo.locator('[data-logo-preview="star"] svg polygon')).toHaveClass("fill-gold");
});

for (const locale of LOCALES) test(`${locale}: Explorer opens pictorial pitch panels with saved amounts`, async ({page}) => {
 const state = createEntrepreneurState();
 state.pitchCompleted = true;
 state.completedStageIds = EQ_STAGES.map(({id}) => id);
 Object.assign(state.business, {
  businessName:"Blue Cabin", productCategory:"crafts", productDescription:"Paper models",
  nextStep:"Try a new design", costPerUnitMinorUnits:200, priceMinorUnits:400,
 });
 Object.assign(state.stats,{revenueMinorUnits:800,costsMinorUnits:400});
 await page.setViewportSize({width:320,height:760});
 await page.addInitScript(({progress, eq}) => {
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:eq}}));
 },{progress:{...createLocalProgress(),ageBand:"explorer",currencyCode:"GBP"},eq:state});
 await page.goto(`/${locale}/entrepreneur-quest/pitch`);
 const pitch = page.locator("[data-explorer-pitch]");
 const panel = (id: string) => pitch.locator(`[data-pitch-panel="${id}"]`);
 await expect(pitch.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await expect(pitch.locator('[data-pitch-active="product"]')).toContainText("Paper models");
 await expect(panel("product")).toContainText("✂️");
 await panel("money").press("Enter");
 await expect(panel("money")).toHaveAttribute("aria-pressed","true");
 for (const [key,value] of [["cost",200],["price",400],["profit",400]] as const)
  await expect(pitch.locator(`[data-pitch-amount="${key}"]`)).toHaveText(formatCurrency(value,"GBP",locale));
 await panel("next").press("Enter");
 await expect(pitch.locator('[data-pitch-active="next"]')).toContainText("Try a new design");
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});
