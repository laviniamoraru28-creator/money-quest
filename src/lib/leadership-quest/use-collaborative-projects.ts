"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { readBandScopedSlice, toBandScopedPayload } from "@/lib/band-scoped-storage";
import type { AgeBand } from "@/types/database.types";
import {
  createDefaultCollaborativeProjectsState,
  validateCollaborativeProjectsState,
  startProject as startProjectPure,
  switchToProject as switchToProjectPure,
  addResource as addResourcePure,
  adjustResource as adjustResourcePure,
  setTeammateEmotion as setTeammateEmotionPure,
  setTeammateDifficulty as setTeammateDifficultyPure,
  giveAssistance as giveAssistancePure,
  recordDecision as recordDecisionPure,
  isProjectComplete,
  type CollaborativeProjectsState,
  type ProjectRoleId,
  type ProjectEventKind,
} from "./collaborative-projects";

/**
 * The persistence + resume-state layer for Leadership Quest's
 * collaborative projects (see collaborative-projects.ts for the pure
 * logic this wraps). Same three-part shape as every other state hook
 * in this codebase — its own storage key, the shared
 * band-scoped-storage.ts pattern, and a thin React hook — kept
 * deliberately separate from `moneyquest_leadership_quest_v1` (the
 * existing Team State curriculum) for the same reason
 * use-explorer-businesses.ts is separate from the EQ curriculum's own
 * storage: a bug in this newer, less-exercised code must never
 * corrupt an already-shipped save.
 *
 * No wallet integration here, unlike Explorer businesses — the brief's
 * collaborative-projects requirement lists roles, resources,
 * decisions, consequences and progress, not virtual coins; resources
 * are their own abstract pools (time, materials, budget, morale —
 * whatever a given project calls them), not wallet-backed.
 *
 * Multiple projects can be in progress at once (see
 * `CollaborativeProjectsState.projects` in collaborative-projects.ts)
 * — every mutating action below takes an explicit `projectId`, so
 * switching which project is "active" never touches another one's
 * saved progress.
 */
const STORAGE_KEY = "moneyquest_collaborative_projects_v1";

function mergeDefaults(defaults: CollaborativeProjectsState, parsed: unknown): CollaborativeProjectsState {
  return validateCollaborativeProjectsState(parsed ?? defaults);
}

function readFromStorage(band: AgeBand | null): CollaborativeProjectsState {
  if (typeof window === "undefined") return createDefaultCollaborativeProjectsState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return readBandScopedSlice(parsed, band, createDefaultCollaborativeProjectsState, mergeDefaults);
  } catch {
    return createDefaultCollaborativeProjectsState();
  }
}

function writeToStorage(band: AgeBand | null, state: CollaborativeProjectsState): void {
  if (typeof window === "undefined" || !band) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toBandScopedPayload(parsed, band, state)));
    window.dispatchEvent(new CustomEvent(STORAGE_KEY, { detail: { band, state } }));
  } catch {
    // Storage can fail (private browsing, quota exceeded, disabled
    // entirely) - keep working in-memory for the rest of the session,
    // matching every other hook here.
  }
}

export function useCollaborativeProjects() {
  const { state: progress, isLoaded: progressLoaded, recordLastActivity } = useLocalProgress();
  const band = progress.ageBand;
  const [state, setState] = useState<CollaborativeProjectsState>(createDefaultCollaborativeProjectsState());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!progressLoaded) return;
    setState(readFromStorage(band));
    setIsLoaded(true);
  }, [band, progressLoaded]);

  useEffect(() => {
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<{ band: AgeBand; state: CollaborativeProjectsState }>).detail;
      if (detail.band !== band) return;
      setState(detail.state);
    };
    window.addEventListener(STORAGE_KEY, sync);
    return () => window.removeEventListener(STORAGE_KEY, sync);
  }, [band]);

  const persist = useCallback(
    (next: CollaborativeProjectsState, projectId?: string) => {
      setState(next);
      writeToStorage(band, next);
      if (band && projectId) recordLastActivity("leadership", `project:${projectId}`);
    },
    [band, recordLastActivity]
  );

  const startProject = useCallback(
    (projectId: string, name: string, childRoleId: ProjectRoleId, teammateNames: Partial<Record<ProjectRoleId, string>>) => {
      const result = startProjectPure(state, projectId, name, childRoleId, teammateNames);
      if (result.success) persist(result.state, projectId);
      return { success: result.success };
    },
    [state, persist]
  );

  /** Changes which project the UI shows by default - never mutates
   * any project's own saved data (see switchToProject's own doc
   * comment in collaborative-projects.ts). */
  const switchToProject = useCallback(
    (projectId: string) => {
      persist(switchToProjectPure(state, projectId));
    },
    [state, persist]
  );

  const addResource = useCallback(
    (projectId: string, name: string, amount: number) => {
      if (!band) return;
      persist(addResourcePure(state, projectId, band, name, amount), projectId);
    },
    [state, band, persist]
  );

  const adjustResource = useCallback(
    (projectId: string, resourceId: string, deltaAmount: number) => {
      persist(adjustResourcePure(state, projectId, resourceId, deltaAmount), projectId);
    },
    [state, persist]
  );

  const setTeammateEmotion = useCallback(
    (projectId: string, roleId: ProjectRoleId, emotionId: string | null) => {
      persist(setTeammateEmotionPure(state, projectId, roleId, emotionId), projectId);
    },
    [state, persist]
  );

  const setTeammateDifficulty = useCallback(
    (projectId: string, roleId: ProjectRoleId, difficultyId: string | null) => {
      persist(setTeammateDifficultyPure(state, projectId, roleId, difficultyId), projectId);
    },
    [state, persist]
  );

  const giveAssistance = useCallback(
    (projectId: string, roleId: ProjectRoleId) => {
      persist(giveAssistancePure(state, projectId, roleId), projectId);
    },
    [state, persist]
  );

  const recordDecision = useCallback(
    (
      projectId: string,
      eventId: string,
      choiceKey: string,
      consequenceKey: string,
      progressDelta: number,
      options?: { kind?: ProjectEventKind; involvedRoleIds?: ProjectRoleId[] }
    ) => {
      persist(recordDecisionPure(state, projectId, eventId, choiceKey, consequenceKey, progressDelta, options), projectId);
    },
    [state, persist]
  );

  return {
    state,
    isLoaded: isLoaded && progressLoaded,
    startProject,
    switchToProject,
    addResource,
    adjustResource,
    setTeammateEmotion,
    setTeammateDifficulty,
    giveAssistance,
    recordDecision,
    isProjectComplete: (projectId: string) => isProjectComplete(state.projects[projectId]),
  };
}
