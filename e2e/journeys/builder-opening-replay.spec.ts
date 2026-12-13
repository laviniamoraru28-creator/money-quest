import {expect,test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";
import {skipScene} from "../../src/content/cinematic-copy";
import {replayOpening} from "../../src/components/lesson/BuilderOpening";

for (const locale of LOCALES) test(`${locale}: skip and replay never reset Builder work or grant progress`,async ({page},info)=>{
  test.skip(info.project.name!=="desktop-chrome");
  test.setTimeout(65000);
  const messages=JSON.parse(readFileSync(`messages/${locale}.json`,"utf8"));
  await page.setViewportSize({width:320,height:760});
  await page.addInitScript(state=>{
    localStorage.setItem("moneyquest_avatar_v1","2");
    localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state));
    localStorage.setItem("moneyquest_accessibility_prefs_v1",JSON.stringify({reducedMotion:true}));
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class{constructor(public text:string){}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      cancel(){},
      speak(utterance:SpeechSynthesisUtterance){
        document.body.dataset.heard=utterance.text;
        utterance.onend?.call(utterance,{} as SpeechSynthesisEvent);
      }
    }});
  },{...createDefaultState(),ageBand:"builder"});
  const skip=page.locator("[data-skip-opening]");
  const replay=page.locator("[data-replay-opening]");
  const task=page.locator("[data-builder-activity]");
  for(const route of ["entrepreneur-quest/build","ai-quest","leadership-quest/missions/meet-your-team"]){
    await page.goto(`/${locale}/${route}`);
    await expect(skip).toHaveAccessibleName(skipScene[locale]);
    const story=page.locator("[data-builder-comic],[data-builder-leadership-comic]");
    const line=story.locator("[data-panel-line],[data-builder-leadership-scene] p:last-child").first();
    await expect(line).toBeVisible();
    await expect(story.locator("[data-panel-line],[data-builder-leadership-scene]")).toHaveCSS("animation-name","none");
    const copy=(await line.innerText()).trim();
    await story.getByRole("button",{name:messages.a11y.listenToLessonLabel,exact:true}).click();
    expect(await page.locator("body").getAttribute("data-heard")).toContain(copy);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const listen=story.getByRole("button",{name:messages.a11y.listenToLessonLabel,exact:true});
    const next=story.getByRole("button").last();
    const hud=page.locator("[data-hud-band] nav");
    await expect(hud).toBeVisible();
    async function tabTo(target:typeof next){
      await page.keyboard.press("Tab");
      await expect(target).toBeFocused();
      await expect.poll(()=>target.evaluate(el=>{
        const r=el.getBoundingClientRect();
        const style=getComputedStyle(el);
        const bottom=document.querySelector("[data-hud-band] nav")!.getBoundingClientRect().top;
        return r.bottom<=bottom && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          && (style.outlineStyle!=="none" || style.boxShadow!=="none");
      })).toBe(true);
    }
    await skip.focus();
    await tabTo(listen);
    // Leave Continue inside the viewport but beneath the fixed navigation.
    await next.evaluate(button=>{
      const top=document.querySelector("[data-hud-band] nav")!.getBoundingClientRect().top;
      window.scrollBy({top:button.getBoundingClientRect().top-top-4,behavior:"instant"});
    });
    await tabTo(next);
    await page.keyboard.press("Enter");
    await expect(story).toHaveAttribute("data-scene","2");
    const second=(await line.innerText()).trim();
    await listen.click();
    expect(await page.locator("body").getAttribute("data-heard")).toContain(second);
    await skip.press("Enter");
    await expect(task).toBeFocused();
    await tabTo(replay);
    await expect(replay).toHaveAccessibleName(replayOpening[locale]);
    const field=task.locator("#eq-field-find-a-problem");
    const suggestion=messages.entrepreneurQuest.aiLab.askAi.questions["brainstorm-ideas"];
    const match=task.getByRole("button",{name:messages.leadershipQuest.missions["meet-your-team"].tasks["come-up-with-ideas"],exact:true});
    if(route.startsWith("entrepreneur")) await field.fill("Paper stars");
    else if(route.startsWith("ai")) await task.getByRole("button",{name:suggestion.question,exact:true}).click();
    else await match.click();
    await replay.press("Enter");
    await expect(task).toBeHidden();
    await expect(line).toHaveText(copy);
    await skip.press("Enter");
    await expect(task).toBeFocused();
    if(route.startsWith("entrepreneur")) await expect(field).toHaveValue("Paper stars");
    else if(route.startsWith("ai")) await expect(task.getByText(suggestion.answer,{exact:true})).toBeVisible();
    else await expect(match).toHaveAttribute("aria-pressed","true");
    const state=await page.evaluate(()=>JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
    expect(state.completedActivityIds).toEqual([]);
    expect(state.transactions).toEqual([]);
  }
});
