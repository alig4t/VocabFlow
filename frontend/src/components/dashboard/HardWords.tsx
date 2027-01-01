import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";
import { faNum } from "../../lib/format";
import { cn } from "../../lib/utils";
import type { HardWordItem } from "../../types";

interface HardWordsProps {
  words: HardWordItem[];
}

/** "۵ بار سخت" / "۳ بار غلط" — whichever count dominates for this word. */
function struggleLabel(w: HardWordItem): string {
  if (w.hardCount >= w.wrongCount) return `${faNum(w.hardCount)} بار سخت`;
  return `${faNum(w.wrongCount)} بار غلط`;
}

/** Four strikes is where a word stops being tricky and becomes a blocker. */
const MAX_STRIKES = 4;

/**
 * The words that resist memorisation, as a row of cards you swipe through.
 *
 * A vertical list read as a table of rows; these are individual words the user
 * is going to work on, so each gets its own card with the English large, the
 * Persian under it, and a tally for how often it has gone wrong. The whole
 * list lives on `/hard-words`, reachable from the button below.
 */
export function HardWords({ words }: HardWordsProps) {
  const navigate = useNavigate();

  if (words.length === 0) {
    return (
      <p className="surface rounded-3xl px-6 py-10 text-center text-sm text-muted-foreground">
        فعلاً واژه‌ی دردسرسازی نداری
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/*
        Negative margins let the row bleed towards the screen edge, so a card is
        clipped mid-way at the end — the standard cue that this scrolls.
      */}
      <ul className="-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-3 pt-1">
        {words.map((w) => {
          const strikes = Math.min(
            MAX_STRIKES,
            Math.max(w.hardCount, w.wrongCount),
          );
          return (
            <li
              key={w.wordId}
              // Fixed width on a phone so the row scrolls; on wider screens the
              // cards share the space instead of leaving a gap at the end.
              className="surface flex w-44 shrink-0 snap-start flex-col rounded-2xl p-5 lg:w-auto lg:min-w-0 lg:flex-1"
            >
              {/* dir=ltr keeps the English readable; text-right aligns it with
                  the Persian meaning underneath in the RTL layout. */}
              <span
                dir="ltr"
                className="truncate pb-1 text-right font-latin text-2xl font-bold leading-tight text-foreground"
                title={w.eng}
              >
                {w.eng}
              </span>
              <span className="truncate text-sm text-muted-foreground">
                {w.per}
              </span>

              <span className="mt-5 flex items-center justify-between gap-2">
                <span className="text-xs tabular-nums text-muted-foreground">
                  {struggleLabel(w)}
                </span>
                <span className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: MAX_STRIKES }, (_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-4 w-1 rotate-12 rounded-full",
                        i < strikes ? "bg-warning" : "bg-muted",
                      )}
                    />
                  ))}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <Button
        variant="outline"
        className="w-full gap-2 sm:w-auto"
        onClick={() => navigate("/hard-words")}
      >
        مرور واژه‌های سخت
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
