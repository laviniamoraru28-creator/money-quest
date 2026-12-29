import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {LOCALES} from "../../src/i18n/config";
import {museumRooms,libraryBooks} from "../../src/content/discovery";
import {publicOriginalBooks} from "../../src/content/library-publication";
import {labTaskAtLevel} from "../../src/content/lab-age-variants";
import {learningLabs} from "../../src/content/learning-labs";
const pages=["/en","/en/play","/en/museum","/en/library","/en/brain-lab","/en/mind-lab","/en/future-skills","/en/inclusive-learning","/en/play/simulator","/en/play/investing-lab","/en/play/goals","/en/play/money-personality","/en/entrepreneur-quest","/en/leadership-quest","/en/real-life-quests"];
for(const path of pages) test(`page, images, hydration and accessibility: ${path}`,async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",message=>{if(message.type()==="error"&&/hydration|did not match|server rendered/i.test(message.text()))errors.push(message.text())});
 if(path.startsWith("/en/play/")) await page.addInitScript(()=>localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify({ageBand:"explorer"})));
 const response=await page.goto(path);expect(response?.status()).toBe(200);await expect(page.locator("main")).toBeVisible();
 await expect(page.locator('a[href="#main-content"]')).toHaveCount(1);
 // Scroll every lazy image into view before checking its decoded size.
 for(const image of await page.locator("main img").all()) {await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)).toBe(false);
 await page.screenshot({path:test.info().outputPath("page.png"),fullPage:true});
 const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(result.violations).toEqual([]);expect(errors).toEqual([]);
});
test("all museum and library detail routes have correct canonical metadata",async({page})=>{
 for(const [kind,entries] of [["museum",museumRooms],["library",publicOriginalBooks]] as const) for(const item of entries){
  const path=`/en/${kind}/${item.slug}`;const response=await page.goto(path);expect(response?.status()).toBe(200);await expect(page.getByRole("heading",{name:item.title,exact:true,level:1})).toBeVisible();
  // Scoped to `head` specifically, not just anywhere in the document: Next's
  // metadata streaming can resolve a canonical/meta/title tag late enough
  // that the browser places it as a child of `<body>` instead of moving it
  // into `<head>` (confirmed live - this is exactly what search engines and
  // Lighthouse's SEO audit miss, even though it's still present in the DOM
  // and would pass an unscoped locator like this test used before).
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href",`https://moneyquesteducation.com${path}`);
  await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('head title')).toHaveCount(1);
 }
});
test("unfinished short reads have no public routes or catalogue links",async({page})=>{
 await page.goto('/en/library');
 for(const book of libraryBooks){
  await expect(page.locator(`a[href="/en/library/${book.slug}"]`)).toHaveCount(0);
  expect((await page.request.get(`/en/library/${book.slug}`)).status()).toBe(404);
 }
});
for(const lab of learningLabs) test(`${lab.title} covers every task and three challenges`,async({page})=>{
 await page.goto(`/en/${lab.slug}`);
 for(let i=0;i<lab.tasks.length;i++){
  const item=lab.tasks[i]!;await expect(page.getByRole("heading",{name:item.title,exact:true})).toBeVisible();
  for(const [level,index] of [["Explorer",0],["Builder",1],["Strategist",2]] as const){
   await page.getByRole("button",{name:level,exact:true}).click();
   if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="memory"){
    await expect(page.locator('[data-explorer-memory="sort"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="attention"){
    await expect(page.locator('[data-explorer-attention="busy"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="perception"){
    await expect(page.locator('[data-explorer-perception]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="thinking"){
    await expect(page.locator('[data-explorer-perspective="first-wave"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="decisions"){
    await expect(page.locator('[data-explorer-decision="offer"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="brain-lab" && item.id==="learning"){
    await expect(page.locator('[data-explorer-sequence="model"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="feelings"){
    await expect(page.locator('[data-explorer-feelings="tower"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="self-awareness"){
    await expect(page.locator('[data-explorer-support="select"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="resilience"){
    await expect(page.locator('[data-explorer-bridge="ready"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="adaptability"){
    await expect(page.locator('[data-explorer-plan="outdoors"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="problem-solving"){
    await expect(page.locator('[data-explorer-desk="tidy"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="relationships"){
    await expect(page.locator('[data-explorer-turns="ask"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="boundaries"){
    await expect(page.locator('[data-explorer-consent="request"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="mind-lab" && item.id==="calm-choice"){
    await expect(page.locator('[data-explorer-break="room"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="critical-thinking"){
    await expect(page.locator('[data-explorer-evidence="advert"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="creativity"){
    await expect(page.locator('[data-explorer-box="choose"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="entrepreneurship"){
    await expect(page.locator('[data-explorer-bookmark="make"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="leadership"){
    await expect(page.locator('[data-explorer-poster="ask"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="ai-literacy"){
    await expect(page.locator('[data-explorer-robot-check="guess"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="digital-safety"){
    await expect(page.locator('[data-explorer-privacy="request"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="practical-skills"){
    await expect(page.locator('[data-explorer-checklist="0"]')).toBeVisible();
   } else if(level==="Explorer" && lab.slug==="future-skills" && item.id==="autonomy"){
    await expect(page.locator('[data-explorer-budget="choose"]')).toBeVisible();
   } else {
    await expect(page.getByText(item.tryIt[index],{exact:true})).toBeVisible();
   }
  }
  await page.getByRole("button",{name:labTaskAtLevel(lab.slug,item,2).choices[item.correct]!,exact:true}).click();await expect(page.getByRole("status").filter({hasText:"That fits."})).toBeVisible();
  if(i<lab.tasks.length-1)await page.getByRole("button",{name:"Next",exact:true}).click();
 }
});
for(const lab of learningLabs)test(`${lab.title} keeps English guide narration`,async({page})=>{
 await page.addInitScript(()=>{
  const calls:{text:string;lang:string}[]=[];
  (window as unknown as {labSpeech:typeof calls}).labSpeech=calls;
  Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{cancel(){},speak(utterance:{text:string;lang:string;onstart?:()=>void}){calls.push({text:utterance.text,lang:utterance.lang});utterance.onstart?.();}}});
  Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{text:string;lang="";constructor(text:string){this.text=text;}}});
 });
 await page.goto(`/en/${lab.slug}`);
 await expect(page).toHaveURL(new RegExp(`/en/${lab.slug}$`));
 await expect(page.getByRole("heading",{level:1,name:lab.title,exact:true})).toBeVisible();
 const guide=page.getByRole("complementary",{name:"Mission instructions",exact:true});
 await guide.getByRole("button",{name:"Hide instructions",exact:true}).click();await expect(guide).toHaveCount(0);
 const show=page.getByRole("button",{name:"Show instructions",exact:true});await show.focus();await page.keyboard.press("Enter");await expect(guide).toBeVisible();
 await guide.getByRole("button",{name:"Listen",exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {labSpeech:{lang:string}[]}).labSpeech.map(call=>call.lang))).toEqual(["en-GB"]);
 await guide.getByRole("button",{name:"Stop",exact:true}).click();
 await page.getByRole("button",{name:"Builder",exact:true}).click();
 await expect(page.getByText(lab.tasks[0]!.idea,{exact:true})).toBeVisible();
});
test("money examples separate cash, account money and payment tools",async({page})=>{
 await page.goto("/en/inclusive-learning");await page.getByRole("button",{name:"Payment card",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"A card is a payment tool"})).toBeVisible();
 await page.getByRole("button",{name:"A £1 coin",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"A coin is cash"})).toBeVisible();await page.getByRole("button",{name:"A payment card",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"Yes. A card helps"})).toBeVisible();
});
test("storage failure leaves learning usable",async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException("Blocked","SecurityError")}});
 await page.goto("/en/brain-lab");await page.getByRole("button",{name:"Builder",exact:true}).click();await page.getByRole("button",{name:"Mark as practised",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"could not save"})).toBeVisible();await page.getByRole("button",{name:"Next",exact:true}).click();await expect(page.getByRole("heading",{name:"One thing at a time",exact:true})).toBeVisible();
});
test("keyboard settings and synchronized focus mode",async({page})=>{
 await page.goto("/en/brain-lab");await page.locator("[data-settings-trigger]").click();const checkbox=page.getByRole("checkbox",{name:/Focus Mode/i});await checkbox.check();await expect(page.locator('aside[aria-label="Mission instructions"] img')).toHaveCount(0);await expect(page.locator('[data-learning-decoration]').first()).toBeHidden();await page.keyboard.press("Escape");await expect(checkbox).toBeHidden();await expect(page.locator("[data-settings-trigger]")).toBeFocused();
});

test("picture choices fit at 320px without horizontal scrolling",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto("/en/inclusive-learning");await expect(page.getByRole("heading",{name:"Meet money and ways to pay",exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)).toBe(false);
});


for (const locale of LOCALES) {
  test(`${locale} Future Money Lab Explorer practices paying by card at 320 px`, async ({page}) => {
    test.setTimeout(60_000);
    await page.setViewportSize({width: 320, height: 760});
    await page.goto(`/${locale}/museum/future-money`);
    const activity = page.locator("[data-explorer-museum-payment]");
    const balance = activity.locator("[data-museum-play-balance]");
    const pay = activity.locator("[data-museum-pay]");
    const save = activity.locator("[data-museum-save]");

    await expect(page.locator("main fieldset")).toHaveCount(0);
    await expect(balance).toHaveText("5");
    const wallet = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1") ?? "{}").walletBalanceMinorUnits ?? 0);
    const walletBefore = await wallet();
    await expect(save).toHaveCount(0);
    await expect(pay).toBeEnabled();
    await pay.focus();
    await page.keyboard.press("Enter");
    await expect(balance).toHaveText("3");
    await expect(pay).toBeDisabled();
    await expect(save).toBeFocused();
    const saveCue = save.locator("[data-museum-save-cue]");
    await expect(saveCue).toHaveText("→ 📘");
    await page.keyboard.press("Enter");
    await expect(saveCue).toHaveText("✓ 📘");
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("money-quest-discovery-v1") ?? "[]"));
    await expect.poll(saved).toEqual(["museum:future-money"]);

    const replay = activity.locator("[data-museum-payment-retry]");
    await page.keyboard.press("Tab");
    await expect(replay).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(balance).toHaveText("5");
    await expect(pay).toBeFocused();
    await pay.click();
    await expect(balance).toHaveText("3");
    await expect(saveCue).toHaveText("✓ 📘");
    await save.click();
    await page.reload();
    await expect(balance).toHaveText("5");
    await expect.poll(saved).toEqual(["museum:future-money"]);
    expect(await wallet()).toBe(walletBefore);
  });
}

test("Future Money Lab retains age-specific assessments for Builder and Strategist", async ({page}) => {
  await page.goto("/en/museum/future-money");
  const level = page.locator("#discovery-level");
  for (const value of ["1", "2"]) {
    await level.selectOption(value);
    await expect(page.locator("main fieldset button")).toHaveCount(3);
    await expect(page.locator("[data-explorer-museum-payment]")).toHaveCount(0);
  }
  await level.selectOption("0");
  await expect(page.locator("[data-explorer-museum-payment]")).toBeVisible();
  await expect(page.locator("main fieldset")).toHaveCount(0);
});
