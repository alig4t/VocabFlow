import { isNative } from "@/lib/platform";
import type { LearningPlan, ReviewMode, Word } from "@/types";

/**
 * Storage for the in-progress daily session (queue, position, tallies), so
 * leaving the page (back button, editing a word, phone lock) and returning
 * resumes at the exact same card. Cleared on finish.
 */

export interface QueueItem {
  word: Word;
  isNew: boolean;
}

/**
 * Per-word outcome sets. The summary counts WORDS, not button presses:
 * - a word answered wrong and then right later is ONE wrong word (not one wrong
 *   + one correct), so درست + نادرست always equals the words studied;
 * - the first "خواندم" on a brand-new word is not an outcome at all — it sends
 *   AGAIN to the SM-2 scheduler (the word must return today) but the user was
 *   never asked to recall it, so it must not count as a mistake.
 */
export interface SessionOutcomes {
  /** Answered EASY or HARD at least once. */
  rated: string[];
  /** Got a real "بلد نیستم" — a first-exposure read does NOT land here. */
  wrong: string[];
  /** Answered HARD at least once (overlaps `rated`). */
  hard: string[];
  /** Skipped at least once. */
  skipped: string[];
}

export interface PersistedSession {
  queue: QueueItem[];
  index: number;
  /** The answer was showing when the user left (e.g. to edit the word). */
  flipped?: boolean;
  /**
   * Study direction the queue was built for. The two directions are scheduled
   * independently, so a queue must never be resumed in the other one.
   */
  direction?: ReviewMode;
  outcomes: SessionOutcomes;
  introducedNew: string[];
  seenNewOnce: string[];
  startedAt: string;
  /**
   * Accumulated ACTIVE study time in ms (app foregrounded). Backgrounded/
   * minimized time is excluded — see the tracking refs in StudySessionPage.
   * Optional so an older persisted session (pre-dating this field) still
   * resumes/flushes with the legacy wall-clock fallback.
   */
  activeMs?: number;
  /**
   * Timestamp of the last answer recorded into this session (updated on every
   * `persist()` call). Used only when this session turns out to be stale and
   * gets flushed instead of resumed — it bounds that flushed session's
   * `endedAt`/duration to when the user was actually last active, not to
   * whenever the app happens to notice the staleness (which could be much
   * later). Optional so an older persisted session (pre-dating this field)
   * still flushes, just falling back to `startedAt`.
   */
  lastActivityAt?: string;
  /** See `planSignature` — the plans this queue was built from. */
  plans?: string;
}

// v2: the tally switched from button presses to per-word outcomes, so a session
// persisted by the old build can't be resumed — bumping the key drops it.
const SESSION_KEY = "vocab_study_session_v2";

/**
 * Native: `localStorage`, so the in-progress session survives the app being
 * fully closed (Android can kill the WebView process while backgrounded,
 * wiping `sessionStorage` mid-session) — otherwise the day's timer and tallies
 * silently reset on reopen. Web: `sessionStorage` — closing the tab is a
 * clearer "I'm done" signal there, and `localStorage` would leak the session
 * across separate tabs of the same origin.
 * The staleness check in StudySessionPage bounds how long either can live.
 */
function sessionStore(): Storage {
  return isNative() ? localStorage : sessionStorage;
}

export function loadPersistedSession(): PersistedSession | null {
  try {
    const raw = sessionStore().getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as PersistedSession) : null;
  } catch {
    return null;
  }
}

export function savePersistedSession(s: PersistedSession) {
  try {
    sessionStore().setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* ignore (quota / private mode) */
  }
}

export function clearPersistedSession() {
  // Clear both unconditionally — cheap, and drops any leftover key in the
  // storage `sessionStore()` isn't currently pointing at.
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Identity of the active plans a queue was built from. Plan ids are 1:1 with
 * volumes, so adding/removing any volume changes it (a book-level check would
 * miss a second volume of the same book), and so does changing a plan's daily
 * amounts, which changes what belongs in today's queue.
 */
export function planSignature(plans: LearningPlan[]): string {
  return plans
    .map((p) => `${p.id}:${p.dailyNewWords}:${p.dailyGoal}`)
    .sort()
    .join("|");
}

export function isWordInPersistedSession(wordId: string): boolean {
  return !!loadPersistedSession()?.queue.some((q) => q.word.id === wordId);
}

/** Show an edited word's new content when the unfinished session is resumed. */
export function replaceWordInPersistedSession(word: Word) {
  const session = loadPersistedSession();
  if (!session) return;
  savePersistedSession({
    ...session,
    queue: session.queue.map((item) =>
      item.word.id === word.id
        ? { ...item, word: { ...word, progress: item.word.progress } }
        : item,
    ),
  });
}
