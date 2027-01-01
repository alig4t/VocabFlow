import { cn } from "@/lib/utils";
import type { Word } from "@/types";

interface WordDescriptionProps {
  word: Pick<Word, "description" | "descriptionPer">;
  /**
   * `card` — full block with a label, for the flip card (Study Today / Free Review).
   * `compact` — clamped two-liner for the dense vocabulary list.
   */
  variant?: "card" | "compact";
  className?: string;
}

/**
 * The definition gloss carried by the newer collocation/idiom books:
 * an English definition plus its Persian rendering. Older books have neither,
 * so this renders nothing for them.
 */
export function WordDescription({
  word,
  variant = "card",
  className,
}: WordDescriptionProps) {
  const { description: eng, descriptionPer: per } = word;
  if (!eng && !per) return null;

  if (variant === "compact") {
    return (
      <div className={cn("mt-1.5 space-y-0.5", className)}>
        {eng && (
          <p
            dir="ltr"
            className="line-clamp-2 text-start text-sm leading-relaxed text-muted-foreground"
          >
            {eng}
          </p>
        )}
        {per && (
          <p
            dir="rtl"
            className="rtl line-clamp-2 text-start text-sm leading-relaxed text-muted-foreground"
          >
            {per}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "mt-4 w-full max-w-md surface-sunken overflow-hidden rounded-2xl",
        className,
      )}
    >
      <div className="px-3 pt-2.5">
        <span className="font-persian text-[11px] font-semibold text-muted-foreground">
          تعریف
        </span>
      </div>
      <div className="space-y-1 px-3 pb-3 pt-1">
        {eng && (
          <p
            dir="ltr"
            className="text-start text-sm leading-relaxed text-foreground/90"
          >
            {eng}
          </p>
        )}
        {per && (
          <p
            dir="rtl"
            className="rtl text-start text-xs leading-relaxed text-muted-foreground"
          >
            {per}
          </p>
        )}
      </div>
    </div>
  );
}
