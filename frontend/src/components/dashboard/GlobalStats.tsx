import { useMemo } from "react";
import { Flame } from "lucide-react";
import { AnimatedNumber } from "../ui/animated-number";
import { Reveal } from "../ui/reveal";
import { faNum, faStudyDate } from "../../lib/format";
import { persianWeek, type WeekDay } from "../../lib/week";
import type { DashboardGlobalStats, HeatmapDay } from "../../types";

interface GlobalStatsProps {
  stats: DashboardGlobalStats;
  /** Daily review counts, oldest first, ending today; they fill the week. */
  days: HeatmapDay[];
}

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" });

/** This week, شنبه to جمعه, each day holding its count; fuller days are deeper. */
function Week({ days }: { days: WeekDay[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <ol className="week-strip" aria-label="مرورهای این هفته">
      {days.map((day) => {
        const today = day.when === "today";
        const label =
          day.when === "future"
            ? `${faStudyDate(day.date)}: هنوز نرسیده`
            : `${today ? "امروز" : faStudyDate(day.date)}: ${faNum(day.count)} مرور`;
        const level =
          day.count === 0 ? 0 : Math.max(1, Math.ceil((day.count / max) * 3));
        return (
          <li key={day.date} data-today={today} title={label}>
            <span className="sr-only">{label}</span>
            <span className="week-strip-name" aria-hidden="true">
              {weekday.format(new Date(`${day.date}T12:00:00`))}
            </span>
            <span
              className="week-strip-day"
              data-level={level}
              data-future={day.when === "future"}
              aria-hidden="true"
            >
              {day.count > 0 && faNum(day.count)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * «وضعیتم چطور است؟» — the streak with the week that made it, and three
 * numbers under it, on one surface. Every number has a written zero state: a
 * row of «۰» reads as a broken dashboard rather than a new account.
 */
export function GlobalStats({ stats, days }: GlobalStatsProps) {
  const week = useMemo(() => persianWeek(days), [days]);
  // accuracyRate is 0 both when there are no answers and when every answer was
  // wrong; the latter effectively never happens, so treat 0 as "no data yet".
  const numbers = [
    {
      label: "دقت",
      value: <AnimatedNumber value={stats.accuracyRate} percent />,
      empty: stats.accuracyRate === 0,
      emptyLabel: "هنوز مروری نداری",
    },
    {
      label: "مرور امروز",
      value: <AnimatedNumber value={stats.reviewsToday} />,
      empty: stats.reviewsToday === 0,
      emptyLabel: "امروز شروع نشده",
    },
    {
      label: "دقیقه در جلسه",
      value: <AnimatedNumber value={stats.avgStudyMinutes} />,
      empty: stats.avgStudyMinutes === 0,
      emptyLabel: "هنوز جلسه‌ای نبوده",
    },
  ];

  return (
    <Reveal>
      <section
        aria-label="آمار کلی"
        className="surface grid grid-cols-3 rounded-3xl p-5 sm:p-6 lg:grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,0.5fr))] lg:items-center"
      >
        <article className="col-span-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:col-span-1 lg:flex-col lg:items-stretch lg:pe-8 xl:flex-row xl:items-center">
          <p className="flex shrink-0 items-center gap-2 text-base font-bold text-foreground">
            <Flame
              className="h-6 w-6 fill-primary text-foreground"
              aria-hidden="true"
            />
            {stats.currentStreak === 0 ? (
              "پشتکارت از امروز شروع می‌شود"
            ) : (
              <span>
                <span className="font-display text-2xl font-black tabular-nums">
                  <AnimatedNumber value={stats.currentStreak} />
                </span>{" "}
                روز پشت سر هم
              </span>
            )}
          </p>
          {week.length > 0 && <Week days={week} />}
        </article>

        {numbers.map(({ label, value, empty, emptyLabel }, i) => (
          <article
            key={label}
            className={`mt-5 flex min-w-0 flex-col justify-end border-border pt-5 max-lg:border-t lg:mt-0 lg:border-s lg:py-1 lg:ps-6 ${i > 0 ? "ps-3 sm:ps-5" : ""}`}
          >
            {empty ? (
              <p className="text-xs font-bold leading-relaxed text-foreground">
                {emptyLabel}
              </p>
            ) : (
              <p className="font-display text-2xl font-black leading-none tabular-nums text-foreground sm:text-3xl">
                {value}
              </p>
            )}
            <p className="mt-2 text-xs leading-snug text-muted-foreground">
              {label}
            </p>
          </article>
        ))}
      </section>
    </Reveal>
  );
}
