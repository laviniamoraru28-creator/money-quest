"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Both preferences live in their own localStorage key, following the
 * exact same pattern as the sound-mute preference
 * (src/lib/audio/use-sound.ts) — a device/browser preference, kept
 * deliberately separate from moneyquest_local_progress_v1's learning
 * progress, guarded for SSR, wrapped in try/catch for private
 * browsing or a disabled/full storage quota.
 */
const PREFS_STORAGE_KEY = "moneyquest_accessibility_prefs_v1";

export interface AccessibilityPrefs {
  presentation: "cinematic" | "balanced" | "calm";
  reducedMotion: boolean;
  focusMode: boolean;
  nightView: boolean;
  imageSize: "full" | "small" | "minimal";
  textSize: "normal" | "large" | "extra";
  highContrast: boolean;
  /**
   * Inclusive Learning & Neurodiversity Standard INC-05: the three
   * narration/effects modes ("silence" | "voice" | "voice-and-effects")
   * - deliberately separate from ambience below, since INC-05 requires
   * ambience to be controllable independently of this mode (e.g. voice
   * narration with ambience off, or silence with ambience still on).
   * Work owns wiring this into the actual sound-manager/narration
   * behavior and the consolidated settings UI; this is the contract
   * only. Defaults to "voice-and-effects" to match the existing
   * default (sound on, `use-sound.ts`'s `isMuted` starts false).
   */
  audioMode: "silence" | "voice" | "voice-and-effects";
  /**
   * INC-05 "independent ambience control". Shape matches
   * BackgroundSound.tsx's existing local state exactly (same 4 sounds,
   * same 0-100 volume, same default sound/volume/off) so Work can
   * replace that component's ephemeral useState with these persisted,
   * validated fields as a like-for-like swap, with ambience staying
   * off (unchanged default experience) until a child explicitly turns
   * it on - BackgroundSound.tsx currently has "no storage" at all (see
   * its own doc comment), so nothing is lost by migrating to this.
   */
  ambienceEnabled: boolean;
  ambienceSound: "waves" | "forest" | "rain" | "notes";
  ambienceVolume: number;
}

export const DEFAULT_PREFS: AccessibilityPrefs = { presentation: "balanced", reducedMotion: false, focusMode: false, nightView: false, imageSize: "full", textSize: "normal", highContrast: false, audioMode: "voice-and-effects", ambienceEnabled: false, ambienceSound: "waves", ambienceVolume: 20 };

/**
 * Pure validation, deliberately separate from the localStorage I/O
 * around it (same split as local-progress/state.ts and businesses.ts)
 * so it's directly unit-testable without a browser - every field is
 * independently clamped to a known-safe value, never trusting a raw
 * parsed blob (an older app version's shape, a hand-edited value, or
 * storage corruption) to already match this type.
 */
export function validateAccessibilityPrefs(parsed: unknown): AccessibilityPrefs {
  const value = (parsed ?? {}) as Record<string, unknown>;
  return {
    presentation: ["cinematic", "calm"].includes(value.presentation as string) ? (value.presentation as AccessibilityPrefs["presentation"]) : "balanced",
    reducedMotion: Boolean(value.reducedMotion),
    focusMode: Boolean(value.focusMode),
    nightView: Boolean(value.nightView),
    imageSize: ["full", "small", "minimal"].includes(value.imageSize as string) ? (value.imageSize as AccessibilityPrefs["imageSize"]) : "full",
    textSize: ["normal", "large", "extra"].includes(value.textSize as string) ? (value.textSize as AccessibilityPrefs["textSize"]) : "normal",
    highContrast: Boolean(value.highContrast),
    audioMode: ["silence", "voice"].includes(value.audioMode as string) ? (value.audioMode as AccessibilityPrefs["audioMode"]) : "voice-and-effects",
    ambienceEnabled: Boolean(value.ambienceEnabled),
    ambienceSound: ["forest", "rain", "notes"].includes(value.ambienceSound as string) ? (value.ambienceSound as AccessibilityPrefs["ambienceSound"]) : "waves",
    ambienceVolume: Number.isFinite(value.ambienceVolume) ? Math.min(100, Math.max(0, Math.round(value.ambienceVolume as number))) : 20,
  };
}

function readPrefsFromStorage(): AccessibilityPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    return validateAccessibilityPrefs(JSON.parse(raw));
  } catch {
    return DEFAULT_PREFS;
  }
}

function writePrefsToStorage(prefs: AccessibilityPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage can fail (private browsing, quota, disabled storage) —
    // the preference simply won't persist across visits in that case,
    // same graceful-degradation approach as sound and progress state.
  }
}

/**
 * The single hook every accessibility-aware component uses. Also
 * applies data-reduced-motion to <html> directly here (not left to
 * each consuming component to remember) — that attribute is what the
 * already-existing CSS in globals.css keys off of (see its own doc
 * comment there), so wiring it in one place means it's never possible
 * for a component to toggle the preference without the visual effect
 * actually applying app-wide, not just to whichever screen is open.
 */
export function useAccessibilityPrefs() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(DEFAULT_PREFS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loaded = readPrefsFromStorage();
    setPrefs(loaded);
    setIsLoaded(true);
    const sync = (event: Event) => setPrefs(event instanceof CustomEvent ? event.detail : readPrefsFromStorage());
    window.addEventListener("moneyquest-prefs", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("moneyquest-prefs", sync); window.removeEventListener("storage", sync); };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || !isLoaded) return;
    document.documentElement.setAttribute("data-reduced-motion", prefs.reducedMotion ? "true" : "false");
    document.documentElement.setAttribute("data-focus-mode", prefs.focusMode ? "true" : "false");
    document.documentElement.setAttribute("data-night-view", prefs.nightView ? "true" : "false");
    document.documentElement.setAttribute("data-image-size", prefs.imageSize);
    document.documentElement.setAttribute("data-text-size", prefs.textSize);
    document.documentElement.setAttribute("data-high-contrast", prefs.highContrast ? "true" : "false");
  }, [prefs, isLoaded]);

  const setPreference = useCallback(<K extends keyof AccessibilityPrefs>(key: K, value: AccessibilityPrefs[K]) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    writePrefsToStorage(next);
    window.dispatchEvent(new CustomEvent("moneyquest-prefs", {detail: next}));
  }, [prefs]);
  const update = useCallback((key: "reducedMotion" | "focusMode" | "nightView" | "highContrast") => {
    setPreference(key, !prefs[key]);
  }, [prefs, setPreference]);
  const toggleReducedMotion = useCallback(() => update("reducedMotion"), [update]);
  const toggleFocusMode = useCallback(() => update("focusMode"), [update]);
  const toggleNightView = useCallback(() => update("nightView"), [update]);
  const resetPreferences = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
    writePrefsToStorage(DEFAULT_PREFS);
    window.dispatchEvent(new CustomEvent("moneyquest-prefs", {detail: DEFAULT_PREFS}));
  }, []);
  return { ...prefs, isLoaded, toggleReducedMotion, toggleFocusMode, toggleNightView, setPreference, resetPreferences };
}
