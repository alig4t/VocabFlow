import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "../ui/button";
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

/**
 * The words that resist memorisation, English and Persian facing each other as
 * on a word list. The whole list lives on `/hard-words`.
 */
export function HardWords({ words }: HardWordsProps) {
  if (words.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        فعلاً واژه‌ی دردسرسازی نداری
      </p>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ul className="divide-y divide-border">
        {words.map((w) => (
          <li
            key={w.wordId}
            className="flex min-h-14 items-center justify-between gap-4 py-2.5"
          >
            <span className="min-w-0">
              <span className="line-clamp-1 text-sm font-medium text-foreground">
                {w.per}
              </span>
              <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground">
                {struggleLabel(w)}
              </span>
            </span>
            <span
              dir="ltr"
              title={w.eng}
              className="line-clamp-2 max-w-[55%] shrink-0 break-words text-left font-latin text-lg font-bold leading-tight text-foreground"
            >
              {w.eng}
            </span>
          </li>
        ))}
      </ul>

      <Link
        to="/hard-words"
        className={cn(
          buttonVariants({ variant: "secondary" }),
          "mt-4 h-11 w-full lg:mt-auto",
        )}
      >
        مرور واژه‌های سخت
        <ArrowLeft aria-hidden="true" />
      </Link>
    </div>
  );
}
