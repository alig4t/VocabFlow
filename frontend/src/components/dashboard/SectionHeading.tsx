import type { ReactNode } from "react";

interface SectionHeadingProps {
  children: ReactNode;
  /** Short supporting line under the title. */
  hint?: string;
  /** Optional control at the end of the row, e.g. a "see all" link. */
  action?: ReactNode;
}

/** Section titles across the dashboard, marked with the logo's leaning sheets. */
export function SectionHeading({
  children,
  hint,
  action,
}: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-3 pe-1 ps-2">
      <span className="sheet-mark" aria-hidden="true" />
      <div className="min-w-0">
        <h2 className="text-xl font-black leading-snug text-foreground sm:text-2xl">
          {children}
        </h2>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {action && <div className="ms-auto shrink-0">{action}</div>}
    </div>
  );
}
