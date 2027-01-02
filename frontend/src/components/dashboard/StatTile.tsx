import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** Unit or context after the numeral. */
  hint?: string;
}

/** One number in a `.stat-grid`: a quiet label, then the numeral. */
export function StatTile({ icon: Icon, label, value, hint }: StatTileProps) {
  return (
    <article className="flex min-w-0 flex-col justify-between gap-3 bg-card p-4 text-foreground sm:p-5">
      <p className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="leading-snug">{label}</span>
      </p>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-2xl font-black leading-tight tabular-nums sm:text-3xl">
          {value}
        </span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </p>
    </article>
  );
}
