import { useMemo } from "react";
import { Clock, Flame, Repeat2, Target } from "lucide-react";
import { AnimatedNumber } from "../ui/animated-number";
import { Reveal } from "../ui/reveal";
import { faNum, faStudyDate } from "../../lib/format";
import type { DashboardGlobalStats, HeatmapDay } from "../../types";

interface GlobalStatsProps {
  stats: DashboardGlobalStats;
  /** Daily review counts, oldest first; the last seven draw the week. */
  days: HeatmapDay[];
}

/** Dots per day. The busiest day of the week fills its whole column. */
const DOTS = 5;

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" });

/** The last seven days as columns of dots, today in gold. */
function WeekDots({ days }: { days: HeatmapDay[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <ol className="week-dots" aria-label="مرورهای هفت روز اخیر">
      {days.map((day, i) => {
        const today = i === days.length - 1;
        const filled = Math.ceil((day.count / max) * DOTS);
        const label = `${today ? "امروز" : faStudyDate(day.date)}: ${faNum(day.count)} مرور`;
        return (
          <li key={day.date} data-today={today} title={label}>
            <span className="sr-only">{label}</span>
            <span className="week-dots-column" aria-hidden="true">
              {Array.from({ length: DOTS }, (_, dot) => (
                <span key={dot} data-filled={dot < filled} />
              ))}
            </span>
            <span className="week-dots-day" aria-hidden="true">
              {weekday.format(new Date(`${day.date}T12:00:00`))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * «وضعیتم چطور است؟» — the streak with the week that made it, then three
 * numbers on coloured tiles. Every tile has a written zero state: four «۰» in a
 * row reads as a broken dashboard rather than a new account.
 */
export function GlobalStats({ stats, days }: GlobalStatsProps) {
  const week = useMemo(() => days.slice(-7), [days]);
  // accuracyRate is 0 both when there are no answers and when every answer was
  // wrong; the latter effectively never happens, so treat 0 as "no data yet".
  const tiles = [
    {
      icon: Target,
      tint: "bg-tint-mint",
      label: "دقت",
      value: <AnimatedNumber value={stats.accuracyRate} percent />,
      empty: stats.accuracyRate === 0,
      emptyLabel: "هنوز مروری نداری",
    },
    {
      icon: Repeat2,
      tint: "bg-tint-gold",
      label: "مرور امروز",
      value: <AnimatedNumber value={stats.reviewsToday} />,
      empty: stats.reviewsToday === 0,
      emptyLabel: "امروز شروع نشده",
    },
    {
      icon: Clock,
      tint: "bg-tint-azure",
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
        className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-6"
      >
        <article className="surface col-span-3 flex items-center justify-between gap-4 rounded-[2rem] p-5 sm:px-7">
          <div className="min-w-0">
            <Flame
              className="h-9 w-9 fill-coral stroke-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {stats.currentStreak === 0 ? (
              <p className="mt-3 text-base font-bold leading-relaxed text-foreground">
                پشتکارت از امروز شروع می‌شود
              </p>
            ) : (
              <>
                <p className="mt-2 font-display text-5xl font-black leading-none tabular-nums text-foreground sm:text-6xl">
                  <AnimatedNumber value={stats.currentStreak} />
                </p>
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                  روز پشت سر هم
                </p>
              </>
            )}
          </div>
          {week.length > 0 && <WeekDots days={week} />}
        </article>

        {tiles.map(({ icon: Icon, tint, label, value, empty, emptyLabel }) => (
          <article
            key={label}
            className={`${tint} flex min-w-0 flex-col justify-between gap-4 rounded-[1.75rem] p-4 text-foreground sm:p-5`}
          >
            <Icon className="h-6 w-6" strokeWidth={2.25} aria-hidden="true" />
            <div>
              {empty ? (
                <p className="text-xs font-bold leading-relaxed">
                  {emptyLabel}
                </p>
              ) : (
                <p className="font-display text-3xl font-black leading-none tabular-nums sm:text-4xl">
                  {value}
                </p>
              )}
              <p className="mt-2 text-xs leading-snug opacity-80">{label}</p>
            </div>
          </article>
        ))}
      </section>
    </Reveal>
  );
}
