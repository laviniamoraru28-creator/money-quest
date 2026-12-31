import {test,expect} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {museumRooms} from "../../src/content/discovery";
import {learningLabs} from "../../src/content/learning-labs";
import {discoveryCopy} from "../../src/content/discovery-copy";
import {readerCopy} from "../../src/content/reader-copy";
import {draftDiscoveryPresentation} from "../../src/lib/i18n/discovery-presentation";
import {draftLaboratoryPresentation} from "../../src/lib/i18n/laboratory-presentation";
import {labTaskAtLevel} from "../../src/content/lab-age-variants";

const roomsWithObjectives = new Set(["before-money","strange-money","banknote-lab","gold-vault","around-the-world","business-invention","museum-of-mistakes","future-money","first-coins","money-through-time"]);

for(const locale of LOCALES){
 test(`${locale}: all Museum selectors change question, choices and feedback`,async({page})=>{
  test.setTimeout(180_000);
  for(const room of museumRooms){
   const view=draftDiscoveryPresentation("museum",locale,room.slug);
   await page.goto(`/${locale}/museum/${room.slug}`);
   const article=page.getByRole("article"),selector=page.getByLabel(discoveryCopy[locale].chooseChallenge,{exact:true});
   for(const level of [0,1,2,0]){
    const assessment=view.ageAssessments![level]!;
    await selector.selectOption(String(level));
    const objective = article.locator("[data-museum-objective]");
    if (level === 0 && roomsWithObjectives.has(room.slug)) {
      await expect(objective).toHaveCount(1);
      await expect(objective).toHaveText(/\S/);
    }
    if (room.slug === "museum-of-mistakes" && level === 0) {
      const repair = article.locator("[data-explorer-museum-repair]");
      const save = repair.locator("[data-repair-save]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await expect(repair.locator("[data-repair-request]")).toContainText("🍎");
      await repair.locator('[data-repair-offer="pear"]').click();
      await expect(repair.locator("[data-repair-received]")).toHaveText("🍐 ↻");
      await expect(save).toHaveCount(0);
      await repair.locator('[data-repair-offer="apple"]').press("Enter");
      await expect(repair.locator("[data-repair-received]")).toHaveText("🍎 ✓");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "business-invention" && level === 0) {
      const trial = article.locator("[data-explorer-museum-invention]");
      const save = trial.locator("[data-invention-save]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await trial.locator('[data-invention-try="bag"]').click();
      await expect(trial.locator("[data-invention-table]")).toHaveText("🍎 🍎");
      await expect(save).toHaveCount(0);
      await trial.locator('[data-invention-try="basket"]').press("Enter");
      await expect(trial.locator("[data-invention-packed]")).toHaveText("🧺 🍎 🍎 🍎");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "around-the-world" && level === 0) {
      const market = article.locator('[data-market-variant="travel"]');
      const save = market.locator("[data-shell-market-save]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await market.locator('[data-shell-market-offer="mountain"]').click();
      await expect(market).toHaveAttribute("data-explorer-museum-shell-market","retry");
      await expect(market.locator("[data-shell-market-stall]")).toContainText("🍐");
      await expect(save).toHaveCount(0);
      await market.locator('[data-shell-market-offer="anchor"]').press("Enter");
      await expect(market.locator("[data-shell-market-learner]")).toContainText("🍐 🪙⛰️");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "gold-vault" && level === 0) {
      const market = article.locator('[data-market-variant="gold"]');
      const save = market.locator("[data-shell-market-save]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await market.locator('[data-shell-market-offer="medal"]').click();
      await expect(market).toHaveAttribute("data-explorer-museum-shell-market","retry");
      await expect(market.locator("[data-shell-market-stall]")).toContainText("🍎");
      await expect(market.locator("[data-shell-market-learner]")).toContainText("🏅");
      await expect(save).toHaveCount(0);
      await market.locator('[data-shell-market-offer="coin"]').press("Enter");
      await expect(market.locator("[data-shell-market-learner]")).toContainText("🍎 🏅");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "banknote-lab" && level === 0) {
      const note = article.locator("[data-explorer-museum-play-note]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await note.locator('[data-play-note-match="moon"]').click();
      await expect(note).toHaveAttribute("data-explorer-museum-play-note","retry");
      await expect(note.locator("[data-play-note-pay], [data-play-note-save]")).toHaveCount(0);
      await note.locator('[data-play-note-match="star"]').press("Enter");
      const pay = note.locator("[data-play-note-pay]");
      await expect(pay).toBeFocused();
      await pay.press("Enter");
      await expect(note.locator("[data-play-note-scene]")).toContainText("🥖");
      const save = note.locator("[data-play-note-save]");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "money-through-time" && level === 0) {
      const timeline = article.locator("[data-explorer-museum-payment-timeline]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      const save = timeline.locator("[data-timeline-save]");
      await expect(save).toHaveCount(0);
      await timeline.locator('[data-timeline-pay="cash"]').click();
      await expect(timeline.locator("[data-timeline-cash]")).toHaveText("🪙 → 🥖 ✓");
      await expect(save).toHaveCount(0);
      const card = timeline.locator('[data-timeline-pay="card"]');
      await expect(card).toBeFocused();
      await card.press("Enter");
      await expect(timeline.locator("[data-timeline-card]")).toHaveText("💳 → 🥖 ✓");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "strange-money" && level === 0) {
      const market = article.locator("[data-explorer-museum-shell-market]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await market.locator('[data-shell-market-offer="stone"]').click();
      await expect(market).toHaveAttribute("data-explorer-museum-shell-market","retry");
      await expect(market.locator("[data-shell-market-stall]")).toContainText("🥖");
      await expect(market.locator("[data-shell-market-save]")).toHaveCount(0);
      await market.locator('[data-shell-market-offer="shell"]').press("Enter");
      await expect(market.locator("[data-shell-market-learner]")).toContainText("🥖");
      const save = market.locator("[data-shell-market-save]");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "first-coins" && level === 0) {
      const coin = article.locator("[data-explorer-museum-coin-stamp]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await expect(coin.locator("[data-coin-save]")).toHaveCount(0);
      await coin.locator('[data-coin-action="stamp"]').click();
      await expect(coin.locator("[data-coin-scene]")).toContainText("🪙🌙");
      const pay = coin.locator('[data-coin-action="pay"]');
      await expect(pay).toBeFocused();
      await pay.press("Enter");
      await expect(coin.locator("[data-coin-scene]")).toContainText("🍞");
      const save = coin.locator("[data-coin-save]");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    if (room.slug === "before-money" && level === 0) {
      const swap = article.locator("[data-explorer-museum-barter]");
      await expect(article.locator("fieldset, input, textarea")).toHaveCount(0);
      await expect(article.getByText(view.note!.challenges[level]!,{exact:true})).toHaveCount(0);
      await expect(swap.locator("[data-barter-save]")).toHaveCount(0);
      await swap.locator("[data-barter-carrot]").click();
      await expect(swap).toHaveAttribute("data-explorer-museum-barter","retry");
      await expect(swap.locator("[data-barter-baker]")).toContainText("🍞");
      await expect(swap.locator("[data-barter-learner]")).toContainText("🍎");
      await swap.locator("[data-barter-apple]").press("Enter");
      await expect(swap.locator("[data-barter-learner]")).toContainText("🍞");
      await expect(swap.locator("[data-barter-baker]")).toContainText("🍎");
      const save = swap.locator("[data-barter-save]");
      await expect(save).toBeFocused();
      await save.click();
      await expect(save).toContainText(discoveryCopy[locale].saved);
      expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("money-quest-discovery-v1")!))).toContain("museum:before-money");
      continue;
    }
    if (room.slug === "future-money" && level === 0) {
      const payment = article.locator("[data-explorer-museum-payment]");
      await expect(article.locator("fieldset")).toHaveCount(0);
      await expect(payment.locator("[data-museum-play-balance]")).toHaveText("5");
      await payment.locator("[data-museum-pay]").click();
      await expect(payment.locator("[data-museum-play-balance]")).toHaveText("3");
      if (roomsWithObjectives.has(room.slug)) await expect(objective).toHaveCount(0);
      continue;
    }
    await expect(article.locator("legend")).toHaveText(assessment.question);
    await expect(article.getByRole("button",{pressed:true})).toHaveCount(0);
    await expect(article.getByRole("button",{name:discoveryCopy[locale].mark,exact:true})).toHaveCount(0);
    await expect(article.getByText(view.note!.challenges[level]!,{exact:true})).toBeVisible();
    for(const answer of assessment.answers)await expect(article.getByRole("button",{name:answer,exact:true})).toBeVisible();
    await article.getByRole("button",{name:assessment.answers[(assessment.correct+1)%3]!,exact:true}).click();
    await expect(article.getByRole("status").filter({hasText:discoveryCopy[locale].retry})).toBeVisible();
    await article.getByRole("button",{name:assessment.answers[assessment.correct]!,exact:true}).click();
    await expect(article.getByRole("status").filter({hasText:assessment.explanation})).toContainText(readerCopy[locale].correct);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 });
 test(`${locale}: every Brain, Emotion and Future Skills activity changes with age`,async({page})=>{
  test.setTimeout(180_000);
  for(const lab of learningLabs){
   const view=draftLaboratoryPresentation(lab,locale);
   await page.goto(`/${locale}/${lab.slug}`);
   for(const [index,task] of view.lab.tasks.entries()){
    await page.getByRole("button",{name:`${index+1}. ${task.title}`,exact:true}).click();
    for(const [level,label] of ["Explorer","Builder","Strategist"].entries()){
     const reading=labTaskAtLevel(lab.slug,task,level,view.variants);
     await page.getByRole("button",{name:label,exact:true}).click();
     const article=page.getByRole("article");
     if(level===0 && lab.slug==="brain-lab" && task.id==="memory"){
      await expect(article.locator('[data-explorer-memory="sort"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="brain-lab" && task.id==="attention"){
      await expect(article.locator('[data-explorer-attention="busy"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="brain-lab" && task.id==="perception"){
      await expect(article.locator('[data-explorer-perception]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="brain-lab" && task.id==="thinking"){
      await expect(article.locator('[data-explorer-perspective="first-wave"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="brain-lab" && task.id==="decisions"){
      await expect(article.locator('[data-explorer-decision="offer"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="brain-lab" && task.id==="learning"){
      await expect(article.locator('[data-explorer-sequence="model"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="feelings"){
      await expect(article.locator('[data-explorer-feelings="tower"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="self-awareness"){
      await expect(article.locator('[data-explorer-support="select"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="resilience"){
      await expect(article.locator('[data-explorer-bridge="ready"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="adaptability"){
      await expect(article.locator('[data-explorer-plan="outdoors"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="problem-solving"){
      await expect(article.locator('[data-explorer-desk="tidy"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="relationships"){
      await expect(article.locator('[data-explorer-turns="ask"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="boundaries"){
      await expect(article.locator('[data-explorer-consent="request"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="mind-lab" && task.id==="calm-choice"){
      await expect(article.locator('[data-explorer-break="room"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="critical-thinking"){
      await expect(article.locator('[data-explorer-evidence="advert"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="creativity"){
      await expect(article.locator('[data-explorer-box="choose"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="entrepreneurship"){
      await expect(article.locator('[data-explorer-bookmark="make"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="leadership"){
      await expect(article.locator('[data-explorer-poster="ask"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="ai-literacy"){
      await expect(article.locator('[data-explorer-robot-check="guess"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="digital-safety"){
      await expect(article.locator('[data-explorer-privacy="request"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="practical-skills"){
      await expect(article.locator('[data-explorer-checklist="0"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     if(level===0 && lab.slug==="future-skills" && task.id==="autonomy"){
      await expect(article.locator('[data-explorer-budget="choose"]')).toBeVisible();
      await expect(article.getByText(reading.situation,{exact:true})).toHaveCount(0);
      continue;
     }
     // Explorer (level 0) renders the prompt in ExplorerPictureChoice's own
     // <p>, not a <fieldset>/<legend> — Builder/Strategist keep the
     // original fieldset unchanged, so check the text itself rather than
     // which tag wraps it.
     await expect(article.getByText(reading.situation,{exact:true})).toBeVisible();
     await expect(article.getByRole("button",{pressed:true})).toHaveCount(0);
     await expect(article.getByText(reading.tryIt[level]!,{exact:true})).toBeVisible();
     for(const choice of reading.choices)await expect(article.getByRole("button",{name:choice,exact:true})).toBeVisible();
     await article.getByRole("button",{name:reading.choices[reading.correct]!,exact:true}).click();
     await expect(article.getByRole("status").filter({hasText:reading.explanation})).toBeVisible();
    }
   }
  }
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer groups objects and checks recall without a written answer`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/brain-lab`);
  const scene = page.locator("[data-explorer-memory]");
  await expect(scene.getByRole("textbox")).toHaveCount(0);
  const sort = (id: string) => scene.locator(`[data-memory-item="${id}"]`).press("Enter");
  const basket = (id: string) => scene.locator(`[data-memory-group="${id}"]`).press("Enter");
  await sort("apple");
  await basket("clothes");
  await expect(scene.getByRole("status")).toContainText("✕");
  await expect(scene.locator('[data-memory-item="apple"]')).toBeEnabled();
  await basket("fruit");
  for (const [id, group] of [["socks","clothes"],["pear","fruit"],["hat","clothes"]]) {
   await sort(id!);
   await basket(group!);
  }
  const hide = scene.locator("[data-memory-cover]");
  await hide.press("Enter");
  await expect(scene.locator("[data-memory-group]")).toHaveCount(0);
  await scene.locator("[data-memory-review]").press("Enter");
  await expect(scene.locator('[data-memory-group="fruit"]')).toContainText("🍎");
  await hide.press("Enter");
  const recall = (id: string) => scene.locator(`[data-memory-recall="${id}"]`).press("Enter");
  await recall("banana");
  await expect(scene.getByRole("status")).toContainText("✕");
  for (const id of ["apple", "pear", "hat", "socks"]) await recall(id);
  await expect(scene).toHaveAttribute("data-explorer-memory","done");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await expect.poll(saved).toEqual(["brain-lab:memory:0"]);
  const viewport = await page.evaluate(() => {
   const {clientWidth, scrollWidth} = document.documentElement;
   return {clientWidth, scrollWidth};
  });
  expect(viewport.scrollWidth, `Document width at a ${viewport.clientWidth}px viewport`).toBeLessThanOrEqual(viewport.clientWidth + 1);
  await page.reload();
  await expect.poll(saved).toEqual(["brain-lab:memory:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer pauses two distractions and matches pictures`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="brain-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[1]!;
  await page.goto(`/${locale}/brain-lab`);
  await page.getByRole("button",{name:`2. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-attention]");
  const pause = scene.locator("[data-attention-pause]");
  const distraction = scene.locator("[data-attention-distraction]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await expect(distraction).toBeVisible();
  await pause.press("Enter");
  await expect(distraction).toHaveCount(0);
  await expect(scene.locator("[data-attention-option]").first()).toBeFocused();
  await scene.locator('[data-attention-option="🍎"]').press("Enter");
  await expect(scene.getByRole("status")).toContainText("✕");
  await scene.locator('[data-attention-option="🍐"]').press("Enter");
  await expect.poll(saved).toEqual([]);
  await scene.locator("[data-attention-next]").press("Enter");
  await expect(scene).toHaveAttribute("data-attention-round","2");
  await expect(distraction).toBeVisible();
  await pause.press("Enter");
  await expect(scene.locator("[data-attention-target]")).toHaveText("🧦");
  await scene.locator('[data-attention-option="🧦"]').press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-attention","matched");
  await expect.poll(saved).toEqual(["brain-lab:attention:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["brain-lab:attention:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer opens both boxes and compares the contents`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="brain-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[2]!;
  await page.goto(`/${locale}/brain-lab`);
  await page.getByRole("button",{name:`3. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-perception]");
  const left = scene.locator('[data-perception-box="0"]');
  const right = scene.locator('[data-perception-box="1"]');
  const next = scene.locator("[data-perception-next]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await left.press("Enter");
  await expect(right).toBeFocused();
  await expect(left).toBeDisabled();
  await right.press("Enter");
  await expect(left.locator("[data-perception-item]")).toHaveCount(2);
  await expect(right.locator("[data-perception-item]")).toHaveCount(4);
  await left.press("Enter");
  await expect(left).toContainText("✕");
  await expect(next).toHaveCount(0);
  await right.press("Enter");
  await expect(next).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await next.press("Enter");
  await expect(scene).toHaveAttribute("data-perception-round","2");
  await right.press("Enter");
  await left.press("Enter");
  await expect(left.locator("[data-perception-item]")).toHaveCount(5);
  await expect(right.locator("[data-perception-item]")).toHaveCount(3);
  await left.press("Enter");
  await expect(left).toContainText("✓");
  await expect.poll(saved).toEqual(["brain-lab:perception:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["brain-lab:perception:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer checks two reasons a friend misses a wave`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="brain-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[3]!;
  await page.goto(`/${locale}/brain-lab`);
  await page.getByRole("button",{name:`4. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-perspective]");
  const action = scene.locator("[data-perspective-action]");
  const obstacle = scene.locator("[data-perspective-obstacle]");
  const feedback = scene.locator("[data-perspective-feedback]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  for (const [round, icon] of [[1,"🌳"],[2,"📖"]] as const) {
   await expect(scene).toHaveAttribute("data-perspective-round",String(round));
   await action.press("Enter");
   await expect(feedback).toHaveAttribute("data-perspective-feedback","no-reply");
   await expect(action).toBeFocused();
   await action.press("Enter");
   await expect(obstacle).toHaveText(icon);
   await action.press("Enter");
   await expect(obstacle).toHaveCount(0);
   await action.press("Enter");
   await expect(feedback).toHaveAttribute("data-perspective-feedback","waved-back");
   if(round===1){
    await expect.poll(saved).toEqual([]);
    await action.press("Enter");
   }
  }
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["brain-lab:thinking:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["brain-lab:thinking:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer compares the offer with the saving goal`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="brain-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[5]!;
  await page.addInitScript(() => {
   const key = "moneyquest_local_progress_v1";
   if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ageBand:"explorer",walletBalanceMinorUnits:700,transactions:[]}));
  });
  await page.goto(`/${locale}/brain-lab`);
  await page.getByRole("button",{name:`6. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-decision]");
  const pause = scene.locator("[data-decision-pause]");
  const buy = scene.locator("[data-decision-buy]");
  const save = scene.locator("[data-decision-save]");
  const retry = scene.locator("[data-decision-retry]");
  const pocket = scene.locator("[data-decision-pocket] [data-decision-coins]");
  const goal = scene.locator("[data-decision-goal] [data-decision-coins]");
  const practice = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  const wallet = () => page.evaluate(() => {
   const {walletBalanceMinorUnits, transactions} = JSON.parse(localStorage.getItem("moneyquest_local_progress_v1") ?? "{}");
   return {walletBalanceMinorUnits, transactions};
  });
  await expect(pause).toBeVisible();
  await expect.poll(wallet).toEqual({walletBalanceMinorUnits:700,transactions:[]});
  await pause.press("Enter");
  await expect(buy).toBeFocused();
  await expect(pocket).toHaveAttribute("data-decision-coins","5");
  await expect(goal).toHaveAttribute("data-decision-coins","5");
  await buy.press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-decision","short");
  await expect(pocket).toHaveAttribute("data-decision-coins","3");
  await expect(goal).toHaveAttribute("data-decision-coins","5");
  await expect(retry).toBeFocused();
  await retry.press("Enter");
  await expect(pocket).toHaveAttribute("data-decision-coins","5");
  await save.press("Enter");
  await expect.poll(practice).toEqual([]);
  await scene.locator("[data-decision-next]").press("Enter");
  await expect(scene).toHaveAttribute("data-decision-round","2");
  await pause.press("Enter");
  await expect(goal).toHaveAttribute("data-decision-coins","6");
  await save.press("Enter");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(practice).toEqual(["brain-lab:decisions:0"]);
  await expect.poll(wallet).toEqual({walletBalanceMinorUnits:700,transactions:[]});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(practice).toEqual(["brain-lab:decisions:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer rebuilds two hidden picture sequences and checks the order`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="brain-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[4]!;
  await page.goto(`/${locale}/brain-lab`);
  await page.getByRole("button",{name:`5. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-sequence]");
  const model = scene.locator("[data-sequence-model]");
  const hide = scene.locator("[data-sequence-hide]");
  const review = scene.locator("[data-sequence-review]");
  const check = scene.locator("[data-sequence-check]");
  const choose = (picture: string) => scene.locator(`[data-sequence-option="${picture}"]`).press("Enter");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await expect(model.locator("li")).toHaveText(["🫘","💧","🌱"]);
  await hide.press("Enter");
  await expect(model).toHaveCount(0);
  await expect(scene.locator("[data-sequence-option]").first()).toBeFocused();
  for(const picture of ["🌱","🫘","💧"]) await choose(picture);
  await check.press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-sequence","retry");
  await expect(scene.locator("[data-sequence-correction] li")).toHaveText(["🫘","💧","🌱"]);
  await expect(review).toBeFocused();
  await review.press("Enter");
  await hide.press("Enter");
  for(const picture of ["🫘","💧","🌱"]) await choose(picture);
  await check.press("Enter");
  await expect.poll(saved).toEqual([]);
  await scene.locator("[data-sequence-next]").press("Enter");
  await expect(scene).toHaveAttribute("data-sequence-round","2");
  await expect(model.locator("li")).toHaveText(["📝","✉️","📮"]);
  await hide.press("Enter");
  for(const picture of ["📝","✉️","📮"]) await choose(picture);
  await check.press("Enter");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["brain-lab:learning:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["brain-lab:learning:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer can skip the feeling and try either kind of support`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/mind-lab`);
  const scene = page.locator("[data-explorer-feelings]");
  const support = (type: string) => scene.locator(`[data-feeling-support="${type}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await scene.locator("[data-feeling-watch]").press("Enter");
  await expect(scene.locator("[data-feeling-setback]")).toBeVisible();
  await expect(scene.locator("[data-feeling-choice]").first()).toBeFocused();
  await scene.locator("[data-feeling-pass]").press("Enter");
  await expect(support("pause")).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await support("pause").press("Enter");
  await expect(scene.locator('[data-feeling-result="pause"]')).toContainText("🪑");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["mind-lab:feelings:0"]);

  await page.reload();
  await scene.locator("[data-feeling-watch]").press("Enter");
  await scene.locator('[data-feeling-choice="2"]').press("Enter");
  await expect(scene.locator("[data-feeling-setback]")).toContainText("😮");
  await support("help").press("Enter");
  await expect(scene.locator('[data-feeling-result="help"]')).toContainText("🤝");
  await expect.poll(saved).toEqual(["mind-lab:feelings:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer switches instruction support while packing a bag`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[1]!;
  await page.goto(`/${locale}/mind-lab`);
  await page.getByRole("button",{name:`2. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-support]");
  const select = (mode: string) => scene.locator(`[data-support-mode="${mode}"]`).press("Enter");
  const choose = (item: string) => scene.locator(`[data-support-item="${item}"]`).press("Enter");
  const clues = scene.locator("[data-support-clue]");
  const packed = scene.locator("[data-support-packed]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await select("steps");
  await expect(scene.locator("[data-support-item]").first()).toBeFocused();
  await expect(clues).toHaveText(["📒"]);
  await choose("🍎");
  await expect(scene.getByRole("status")).toContainText("✕");
  await expect(packed).toHaveCount(0);
  await choose("📒");
  await expect(clues).toHaveText(["✏️"]);
  await select("checklist");
  await expect(clues).toHaveCount(3);
  await expect(packed).toHaveText(["📒"]);
  await choose("🍎");
  await expect.poll(saved).toEqual([]);
  await select("steps");
  await expect(clues).toHaveText(["✏️"]);
  await choose("✏️");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect(packed).toHaveCount(3);
  await expect.poll(saved).toEqual(["mind-lab:self-awareness:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["mind-lab:self-awareness:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer changes the bridge base after it falls`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[2]!;
  await page.goto(`/${locale}/mind-lab`);
  await page.getByRole("button",{name:`3. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-bridge]");
  const narrow = scene.locator('[data-bridge-choice="narrow"]');
  const wide = scene.locator('[data-bridge-choice="wide"]');
  const testBridge = scene.locator("[data-bridge-test]");
  const help = scene.locator("[data-bridge-help]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await expect(scene.locator("[data-bridge-base]")).toHaveAttribute("data-bridge-base","narrow");
  await testBridge.press("Enter");
  await expect(narrow).toBeFocused();
  await expect(scene.locator("[data-bridge-fallen]")).toBeVisible();
  await expect.poll(saved).toEqual([]);
  await help.press("Enter");
  await expect(scene.locator("[data-bridge-hint]")).toBeVisible();
  await expect(narrow).toHaveAttribute("aria-pressed","true");
  await wide.press("Enter");
  await expect(testBridge).toBeFocused();
  await expect(scene.locator("[data-bridge-base]")).toHaveAttribute("data-bridge-base","wide");
  await testBridge.press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-bridge","steady");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["mind-lab:resilience:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["mind-lab:resilience:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer makes an indoor plan when the picnic is rained out`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[3]!;
  const scene = page.locator("[data-explorer-plan]");
  const choice = (id: string) => scene.locator(`[data-plan-choice="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await page.goto(`/${locale}/mind-lab`);
  for (const [id, icon] of [["picnic","🥪"],["play","🎲"]] as const) {
   await page.getByRole("button",{name:`4. ${task.title}`,exact:true}).click();
   await scene.locator("[data-plan-start]").press("Enter");
   await expect(scene.locator("[data-plan-rain]")).toBeVisible();
   await expect(choice("picnic")).toBeFocused();
   if(id==="picnic") await expect.poll(saved).toEqual([]);
   await choice(id).press("Enter");
   await expect(scene.locator(`[data-plan-outcome="${id}"]`)).toContainText(icon);
   await expect(scene.getByRole("status")).toBeFocused();
   await expect.poll(saved).toEqual(["mind-lab:adaptability:0"]);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
   await page.reload();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect.poll(saved).toEqual(["mind-lab:adaptability:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer clears a desk one object at a time before drawing`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[4]!;
  await page.goto(`/${locale}/mind-lab`);
  await page.getByRole("button",{name:`5. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-desk]");
  const item = (id: string) => scene.locator(`[data-desk-item="${id}"]`);
  const place = (id: string) => scene.locator(`[data-desk-place="${id}"]`);
  const draw = scene.locator("[data-desk-draw]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await item("book").press("Enter");
  await expect(place("pencil")).toBeFocused();
  await place("pencil").press("Enter");
  await expect(scene.getByRole("status")).toContainText("✕");
  await expect(item("book")).toHaveAttribute("aria-pressed","true");
  await place("book").press("Enter");
  await expect(scene.locator('[data-desk-stored="book"]')).toContainText("📕");
  await expect(scene.locator("[data-desk-item]")).toHaveCount(2);
  for (const id of ["toy","pencil"]) {
   await item(id).press("Enter");
   await place(id).press("Enter");
  }
  await expect(draw).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await draw.press("Enter");
  await expect(scene.locator("[data-desk-picture]")).toBeVisible();
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["mind-lab:problem-solving:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["mind-lab:problem-solving:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer asks both friends and gives each a turn`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[5]!;
  const scene = page.locator("[data-explorer-turns]");
  const ask = (id: string) => scene.locator(`[data-turn-ask="${id}"]`);
  const choice = (id: string) => scene.locator(`[data-turn-choice="${id}"]`);
  const played = scene.locator("[data-turn-played]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await page.goto(`/${locale}/mind-lab`);
  for(const [first, second] of [["blocks","ball"],["ball","blocks"]] as const){
   await page.getByRole("button",{name:`6. ${task.title}`,exact:true}).click();
   await ask(first).press("Enter");
   await expect(ask(second)).toBeFocused();
   await expect(choice(first)).toHaveCount(0);
   await ask(second).press("Enter");
   await expect(scene.locator("[data-turn-preference]")).toHaveCount(2);
   await expect(choice("ball")).toBeFocused();
   await choice(first).press("Enter");
   await expect(played).toHaveCount(1);
   await expect(played.first()).toHaveAttribute("data-turn-played",first);
   if(first==="blocks") await expect.poll(saved).toEqual([]);
   await scene.locator("[data-turn-next]").press("Enter");
   await expect(played).toHaveCount(2);
   await expect(played.last()).toHaveAttribute("data-turn-played",second);
   await expect(scene.getByRole("status")).toBeFocused();
   await expect.poll(saved).toEqual(["mind-lab:relationships:0"]);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
   await page.reload();
  }
  await expect.poll(saved).toEqual(["mind-lab:relationships:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer protects both characters' photo choices`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[6]!;
  const scene = page.locator("[data-explorer-consent]");
  const act = (id: string) => scene.locator(`[data-consent-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await page.goto(`/${locale}/mind-lab`);
  for(const first of ["no","help"] as const){
   await page.getByRole("button",{name:`7. ${task.title}`,exact:true}).click();
   await act(first).press("Enter");
   await expect(scene.locator("[data-consent-picture]")).toContainText(first==="no" ? "✋" : "🤝");
   await expect(act("next")).toBeFocused();
   if(first==="no") await expect.poll(saved).toEqual([]);
   await act("next").press("Enter");
   await expect(act("share")).toHaveCount(0);
   await act("ask").press("Enter");
   await expect(scene).toHaveAttribute("data-explorer-consent","refused");
   if(first==="no"){
    await act("share").press("Enter");
    await expect(scene).toHaveAttribute("data-explorer-consent","blocked");
    await expect.poll(saved).toEqual([]);
    await expect(act("keep")).toBeFocused();
   }
   await act("keep").press("Enter");
   await expect(scene).toHaveAttribute("data-explorer-consent","done");
   await expect(scene.getByRole("status")).toBeFocused();
   await expect.poll(saved).toEqual(["mind-lab:boundaries:0"]);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
   await page.reload();
  }
  await expect.poll(saved).toEqual(["mind-lab:boundaries:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer can pass or try different breaks in a busy room`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(lab => lab.slug==="mind-lab")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[7]!;
  await page.goto(`/${locale}/mind-lab`);
  await page.getByRole("button",{name:`8. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-break]");
  const select = (id: string) => scene.locator(`[data-break-choice="${id}"]`);
  const again = scene.locator("[data-break-again]");
  const finish = scene.locator("[data-break-finish]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await select("pass").press("Enter");
  await expect(again).toBeFocused();
  await expect(finish).toHaveCount(0);
  await expect.poll(saved).toEqual([]);
  await again.press("Enter");
  await expect(select("quiet")).toBeFocused();
  for(const [id, icon] of [["quiet","🪑"],["movement","👣"],["help","🤝"]] as const){
   await select(id).press("Enter");
   await expect(scene.locator("[data-break-picture]")).toContainText(icon);
   await expect(finish).toBeFocused();
   await expect.poll(saved).toEqual([]);
   if(id!=="help") await again.press("Enter");
  }
  await finish.press("Enter");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["mind-lab:calm-choice:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["mind-lab:calm-choice:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer checks a toy advert against a test result`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const scene = page.locator("[data-explorer-evidence]");
  const action = (id: string) => scene.locator(`[data-evidence-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  await expect(scene.getByRole("textbox")).toHaveCount(0);
  await expect(action("observed")).toHaveCount(0);
  await action("source").press("Enter");
  await expect(scene.locator("[data-evidence-source]")).toBeVisible();
  await expect(action("test")).toBeFocused();
  await expect(scene.locator('[data-evidence-car="start"]')).toBeVisible();
  await action("test").press("Enter");
  const car = scene.locator('[data-evidence-car="stopped"]');
  await expect(car).toBeVisible();
  await expect(action("claim")).toBeFocused();
  await action("claim").press("Enter");
  await expect(scene.getByRole("status")).toContainText("↻");
  await expect(car).toBeVisible();
  await expect.poll(saved).toEqual([]);
  await action("observed").press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-evidence","done");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["future-skills:critical-thinking:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:critical-thinking:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer tries two uses for one box`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[1]!;
  const scene = page.locator("[data-explorer-box]");
  const action = (id: string) => scene.locator(`[data-box-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  for (const [first, second] of [["garage","stage"],["stage","garage"]] as const) {
   await page.goto(`/${locale}/future-skills`);
   await page.getByRole("button",{name:`2. ${task.title}`,exact:true}).click();
   await expect(scene.getByRole("textbox")).toHaveCount(0);
   await action(first).press("Enter");
   await expect(action("try")).toBeFocused();
   await expect(scene.locator(`[data-box-picture="${first}"]`)).toBeVisible();
   await action("try").press("Enter");
   await expect(scene).toHaveAttribute("data-explorer-box","result");
   if (first === "garage") await expect.poll(saved).toEqual([]);
   await action("again").press("Enter");
   await expect(action(first)).toHaveCount(0);
   await expect(action(second)).toBeFocused();
   await action(second).press("Enter");
   await action("try").press("Enter");
   await expect(scene).toHaveAttribute("data-explorer-box","done");
   await expect(scene.getByRole("status")).toBeFocused();
   await expect.poll(saved).toEqual(["future-skills:creativity:0"]);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  }
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer tries a bookmark sample and improves it`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[2]!;
  await page.getByRole("button",{name:`3. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-bookmark]");
  const action = (id: string) => scene.locator(`[data-bookmark-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await expect(scene.getByRole("textbox")).toHaveCount(0);
  await action("short").press("Enter");
  await expect(action("test")).toBeFocused();
  await expect(scene.locator('[data-bookmark-strip="short"]')).toBeVisible();
  await action("test").press("Enter");
  await expect(scene.locator("[data-bookmark-strip]")).toHaveCount(0);
  await expect(action("retry")).toBeFocused();
  await expect(action("open")).toHaveCount(0);
  await expect.poll(saved).toEqual([]);
  await action("retry").press("Enter");
  await action("long").press("Enter");
  await action("test").press("Enter");
  await expect(scene.locator('[data-bookmark-strip="long"]')).toBeVisible();
  await expect(action("open")).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await action("open").press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-bookmark","done");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["future-skills:entrepreneurship:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:entrepreneurship:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer listens to both friends and shares poster jobs`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[3]!;
  await page.getByRole("button",{name:`4. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-poster]");
  const painter = scene.locator('[data-poster-friend="paint"]');
  const hanger = scene.locator('[data-poster-friend="hang"]');
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await expect(scene.getByRole("textbox")).toHaveCount(0);
  await hanger.press("Enter");
  await expect(hanger).toBeDisabled();
  await expect(painter).toBeFocused();
  await expect(scene).toHaveAttribute("data-explorer-poster","ask");
  await painter.press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-poster","paint");
  await hanger.press("Enter");
  await expect(scene.getByRole("status")).toContainText("↻");
  await expect(scene.locator('[data-poster-art="blank"]')).toBeVisible();
  await expect.poll(saved).toEqual([]);
  await painter.press("Enter");
  await expect(scene.locator('[data-poster-art="painted"]')).toBeVisible();
  await painter.press("Enter");
  await expect(scene.getByRole("status")).toContainText("↻");
  await expect.poll(saved).toEqual([]);
  await hanger.press("Enter");
  await expect(scene.locator('[data-poster-art="on-wall"]')).toBeVisible();
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["future-skills:leadership:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:leadership:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer checks a robot answer against a picture guide`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const index = lab.tasks.findIndex(({id}) => id === "ai-literacy");
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[index]!;
  await page.getByRole("button",{name:`${index+1}. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-robot-check]");
  const action = (id: string) => scene.locator(`[data-robot-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await expect(scene.getByRole("textbox")).toHaveCount(0);
  await expect(action("triangle")).toHaveCount(0);
  await action("try").press("Enter");
  await expect(scene.locator('[data-robot-board="empty"]')).toContainText("↛");
  await expect(action("guide")).toBeFocused();
  await action("guide").press("Enter");
  await expect(scene.locator("[data-robot-guide]")).toBeVisible();
  await expect(action("circle")).toBeFocused();
  await action("circle").press("Enter");
  await expect(scene.getByRole("status")).toContainText("↻");
  await expect.poll(saved).toEqual([]);
  await action("triangle").press("Enter");
  await expect(scene.locator('[data-robot-board="fitted"]')).toBeVisible();
  await expect(scene.getByRole("status")).toBeFocused();
  await expect(scene.getByRole("status")).toContainText("✓");
  await expect.poll(saved).toEqual(["future-skills:ai-literacy:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:ai-literacy:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer closes a prize request and gets help`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const index = lab.tasks.findIndex(({id}) => id === "digital-safety");
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[index]!;
  await page.getByRole("button",{name:`${index+1}. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-privacy]");
  const action = (id: string) => scene.locator(`[data-privacy-action="${id}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await expect(scene.locator("input, textarea, [contenteditable=true]")).toHaveCount(0);
  await action("look").press("Enter");
  await expect(scene.getByRole("status")).toContainText("🔒 → ✕");
  await expect(scene.locator("[data-privacy-message]")).toBeVisible();
  await expect.poll(saved).toEqual([]);
  await action("close").press("Enter");
  await expect(scene.locator("[data-privacy-message]")).toHaveCount(0);
  await expect(action("help")).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await action("help").press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-privacy","done");
  await expect(scene.locator("[data-privacy-lock]")).toContainText("🔒 🤝");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["future-skills:digital-safety:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:digital-safety:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer uses a picture checklist for two destinations`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto(`/${locale}/future-skills`);
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const index = lab.tasks.findIndex(({id}) => id === "practical-skills");
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[index]!;
  await page.getByRole("button",{name:`${index+1}. ${task.title}`,exact:true}).click();
  const scene = page.locator("[data-explorer-checklist]");
  const item = (id: string) => scene.locator(`[data-checklist-item="${id}"]`);
  const next = scene.locator("[data-checklist-next]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));

  await expect(scene.getByRole("textbox")).toHaveCount(0);
  await item("book").press("Enter");
  await expect(scene.locator('[data-checklist-target="book"]')).toHaveAttribute("data-packed","true");
  await item("toy").press("Enter");
  await expect(scene.getByRole("status")).toContainText("↻");
  await expect(scene.locator('[data-checklist-target="book"]')).toHaveAttribute("data-packed","true");
  await item("pencil").press("Enter");
  await expect(next).toBeFocused();
  await expect.poll(saved).toEqual([]);
  await next.press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-checklist","1");
  await expect(item("apple")).toBeFocused();
  await item("water").press("Enter");
  await expect.poll(saved).toEqual([]);
  await item("apple").press("Enter");
  await expect(scene).toHaveAttribute("data-explorer-checklist","done");
  await expect(scene.getByRole("status")).toBeFocused();
  await expect.poll(saved).toEqual(["future-skills:practical-skills:0"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:practical-skills:0"]);
 });
}

for (const locale of LOCALES) {
 test(`${locale}: Explorer revises an over-budget basket and keeps the remaining coins`, async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  const lab = learningLabs.find(({slug}) => slug === "future-skills")!;
  const index = lab.tasks.findIndex(({id}) => id === "autonomy");
  const task = draftLaboratoryPresentation(lab,locale).lab.tasks[index]!;
  const scene = page.locator("[data-explorer-budget]");
  const item = (id: string) => scene.locator(`[data-budget-item="${id}"]`);
  const buy = scene.locator("[data-budget-buy]");
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_labs_v1") ?? "[]"));
  for (const [remove, remaining] of [["toy","2"],["notebook","1"]] as const) {
   await page.goto(`/${locale}/future-skills`);
   await page.getByRole("button",{name:`${index+1}. ${task.title}`,exact:true}).click();
   await expect(scene.getByRole("textbox")).toHaveCount(0);
   await expect(buy).toBeDisabled();
   await item("notebook").press("Enter");
   await item("toy").press("Enter");
   await expect(scene.locator('[data-budget-total="7"]')).toBeVisible();
   await expect(buy).toBeDisabled();
   await expect(scene.getByRole("status")).toContainText("↻");
   if (remove === "toy") await expect.poll(saved).toEqual([]);
   await item(remove).press("Enter");
   await expect(scene.locator(`[data-budget-remaining="${remaining}"]`)).toBeVisible();
   await buy.press("Enter");
   await expect(scene).toHaveAttribute("data-explorer-budget","done");
   await expect(scene.getByRole("status")).toBeFocused();
   await expect.poll(saved).toEqual(["future-skills:autonomy:0"]);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  }
  await page.reload();
  await expect.poll(saved).toEqual(["future-skills:autonomy:0"]);
 });
}
