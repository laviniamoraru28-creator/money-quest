import {expect,test} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState as createLocalProgress} from "../../src/lib/local-progress/state";
import {createDefaultState as createEntrepreneurState} from "../../src/lib/entrepreneur-quest/state";
import {EQ_STAGES} from "../../src/content/entrepreneur-quest/structures";
import {explorerPitchReflection} from "../../src/content/explorer-pitch-reflection";

const widths=[320,390,768] as const;

for(const [localeIndex,locale] of LOCALES.entries())test(`${locale}: Explorer finishes the final pitch without typing`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop-chrome");
 test.setTimeout(45_000);
 await page.setViewportSize({width:widths[localeIndex%widths.length]!,height:900});
 const eq=createEntrepreneurState();
 eq.completedStageIds=EQ_STAGES.filter(stage=>stage.order<18).map(stage=>stage.id);
 eq.latestSimulatorRun={startingMoneyMinorUnits:0,materialsMinorUnits:0,packagingMinorUnits:0,advertisingMinorUnits:0,savedAsideMinorUnits:0,unitsMade:10,unitsSold:10,salesMinorUnits:1000,costsMinorUnits:400,profitMinorUnits:600,remainingMoneyMinorUnits:600};
 await page.addInitScript(([progress,state]) => {
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{explorer:state}}));
 },[{...createLocalProgress(),ageBand:"explorer"},eq]);
 await page.goto(`/${locale}/entrepreneur-quest/build`);

 const pitch=page.locator('[data-explorer-reflection="create-your-final-pitch"]');
 await expect(pitch.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
 const continueButton=pitch.locator("[data-explorer-reflection-continue]");
 await expect(continueButton).toBeDisabled();

 await pitch.locator('[data-explorer-pitch-group="why-choose-us"] [data-visual-choice]').first().click();
 await expect(continueButton).toBeDisabled();
 await pitch.locator('[data-explorer-pitch-group="next-step"] [data-visual-choice]').nth(1).click();
 await expect(continueButton).toBeEnabled();
 await continueButton.click();

 await page.waitForURL(`**/${locale}/entrepreneur-quest/pitch`);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!).byBand.explorer);
 expect(saved.business.whyChooseUs).toBe(explorerPitchReflection[locale].whyChooseUs[0].label);
 expect(saved.business.nextStep).toBe(explorerPitchReflection[locale].nextStep[1].label);
 expect(saved.completedStageIds).toContain("create-your-final-pitch");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const band of ["builder","strategist"] as const)test(`${band} keeps authored text for the final pitch`,async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop-chrome");
 const eq=createEntrepreneurState();
 eq.completedStageIds=EQ_STAGES.filter(stage=>stage.order<18).map(stage=>stage.id);
 eq.latestSimulatorRun={startingMoneyMinorUnits:0,materialsMinorUnits:0,packagingMinorUnits:0,advertisingMinorUnits:0,savedAsideMinorUnits:0,unitsMade:10,unitsSold:10,salesMinorUnits:1000,costsMinorUnits:400,profitMinorUnits:600,remainingMoneyMinorUnits:600};
 await page.addInitScript(({progress,state,ageBand})=>{
  localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(progress));
  localStorage.setItem("moneyquest_entrepreneur_quest_v1",JSON.stringify({byBand:{[ageBand]:state}}));
 },{progress:{...createLocalProgress(),ageBand:band},state:eq,ageBand:band});
 await page.goto("/en/entrepreneur-quest/build");
 await expect(page.locator("textarea")).toHaveCount(2);
 await expect(page.locator('[data-explorer-reflection="create-your-final-pitch"]')).toHaveCount(0);
});
