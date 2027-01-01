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
  /** Colour of the tile. */
  accent?: "primary" | "mint" | "warning" | "azure";
}

const accentMap: Record<NonNullable<StatTileProps["accent"]>, string> = {
  primary: "bg-tint-gold",
  mint: "bg-tint-mint",
  warning: "bg-tint-coral",
  azure: "bg-tint-azure",
};

/**
 * One "how am I doing" number on its own coloured tile: icon and name on top,
 * the numeral at the foot.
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
    <article
      className={cn(
        "flex min-w-0 flex-col justify-between gap-3 rounded-[1.75rem] p-4 text-foreground sm:p-5",
        accentMap[accent],
      )}
    >
      <p className="flex items-center gap-2 text-sm font-medium">
        <Icon
          className="h-5 w-5 shrink-0"
          strokeWidth={2.25}
          aria-hidden="true"
        />
        <span className="truncate">{label}</span>
      </p>
      {empty ? (
        <p className="text-sm leading-relaxed opacity-80">{emptyLabel}</p>
      ) : (
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-3xl font-black leading-tight tabular-nums sm:text-4xl">
            {value}
          </span>
          {hint && hint !== label && (
            <span className="text-xs opacity-80">{hint}</span>
          )}
        </p>
      )}
    </article>
  );
}
