import type {
  AppScreen,
  EstimateDraft,
} from "../types/estimate";

const STORAGE_KEY = "cost-of-inaction-state-v1";

export interface SavedState {
  draft: EstimateDraft;
  screen: AppScreen;
  stepIndex: number;
}

export function loadSavedState(): SavedState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as SavedState;
  } catch {
    return null;
  }
}

export function saveState(state: SavedState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearSavedState(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

