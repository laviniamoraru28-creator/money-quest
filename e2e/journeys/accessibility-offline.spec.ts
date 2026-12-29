import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {learningLabs} from "../../src/content/learning-labs";
import {labTaskAtLevel} from "../../src/content/lab-age-variants";

test("Listen is present in Leadership and reads visible content without form values",async({page})=>{
  await page.addInitScript(()=>{
    const calls:string[]=[];(window as unknown as {speechCalls:string[]}).speechCalls=calls;
    Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{cancel(){},speak(utterance:{text:string;onstart?:()=>void}){calls.push(utterance.text);utterance.onstart?.();}}});
    Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{ text:string;constructor(text:string){this.text=text;} }});
  });
  await page.goto("/en/leadership-quest");
  const controls=page.getByRole("complementary",{name:"Page read-aloud",exact:true});
  await controls.getByRole("button",{name:"Listen",exact:true}).click();
  await expect(controls.getByRole("button",{name:"Stop",exact:true})).toBeVisible();
  expect((await page.evaluate(()=>(window as unknown as {speechCalls:string[]}).speechCalls)).join(" ")).toMatch(/leadership/i);
  await controls.getByRole("button",{name:"Stop",exact:true}).click();
  await expect(controls.getByRole("button",{name:"Listen",exact:true})).toBeVisible();
});

// Night view now lives inside the consolidated Global Settings panel
// (a native popover with a labelled Settings button)
// rather than its own always-visible toolbar button.
for(const path of ["/en","/en/library","/en/brain-lab","/en/mind-lab","/en/leadership-quest","/en/play/investing-lab"])test(`night view contrast and persistence: ${path}`,async({page})=>{
  await page.goto(path);await page.locator('button[data-settings-trigger][aria-label="Settings"]').click();await page.getByRole("checkbox",{name:"Night view",exact:true}).check();
  await expect(page.locator("html")).toHaveAttribute("data-night-view","true");
  const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(result.violations).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  await page.reload();await expect(page.locator("html")).toHaveAttribute("data-night-view","true");
  await page.locator('button[data-settings-trigger][aria-label="Settings"]').click();await page.getByRole("checkbox",{name:"Night view",exact:true}).uncheck();await expect(page.locator("html")).toHaveAttribute("data-night-view","false");
});

for(const lab of learningLabs)test(`actual age-specific lab wording: ${lab.slug}`,async({page})=>{
  await page.goto(`/en/${lab.slug}`);
  for(let taskIndex=0;taskIndex<lab.tasks.length;taskIndex++){
    const task=lab.tasks[taskIndex]!;
    for(const [level,label] of ["Explorer","Builder","Strategist"].entries()){
      await page.getByRole("button",{name:label,exact:true}).click();const reading=labTaskAtLevel(lab.slug,task,level);
      if(level===0 && lab.slug==="brain-lab" && task.id==="memory"){
        const activity=page.locator('[data-explorer-memory="sort"]');
        await expect(activity).toBeVisible();
        await expect(activity.getByRole("button",{name:"🍎",exact:true})).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="brain-lab" && task.id==="attention"){
        await expect(page.locator('[data-explorer-attention="busy"] [data-attention-pause]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="brain-lab" && task.id==="perception"){
        await expect(page.locator('[data-explorer-perception] [data-perception-open]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="brain-lab" && task.id==="thinking"){
        await expect(page.locator('[data-explorer-perspective="first-wave"] [data-perspective-action]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="brain-lab" && task.id==="decisions"){
        await expect(page.locator('[data-explorer-decision="offer"] [data-decision-pause]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="brain-lab" && task.id==="learning"){
        await expect(page.locator('[data-explorer-sequence="model"] [data-sequence-hide]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="feelings"){
        await expect(page.locator('[data-explorer-feelings="tower"] [data-feeling-watch]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="self-awareness"){
        await expect(page.locator('[data-explorer-support="select"] [data-support-mode]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="resilience"){
        await expect(page.locator('[data-explorer-bridge="ready"] [data-bridge-test]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="adaptability"){
        await expect(page.locator('[data-explorer-plan="outdoors"] [data-plan-start]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="problem-solving"){
        await expect(page.locator('[data-explorer-desk="tidy"] [data-desk-item]')).toHaveCount(3);
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="relationships"){
        await expect(page.locator('[data-explorer-turns="ask"] [data-turn-ask]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="boundaries"){
        await expect(page.locator('[data-explorer-consent="request"] [data-consent-action]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="mind-lab" && task.id==="calm-choice"){
        await expect(page.locator('[data-explorer-break="room"] [data-break-choice]')).toHaveCount(4);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="critical-thinking"){
        await expect(page.locator('[data-explorer-evidence="advert"] button[data-evidence-action]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="creativity"){
        await expect(page.locator('[data-explorer-box="choose"] button[data-box-action]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="entrepreneurship"){
        await expect(page.locator('[data-explorer-bookmark="make"] button[data-bookmark-action]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="leadership"){
        await expect(page.locator('[data-explorer-poster="ask"] button[data-poster-friend]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="ai-literacy"){
        await expect(page.locator('[data-explorer-robot-check="guess"] button[data-robot-action]')).toBeVisible();
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="digital-safety"){
        await expect(page.locator('[data-explorer-privacy="request"] button[data-privacy-action]')).toHaveCount(2);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="practical-skills"){
        await expect(page.locator('[data-explorer-checklist="0"] button[data-checklist-item]')).toHaveCount(3);
        continue;
      }
      if(level===0 && lab.slug==="future-skills" && task.id==="autonomy"){
        await expect(page.locator('[data-explorer-budget="choose"] button[data-budget-item]')).toHaveCount(2);
        continue;
      }
      await expect(page.getByText(reading.idea,{exact:true})).toBeVisible();
      await expect(page.getByRole("group",{name:reading.situation,exact:true})).toBeVisible();
      await page.getByRole("button",{name:reading.choices[reading.correct]!,exact:true}).click();
      await expect(page.getByRole("status").filter({hasText:reading.explanation})).toBeVisible();
    }
    if(taskIndex<lab.tasks.length-1)await page.getByRole("button",{name:"Next",exact:true}).click();
  }
});

test("offline download covers unvisited books and leadership, with removable local copy",async({page,context})=>{
  test.setTimeout(240000);
  await page.goto("/en");await page.locator('button[data-settings-trigger][aria-label="Settings"]').click();await page.getByText("Use without internet",{exact:true}).click();
  await page.getByRole("button",{name:"Download for offline use",exact:true}).click();
  const result=page.getByRole("status").filter({hasText:/Offline download complete:|could not be saved|timed out|storage is full/i});
  await expect(result).toBeVisible({timeout:180000});
  await expect(result).toContainText("Offline download complete:");
  await context.setOffline(true);
  for(const path of ["/en/library/the-little-compass-and-the-money-choices","/en/leadership-quest","/en/mind-lab","/en/quiet-corner"]){
    await page.goto(path);await expect(page.locator("main h1")).toBeVisible();
    await expect(page.getByText("Reconnect to download Money Quest for offline use.",{exact:true})).toHaveCount(0);
  }
  // The picture/animation scene picker (Rest with Max/Ocean/Garden) was
  // removed in favour of the original videos below - nothing left to
  // check here.
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect(page.getByRole("region",{name:"Real nature videos",exact:true})).toBeVisible();
  for(const [name,id] of [["Ocean water","ocean"],["Rain on a window","rain"],["Aquarium fish","aquarium"]]){
    const range=await page.evaluate(async path=>{const response=await fetch(path,{headers:{Range:"bytes=0-15"}});return {status:response.status,length:(await response.arrayBuffer()).byteLength,range:response.headers.get("Content-Range")};},`/media/quiet/${id}-v1.mp4`);
    expect(range.status).toBe(206);expect(range.length).toBe(16);expect(range.range).toMatch(/^bytes 0-15\//);
    await page.getByRole("button",{name:name!,exact:true}).click();await page.getByRole("button",{name:"Watch video",exact:true}).click();
    await expect.poll(()=>page.locator("video").evaluate((video:HTMLVideoElement)=>video.currentTime>0.1&&!video.paused)).toBe(true);
    await page.locator("video").evaluate((video:HTMLVideoElement)=>{video.currentTime=2;});
    await expect.poll(()=>page.locator("video").evaluate((video:HTMLVideoElement)=>video.currentTime>2.1&&!video.paused)).toBe(true);
    await page.getByRole("button",{name:"Close video",exact:true}).click();
  }
  await page.goto("/en/not-in-the-offline-copy");
  await expect(page.getByRole("heading",{name:"You are offline",exact:true,level:1})).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content","noindex,nofollow");
  await page.getByRole("link",{name:"Go to Money Quest home",exact:true}).click();
  await expect(page.locator("main h1")).toBeVisible();
  await page.locator('button[data-settings-trigger][aria-label="Settings"]').click();await page.getByText("Use without internet",{exact:true}).click();await page.getByRole("button",{name:"Remove offline copy",exact:true}).click();
  await expect(page.getByRole("status").filter({hasText:"Offline copies removed"})).toBeVisible();await context.setOffline(false);
});

test("a combination of accessibility settings stays enforced across real in-app navigation, not just reload",async({page})=>{
  // settings-panel.spec.ts already proves these persist to localStorage
  // and survive a reload; this proves the DOM-level enforcement
  // (the actual visual/behavioural effect, not just the stored value)
  // keeps holding as the child navigates between real pages via normal
  // in-app links - Inclusive Learning & Neurodiversity Standard INC-09
  // ("reuse existing accessibility state") and INC-03/04 are only
  // actually met if this is true on every route, not only the one
  // where the setting was changed.
  await page.goto("/en");
  await page.locator('button[data-settings-trigger][aria-label="Settings"]').click();
  await page.getByRole("checkbox",{name:"Reduced motion",exact:true}).check();
  await page.getByRole("checkbox",{name:"Focus mode",exact:true}).check();
  await page.getByRole("checkbox",{name:"High contrast",exact:true}).check();
  await page.getByRole("combobox",{name:"Image size",exact:true}).selectOption("minimal");
  const html=page.locator("html");
  const checkEnforced=async()=>{
    await expect(html).toHaveAttribute("data-reduced-motion","true");
    await expect(html).toHaveAttribute("data-focus-mode","true");
    await expect(html).toHaveAttribute("data-high-contrast","true");
    await expect(html).toHaveAttribute("data-image-size","minimal");
  };
  await checkEnforced();
  await page.goto("/en/entrepreneur-quest");
  await checkEnforced();
  // Navigate via the nav drawer's "Home" link - a client-side <Link>,
  // not page.goto - so this hop exercises real SPA navigation, the
  // actual thing INC-09 depends on (page.goto always re-hydrates from
  // scratch, which would pass even if SPA navigation itself were broken).
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  await page.getByRole("link",{name:"Home",exact:true}).click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await checkEnforced();
  await page.goto("/en/leadership-quest");
  await checkEnforced();
  // And the combination survives a reload on this third, different page too.
  await page.reload();
  await checkEnforced();
});
