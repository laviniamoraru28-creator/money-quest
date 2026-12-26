import {expect, test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import messages from "../../messages/en.json";
import {AGENCY_MISSIONS} from "../../src/lib/agency/missions";
import {availableChoices, decide, startMission} from "../../src/lib/agency/engine";
import {createDefaultState} from "../../src/lib/local-progress/state";

const hubs = {money:"play", entrepreneur:"entrepreneur-quest", leadership:"leadership-quest", ai:"ai-quest"};
for (const mission of Object.values(AGENCY_MISSIONS)) {
  test(`${mission.id}: enter from the hub, make decisions, resume and recover`, async ({page}) => {
    const text = messages.agency.missions[mission.id as keyof typeof messages.agency.missions];
    const labels: Record<string,string> = text.choices;
    const nodes: Record<string,{prompt:string}> = text.nodes;
    const outcomes: Record<string,string> = text.outcomes;
    if (mission.band === "explorer") await page.setViewportSize({width:320,height:720});
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      }
    }, {...createDefaultState(), ageBand:mission.band});
    await page.goto(`/en/${hubs[mission.quest]}`);
    await page.getByRole("link",{name:text.title,exact:true}).click();
    const main = page.getByRole("main");
    await expect(main.getByRole("heading",{name:text.title})).toBeVisible();
    if (mission.band === "explorer") {
      await expect(main.getByRole("textbox")).toHaveCount(0);
      await expect(main.locator("[data-explorer-agency-choice]")).toHaveCount(
        availableChoices(mission,startMission(mission)).length
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
      const firstAction = main.locator("[data-explorer-agency-choice]").first();
      const box = await firstAction.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(128);
      await expect(firstAction.locator("span").first()).not.toHaveText("");
    }
    async function checkAccessibility() {
      const scan = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
      expect(scan.violations).toEqual([]);
    }
    await checkAccessibility();
    async function expectCurrentNode(currentNodeId:string) {
      const prompt = nodes[currentNodeId]!.prompt;
      if (mission.band === "explorer") {
        await expect(main.getByRole("region",{name:prompt,exact:true})).toBeVisible();
      } else {
        await expect(main.getByText(prompt,{exact:true})).toBeVisible();
      }
    }
    let state = startMission(mission);
    for (let step = 0; step < 20 && state.status !== "completed"; step++) {
      await expectCurrentNode(state.currentNodeId);
      const choice = availableChoices(mission,state).find(option =>
        option.affordable && decide(mission,state,option.id).status !== "recovering");
      expect(choice).toBeDefined();
      await main.getByRole("button",{name:labels[choice!.id],exact:true}).press("Enter");
      state = decide(mission,state,choice!.id);
      const tag = choice!.consequence.outcomeTag;
      const outcome = main.locator(`[data-explorer-agency-outcome="${tag}"]`);
      if (mission.band === "explorer" && tag) {
        await expect(outcome.locator("span").first()).toBeVisible();
        await expect(main.locator("[data-explorer-agency-announcement]")).toHaveText(outcomes[tag]!);
      }
      if (step === 0) {
        await expectCurrentNode(state.currentNodeId);
        await page.reload();
        if (mission.band === "explorer" && tag) await expect(outcome).toBeVisible();
      }
    }
    expect(state.status).toBe("completed");
    await expect(main.getByRole("heading",{name:messages.agency.statusCompletedHeading})).toBeVisible();
    await expect(main.getByRole("listitem").first()).toBeVisible();
    await page.reload();
    await main.getByRole("button",{name:messages.agency.restartButton}).click();
    await main.getByRole("button",{name:messages.agency.askForHelpButton}).click();
    await expect(main.getByText(messages.agency.recoveryBadge,{exact:true})).toBeVisible();
    await checkAccessibility();
    const recovery = mission.nodes[mission.recoveryNodeId!]!.choices[0]!;
    await main.getByRole("button",{name:labels[recovery.id],exact:true}).press("Enter");
    await expect(main.getByRole("heading",{name:messages.agency.statusCompletedHeading})).toBeVisible();
    if (mission.band === "explorer") {
      await expect(main.locator("[data-explorer-agency-announcement]")).toHaveText(outcomes[recovery.consequence.outcomeTag!]!);
    }
    await checkAccessibility();
  });
}

for (const locale of ["en", "ro", "es", "fr", "de", "it", "pt", "nl", "pl"]) {
  test(`${locale}: Explorer Agency shows distinct inclusion outcomes after restart`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 720});
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      }
    }, {...createDefaultState(), ageBand: "explorer"});
    await page.goto(`/${locale}/agency/leadership-explorer-fort`);
    const main = page.getByRole("main");
    const choose = (id: string) => main.locator(`[data-explorer-agency-choice="${id}"]`).press("Enter");
    const outcome = main.locator("[data-explorer-agency-outcome]");

    await choose("share-the-blocks");
    await choose("keep-building-without-them");
    await expect(outcome).toHaveAttribute("data-explorer-agency-outcome", "kept-building-without-them");
    await expect(outcome.locator("span").first()).toHaveText(/😟/);
    await page.reload();
    await expect(outcome).toBeVisible();

    await main.locator("[data-explorer-agency-restart]").press("Enter");
    await expect(outcome).toHaveCount(0);
    await choose("share-the-blocks");
    await choose("invite-them-in");
    await expect(outcome).toHaveAttribute("data-explorer-agency-outcome", "invited-them-in");
    await expect(outcome.locator("span").first()).toHaveText("🙂🏰🙂");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}
