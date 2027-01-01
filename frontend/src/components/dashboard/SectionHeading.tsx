import type { ReactNode } from "react";

interface SectionHeadingProps {
  children: ReactNode;
  /** Short supporting line under the title. */
  hint?: string;
  /** Optional control at the end of the row, e.g. a "see all" link. */
  action?: ReactNode;
}

/** Section titles across the app, run over once with a highlighter. */
export function SectionHeading({
  children,
  hint,
  action,
}: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-3 px-2">
      <div className="min-w-0">
        <h2 className="text-2xl font-black leading-snug text-foreground sm:text-3xl sm:leading-snug">
          <span className="marker">{children}</span>
        </h2>
        {hint && (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
      {action && <div className="ms-auto shrink-0">{action}</div>}
    </div>
  );
}
