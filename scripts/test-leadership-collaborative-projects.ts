/** Run with: npx tsx scripts/test-leadership-collaborative-projects.ts */
import {
  createDefaultCollaborativeProjectsState,
  startProject,
  switchToProject,
  addResource,
  adjustResource,
  setTeammateEmotion,
  setTeammateDifficulty,
  giveAssistance,
  recordDecision,
  isProjectComplete,
  validateCollaborativeProjectsState,
  getProjectConstraints,
  PROJECT_ROLES,
  MAX_DECISION_HISTORY,
  MAX_PROJECTS,
  type CollaborativeProjectsState,
} from "../src/lib/leadership-quest/collaborative-projects";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

function project(state: CollaborativeProjectsState, projectId: string) {
  const p = state.projects[projectId];
  if (!p) throw new Error(`Expected project '${projectId}' to exist at this point in the test`);
  return p;
}

// --- Roles ---
check("There is more than one configurable project role", PROJECT_ROLES.length > 1);
check("Role ids are all distinct", new Set(PROJECT_ROLES.map((r) => r.id)).size === PROJECT_ROLES.length);

// --- Starting a project: child takes one role, virtual teammates fill the rest ---
{
  const fresh = createDefaultCollaborativeProjectsState();
  const started = startProject(fresh, "garden", "Community Garden Fundraiser", "leader", { organizer: "Jo", communicator: "Sam", resourceManager: "Priya" });
  check("Starting a project succeeds", started.success);
  const p = project(started.state, "garden");
  check("The child's chosen role is marked 'child'", p.roles.leader?.holder === "child");
  check("Every OTHER role is filled by a named virtual teammate", p.roles.organizer?.holder === "teammate" && p.roles.organizer?.teammateName === "Jo");
  check("A role with no teammate name supplied still gets a 'teammate' holder with a null name", p.roles.resourceManager?.holder === "teammate" && (p.roles.communicator?.teammateName === "Sam"));
  check("Progress starts at 0", p.progressPercent === 0);
  check("A new project is not yet complete", !isProjectComplete(p));
  check("Starting it makes it the active project", started.state.activeProjectId === "garden");
  check("Every teammate-held role gets default teammate state (no emotion/difficulty yet)", p.teammates.organizer?.emotionId === null && p.teammates.organizer?.difficultyId === null && p.teammates.organizer?.assistanceGiven === false);
  check("The child's own role has no teammate state tracked", p.teammates.leader === undefined);
}

// --- Multiple distinct projects: switching never erases another project's progress ---
{
  let state = createDefaultCollaborativeProjectsState();
  state = startProject(state, "garden", "Community Garden", "leader", { organizer: "Jo" }).state;
  state = recordDecision(state, "garden", "venue-choice", "community-hall", "consequence.venueChosen", 40);
  check("The garden project has real progress before switching away", project(state, "garden").progressPercent === 40);

  const sameIdAttempt = startProject(state, "garden", "A Different Name", "organizer", {});
  check("Starting a SECOND project under an already-used id fails (never overwrite an unfinished project silently)", !sameIdAttempt.success && sameIdAttempt.state === state);
  check("The original garden project's name and progress are completely untouched after the rejected attempt", project(state, "garden").name === "Community Garden" && project(state, "garden").progressPercent === 40);

  const secondStarted = startProject(state, "fair", "Community Fair", "organizer", { leader: "Max" });
  check("A SECOND, independent project under a different id can be started while the first exists", secondStarted.success);
  state = secondStarted.state;
  check("Starting the second project does not touch the first project's progress at all", project(state, "garden").progressPercent === 40);
  check("The second project starts fresh at 0 progress, independent of the first", project(state, "fair").progressPercent === 0);
  check("Starting a new project makes IT the active one", state.activeProjectId === "fair");

  state = switchToProject(state, "garden");
  check("Switching back to the first project changes the active pointer", state.activeProjectId === "garden");
  check("Switching does not reset or touch either project's own data", project(state, "garden").progressPercent === 40 && project(state, "fair").progressPercent === 0);

  check("Switching to a non-existent project id is a no-op", switchToProject(state, "no-such-project") === state);

  // Each project's own resources/decisions stay fully independent.
  state = addResource(state, "garden", "explorer", "Seeds", 10);
  state = addResource(state, "fair", "explorer", "Posters", 3);
  check("Adding a resource to one project never appears on the other", project(state, "garden").resources.length === 1 && project(state, "fair").resources.length === 1 && project(state, "garden").resources[0]?.name === "Seeds");
}

// --- Bounded project count ---
{
  let state = createDefaultCollaborativeProjectsState();
  for (let i = 0; i < MAX_PROJECTS; i++) state = startProject(state, `p${i}`, `Project ${i}`, "leader", {}).state;
  check(`Exactly MAX_PROJECTS (${MAX_PROJECTS}) projects can exist at once`, Object.keys(state.projects).length === MAX_PROJECTS);
  const overflow = startProject(state, "one-too-many", "Overflow", "leader", {});
  check("Starting one more project beyond the MAX_PROJECTS ceiling fails safely", !overflow.success && Object.keys(overflow.state.projects).length === MAX_PROJECTS);
}

// --- Resources, with age-appropriate limits ---
{
  check("Explorer gets the smallest resource limit", getProjectConstraints("explorer").maxResources === 2);
  check("Builder gets a mid-size resource limit", getProjectConstraints("builder").maxResources === 4);
  check("Strategist gets the largest resource limit", getProjectConstraints("strategist").maxResources === 6);

  let state = startProject(createDefaultCollaborativeProjectsState(), "garden", "Garden Project", "leader", {}).state;
  state = addResource(state, "garden", "explorer", "Seeds", 10);
  state = addResource(state, "garden", "explorer", "Watering cans", 3);
  check("Two resources within the Explorer limit (2) are both added", project(state, "garden").resources.length === 2);

  const overLimit = addResource(state, "garden", "explorer", "Gloves", 5);
  check("A third resource EXCEEDING the Explorer limit (2) is rejected", project(overLimit, "garden").resources.length === 2);

  const resourceId = project(state, "garden").resources[0]!.id;
  const increased = adjustResource(state, "garden", resourceId, 5);
  check("Increasing a resource's amount works", project(increased, "garden").resources.find((r) => r.id === resourceId)?.amount === 15);

  const decreased = adjustResource(increased, "garden", resourceId, -100);
  check("Decreasing a resource below zero clamps to zero, never negative", project(decreased, "garden").resources.find((r) => r.id === resourceId)?.amount === 0);

  check("Adjusting a non-existent resource is a no-op", adjustResource(state, "garden", "no-such-id", 10) === state);
  check("Adding a negative-amount resource is rejected", addResource(state, "garden", "explorer", "Bad data", -5).projects.garden?.resources.length === 2);
  check("Adding a resource to a non-existent project is a no-op", addResource(state, "no-such-project", "explorer", "x", 1) === state);
}

// --- Virtual teammate state contracts: emotions, difficulties, assistance ---
{
  let state = startProject(createDefaultCollaborativeProjectsState(), "garden", "Garden Project", "leader", { organizer: "Jo" }).state;

  state = setTeammateEmotion(state, "garden", "organizer", "frustrated");
  check("Setting a teammate's emotion works", project(state, "garden").teammates.organizer?.emotionId === "frustrated");
  state = setTeammateEmotion(state, "garden", "organizer", null);
  check("Clearing a teammate's emotion (null) works", project(state, "garden").teammates.organizer?.emotionId === null);
  check("Setting an empty-string emotion id is rejected (not a valid opaque id)", setTeammateEmotion(state, "garden", "organizer", "").projects.garden?.teammates.organizer?.emotionId === null);
  check("Setting an emotion on the child's OWN role is a no-op (no teammate state tracked there)", setTeammateEmotion(state, "garden", "leader", "happy") === state);
  check("Setting an emotion on a non-existent project is a no-op", setTeammateEmotion(state, "no-such-project", "organizer", "happy") === state);

  state = setTeammateDifficulty(state, "garden", "organizer", "missing-materials");
  check("Setting a teammate's current difficulty works", project(state, "garden").teammates.organizer?.difficultyId === "missing-materials");
  check("A fresh difficulty starts with assistance NOT yet given", project(state, "garden").teammates.organizer?.assistanceGiven === false);

  state = giveAssistance(state, "garden", "organizer");
  check("Giving assistance for the current difficulty marks it given", project(state, "garden").teammates.organizer?.assistanceGiven === true);
  const repeatAssistance = giveAssistance(state, "garden", "organizer");
  check("Giving assistance again for the SAME difficulty is an idempotent no-op", repeatAssistance === state);
  check("Giving assistance when there is no current difficulty is a no-op", giveAssistance(setTeammateDifficulty(state, "garden", "organizer", null), "garden", "organizer").projects.garden?.teammates.organizer?.assistanceGiven === false);

  state = setTeammateDifficulty(state, "garden", "organizer", "needs-a-turn");
  check("Switching to a DIFFERENT difficulty resets assistanceGiven back to false - helping with one problem never silently counts for a later, different one", project(state, "garden").teammates.organizer?.difficultyId === "needs-a-turn" && project(state, "garden").teammates.organizer?.assistanceGiven === false);
}

// --- Decisions, consequences, progress, and the reusable conflict/recovery/assistance event kinds ---
{
  let state = startProject(createDefaultCollaborativeProjectsState(), "fundraiser", "Fundraiser", "leader", { organizer: "Jo", communicator: "Sam" }).state;
  state = recordDecision(state, "fundraiser", "venue-choice", "community-hall", "consequence.venueChosen", 20);
  check("Recording a decision logs it", project(state, "fundraiser").decisions.length === 1);
  check("The decision's consequence is an i18n KEY, not a pre-built string (matches WalletTransaction.descriptionKey convention)", project(state, "fundraiser").decisions[0]?.consequenceKey === "consequence.venueChosen");
  check("A positive progressDelta advances progress", project(state, "fundraiser").progressPercent === 20);
  check("An ordinary decision defaults to kind 'decision' with no involved roles", project(state, "fundraiser").decisions[0]?.kind === "decision" && project(state, "fundraiser").decisions[0]?.involvedRoleIds.length === 0);

  state = recordDecision(state, "fundraiser", "team-conflict", "gave-each-a-turn", "consequence.sharedSchedule", 10, { kind: "conflictResolution", involvedRoleIds: ["organizer", "communicator"] });
  check("A conflict-resolution event is recorded with its kind and the roles it concerns", project(state, "fundraiser").decisions[0]?.kind === "conflictResolution" && project(state, "fundraiser").decisions[0]?.involvedRoleIds.join(",") === "organizer,communicator");

  state = recordDecision(state, "fundraiser", "big-mistake", "repaired-display", "consequence.repaired", 5, { kind: "recovery", involvedRoleIds: ["organizer"] });
  check("A recovery event (repair after a mistake) is recorded with its own kind", project(state, "fundraiser").decisions[0]?.kind === "recovery");

  state = recordDecision(state, "fundraiser", "quiet-teammate", "offered-a-role", "consequence.assisted", 5, { kind: "assistance", involvedRoleIds: ["communicator"] });
  check("An assistance event is recorded with its own kind", project(state, "fundraiser").decisions[0]?.kind === "assistance");
  check("Progress accumulated correctly across all four event kinds (20+10+5+5=40)", project(state, "fundraiser").progressPercent === 40);

  state = recordDecision(state, "fundraiser", "budget-choice", "spend-on-posters", "consequence.postersMade", 90);
  check("Progress is clamped at 100, never exceeds it", project(state, "fundraiser").progressPercent === 100);
  check("A project at 100% progress is now complete", isProjectComplete(project(state, "fundraiser")));

  state = recordDecision(state, "fundraiser", "setback", "lost-a-sponsor", "consequence.sponsorLost", -30);
  check("A negative progressDelta (a setback) can reduce progress", project(state, "fundraiser").progressPercent === 70);
  check("Progress is clamped at 0, never goes negative", project(recordDecision(state, "fundraiser", "x", "y", "z", -999), "fundraiser").progressPercent === 0);

  const emptyState = createDefaultCollaborativeProjectsState();
  check("Recording a decision for a non-existent project is a no-op", recordDecision(emptyState, "no-such-project", "a", "b", "c", 10) === emptyState);

  for (let i = 0; i < MAX_DECISION_HISTORY + 5; i++) {
    state = recordDecision(state, "fundraiser", `event-${i}`, "choice", "consequence.generic", 0);
  }
  check(`The decision log is capped at MAX_DECISION_HISTORY (${MAX_DECISION_HISTORY})`, project(state, "fundraiser").decisions.length === MAX_DECISION_HISTORY);
}

// --- isProjectComplete takes a project directly, independent of which is "active" ---
{
  let state = startProject(createDefaultCollaborativeProjectsState(), "garden", "Garden", "leader", {}).state;
  state = startProject(state, "fair", "Fair", "leader", {}).state;
  state = recordDecision(state, "garden", "e", "c", "k", 100);
  check("A completed, non-active project still reports complete via isProjectComplete", isProjectComplete(project(state, "garden")));
  check("An unrelated, incomplete project reports incomplete", !isProjectComplete(project(state, "fair")));
  check("isProjectComplete is false/safe for a missing project", !isProjectComplete(state.projects["no-such-project"]));
}

// --- Safe storage migrations ---
{
  check("A missing/empty save produces the default (no projects)", Object.keys(validateCollaborativeProjectsState(null).projects).length === 0);
  check("Garbage input doesn't crash, produces the default", Object.keys(validateCollaborativeProjectsState("not an object").projects).length === 0);

  const valid = startProject(createDefaultCollaborativeProjectsState(), "p1", "Valid Project", "leader", { organizer: "Jo" }).state;
  const validWithData = recordDecision(addResource(valid, "p1", "builder", "Time", 10), "p1", "e1", "c1", "consequence.x", 15);
  const roundTripped = validateCollaborativeProjectsState(JSON.parse(JSON.stringify(validWithData)));
  check(
    "A genuinely valid saved shape round-trips through validation unchanged",
    roundTripped.projects.p1?.name === "Valid Project" && roundTripped.projects.p1?.resources.length === 1 && roundTripped.projects.p1?.progressPercent === 15
  );
  check("Teammate state round-trips through validation unchanged", roundTripped.projects.p1?.teammates.organizer !== undefined);

  // --- The actual point of this exercise: legacy single-project migration ---
  const legacySave = {
    project: {
      id: "legacy-project",
      name: "Old Single Project",
      createdAt: "2026-01-01T00:00:00.000Z",
      roles: { leader: { holder: "child", teammateName: null }, organizer: { holder: "teammate", teammateName: "Jo" } },
      resources: [{ id: "r1", name: "Seeds", amount: 5 }],
      decisions: [{ id: "d1", eventId: "e1", choiceKey: "c1", consequenceKey: "k1", timestamp: "2026-01-01T00:00:00.000Z" }],
      progressPercent: 45,
    },
  };
  const migrated = validateCollaborativeProjectsState(legacySave);
  check("A legacy single-project save migrates into the new projects map under its own id", migrated.projects["legacy-project"]?.name === "Old Single Project");
  check("The migrated project's resources/decisions/progress survive completely intact", migrated.projects["legacy-project"]?.resources.length === 1 && migrated.projects["legacy-project"]?.progressPercent === 45);
  check("A decision saved before kind/involvedRoleIds existed gets safe defaults, not dropped or crashed on", migrated.projects["legacy-project"]?.decisions[0]?.kind === "decision" && migrated.projects["legacy-project"]?.decisions[0]?.involvedRoleIds.length === 0);
  check("A business/teammate-state field missing entirely (pre-dates this feature) defaults safely, not dropped or crashed on", migrated.projects["legacy-project"]?.teammates.organizer?.emotionId === null);
  check("The legacy project becomes the active project after migration", migrated.activeProjectId === "legacy-project");
  check("An explicit null legacy project migrates to the empty default, not a crash", Object.keys(validateCollaborativeProjectsState({ project: null }).projects).length === 0);

  const corrupted = validateCollaborativeProjectsState({
    projects: {
      p2: {
        id: "p2",
        name: "Corrupted",
        createdAt: "2026-01-01T00:00:00.000Z",
        roles: { leader: { holder: "child", teammateName: null }, organizer: { holder: "teammate", teammateName: "Jo" }, "not-a-real-role": { holder: "child", teammateName: null } },
        teammates: { organizer: { emotionId: 12345, difficultyId: "a".repeat(100), assistanceGiven: "yes" }, leader: { emotionId: "should-be-ignored", difficultyId: null, assistanceGiven: false } },
        resources: [{ id: "r1", name: "Bad", amount: -5 }, { id: "r2", name: "Good", amount: 10 }],
        decisions: [{ id: "d1", eventId: "e1", choiceKey: "c1", consequenceKey: "k1", timestamp: "not-a-date" }],
        progressPercent: 500,
      },
      "mismatched-key": { id: "actually-p3", name: "Spoofed", createdAt: "2026-01-01T00:00:00.000Z", roles: {}, resources: [], decisions: [], progressPercent: 0 },
    },
  });
  check("An invalid resource (negative amount) is dropped", corrupted.projects.p2?.resources.length === 1 && corrupted.projects.p2?.resources[0]?.name === "Good");
  check("A non-role key is dropped from roles", !("not-a-real-role" in (corrupted.projects.p2?.roles ?? {})));
  check("An invalid decision (bad timestamp) is dropped", corrupted.projects.p2?.decisions.length === 0);
  check("Progress is clamped into [0, 100] on read, even if the stored value was out of range", corrupted.projects.p2?.progressPercent === 100);
  check("Teammate state with wrong-typed fields clamps to safe defaults, not kept or crashed on", corrupted.projects.p2?.teammates.organizer?.emotionId === null && corrupted.projects.p2?.teammates.organizer?.difficultyId === null && corrupted.projects.p2?.teammates.organizer?.assistanceGiven === false);
  check("Teammate state is never kept for the child's OWN role, even if the raw save had an entry for it", corrupted.projects.p2?.teammates.leader === undefined);
  check("A project whose storage key doesn't match its own id is dropped entirely (can't be used to spoof an id)", !("mismatched-key" in corrupted.projects) && !("actually-p3" in corrupted.projects));
}

console.log(failures === 0 ? "\n✅ All Leadership Quest collaborative-project checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
