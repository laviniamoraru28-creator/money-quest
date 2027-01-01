import {expect,test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState as createLocalProgress} from "../../src/lib/local-progress/state";
import {createDefaultState as createEntrepreneurState} from "../../src/lib/entrepreneur-quest/state";
import {explorerPitchChoices} from "../../src/content/entrepreneur-quest/explorer-pitch-copy";
import {formatCurrency} from "../../src/lib/currency/format";
import {EQ_STAGES} from "../../src/content/entrepreneur-quest/structures";
import {explorerBusinessReflection} from "../../src/content/explorer-business-reflection";

const widths=[320,390,768] as const;
const messagesByLocale=Object.fromEntries(LOCALES.map(locale=>[locale,JSON.parse(readFileSync(`messages/${locale}.json`,"utf8"))]));

for(const [localeIndex,locale] of LOCALES.entries())test(`${locale}: Explorer builds the first business decisions without typing`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop-chrome");
 test.setTimeout(45_000);
 await page.setViewportSize({width:widths[localeIndex%widths.length]!,height:760});
 const initial=createEntrepreneurState();
 const savedLocale=locale==="en"?"ro":"en";
 const previousChoices=explorerBusinessReflection[savedLocale].choices;
 const currentChoices=explorerBusinessReflection[locale].choices;
 // Localized, not English-only: ReadAloudButton's unsupported-speech
 // notice shares role=status with each stage's own selection feedback.
 const unsupportedNotice=messagesByLocale[locale].a11y.readAloudUnsupportedLabel as string;
 initial.business.problem=previousChoices["find-a-problem"][2].label;
 initial.business.ideaDescription=previousChoices["create-an-idea"][0].label;
 await page.addInitScript(([progress,eq])=>{
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  if(!localStorage.getItem("moneyquest_local_progress_v1"))localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  if(!localStorage.getItem("moneyquest_entrepreneur_quest_v1"))localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:eq}}));
 },[{...createLocalProgress(),ageBand:"explorer"},initial]);
 await page.goto(`/${locale}/entrepreneur-quest/build`);

 const problem=page.locator('[data-explorer-reflection="find-a-problem"]');
 await expect(problem.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await expect(problem.getByRole("button",{name:currentChoices["find-a-problem"][2].label,exact:true})).toHaveAttribute("aria-pressed","true");
 // Scoped off the Listen-unsupported notice, which now shares this
 // container's role=status with the stage's own selection feedback.
 await expect(problem.getByRole("status").filter({hasNotText:unsupportedNotice})).toHaveText(currentChoices["find-a-problem"][2].label);
 const problemChoice=problem.locator("[data-visual-choice]").first();
 await problemChoice.focus();await problemChoice.press("Enter");
 await expect(problemChoice).toHaveAttribute("aria-pressed","true");
 await problem.locator("[data-explorer-reflection-continue]").click();

 const idea=page.locator('[data-explorer-reflection="create-an-idea"]');
 await expect(idea.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await expect(idea.getByRole("button",{name:currentChoices["create-an-idea"][0].label,exact:true})).toHaveAttribute("aria-pressed","true");
 await expect(idea.getByRole("status").filter({hasNotText:unsupportedNotice})).toHaveText(currentChoices["create-an-idea"][0].label);
 await idea.locator("[data-visual-choice]").nth(1).click();
 await idea.locator("[data-explorer-reflection-continue]").click();
 const firstDecisions=await page.evaluate(()=>JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!).byBand.explorer);
 expect(firstDecisions.business.problem).toBe(explorerBusinessReflection[locale].choices["find-a-problem"][0].label);
 expect(firstDecisions.business.ideaDescription).toBe(explorerBusinessReflection[locale].choices["create-an-idea"][1].label);
 expect(firstDecisions.completedStageIds).toEqual(expect.arrayContaining(["find-a-problem","create-an-idea"]));

 const stageFive=createEntrepreneurState();
 stageFive.business.businessName=previousChoices["name-your-business"][1].label;
 stageFive.completedStageIds=EQ_STAGES.filter(stage=>stage.order<5).map(stage=>stage.id);
 await page.evaluate(eq=>localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:eq}})),stageFive);
 await page.reload();
 const name=page.locator('[data-explorer-reflection="name-your-business"]');
 await expect(name.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 await expect(name.getByRole("button",{name:currentChoices["name-your-business"][1].label,exact:true})).toHaveAttribute("aria-pressed","true");
 await expect(name.getByRole("status").filter({hasNotText:unsupportedNotice})).toHaveText(currentChoices["name-your-business"][1].label);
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


for (const locale of LOCALES) test(`${locale}: Explorer distinguishes unit margin, total profit and saved actions`, async ({page}) => {
 await page.setViewportSize({width:320,height:760});
 await page.emulateMedia({reducedMotion:"reduce"});
 const copy = explorerPitchChoices[locale]!;
 const savedLocale = locale === "en" ? "ro" : "en";
 const savedIdea = explorerBusinessReflection[savedLocale].choices["create-an-idea"][0];
 const localIdea = explorerBusinessReflection[locale].choices["create-an-idea"][0];
 const progress = {...createLocalProgress(),ageBand:"explorer",currencyCode:"GBP"};
 const key = "moneyquest_entrepreneur_quest_v1";
 await page.addInitScript(() => Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await page.goto(`/${locale}/entrepreneur-quest/pitch`);
 for (const [cost,price,sales,cue,choice,icon] of [[200,400,2,"↑",2,"💬"],[400,200,1,"↓",3,"🎨"],[300,300,1,"=",2,"💬"]] as const) {
  const state = createEntrepreneurState();
  state.pitchCompleted = true;
  state.completedStageIds = EQ_STAGES.map(({id}) => id);
  const usesCatalogueProduct = sales === 2;
  Object.assign(state.business, {
   businessName:"Blue Cabin",productCategory:"crafts",
   productDescription:usesCatalogueProduct ? savedIdea.label : "Paper models",
   nextStep:copy[choice],costPerUnitMinorUnits:cost,priceMinorUnits:price,
  });
  Object.assign(state.stats,{revenueMinorUnits:sales*price,costsMinorUnits:sales*cost});
  await page.evaluate(({progress,state,key}) => {
   localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
   localStorage.setItem(key,JSON.stringify({byBand:{explorer:state}}));
  },{progress,state,key});
  await page.reload();
  const pitch = page.locator("[data-explorer-pitch]");
  const panel = (id: string) => pitch.locator(`[data-pitch-panel="${id}"]`);
  const moneyCue = (id: string) => pitch.locator(`[data-pitch-money-cue="${id}"]`);
  const saved = () => page.evaluate(key => localStorage.getItem(key),key);
  await expect(pitch.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
  const product = pitch.locator('[data-pitch-active="product"]');
  await expect(product).toContainText(usesCatalogueProduct ? localIdea.label : "Paper models");
  if (usesCatalogueProduct) await expect(product).not.toContainText(savedIdea.label);
  const before = await saved();
  await expect(panel("product")).toContainText(usesCatalogueProduct ? localIdea.icon : "✂️");
  await expect(pitch.locator("[data-pitch-next-cue]")).toContainText(icon);
  await panel("money").press("Enter");
  await expect(panel("money")).toHaveAttribute("aria-pressed","true");
  await expect(moneyCue("cost")).toHaveText("👛 → 📦");
  await expect(moneyCue("price")).toHaveText("🏷️ → 👛");
  await expect(moneyCue("unit")).toContainText(cue);
  await expect(moneyCue("profit")).toContainText(cue);
  for (const [id,value] of [["cost",cost],["price",price],["unit",price-cost],["profit",sales*(price-cost)]] as const)
   await expect(pitch.locator(`[data-pitch-amount="${id}"]`)).toHaveText(formatCurrency(value,"GBP",locale));
  await panel("next").click();
  await expect(pitch.locator('[data-pitch-active="next"]')).toContainText(copy[choice]!);
  await expect(pitch.locator("[data-pitch-next-cue]")).toContainText(icon);
  expect(await saved()).toEqual(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 }
});
