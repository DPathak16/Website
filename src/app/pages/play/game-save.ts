/**
 * Saving Career Quest between pages: opening a case study from the game, or reloading, keeps the
 * player's spot for the rest of the visit. Small and engine-free, so case study pages can check for
 * a saved game without loading the game itself.
 */

/** Where the player was and what they had done, as CareerGame.snapshot() returns it. */
export interface GameSave {
  version: 1;
  x: number;
  y: number;
  face: number;
  /** Per skill token, in level order: collected or not. */
  taken: boolean[];
  /** Per bug, in level order: fixed or not. */
  fixed: boolean[];
  /** Chapters already reached, so their intro cards don't show again. */
  zones: number[];
  /** Projects whose screens were opened. */
  kiosks: string[];
}

export interface SavedGame {
  game: GameSave;
  /** Time spent playing so far, for the results screen. */
  playedMs: number;
}

const KEY = 'career-quest';

/** The saved game for this visit, if any. Browser only. */
export function readSavedGame(): SavedGame | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as SavedGame) : null;
    return saved?.game?.version === 1 ? saved : null;
  } catch {
    return null;
  }
}

export function writeSavedGame(saved: SavedGame): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Storage can be full or blocked; the game still works, it just won't be kept.
  }
}

export function clearSavedGame(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
