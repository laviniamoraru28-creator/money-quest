import {readFileSync} from 'node:fs';
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {createDefaultState as createLocalProgressDefault} from '../../src/lib/local-progress/state';
import {LQ_PRESSURE_TEST_ITEMS,LQ_PRESSURE_TEST_BUCKET_KEYS} from '../../src/content/leadership-quest/structures';
const messages=JSON.parse(readFileSync('messages/en.json','utf8'));
const gardenProjectId='explorer-community-garden';
const fairProjectId='explorer-community-fair';
const exhibitionProjectId='explorer-accessible-exhibition';
const explorerProjectPriorEventIds=[
 'motivation-problem-spot','motivation-problem-choice','the-deadline-allocate',
 'the-deadline-choice','pressure-test-sort','pressure-test-reflection',
] as const;
const explorerProjectBeforeFinal={
 byBand:{
  explorer:{
   projects:{
    [exhibitionProjectId]:{
     id:exhibitionProjectId,
     name:'Accessible exhibition',
     createdAt:'2026-12-20T00:00:00.000Z',
     roles:{
      leader:{roleId:'leader',holder:'child',teammateName:null},
      organizer:{roleId:'organizer',holder:'teammate',teammateName:'Theo'},
      communicator:{roleId:'communicator',holder:'teammate',teammateName:'Priya'},
      resourceManager:{roleId:'resourceManager',holder:'teammate',teammateName:'Oren'},
     },
     teammates:{
      organizer:{emotionId:null,difficultyId:null,assistanceGiven:false},
      communicator:{emotionId:null,difficultyId:null,assistanceGiven:false},
      resourceManager:{emotionId:null,difficultyId:null,assistanceGiven:false},
     },
     resources:[
      {id:'energy',name:'Energy',amount:4},
      {id:'materials',name:'Materials',amount:4},
     ],
     decisions:explorerProjectPriorEventIds.map((eventId,index)=>({
      id:`prior-${index}`,
      eventId,
      choiceKey:'completed',
      consequenceKey:'leadershipQuest.missions.first-challenge.outro',
      timestamp:`2026-12-20T00:00:${String(index).padStart(2,'0')}.000Z`,
      kind:'decision',
      involvedRoleIds:[],
     })),
     progressPercent:72,
    },
   },
   activeProjectId:exhibitionProjectId,
  },
 },
};

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer assigns visual team roles, retries and shares a feeling`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/meet-your-team`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',gardenProjectId);
  const roles = page.locator('[data-meet-team]');
  await expect(roles).toBeVisible();
  await expect(roles.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const teammates = ['organizer','communicator','resourceManager'].map((role) => page.locator(`[data-project-teammate="${role}"]`));
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','unsure');
   await expect(teammate).toHaveAttribute('data-difficulty','role-unclear');
   await expect(teammate).toHaveAttribute('data-assisted','false');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('❓');
  }

  await roles.locator('[data-team-role="fix-something-broken"]').press('Enter');
  await expect(roles.getByRole('status')).toContainText('😕');
  for (const taskId of ['come-up-with-ideas','fix-something-broken','talk-to-a-visitor','keep-track-of-the-plan']) {
   await roles.locator(`[data-team-role="${taskId}"]`).press('Enter');
  }
  await expect(roles.getByRole('status')).toContainText('✨');
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','ready');
   await expect(teammate).toHaveAttribute('data-assisted','true');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🤝');
  }
  await expect(page.getByText(messages.leadershipQuest.characters.nadia.personality, {exact:true})).toHaveCount(0);
  await page.locator('[data-continue-event="meet-your-team-match"]').click();

  const feeling = page.locator('[data-team-feeling]');
  await expect(feeling).toBeVisible();
  await feeling.locator('[data-team-feeling-choice="nervous-but-ready"]').press('Enter');
  await expect(feeling.getByRole('status')).toContainText('✨');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(roles.getByRole('status')).toContainText('✨');
  await expect(roles.locator('[data-team-role]')).toHaveCount(0);
  await page.locator('[data-continue-event="meet-your-team-match"]').click();
  await expect(feeling.getByRole('status')).toContainText('✨');
  await expect(feeling.locator('[data-team-feeling-choice]')).toHaveCount(0);
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','ready');
   await expect(teammate).toHaveAttribute('data-assisted','true');
  }
 });
}

test('Builder keeps the original Meet Your Team text match and reflection', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/meet-your-team');
 await page.locator('[data-skip-opening]').click();
 await expect(page.getByRole('button', {name: messages.leadershipQuest.missions['meet-your-team'].tasks['come-up-with-ideas'], exact:true})).toBeVisible();
 await expect(page.getByRole('button', {name: messages.leadershipQuest.characters.nadia.name, exact:true})).toBeVisible();
 await expect(page.locator('[data-meet-team]')).toHaveCount(0);
 await expect(page.locator('[data-team-feeling]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 const localeMessages=JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
 test(`${locale}: Explorer assigns every teammate on the first shared project`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/first-challenge`);
  const project = page.locator('[data-first-project]');
  const projectStatus = page.locator('[data-explorer-project-status]');
  await expect(project).toBeVisible();
  await expect(projectStatus).toBeVisible();
  await expect(projectStatus).toHaveAttribute('data-project-id',gardenProjectId);
  await expect(projectStatus.locator('[data-project-role]')).toHaveCount(4);
  const teammates = ['organizer','communicator','resourceManager'].map((role) => page.locator(`[data-project-teammate="${role}"]`));
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','focused');
   await expect(teammate).toHaveAttribute('data-difficulty','project-setup');
   await expect(teammate).toHaveAttribute('data-assisted','false');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🧩');
  }
  await expect.poll(() => page.evaluate((projectId) => {
   const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1') ?? '{}');
   return saved.byBand?.explorer?.projects?.[projectId]?.resources?.length ?? 0;
  }, gardenProjectId)).toBe(2);
  await expect(project.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);

  await project.locator('[data-project-person="nadia"]').press('Enter');
  await project.locator('[data-project-task="build-the-display"]').press('Enter');
  await expect(project.getByRole('status')).toContainText('😕');

  const assignments = [
   ['nadia','design-the-poster'],
   ['oren','build-the-display'],
   ['priya','explain-it-to-visitors'],
   ['theo','make-the-plan'],
  ] as const;
  for (const [person, task] of assignments) {
   await project.locator(`[data-project-person="${person}"]`).press('Enter');
   await project.locator(`[data-project-task="${task}"]`).press('Enter');
  }
  await expect(project.getByRole('status')).toContainText('✨');
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','proud');
   await expect(teammate).toHaveAttribute('data-assisted','true');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🤝');
  }
  await expect(projectStatus.getByRole('progressbar')).toHaveAttribute('aria-valuenow','20');
  await expect.poll(() => page.evaluate((projectId) => {
   const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1') ?? '{}');
   const stored=saved.byBand?.explorer?.projects?.[projectId];
   return {progress:stored?.progressPercent,events:stored?.decisions?.map((entry:{eventId:string})=>entry.eventId)};
  }, gardenProjectId)).toEqual({progress:20,events:['first-challenge-match']});
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await page.locator('[data-continue-event="first-challenge-match"]').click();
  await expect(page.getByRole('button', {name: localeMessages.leadershipQuest.finishMissionButton, exact:true})).toBeVisible();

  await page.reload();
  await expect(project.getByRole('status')).toContainText('✨');
  await expect(project.locator('[data-project-person]')).toHaveCount(0);
  await expect(project.locator('[data-project-task]')).toHaveCount(0);
  await expect(projectStatus.getByRole('progressbar')).toHaveAttribute('aria-valuenow','20');
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','proud');
   await expect(teammate).toHaveAttribute('data-assisted','true');
  }
 });
}

test('Builder keeps the original First Challenge text match', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/first-challenge');
 await page.locator('[data-skip-opening]').click();
 await expect(page.getByRole('button', {name: messages.leadershipQuest.missions['first-challenge'].tasks['design-the-poster'], exact:true})).toBeVisible();
 await expect(page.getByRole('button', {name: messages.leadershipQuest.characters.nadia.name, exact:true})).toBeVisible();
 await expect(page.locator('[data-first-project]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

/** Explorer learns inclusion by assembling a shared plan with two virtual
 * teammates. It is a practical visual action, while Builder/Strategist keep
 * the existing decision trade-offs (covered below and in leadership-retry). */
for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer includes both teammates, sees exclusion, retries and resumes`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/everyone-has-an-idea`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',gardenProjectId);
  const scene = page.locator('[data-include-every-idea]');
  await expect(scene).toBeVisible();
  await expect(scene.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const resourceManager = page.locator('[data-project-teammate="resourceManager"]');
  await expect(resourceManager).toHaveAttribute('data-emotion','left-out');
  await expect(resourceManager).toHaveAttribute('data-difficulty','idea-exclusion');
  await expect(resourceManager).toHaveAttribute('data-assisted','false');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('🚫');

  const first = scene.locator('[data-idea-person="nadia"]');
  const second = scene.locator('[data-idea-person="oren"]');
  await first.press('Enter');
  await scene.locator('[data-share-ideas]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('😟');
  await second.press('Enter');
  await scene.locator('[data-share-ideas]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(resourceManager).toHaveAttribute('data-emotion','included');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(scene.locator('[data-share-ideas]')).toHaveCount(0);
  await expect(resourceManager).toHaveAttribute('data-emotion','included');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps the four meaningful decision trade-offs', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/everyone-has-an-idea');
 await page.locator('[data-skip-opening]').click();
 const choices = messages.leadershipQuest.missions['everyone-has-an-idea'].events['everyone-has-an-idea-choice'].choices as {key: string; label: string}[];
 expect(choices).toHaveLength(4);
 for (const choice of choices) await expect(page.getByRole('button', {name: choice.label, exact: true})).toBeVisible();
 await expect(page.locator('[data-include-every-idea]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer checks on the teammate, sees overload, retries and shares the missing task`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/missing-task`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',gardenProjectId);
  const scene = page.locator('[data-share-missing-task]');
  await expect(scene).toBeVisible();
  await expect(scene.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);

  await scene.locator('[data-check-teammate]').press('Enter');
  await scene.locator('[data-task-choice="alone"]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('😫');
  await scene.locator('[data-task-choice="together"]').click();
  await expect(scene.getByRole('status')).toContainText('✨');
  const organizer = page.locator('[data-project-teammate="organizer"]');
  await expect(organizer).toHaveAttribute('data-emotion','relieved');
  await expect(organizer).toHaveAttribute('data-difficulty','overloaded');
  await expect(organizer).toHaveAttribute('data-assisted','true');
  await expect(organizer.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(scene.locator('[data-task-choice]')).toHaveCount(0);
  await expect(organizer).toHaveAttribute('data-emotion','relieved');
  await expect(organizer).toHaveAttribute('data-difficulty','overloaded');
  await expect(organizer).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps the missing-task investigation and decision choices', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/missing-task');
 await page.locator('[data-skip-opening]').click();
 await expect(page.getByText(messages.leadershipQuest.missions['missing-task'].investigateLabel, {exact: true})).toBeVisible();
 const choices = messages.leadershipQuest.missions['missing-task'].events['missing-task-choice'].choices as {key: string; label: string}[];
 for (const choice of choices) await expect(page.getByRole('button', {name: choice.label, exact: true})).toBeVisible();
 await expect(page.locator('[data-share-missing-task]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer sees blame fail, checks in privately and repairs the project together`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/big-mistake`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',fairProjectId);
  const scene = page.locator('[data-repair-mistake]');
  await expect(scene).toBeVisible();
  await expect(scene.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const resourceManager = page.locator('[data-project-teammate="resourceManager"]');
  await expect(resourceManager).toHaveAttribute('data-emotion','worried');
  await expect(resourceManager).toHaveAttribute('data-difficulty','broken-build');
  await expect(resourceManager).toHaveAttribute('data-assisted','false');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('💥');

  await scene.locator('[data-mistake-choice="blame"]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('😨');
  await scene.locator('[data-mistake-choice="private"]').press('Enter');
  await scene.locator('[data-rebuild-together]').click();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(resourceManager).toHaveAttribute('data-emotion','relieved');
  await expect(resourceManager).toHaveAttribute('data-difficulty','broken-build');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(scene.locator('[data-mistake-choice]')).toHaveCount(0);
  await expect(resourceManager).toHaveAttribute('data-emotion','relieved');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps all Big Mistake decision trade-offs', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/big-mistake');
 await page.locator('[data-skip-opening]').click();
 const choices = messages.leadershipQuest.missions['big-mistake'].events['big-mistake-choice'].choices as {key: string; label: string}[];
 for (const choice of choices) await expect(page.getByRole('button', {name: choice.label, exact: true})).toBeVisible();
 await expect(page.locator('[data-repair-mistake]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer sees arguing fail, listens and repairs the customer item`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/angry-customer`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',fairProjectId);
  const scene = page.locator('[data-calm-customer]');
  await expect(scene).toBeVisible();
  await expect(scene.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const resourceManager = page.locator('[data-project-teammate="resourceManager"]');
  await expect(resourceManager).toHaveAttribute('data-emotion','worried');
  await expect(resourceManager).toHaveAttribute('data-difficulty','upset-customer');
  await expect(resourceManager).toHaveAttribute('data-assisted','false');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('🗯️');

  await scene.locator('[data-customer-choice="argue"]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('😡');
  await scene.locator('[data-customer-choice="listen"]').press('Enter');
  await scene.locator('[data-fix-customer-item]').click();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(resourceManager).toHaveAttribute('data-emotion','calm');
  await expect(resourceManager).toHaveAttribute('data-difficulty','upset-customer');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
  await expect(resourceManager.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(scene.locator('[data-customer-choice]')).toHaveCount(0);
  await expect(scene.locator('[data-fix-customer-item]')).toHaveCount(0);
  await expect(resourceManager).toHaveAttribute('data-emotion','calm');
  await expect(resourceManager).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps all Angry Customer decision trade-offs', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/angry-customer');
 await page.locator('[data-skip-opening]').click();
 const choices = messages.leadershipQuest.missions['angry-customer'].events['angry-customer-choice'].choices as {key: string; label: string}[];
 for (const choice of choices) await expect(page.getByRole('button', {name: choice.label, exact: true})).toBeVisible();
 await expect(page.locator('[data-calm-customer]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer sees the original plan fail, tests a teammate idea and builds together`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/better-idea`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',fairProjectId);
  const scene = page.locator('[data-build-better-idea]');
  await expect(scene).toBeVisible();
  await expect(scene.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const communicator = page.locator('[data-project-teammate="communicator"]');
  await expect(communicator).toHaveAttribute('data-emotion','worried');
  await expect(communicator).toHaveAttribute('data-difficulty','ignored-idea');
  await expect(communicator).toHaveAttribute('data-assisted','false');
  await expect(communicator.locator('[data-project-teammate-state]')).toContainText('💡');

  await scene.locator('[data-idea-plan="original"]').press('Enter');
  await expect(scene.getByRole('status')).toContainText('💥');
  await scene.locator('[data-idea-plan="team"]').press('Enter');
  await scene.locator('[data-combine-better-idea]').click();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(communicator).toHaveAttribute('data-emotion','proud');
  await expect(communicator).toHaveAttribute('data-assisted','true');
  await expect(communicator.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(scene.getByRole('status')).toContainText('✨');
  await expect(scene.locator('[data-idea-plan]')).toHaveCount(0);
  await expect(scene.locator('[data-combine-better-idea]')).toHaveCount(0);
  await expect(communicator).toHaveAttribute('data-emotion','proud');
  await expect(communicator).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps all Better Idea decision trade-offs', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/better-idea');
 await page.locator('[data-skip-opening]').click();
 const choices = messages.leadershipQuest.missions['better-idea'].events['better-idea-choice'].choices as {key: string; label: string}[];
 for (const choice of choices) await expect(page.getByRole('button', {name: choice.label, exact: true})).toBeVisible();
 await expect(page.locator('[data-build-better-idea]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer notices conflict, hears both teammates and builds common ground`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/team-conflict`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',fairProjectId);
  const notice = page.locator('[data-notice-conflict]');
  await expect(notice).toBeVisible();
  await expect(notice.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);

  await notice.locator('[data-conflict-signal="yell"]').press('Enter');
  await notice.locator('[data-conflict-signal="blame"]').press('Enter');
  await notice.locator('[data-pause-conflict]').click();
  await expect(notice.getByRole('status')).toContainText('✨');
  const organizer = page.locator('[data-project-teammate="organizer"]');
  const communicator = page.locator('[data-project-teammate="communicator"]');
  for (const teammate of [organizer,communicator]) {
   await expect(teammate).toHaveAttribute('data-emotion','upset');
   await expect(teammate).toHaveAttribute('data-difficulty','disagreement');
   await expect(teammate).toHaveAttribute('data-assisted','false');
  }
  await page.locator('[data-continue-event="team-conflict-spot"]').click();

  const resolve = page.locator('[data-resolve-conflict]');
  await expect(resolve).toBeVisible();
  await resolve.locator('[data-pick-conflict-side]').press('Enter');
  await expect(resolve.getByRole('status')).toContainText('😟');
  await resolve.locator('[data-hear-side="priya"]').press('Enter');
  await resolve.locator('[data-hear-side="theo"]').press('Enter');
  await resolve.locator('[data-find-common-ground]').click();
  await expect(resolve.getByRole('status')).toContainText('✨');
  for (const teammate of [organizer,communicator]) {
   await expect(teammate).toHaveAttribute('data-emotion','calm');
   await expect(teammate).toHaveAttribute('data-difficulty','disagreement');
   await expect(teammate).toHaveAttribute('data-assisted','true');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🤝');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(notice.getByRole('status')).toContainText('✨');
  await expect(notice.locator('[data-conflict-signal]')).toHaveCount(0);
  await page.locator('[data-continue-event="team-conflict-spot"]').click();
  await expect(resolve.getByRole('status')).toContainText('✨');
  await expect(resolve.locator('[data-hear-side]')).toHaveCount(0);
  for (const teammate of [organizer,communicator]) {
   await expect(teammate).toHaveAttribute('data-emotion','calm');
   await expect(teammate).toHaveAttribute('data-assisted','true');
  }
 });
}

test('Builder keeps the original Team Conflict spot mechanic', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/team-conflict');
 await page.locator('[data-skip-opening]').click();
 const items = messages.leadershipQuest.spotItems.teamConflict;
 for (const label of Object.values(items)) await expect(page.getByRole('button', {name: label as string, exact: true})).toBeVisible();
 await expect(page.locator('[data-notice-conflict]')).toHaveCount(0);
 await expect(page.locator('[data-resolve-conflict]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer notices low-energy signals, checks in, rests and restarts together`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/motivation-problem`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',exhibitionProjectId);
  const notice = page.locator('[data-notice-low-energy]');
  await expect(notice).toBeVisible();
  await expect(notice.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);

  await notice.locator('[data-energy-signal="goal"]').press('Enter');
  await notice.locator('[data-energy-signal="ignored"]').press('Enter');
  await notice.locator('[data-check-low-energy]').click();
  await expect(notice.getByRole('status')).toContainText('✨');
  const organizer = page.locator('[data-project-teammate="organizer"]');
  await expect(organizer).toHaveAttribute('data-emotion','tired');
  await expect(organizer).toHaveAttribute('data-difficulty','low-energy');
  await expect(organizer).toHaveAttribute('data-assisted','false');
  await expect(organizer.locator('[data-project-teammate-state]')).toContainText('🪫');
  await page.locator('[data-continue-event="motivation-problem-spot"]').click();

  const restore = page.locator('[data-restore-team-energy]');
  await expect(restore).toBeVisible();
  await restore.locator('[data-energy-choice="push"]').press('Enter');
  await expect(restore.getByRole('status')).toContainText('🪫');
  await restore.locator('[data-energy-choice="check"]').press('Enter');
  await restore.locator('[data-give-team-break]').click();
  await restore.locator('[data-restart-together]').click();
  await expect(restore.getByRole('status')).toContainText('✨');
  await expect(organizer).toHaveAttribute('data-emotion','energized');
  await expect(organizer).toHaveAttribute('data-difficulty','low-energy');
  await expect(organizer).toHaveAttribute('data-assisted','true');
  await expect(organizer.locator('[data-project-teammate-state]')).toContainText('🔋');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(notice.getByRole('status')).toContainText('✨');
  await expect(notice.locator('[data-energy-signal]')).toHaveCount(0);
  await page.locator('[data-continue-event="motivation-problem-spot"]').click();
  await expect(restore.getByRole('status')).toContainText('✨');
  await expect(restore.locator('[data-energy-choice]')).toHaveCount(0);
  await expect(organizer).toHaveAttribute('data-emotion','energized');
  await expect(organizer).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps the original Motivation Problem spot mechanic', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/motivation-problem');
 await page.locator('[data-skip-opening]').click();
 const items = messages.leadershipQuest.spotItems.motivationProblem;
 for (const label of Object.values(items)) await expect(page.getByRole('button', {name: label as string, exact: true})).toBeVisible();
 await expect(page.locator('[data-notice-low-energy]')).toHaveCount(0);
 await expect(page.locator('[data-restore-team-energy]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer protects deadline priorities, consults teammates and shares the plan`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/the-deadline`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',exhibitionProjectId);
  const priorities = page.locator('[data-protect-deadline]');
  await expect(priorities).toBeVisible();
  await expect(priorities.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const organizer = page.locator('[data-project-teammate="organizer"]');
  await expect(organizer).toHaveAttribute('data-emotion','worried');
  await expect(organizer).toHaveAttribute('data-difficulty','deadline-pressure');
  await expect(organizer).toHaveAttribute('data-assisted','false');
  await expect(organizer.locator('[data-project-teammate-state]')).toContainText('⏳');

  await priorities.locator('[data-deadline-task="polish-the-design"]').press('Enter');
  await priorities.locator('[data-deadline-task="extra-nice-to-have"]').press('Enter');
  await priorities.locator('[data-check-deadline-priorities]').click();
  await expect(priorities.getByRole('status')).toContainText('↻');
  await priorities.locator('[data-deadline-task="finish-the-main-feature"]').press('Enter');
  await priorities.locator('[data-deadline-task="fix-the-known-problem"]').press('Enter');
  await priorities.locator('[data-check-deadline-priorities]').click();
  await expect(priorities.getByRole('status')).toContainText('✨');
  await page.locator('[data-continue-event="the-deadline-allocate"]').click();

  const sharedPlan = page.locator('[data-share-deadline-plan]');
  await expect(sharedPlan).toBeVisible();
  await sharedPlan.locator('[data-order-deadline-team]').press('Enter');
  await expect(sharedPlan.getByRole('status')).toContainText('😟');
  await sharedPlan.locator('[data-consult-deadline-teammate="one"]').press('Enter');
  await sharedPlan.locator('[data-consult-deadline-teammate="two"]').press('Enter');
  await sharedPlan.locator('[data-build-shared-deadline-plan]').click();
  await expect(sharedPlan.getByRole('status')).toContainText('✨');
  await expect(organizer).toHaveAttribute('data-emotion','calm');
  await expect(organizer).toHaveAttribute('data-assisted','true');
  await expect(organizer.locator('[data-project-teammate-state]')).toContainText('🤝');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(priorities.getByRole('status')).toContainText('✨');
  await expect(priorities.locator('[data-deadline-task]')).toHaveCount(0);
  await page.locator('[data-continue-event="the-deadline-allocate"]').click();
  await expect(sharedPlan.getByRole('status')).toContainText('✨');
  await expect(sharedPlan.locator('[data-consult-deadline-teammate]')).toHaveCount(0);
  await expect(organizer).toHaveAttribute('data-emotion','calm');
  await expect(organizer).toHaveAttribute('data-assisted','true');
 });
}

test('Builder keeps the original Deadline allocation mechanic and decision choices', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/the-deadline');
 await page.locator('[data-skip-opening]').click();
 await expect(page.getByText(messages.leadershipQuest.missions['the-deadline'].tasks['finish-the-main-feature'], {exact: true})).toBeVisible();
 await expect(page.getByText(messages.leadershipQuest.missions['the-deadline'].tasks['fix-the-known-problem'], {exact: true})).toBeVisible();
 await expect(page.locator('[data-protect-deadline]')).toHaveCount(0);
 await expect(page.locator('[data-share-deadline-plan]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 test(`${locale}: Explorer triages pressure, pauses, invites help and restarts together`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}});
  await page.goto(`/${locale}/leadership-quest/missions/pressure-test`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',exhibitionProjectId);
  const triage = page.locator('[data-triage-pressure]');
  await expect(triage).toBeVisible();
  await expect(triage.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const communicator = page.locator('[data-project-teammate="communicator"]');
  const resourceManager = page.locator('[data-project-teammate="resourceManager"]');
  for (const teammate of [communicator,resourceManager]) {
   await expect(teammate).toHaveAttribute('data-emotion','stressed');
   await expect(teammate).toHaveAttribute('data-difficulty','time-pressure');
   await expect(teammate).toHaveAttribute('data-assisted','false');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('⏳');
  }

  await triage.locator('[data-pressure-item="a-small-typo-in-the-document"]').press('Enter');
  await triage.locator('[data-pressure-item="a-teammate-is-stuck-and-blocked"]').press('Enter');
  await triage.locator('[data-pressure-item="the-customer-is-waiting-for-an-answer"]').press('Enter');
  await triage.locator('[data-check-pressure-order]').click();
  await expect(triage.getByRole('status')).toContainText('↻');
  await triage.locator('[data-pressure-item="a-teammate-is-stuck-and-blocked"]').press('Enter');
  await triage.locator('[data-pressure-item="the-customer-is-waiting-for-an-answer"]').press('Enter');
  await triage.locator('[data-pressure-item="a-small-typo-in-the-document"]').press('Enter');
  await triage.locator('[data-check-pressure-order]').click();
  await expect(triage.getByRole('status')).toContainText('✨');
  await page.locator('[data-continue-event="pressure-test-sort"]').click();

  const share = page.locator('[data-share-pressure]');
  await expect(share).toBeVisible();
  await share.locator('[data-push-through-pressure]').press('Enter');
  await expect(share.getByRole('status')).toContainText('💥');
  await share.locator('[data-pause-pressure]').press('Enter');
  await share.locator('[data-pressure-helper="one"]').press('Enter');
  await share.locator('[data-pressure-helper="two"]').press('Enter');
  await share.locator('[data-restart-pressure-together]').click();
  await expect(share.getByRole('status')).toContainText('✨');
  for (const teammate of [communicator,resourceManager]) {
   await expect(teammate).toHaveAttribute('data-emotion','calm');
   await expect(teammate).toHaveAttribute('data-assisted','true');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🤝');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.reload();
  await expect(triage.getByRole('status')).toContainText('✨');
  await expect(triage.locator('[data-pressure-item]')).toHaveCount(0);
  await page.locator('[data-continue-event="pressure-test-sort"]').click();
  await expect(share.getByRole('status')).toContainText('✨');
  await expect(share.locator('[data-pressure-helper]')).toHaveCount(0);
  for (const teammate of [communicator,resourceManager]) {
   await expect(teammate).toHaveAttribute('data-emotion','calm');
   await expect(teammate).toHaveAttribute('data-assisted','true');
  }
 });
}

test('Builder keeps all original Pressure Test sort items and buckets', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/pressure-test');
 await page.locator('[data-skip-opening]').click();
 const copy = messages.leadershipQuest.missions['pressure-test'];
 const group = page.getByRole('group', {name: messages.game.itemsToSort, exact: true});
 for (const item of LQ_PRESSURE_TEST_ITEMS) {
  await expect(group.getByRole('button', {name: copy.problems[item.id], exact: true})).toBeVisible();
 }
 for (const bucketKey of LQ_PRESSURE_TEST_BUCKET_KEYS) {
  await expect(page.getByRole('button', {name: copy.buckets[bucketKey], exact: true})).toBeVisible();
 }
 await expect(page.locator('[data-triage-pressure]')).toHaveCount(0);
 await expect(page.locator('[data-share-pressure]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl']) {
 const localeMessages=JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
 test(`${locale}: Explorer coordinates, trusts and celebrates the final project`, async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(({localProgress,collaborativeProject}) => {
   localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
   localStorage.setItem('moneyquest_accessibility_prefs_v1', JSON.stringify({reducedMotion:true,focusMode:false}));
   localStorage.setItem('moneyquest_collaborative_projects_v1', JSON.stringify(collaborativeProject));
  }, {localProgress: {...createLocalProgressDefault(), ageBand: 'explorer'}, collaborativeProject:explorerProjectBeforeFinal});
  await page.goto(`/${locale}/leadership-quest/missions/final-challenge`);
  await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',exhibitionProjectId);
  const project = page.locator('[data-final-project]');
  const projectStatus = page.locator('[data-explorer-project-status]');
  await expect(project).toBeVisible();
  await expect(projectStatus.getByRole('progressbar')).toHaveAttribute('aria-valuenow','72');
  await expect(project.locator('.answer-label')).toHaveCount(0);
  await expect(page.locator('[data-leadership-player-avatar] video')).toHaveCount(0);
  const teammates = ['organizer','communicator','resourceManager'].map((role) => page.locator(`[data-project-teammate="${role}"]`));
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','focused');
   await expect(teammate).toHaveAttribute('data-difficulty','final-coordination');
   await expect(teammate).toHaveAttribute('data-assisted','false');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🧭');
  }

  await project.locator('[data-final-step="present-it-to-people"]').press('Enter');
  await expect(project.getByRole('status')).toContainText('↻');
  for (const taskId of ['come-up-with-the-idea','keep-everyone-on-track','build-the-thing','present-it-to-people']) {
   await project.locator(`[data-final-step="${taskId}"]`).press('Enter');
  }
  await expect(project.getByRole('status')).toContainText('✨');

  await page.reload();
  await expect(project.getByRole('status')).toContainText('✨');
  await expect(project.locator('[data-final-step]')).toHaveCount(0);
  await page.locator('[data-continue-event="final-challenge-match"]').click();

  const trust = page.locator('[data-final-decision="final-challenge-choice-1"]');
  await expect(trust).toBeVisible();
  await trust.locator('[data-final-choice="double-check-everything-yourself"]').press('Enter');
  await expect(trust.getByRole('status')).toContainText('😣');
  await trust.locator('[data-final-choice="ask-for-a-quick-check-in"]').press('Enter');
  await expect(trust.getByRole('status')).toContainText('✨');
  await expect(projectStatus.getByRole('progressbar')).toHaveAttribute('aria-valuenow','96');

  await page.reload();
  await page.locator('[data-continue-event="final-challenge-match"]').click();
  await expect(trust.getByRole('status')).toContainText('✨');
  await expect(trust.locator('[data-final-choice]')).toHaveCount(0);
  await page.locator('[data-continue-event="final-challenge-choice-1"]').click();

  const celebrate = page.locator('[data-final-decision="final-challenge-choice-2"]');
  await expect(celebrate).toBeVisible();
  await celebrate.locator('[data-final-choice="immediately-plan-the-next-project"]').press('Enter');
  await expect(celebrate.getByRole('status')).toContainText('😴');
  await celebrate.locator('[data-final-choice="celebrate-what-the-team-achieved"]').press('Enter');
  await expect(celebrate.getByRole('status')).toContainText('✨');
  await expect(projectStatus.getByRole('progressbar')).toHaveAttribute('aria-valuenow','100');
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','celebrating');
   await expect(teammate).toHaveAttribute('data-assisted','true');
   await expect(teammate.locator('[data-project-teammate-state]')).toContainText('🤝');
  }
  await expect.poll(() => page.evaluate((projectId) => {
   const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1') ?? '{}');
   const stored=saved.byBand?.explorer?.projects?.[projectId];
   return {progress:stored?.progressPercent,count:stored?.decisions?.length};
  }, exhibitionProjectId)).toEqual({progress:100,count:9});
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await page.reload();
  await page.locator('[data-continue-event="final-challenge-match"]').click();
  await page.locator('[data-continue-event="final-challenge-choice-1"]').click();
  await expect(celebrate.getByRole('status')).toContainText('✨');
  for (const teammate of teammates) {
   await expect(teammate).toHaveAttribute('data-emotion','celebrating');
   await expect(teammate).toHaveAttribute('data-assisted','true');
  }
  await page.locator('[data-continue-event="final-challenge-choice-2"]').click();
  await expect(page.getByRole('button', {name: localeMessages.leadershipQuest.finishMissionButton, exact:true})).toBeVisible();
 });
}

test('Builder keeps the original Final Challenge match and decisions', async ({page}) => {
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'builder'});
 await page.goto('/en/leadership-quest/missions/final-challenge');
 await page.locator('[data-skip-opening]').click();
 await expect(page.getByRole('button', {name: messages.leadershipQuest.missions['final-challenge'].tasks['come-up-with-the-idea'], exact:true})).toBeVisible();
 await expect(page.locator('[data-final-project]')).toHaveCount(0);
 await expect(page.locator('[data-final-decision]')).toHaveCount(0);
 await expect(page.locator('[data-explorer-project-status]')).toHaveCount(0);
});

test('Explorer\'s visual inclusion activity has no accessibility violations and fits a 320px mobile screen', async ({page}) => {
 await page.setViewportSize({width: 320, height: 760});
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
 }, {...createLocalProgressDefault(), ageBand: 'explorer'});
 await page.goto('/en/leadership-quest/missions/everyone-has-an-idea');
 const firstIdea = page.locator('[data-idea-person="nadia"]');
 await expect(firstIdea).toBeVisible();
 expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
 const accessibility = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
 expect(accessibility.violations).toEqual([]);
 await firstIdea.focus();
 await expect(firstIdea).toBeFocused();
});

test('Explorer keeps three collaborative projects independent while moving between mission groups', async ({page}) => {
 await page.setViewportSize({width:320,height:760});
 await page.addInitScript((localProgress) => {
  localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify(localProgress));
  localStorage.setItem('moneyquest_accessibility_prefs_v1',JSON.stringify({reducedMotion:true,focusMode:false}));
 },{...createLocalProgressDefault(),ageBand:'explorer'});

 await page.goto('/en/leadership-quest/missions/meet-your-team');
 await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',gardenProjectId);
 const roles=page.locator('[data-meet-team]');
 for(const taskId of ['come-up-with-ideas','fix-something-broken','talk-to-a-visitor','keep-track-of-the-plan']){
  await roles.locator(`[data-team-role="${taskId}"]`).press('Enter');
 }
 await expect(roles.getByRole('status')).toContainText('✨');
 await expect.poll(()=>page.evaluate((projectId)=>{
  const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1')??'{}');
  const project=saved.byBand?.explorer?.projects?.[projectId];
  return {active:saved.byBand?.explorer?.activeProjectId,progress:project?.progressPercent,emotion:project?.teammates?.organizer?.emotionId};
 },gardenProjectId)).toEqual({active:gardenProjectId,progress:20,emotion:'ready'});

 await page.goto('/en/leadership-quest/missions/big-mistake');
 await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',fairProjectId);
 await expect.poll(()=>page.evaluate(({gardenId,fairId})=>{
  const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1')??'{}').byBand?.explorer;
  return {
   active:saved?.activeProjectId,
   ids:Object.keys(saved?.projects??{}).sort(),
   gardenProgress:saved?.projects?.[gardenId]?.progressPercent,
   gardenEmotion:saved?.projects?.[gardenId]?.teammates?.organizer?.emotionId,
   fairProgress:saved?.projects?.[fairId]?.progressPercent,
  };
 },{gardenId:gardenProjectId,fairId:fairProjectId})).toEqual({
  active:fairProjectId,
  ids:[fairProjectId,gardenProjectId].sort(),
  gardenProgress:20,
  gardenEmotion:'ready',
  fairProgress:0,
 });

 await page.goto('/en/leadership-quest/missions/motivation-problem');
 await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',exhibitionProjectId);
 await expect.poll(()=>page.evaluate(({gardenId,fairId,exhibitionId})=>{
  const saved=JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1')??'{}').byBand?.explorer;
  return {
   active:saved?.activeProjectId,
   ids:Object.keys(saved?.projects??{}).sort(),
   gardenProgress:saved?.projects?.[gardenId]?.progressPercent,
   fairProgress:saved?.projects?.[fairId]?.progressPercent,
   exhibitionProgress:saved?.projects?.[exhibitionId]?.progressPercent,
  };
 },{gardenId:gardenProjectId,fairId:fairProjectId,exhibitionId:exhibitionProjectId})).toEqual({
  active:exhibitionProjectId,
  ids:[exhibitionProjectId,fairProjectId,gardenProjectId].sort(),
  gardenProgress:20,
  fairProgress:0,
  exhibitionProgress:0,
 });

 await page.goto('/en/leadership-quest/missions/meet-your-team');
 await expect(page.locator('[data-explorer-project-status]')).toHaveAttribute('data-project-id',gardenProjectId);
 await expect(page.locator('[data-project-teammate="organizer"]')).toHaveAttribute('data-emotion','ready');
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_collaborative_projects_v1')??'{}').byBand?.explorer?.activeProjectId)).toBe(gardenProjectId);
});
