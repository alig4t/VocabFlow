import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** Unit or context after the numeral. */
  hint?: string;
  /**
   * No data behind this number yet. Shows `emptyLabel` instead of a zero, so a
   * fresh account doesn't read as a dead dashboard.
   */
  empty?: boolean;
  emptyLabel?: string;
  /** The one number that leads its grid: yellow, and two rows tall. */
  lead?: boolean;
}

/** One number in a `.stat-grid`: a quiet label, then the numeral. */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  empty = false,
  emptyLabel = "هنوز داده‌ای نیست",
  lead = false,
}: StatTileProps) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5",
        lead
          ? "col-span-2 bg-primary text-primary-foreground sm:col-span-1 sm:row-span-2"
          : "bg-card text-foreground",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 text-xs sm:text-sm",
          lead ? "font-bold" : "text-muted-foreground",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="leading-snug">{label}</span>
      </p>
      {empty ? (
        <p className="text-sm leading-relaxed">{emptyLabel}</p>
      ) : (
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span
            className={cn(
              "font-display font-black leading-tight tabular-nums",
              lead ? "text-5xl sm:text-6xl" : "text-2xl sm:text-3xl",
            )}
          >
            {value}
          </span>
          {hint && (
            <span className={cn("text-xs", !lead && "text-muted-foreground")}>
              {hint}
            </span>
          )}
        </p>
      )}
    </article>
  );
}
