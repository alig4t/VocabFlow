import { useMemo } from "react";
import { faNum } from "../../lib/format";
import { useInViewOnce } from "../../hooks/useInViewOnce";
import { cn } from "../../lib/utils";
import type { UpcomingDay } from "../../types";

interface UpcomingReviewsProps {
  days: UpcomingDay[];
}

/** امروز / فردا, then the calendar's one-letter weekday with its full name. */
function dayLabel(iso: string, index: number): { short: string; full: string } {
  if (index === 0) return { short: "امروز", full: "امروز" };
  if (index === 1) return { short: "فردا", full: "فردا" };
  const d = new Date(`${iso}T12:00:00`);
  const name = (weekday: "narrow" | "long") =>
    new Intl.DateTimeFormat("fa-IR", { weekday }).format(d);
  return { short: name("narrow"), full: name("long") };
}

/**
 * Seven-day review forecast straight out of SM-2's `next_review_at`.
 * Day 0 folds in everything overdue — it is exactly what today's queue serves.
 * Columns on one baseline, today in gold, so a heavy day shows at a glance.
 */
export function UpcomingReviews({ days }: UpcomingReviewsProps) {
  const max = useMemo(() => Math.max(1, ...days.map((d) => d.count)), [days]);
  const total = useMemo(() => days.reduce((s, d) => s + d.count, 0), [days]);
  const { ref, entered } = useInViewOnce<HTMLOListElement>();

  if (total === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        در هفت روز آینده مروری برنامه‌ریزی نشده است.
      </p>
    );
  }

  return (
    <figure className="m-0 flex flex-1 flex-col gap-5">
      <figcaption className="text-sm leading-relaxed text-muted-foreground">
        <span className="font-display text-3xl font-bold tabular-nums text-foreground">
          {faNum(total)}
        </span>{" "}
        مرور در ۷ روز آینده
        {days[0].count > 0 && (
          <span className="block text-xs">
            «امروز» مرورهای عقب‌افتاده را هم در خود دارد.
          </span>
        )}
      </figcaption>

      {/* RTL puts "امروز" at the right. */}
      <ol ref={ref} className="flex min-h-[11rem] flex-1 items-stretch gap-2">
        {days.map((day, i) => {
          const isToday = i === 0;
          const label = dayLabel(day.date, i);
          return (
            <li
              key={day.date}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
              title={`${label.full}: ${faNum(day.count)} مرور`}
            >
              <span className="flex w-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-bold tabular-nums text-foreground">
                  {day.count > 0 ? faNum(day.count) : "—"}
                </span>
                <span
                  data-entered={entered}
                  className={cn(
                    "chart-review-fill max-w-[2.5rem] !rounded-full",
                    day.count === 0
                      ? "bg-muted"
                      : isToday
                        ? "bg-primary"
                        : "upcoming-day",
                  )}
                  style={{
                    height:
                      day.count === 0
                        ? "0.5rem"
                        : `${Math.max(14, (day.count / max) * 82)}%`,
                  }}
                />
              </span>
              <span
                className={cn(
                  "w-full text-center text-xs",
                  isToday
                    ? "font-bold text-foreground"
                    : "text-muted-foreground",
                )}
              >
                <span aria-hidden="true">{label.short}</span>
                <span className="sr-only">{label.full}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
