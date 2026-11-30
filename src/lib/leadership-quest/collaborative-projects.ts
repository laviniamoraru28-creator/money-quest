import type { AgeBand } from "@/types/database.types";

/**
 * Shared persistence foundation for the brief's "collaborative
 * Leadership projects" — DELIBERATELY SEPARATE from
 * LeadershipQuestState (state.ts), which already powers the shipped
 * 12-mission Team State curriculum. This is new, parallel
 * infrastructure for a persistent PROJECT a child works on alongside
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
 * module just makes that collaboration a persisted, resumable PROJECT
 * rather than a single mission's in-memory state.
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

/** A bounded, most-recent-first decision log — same "recent window,
 * not full history" convention as `WalletTransaction`/`BusinessSale`
 * elsewhere in this codebase. `consequenceKey` is an i18n key, never a
 * pre-built string, matching every other description-key field in
 * this app (see `WalletTransaction.descriptionKey`). */
export const MAX_DECISION_HISTORY = 20;

export interface ProjectDecision {
  id: string;
  eventId: string;
  choiceKey: string;
  consequenceKey: string;
  timestamp: string;
}

export interface CollaborativeProject {
  id: string;
  name: string;
  createdAt: string;
  roles: Partial<Record<ProjectRoleId, ProjectRoleAssignment>>;
  resources: ProjectResource[];
  /** Most-recent-first, capped at MAX_DECISION_HISTORY. */
  decisions: ProjectDecision[];
  /** 0-100. The only progression figure for a project - deliberately
   * simpler than Explorer businesses' revenue-threshold levels, since
   * a collaborative project's "growth" is its own completion, not an
   * open-ended business to keep scaling. */
  progressPercent: number;
}

export interface CollaborativeProjectsState {
  /** At most one active project per band at a time - a child finishes
   * or abandons one before starting the next, rather than juggling an
   * unbounded list (ChatGPT's scenario design may change this later,
   * but this is the simplest persisted shape that satisfies "roles,
   * resources, decisions, consequences, progress" today). */
  project: CollaborativeProject | null;
}

export function createDefaultCollaborativeProjectsState(): CollaborativeProjectsState {
  return { project: null };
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
 * every OTHER role with a named virtual teammate — a no-op (fails
 * safely) if a project is already active, since this module only
 * persists one at a time (see CollaborativeProjectsState's own
 * comment). Finish or abandon the current one first.
 */
export function startProject(
  state: CollaborativeProjectsState,
  name: string,
  childRoleId: ProjectRoleId,
  teammateNames: Partial<Record<ProjectRoleId, string>>,
  now: Date = new Date()
): StartProjectResult {
  if (state.project) return { state, success: false };
  const roles: Partial<Record<ProjectRoleId, ProjectRoleAssignment>> = {};
  for (const role of PROJECT_ROLES) {
    roles[role.id] = role.id === childRoleId
      ? { roleId: role.id, holder: "child", teammateName: null }
      : { roleId: role.id, holder: "teammate", teammateName: teammateNames[role.id] ?? null };
  }
  const project: CollaborativeProject = {
    id: `project-${now.getTime()}`,
    name,
    createdAt: now.toISOString(),
    roles,
    resources: [],
    decisions: [],
    progressPercent: 0,
  };
  return { state: { project }, success: true };
}

export function addResource(state: CollaborativeProjectsState, band: AgeBand, name: string, amount: number): CollaborativeProjectsState {
  if (!state.project || amount < 0) return state;
  if (state.project.resources.length >= getProjectConstraints(band).maxResources) return state;
  const resource: ProjectResource = { id: `res-${Date.now()}-${Math.round(Math.random() * 1000)}`, name, amount };
  return { project: { ...state.project, resources: [...state.project.resources, resource] } };
}

export function adjustResource(state: CollaborativeProjectsState, resourceId: string, deltaAmount: number): CollaborativeProjectsState {
  if (!state.project) return state;
  const resource = state.project.resources.find((r) => r.id === resourceId);
  if (!resource) return state;
  const nextAmount = Math.max(0, resource.amount + deltaAmount);
  return { project: { ...state.project, resources: state.project.resources.map((r) => (r.id === resourceId ? { ...r, amount: nextAmount } : r)) } };
}

/**
 * Records a decision and its consequence, and advances progress by
 * `progressDelta` (clamped to [0, 100]) - the SAME division of labour
 * as `recordSale()`/`buyMaterials()` in businesses.ts: this function
 * only records an outcome a scenario has already decided, it never
 * decides which consequence follows which choice. That decision logic
 * is ChatGPT's educational-scenario design to build on top of this.
 */
export function recordDecision(
  state: CollaborativeProjectsState,
  eventId: string,
  choiceKey: string,
  consequenceKey: string,
  progressDelta: number,
  now: Date = new Date()
): CollaborativeProjectsState {
  if (!state.project) return state;
  const decision: ProjectDecision = { id: `dec-${now.getTime()}-${Math.round(Math.random() * 1000)}`, eventId, choiceKey, consequenceKey, timestamp: now.toISOString() };
  return {
    project: {
      ...state.project,
      decisions: [decision, ...state.project.decisions].slice(0, MAX_DECISION_HISTORY),
      progressPercent: Math.max(0, Math.min(100, state.project.progressPercent + progressDelta)),
    },
  };
}

export function isProjectComplete(state: CollaborativeProjectsState): boolean {
  return state.project !== null && state.project.progressPercent >= 100;
}

/** Ends the current project (completed or abandoned) so a new one can
 * be started - deliberately a hard reset to `null` rather than an
 * archive array, matching this module's "at most one active project"
 * scope; a project history log is a reasonable future extension, not
 * something this foundation needs yet. */
export function endProject(): CollaborativeProjectsState {
  return { project: null };
}

/**
 * Defensive validation for a parsed `localStorage` value - same
 * per-field clamp-or-default convention as
 * `local-progress/use-local-progress.ts`'s `readFromStorage()` and
 * `entrepreneur-quest/businesses.ts`'s `validateBusinessesState()`.
 */
export function validateCollaborativeProjectsState(raw: unknown): CollaborativeProjectsState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createDefaultCollaborativeProjectsState();
  const value = raw as Record<string, unknown>;
  const rawProject = value.project;
  if (rawProject === null) return { project: null };
  if (!rawProject || typeof rawProject !== "object") return createDefaultCollaborativeProjectsState();

  const p = rawProject as Record<string, unknown>;
  if (typeof p.id !== "string" || typeof p.name !== "string" || typeof p.createdAt !== "string" || Number.isNaN(Date.parse(p.createdAt))) {
    return createDefaultCollaborativeProjectsState();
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

  const resources: ProjectResource[] = Array.isArray(p.resources)
    ? p.resources.filter((r: unknown): r is ProjectResource => {
        if (!r || typeof r !== "object") return false;
        const value = r as Record<string, unknown>;
        return typeof value.id === "string" && typeof value.name === "string" && typeof value.amount === "number" && Number.isSafeInteger(value.amount) && value.amount >= 0;
      })
    : [];

  const decisions: ProjectDecision[] = Array.isArray(p.decisions)
    ? p.decisions.filter((d: unknown): d is ProjectDecision => {
        if (!d || typeof d !== "object") return false;
        const value = d as Record<string, unknown>;
        return typeof value.id === "string" && typeof value.eventId === "string" && typeof value.choiceKey === "string"
          && typeof value.consequenceKey === "string" && typeof value.timestamp === "string" && !Number.isNaN(Date.parse(value.timestamp));
      }).slice(0, MAX_DECISION_HISTORY)
    : [];

  const progressPercent = typeof p.progressPercent === "number" && Number.isFinite(p.progressPercent) ? Math.max(0, Math.min(100, p.progressPercent)) : 0;

  return { project: { id: p.id, name: p.name, createdAt: p.createdAt, roles, resources, decisions, progressPercent } };
}
