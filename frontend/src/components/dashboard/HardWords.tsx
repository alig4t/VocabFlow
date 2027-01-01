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

const CARD_TINTS = ["bg-tint-coral", "bg-tint-gold", "bg-tint-azure"];

/**
 * The words that resist memorisation, as a row of cards you swipe through.
 *
 * A vertical list read as a table of rows; these are individual words the user
 * is going to work on, so each gets its own flash card with the English large,
 * the Persian under it, and a tally for how often it has gone wrong. The whole
 * list lives on `/hard-words`, reachable from the button below.
 */
export function HardWords({ words }: HardWordsProps) {
  const navigate = useNavigate();

  if (words.length === 0) {
    return (
      <p className="surface rounded-[2rem] px-6 py-10 text-center text-sm text-muted-foreground">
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
      <ul className="-mx-2 flex scroll-px-2 snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-3 pt-1">
        {words.map((w, i) => {
          const strikes = Math.min(
            MAX_STRIKES,
            Math.max(w.hardCount, w.wrongCount),
          );
          return (
            <li
              key={w.wordId}
              // Fixed width on a phone so the row scrolls; on wider screens the
              // cards share the space instead of leaving a gap at the end.
              className={cn(
                "flex min-h-[13rem] w-40 shrink-0 snap-start flex-col rounded-[1.75rem] p-4 text-center text-foreground lg:w-auto lg:min-w-0 lg:flex-1",
                CARD_TINTS[i % CARD_TINTS.length],
              )}
            >
              <span className="flex justify-center gap-1" aria-hidden="true">
                {Array.from({ length: MAX_STRIKES }, (_, strike) => (
                  <span
                    key={strike}
                    className={cn(
                      "h-4 w-1.5 rotate-12 rounded-full",
                      strike < strikes ? "bg-coral" : "bg-foreground/15",
                    )}
                  />
                ))}
              </span>
              <span className="flex flex-1 flex-col justify-center py-3">
                <span
                  dir="ltr"
                  className={cn(
                    "line-clamp-3 break-words font-latin font-bold leading-tight",
                    w.eng.length > 10 ? "text-xl" : "text-2xl",
                  )}
                  title={w.eng}
                >
                  {w.eng}
                </span>
                <span className="mt-2 line-clamp-2 text-sm leading-relaxed opacity-80">
                  {w.per}
                </span>
              </span>
              <span className="text-xs font-bold tabular-nums">
                {struggleLabel(w)}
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
