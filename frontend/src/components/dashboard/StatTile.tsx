import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  /**
   * No data behind this number yet. Shows `emptyLabel` instead of a zero, so a
   * fresh account doesn't read as a dead dashboard.
   */
  empty?: boolean;
  emptyLabel?: string;
  /** Accent color token for the icon. */
  accent?: "primary" | "mint" | "warning" | "azure";
}

const accentMap: Record<NonNullable<StatTileProps["accent"]>, string> = {
  primary: "text-accent-foreground",
  mint: "text-mint",
  warning: "text-warning",
  azure: "text-azure",
};

/**
 * One "how am I doing" number: a small labelled line, then the numeral.
 * The numeral carries the tile; the icon is only a colour cue beside its name.
 */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  empty = false,
  emptyLabel = "هنوز داده‌ای نیست",
  accent = "primary",
}: StatTileProps) {
  return (
    <article className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon
          className={cn("h-4 w-4 shrink-0", accentMap[accent])}
          aria-hidden="true"
        />
        <span className="truncate">{label}</span>
      </p>
      {empty ? (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {emptyLabel}
        </p>
      ) : (
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-3xl font-black leading-tight tabular-nums text-foreground sm:text-4xl">
            {value}
          </span>
          {hint && hint !== label && (
            <span className="text-xs text-muted-foreground">{hint}</span>
          )}
        </p>
      )}
    </article>
  );
}
