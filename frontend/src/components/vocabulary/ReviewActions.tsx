import { useWordStatus } from "@/hooks/useProgress";
import { cn } from "@/lib/utils";
import type { ReviewMode, Word } from "@/types";

interface ReviewActionsProps {
  word: Word;
  mode: ReviewMode;
  onKnown: () => void;
  onNotKnown: () => void;
  onSkip: () => void;
}

/**
 * The free-review action group (بلد نیستم · رد · بلدم). The active state comes from
 * the word's MANUAL mark, a track entirely separate from the SM-2 program — so
 * every screen using this bar (free review, today's practice) is SM-2-neutral.
 * Compact horizontal layout: always one line, on phones too.
 */
export function ReviewActions({
  word,
  mode,
  onKnown,
  onNotKnown,
  onSkip,
}: ReviewActionsProps) {
  const status = useWordStatus(word, mode);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
      <button
        onClick={onNotKnown}
        aria-pressed={status === "NOT_KNOWN"}
        className={cn(
          "min-h-11 min-w-0 flex-1 whitespace-nowrap px-1.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400",
          status === "NOT_KNOWN"
            ? "bg-red-600 text-white"
            : "bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:bg-red-500/15 dark:text-red-400",
        )}
      >
        بلد نیستم
      </button>

      <button
        onClick={onSkip}
        className="h-11 w-11 flex-shrink-0 whitespace-nowrap rounded-2xl bg-secondary text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        رد
      </button>

      <button
        onClick={onKnown}
        aria-pressed={status === "KNOWN"}
        className={cn(
          "min-h-11 min-w-0 flex-1 whitespace-nowrap px-1.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400",
          status === "KNOWN"
            ? "bg-green-700 text-white"
            : "bg-green-600/10 text-green-800 hover:bg-green-600/20 dark:bg-green-500/15 dark:text-green-400",
        )}
      >
        بلدم
      </button>
    </div>
  );
}
