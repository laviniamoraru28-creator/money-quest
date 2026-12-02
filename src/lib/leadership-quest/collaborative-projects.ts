import type { AgeBand } from "@/types/database.types";

/**
 * Shared persistence foundation for the brief's "collaborative
 * Leadership projects" — DELIBERATELY SEPARATE from
 * LeadershipQuestState (state.ts), which already powers the shipped
 * 12-mission Team State curriculum. This is new, parallel
 * infrastructure for persistent PROJECTS a child works on alongside
 * virtual teammates, not a replacement for the existing missions.
 *
 * "Collaborative" here means simulated collaboration with virtual
 * teammates, not real-time multiplayer with other real children: this
 * product has no accounts, no backend, and no websocket/shared-session
 * infrastructure anywhere (confirmed in TECHNICAL-CONTRACTS.md §7's own
 * audit), and the owner's instructions explicitly rule out paid
 * infrastructure for this pass. A child picks a role; the OTHER roles
 * are filled by named virtual teammates, the same "team" concept
 * `LQTeamState` already uses for trust/morale/progress/energy — this
 * module just makes that collaboration a persisted, resumable set of
 * PROJECTS rather than a single mission's in-memory state.
 *
 * Multiple distinct projects, each independently preserved: unlike the
 * single-slot foundation this module started as, every project is
 * stored under its own caller-supplied `projectId` (a stable slug,
 * never invented here), and starting or switching to one project never
 * touches another's roles/resources/decisions/progress. This is the
 * SAME "one map, one stable id per slot, never silently dropped"
 * pattern as `entrepreneur-quest/businesses.ts`'s per-category
 * businesses — the difference is simply that there, the owner had
 * already approved five fixed category ids; here,
 * EXPLORER-LEADERSHIP-PROJECTS.md's own project groupings are
 * explicitly "proposals, not additional owner decisions", so this
 * module makes no assumption about which or how many project ids
 * exist, or their names — that remains ChatGPT's/Work's scenario
 * design to finalize, exactly like role ids and resource names below.
 *
 * Role ids and resource names are deliberately DATA, not hardcoded
 * scenario content — ChatGPT defines the actual educational project
 * scenarios (what "organise a fundraiser" vs. "run a community garden"
 * look like); this file only provides the structure, the persistence,
 * and the decision/consequence/progress bookkeeping.
 */
export const PROJECT_ROLES = [
  { id: "leader", labelKey: "leadershipQuest.projects.roles.leader" },
  { id: "organizer", labelKey: "leadershipQuest.projects.roles.organizer" },
  { id: "communicator", labelKey: "leadershipQuest.projects.roles.communicator" },
  { id: "resourceManager", labelKey: "leadershipQuest.projects.roles.resourceManager" },
] as const;

export type ProjectRoleId = (typeof PROJECT_ROLES)[number]["id"];
const PROJECT_ROLE_IDS = PROJECT_ROLES.map((r) => r.id);

function isProjectRoleId(value: unknown): value is ProjectRoleId {
  return typeof value === "string" && (PROJECT_ROLE_IDS as string[]).includes(value);
}

/** Who holds a role: the child themself, or a named virtual teammate
 * (simulated collaboration - see the file-level comment on why this
 * isn't real multiplayer). */
export interface ProjectRoleAssignment {
  roleId: ProjectRoleId;
  holder: "child" | "teammate";
  teammateName: string | null;
}

const MAX_ID_LENGTH = 64;
function isValidOpaqueId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_ID_LENGTH;
}

/**
 * Reusable state contract for one virtual teammate's current scene
 * state — Work renders the animation/face/posture this implies,
 * ChatGPT defines the actual catalogue of emotion/difficulty ids;
 * this module only stores which opaque id currently applies and
 * never interprets it, same convention as
 * `BusinessVisualCustomization` in businesses.ts. Exists only for
 * roles held by a teammate — the child's own role has no tracked
 * "emotion" here (that's the child's own real feelings, not a
 * simulated display state).
 */
export interface TeammateState {
  /** Opaque id Work/ChatGPT define (e.g. a "frustrated" or "proud"
   * catalogue entry) — null means no specific emotion is currently
   * signalled for this teammate. */
  emotionId: string | null;
  /** Opaque id for the obstacle this teammate currently faces in the
   * active scene (e.g. "missing-materials", "needs-a-turn") — null
   * means this teammate has no current difficulty. */
  difficultyId: string | null;
  /** Whether the child has already given assistance for the CURRENT
   * `difficultyId`. Sweeping `setTeammateDifficulty` to a different
   * (or null) difficulty always resets this to false, so helping with
   * one problem can never be silently counted as having helped with a
   * later, unrelated one. */
  assistanceGiven: boolean;
}

export function createDefaultTeammateState(): TeammateState {
  return { emotionId: null, difficultyId: null, assistanceGiven: false };
}

/** A named resource pool, deliberately generic (amount only, no unit
 * baked in) so ChatGPT's scenario design decides whether a resource is
 * "time," "materials," "budget," or "morale" for a given project —
 * mirrors `LQTeamState`'s own existing stat-pool shape (trust, morale,
 * progress, energy), just made plural and project-scoped instead of
 * one fixed set of four. */
export interface ProjectResource {
  id: string;
  name: string;
  amount: number;
}

/** A bounded, most-recent-first decision/event log — same "recent
 * window, not full history" convention as
 * `WalletTransaction`/`BusinessSale` elsewhere in this codebase.
 * `consequenceKey` is an i18n key, never a pre-built string, matching
 * every other description-key field in this app (see
 * `WalletTransaction.descriptionKey`). */
export const MAX_DECISION_HISTORY = 20;

/** What KIND of team moment a logged event represents — all four use
 * the identical shape (an eventId, a choice, a consequence, a bounded
 * progress nudge) because EXPLORER-LEADERSHIP-PROJECTS.md's own
 * conflict/recovery/assistance beats ARE ordinary decisions with a
 * specific narrative flavour, not a structurally different kind of
 * record; one typed, reusable log covers "support, conflict
 * resolution and recovery" contracts without inventing three near-
 * duplicate storage shapes Work would have to learn separately.
 * Defaults to "decision" so every existing call site (and every
 * already-persisted save) keeps working unchanged. */
export type ProjectEventKind = "decision" | "conflictResolution" | "recovery" | "assistance";
const PROJECT_EVENT_KINDS: readonly ProjectEventKind[] = ["decision", "conflictResolution", "recovery", "assistance"];
function isProjectEventKind(value: unknown): value is ProjectEventKind {
  return typeof value === "string" && (PROJECT_EVENT_KINDS as string[]).includes(value);
}

export interface ProjectDecision {
  id: string;
  eventId: string;
  choiceKey: string;
  consequenceKey: string;
  timestamp: string;
  kind: ProjectEventKind;
  /** Which role(s) this event concerns - e.g. the two teammates in a
   * "team-conflict" moment, or the one teammate who was helped or
   * whose mistake was recovered from. Empty for an ordinary decision
   * with no specific teammate attached. */
  involvedRoleIds: ProjectRoleId[];
}

export interface CollaborativeProject {
  id: string;
  name: string;
  createdAt: string;
  roles: Partial<Record<ProjectRoleId, ProjectRoleAssignment>>;
  /** Current scene state for every TEAMMATE-held role - see
   * `TeammateState`. Never has an entry for the child's own role. */
  teammates: Partial<Record<ProjectRoleId, TeammateState>>;
  resources: ProjectResource[];
  /** Most-recent-first, capped at MAX_DECISION_HISTORY. */
  decisions: ProjectDecision[];
  /** 0-100. The only progression figure for a project - deliberately
   * simpler than Explorer businesses' revenue-threshold levels, since
   * a collaborative project's "growth" is its own completion, not an
   * open-ended business to keep scaling. */
  progressPercent: number;
}

/** Generous but bounded, like every other collection in this codebase
 * (MAX_SALES_HISTORY, MAX_DECORATIONS, MAX_RECENT_ACTION_IDS) - well
 * past EXPLORER-LEADERSHIP-PROJECTS.md's own proposed three sequential
 * projects, with headroom for that proposal to grow, but still a hard
 * ceiling against unbounded localStorage growth. */
export const MAX_PROJECTS = 10;

export interface CollaborativeProjectsState {
  /** Every project the child has ever started, keyed by its own
   * stable `projectId` (a caller-supplied slug - this module invents
   * neither the id nor how many projects exist). Starting a new
   * project or switching `activeProjectId` NEVER removes or resets
   * another entry - that is the whole point of this shape over the
   * single `project | null` foundation it replaces. */
  projects: Record<string, CollaborativeProject>;
  /** Which project the UI should show by default on load - a pure
   * convenience pointer. Every mutating function below takes its OWN
   * explicit `projectId` argument and never relies on this field, so
   * a stale or missing `activeProjectId` can never cause a write to
   * land on the wrong project. */
  activeProjectId: string | null;
}

export function createDefaultCollaborativeProjectsState(): CollaborativeProjectsState {
  return { projects: {}, activeProjectId: null };
}

/** Age-appropriate constraints - numeric guardrails only, no content.
 * Explorer gets fewer simultaneous resources to track; Strategist gets
 * the full range, mirroring Explorer businesses' own
 * getBusinessConstraints(). */
export function getProjectConstraints(band: AgeBand): { maxResources: number } {
  if (band === "explorer") return { maxResources: 2 };
  if (band === "builder") return { maxResources: 4 };
  return { maxResources: 6 };
}

export interface StartProjectResult {
  state: CollaborativeProjectsState;
  success: boolean;
}

/**
 * Starting a project assigns the child to exactly one role and fills
 * every OTHER role with a named virtual teammate, then adds it to
 * `projects` under `projectId` and makes it the active one. Fails
 * safely (no-op) if `projectId` is already in use — "never overwrite
 * an unfinished project silently" per EXPLORER-LEADERSHIP-PROJECTS.md
 * — or if the bounded MAX_PROJECTS ceiling is already reached. Every
 * OTHER existing project is left completely untouched either way.
 */
export function startProject(
  state: CollaborativeProjectsState,
  projectId: string,
  name: string,
  childRoleId: ProjectRoleId,
  teammateNames: Partial<Record<ProjectRoleId, string>>,
  now: Date = new Date()
): StartProjectResult {
  if (!projectId || state.projects[projectId]) return { state, success: false };
  if (Object.keys(state.projects).length >= MAX_PROJECTS) return { state, success: false };
  const roles: Partial<Record<ProjectRoleId, ProjectRoleAssignment>> = {};
  const teammates: Partial<Record<ProjectRoleId, TeammateState>> = {};
  for (const role of PROJECT_ROLES) {
    if (role.id === childRoleId) {
      roles[role.id] = { roleId: role.id, holder: "child", teammateName: null };
    } else {
      roles[role.id] = { roleId: role.id, holder: "teammate", teammateName: teammateNames[role.id] ?? null };
      teammates[role.id] = createDefaultTeammateState();
    }
  }
  const project: CollaborativeProject = {
    id: projectId,
    name,
    createdAt: now.toISOString(),
    roles,
    teammates,
    resources: [],
    decisions: [],
    progressPercent: 0,
  };
  return { state: { projects: { ...state.projects, [projectId]: project }, activeProjectId: projectId }, success: true };
}

/** Changes which project is "active" (the UI-convenience pointer) -
 * fails safely if `projectId` doesn't exist yet. Never mutates any
 * project's own data, so switching can never lose progress. */
export function switchToProject(state: CollaborativeProjectsState, projectId: string): CollaborativeProjectsState {
  if (!state.projects[projectId]) return state;
  return { ...state, activeProjectId: projectId };
}

function updateProject(state: CollaborativeProjectsState, projectId: string, updater: (project: CollaborativeProject) => CollaborativeProject): CollaborativeProjectsState {
  const project = state.projects[projectId];
  if (!project) return state;
  return { ...state, projects: { ...state.projects, [projectId]: updater(project) } };
}

export function addResource(state: CollaborativeProjectsState, projectId: string, band: AgeBand, name: string, amount: number): CollaborativeProjectsState {
  const project = state.projects[projectId];
  if (!project || amount < 0) return state;
  if (project.resources.length >= getProjectConstraints(band).maxResources) return state;
  const resource: ProjectResource = { id: `res-${Date.now()}-${Math.round(Math.random() * 1000)}`, name, amount };
  return updateProject(state, projectId, (p) => ({ ...p, resources: [...p.resources, resource] }));
}

export function adjustResource(state: CollaborativeProjectsState, projectId: string, resourceId: string, deltaAmount: number): CollaborativeProjectsState {
  const project = state.projects[projectId];
  const resource = project?.resources.find((r) => r.id === resourceId);
  if (!project || !resource) return state;
  const nextAmount = Math.max(0, resource.amount + deltaAmount);
  return updateProject(state, projectId, (p) => ({ ...p, resources: p.resources.map((r) => (r.id === resourceId ? { ...r, amount: nextAmount } : r)) }));
}

/** Sets (or clears, with `null`) a teammate's current displayed
 * emotion - no-op for the child's own role or a role with no
 * teammate. See `TeammateState`. */
export function setTeammateEmotion(state: CollaborativeProjectsState, projectId: string, roleId: ProjectRoleId, emotionId: string | null): CollaborativeProjectsState {
  const project = state.projects[projectId];
  if (!project || !project.teammates[roleId]) return state;
  if (emotionId !== null && !isValidOpaqueId(emotionId)) return state;
  return updateProject(state, projectId, (p) => ({ ...p, teammates: { ...p.teammates, [roleId]: { ...p.teammates[roleId]!, emotionId } } }));
}

/** Sets (or clears, with `null`) the obstacle a teammate currently
 * faces. Changing to a DIFFERENT difficulty (including clearing to
 * null) always resets `assistanceGiven` back to false - see
 * `TeammateState`'s own doc comment for why. */
export function setTeammateDifficulty(state: CollaborativeProjectsState, projectId: string, roleId: ProjectRoleId, difficultyId: string | null): CollaborativeProjectsState {
  const project = state.projects[projectId];
  const current = project?.teammates[roleId];
  if (!project || !current) return state;
  if (difficultyId !== null && !isValidOpaqueId(difficultyId)) return state;
  if (current.difficultyId === difficultyId) return state;
  return updateProject(state, projectId, (p) => ({ ...p, teammates: { ...p.teammates, [roleId]: { emotionId: p.teammates[roleId]!.emotionId, difficultyId, assistanceGiven: false } } }));
}

/** Records that the child has given assistance for a teammate's
 * CURRENT difficulty - a no-op if that teammate has no active
 * difficulty right now (there is nothing to assist with) or has
 * already been marked assisted for it (idempotent, like
 * `awardBadge()`). */
export function giveAssistance(state: CollaborativeProjectsState, projectId: string, roleId: ProjectRoleId): CollaborativeProjectsState {
  const project = state.projects[projectId];
  const current = project?.teammates[roleId];
  if (!project || !current || current.difficultyId === null || current.assistanceGiven) return state;
  return updateProject(state, projectId, (p) => ({ ...p, teammates: { ...p.teammates, [roleId]: { ...p.teammates[roleId]!, assistanceGiven: true } } }));
}

/**
 * Records a decision/event and its consequence, and advances progress
 * by `progressDelta` (clamped to [0, 100]) - the SAME division of
 * labour as `recordSale()`/`buyMaterials()` in businesses.ts: this
 * function only records an outcome a scenario has already decided, it
 * never decides which consequence follows which choice. That decision
 * logic is ChatGPT's educational-scenario design to build on top of
 * this. `options.kind`/`options.involvedRoleIds` give the same log a
 * reusable way to represent "team-conflict", "big-mistake" recovery,
 * and assistance moments without separate storage - see
 * `ProjectEventKind`'s own doc comment.
 */
export function recordDecision(
  state: CollaborativeProjectsState,
  projectId: string,
  eventId: string,
  choiceKey: string,
  consequenceKey: string,
  progressDelta: number,
  options: { kind?: ProjectEventKind; involvedRoleIds?: ProjectRoleId[]; now?: Date } = {}
): CollaborativeProjectsState {
  const project = state.projects[projectId];
  if (!project) return state;
  const now = options.now ?? new Date();
  const decision: ProjectDecision = {
    id: `dec-${now.getTime()}-${Math.round(Math.random() * 1000)}`,
    eventId,
    choiceKey,
    consequenceKey,
    timestamp: now.toISOString(),
    kind: options.kind ?? "decision",
    involvedRoleIds: options.involvedRoleIds ?? [],
  };
  return updateProject(state, projectId, (p) => ({
    ...p,
    decisions: [decision, ...p.decisions].slice(0, MAX_DECISION_HISTORY),
    progressPercent: Math.max(0, Math.min(100, p.progressPercent + progressDelta)),
  }));
}

export function isProjectComplete(project: CollaborativeProject | null | undefined): boolean {
  return !!project && project.progressPercent >= 100;
}

/**
 * Defensive validation for a parsed `localStorage` value - same
 * per-field clamp-or-default convention as
 * `local-progress/use-local-progress.ts`'s `readFromStorage()` and
 * `entrepreneur-quest/businesses.ts`'s `validateBusinessesState()`.
 *
 * Also the safe migration path from the earlier "one active project"
 * foundation shape (`{ project: CollaborativeProject | null }`): a
 * save in that old shape is lifted into a single `projects` entry
 * (keyed by the project's own `id`, so it never collides with a
 * project the child starts next) and set active, preserving every
 * field it already had - no child's in-progress project is ever
 * dropped by this upgrade.
 */
export function validateCollaborativeProjectsState(raw: unknown): CollaborativeProjectsState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createDefaultCollaborativeProjectsState();
  const value = raw as Record<string, unknown>;

  // Legacy single-project shape - migrate it into the new map, under
  // its own id, rather than losing it on this upgrade.
  if ("project" in value && !("projects" in value)) {
    if (value.project === null) return createDefaultCollaborativeProjectsState();
    const migratedProject = validateOneProject(value.project);
    if (!migratedProject) return createDefaultCollaborativeProjectsState();
    return { projects: { [migratedProject.id]: migratedProject }, activeProjectId: migratedProject.id };
  }

  const rawProjects = value.projects;
  const projects: Record<string, CollaborativeProject> = {};
  if (rawProjects && typeof rawProjects === "object" && !Array.isArray(rawProjects)) {
    for (const [projectId, rawProject] of Object.entries(rawProjects as Record<string, unknown>)) {
      if (Object.keys(projects).length >= MAX_PROJECTS) break;
      const validated = validateOneProject(rawProject);
      // Always keyed by the project's OWN id (never the raw storage
      // key) so a corrupted/mismatched key can't be used to spoof a
      // different project id than the data actually describes.
      if (validated && validated.id === projectId) projects[projectId] = validated;
    }
  }
  const activeProjectId = typeof value.activeProjectId === "string" && projects[value.activeProjectId] ? value.activeProjectId : null;
  return { projects, activeProjectId };
}

function validateOneProject(rawProject: unknown): CollaborativeProject | null {
  if (!rawProject || typeof rawProject !== "object") return null;
  const p = rawProject as Record<string, unknown>;
  if (typeof p.id !== "string" || typeof p.name !== "string" || typeof p.createdAt !== "string" || Number.isNaN(Date.parse(p.createdAt))) {
    return null;
  }

  const roles: Partial<Record<ProjectRoleId, ProjectRoleAssignment>> = {};
  if (p.roles && typeof p.roles === "object" && !Array.isArray(p.roles)) {
    for (const [roleId, rawAssignment] of Object.entries(p.roles as Record<string, unknown>)) {
      if (!isProjectRoleId(roleId) || !rawAssignment || typeof rawAssignment !== "object") continue;
      const a = rawAssignment as Record<string, unknown>;
      if ((a.holder === "child" || a.holder === "teammate") && (a.teammateName === null || typeof a.teammateName === "string")) {
        roles[roleId] = { roleId, holder: a.holder, teammateName: a.teammateName as string | null };
      }
    }
  }

  const rawTeammates = p.teammates && typeof p.teammates === "object" && !Array.isArray(p.teammates) ? (p.teammates as Record<string, unknown>) : {};
  const teammates: Partial<Record<ProjectRoleId, TeammateState>> = {};
  for (const [roleId, rawState] of Object.entries(rawTeammates)) {
    // Only a role genuinely assigned to a teammate may have teammate
    // state - never the child's own role, and never an unknown role.
    if (!isProjectRoleId(roleId) || roles[roleId]?.holder !== "teammate") continue;
    const s = (rawState && typeof rawState === "object" && !Array.isArray(rawState)) ? (rawState as Record<string, unknown>) : {};
    teammates[roleId] = {
      emotionId: isValidOpaqueId(s.emotionId) ? s.emotionId : null,
      difficultyId: isValidOpaqueId(s.difficultyId) ? s.difficultyId : null,
      assistanceGiven: s.assistanceGiven === true,
    };
  }
  // Every teammate-held role gets a safe default state if the save
  // predates this field (or dropped an entry) - never left missing,
  // the same "field missing -> safe default" convention as every
  // other migration in this codebase.
  for (const role of PROJECT_ROLES) {
    if (roles[role.id]?.holder === "teammate" && !teammates[role.id]) teammates[role.id] = createDefaultTeammateState();
  }

  const resources: ProjectResource[] = Array.isArray(p.resources)
    ? p.resources.filter((r: unknown): r is ProjectResource => {
        if (!r || typeof r !== "object") return false;
        const value = r as Record<string, unknown>;
        return typeof value.id === "string" && typeof value.name === "string" && typeof value.amount === "number" && Number.isSafeInteger(value.amount) && value.amount >= 0;
      })
    : [];

  const decisions: ProjectDecision[] = Array.isArray(p.decisions)
    ? p.decisions.filter((d: unknown): d is Record<string, unknown> => {
        if (!d || typeof d !== "object") return false;
        const value = d as Record<string, unknown>;
        return typeof value.id === "string" && typeof value.eventId === "string" && typeof value.choiceKey === "string"
          && typeof value.consequenceKey === "string" && typeof value.timestamp === "string" && !Number.isNaN(Date.parse(value.timestamp));
      }).map((value): ProjectDecision => ({
        id: value.id as string,
        eventId: value.eventId as string,
        choiceKey: value.choiceKey as string,
        consequenceKey: value.consequenceKey as string,
        timestamp: value.timestamp as string,
        // A decision saved before kind/involvedRoleIds existed gets
        // the same safe defaults as every other migrated field in
        // this codebase - never dropped or crashed on.
        kind: isProjectEventKind(value.kind) ? value.kind : "decision",
        involvedRoleIds: Array.isArray(value.involvedRoleIds) ? value.involvedRoleIds.filter(isProjectRoleId) : [],
      })).slice(0, MAX_DECISION_HISTORY)
    : [];

  const progressPercent = typeof p.progressPercent === "number" && Number.isFinite(p.progressPercent) ? Math.max(0, Math.min(100, p.progressPercent)) : 0;

  return { id: p.id, name: p.name, createdAt: p.createdAt, roles, teammates, resources, decisions, progressPercent };
}
