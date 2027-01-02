import {
  AlarmClock,
  BookCheck,
  CalendarCheck,
  Check,
  Clock,
  Flame,
  GraduationCap,
  Repeat2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "../ui/animated-number";
import { Reveal } from "../ui/reveal";
import { ScoreRing } from "./ScoreRing";
import { StatDiscs } from "./StatDiscs";
import { faNum, faStudyDate } from "../../lib/format";
import { persianWeek, type WeekDay } from "../../lib/week";
import type { LearningStats } from "../../types";

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" });

/** This week, شنبه to جمعه, on the yellow field: a day with any review is ticked. */
function StreakWeek({ days }: { days: WeekDay[] }) {
  return (
    <ol className="streak-week" aria-label="روزهای این هفته">
      {days.map((day) => {
        const today = day.when === "today";
        const future = day.when === "future";
        const active = day.count > 0;
        return (
          <li key={day.date}>
            <span className="sr-only">
              {future
                ? `${faStudyDate(day.date)}: هنوز نرسیده`
                : `${today ? "امروز" : faStudyDate(day.date)}: ${faNum(day.count)} مرور`}
            </span>
            <span
              className="streak-week-day"
              data-active={active}
              data-today={today}
              data-future={future}
              aria-hidden="true"
            >
              {active && <Check className="h-4 w-4" strokeWidth={3.5} />}
            </span>
            <span
              className={`text-[11px] leading-none ${today ? "font-bold" : ""}`}
              aria-hidden="true"
            >
              {weekday.format(new Date(`${day.date}T12:00:00`))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CountCard({
  icon: Icon,
  value,
  label,
  emptyLabel,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
  emptyLabel: string;
}) {
  return (
    <article className="surface relative flex min-h-[6.5rem] flex-col justify-end rounded-3xl p-4">
      <Icon
        className="absolute left-4 top-4 h-5 w-5 text-muted-foreground"
        aria-hidden="true"
      />
      {value === 0 ? (
        <p className="pe-7 text-sm font-bold leading-relaxed text-foreground">
          {emptyLabel}
        </p>
      ) : (
        <p className="font-display text-4xl font-black leading-tight tabular-nums text-foreground">
          <AnimatedNumber value={value} />
        </p>
      )}
      <p className="text-xs text-muted-foreground">{label}</p>
    </article>
  );
}

interface StatsOverviewProps {
  stats: LearningStats;
  currentStreak: number;
  learnedWords: number;
  dueNow: number;
}

/**
 * The top of the statistics page. Each number takes the shape that suits it —
 * the streak its week, accuracy a ring, lifetime totals a light row — so the
 * page opens on a picture of the learner instead of a table of cells.
 */
export function StatsOverview({
  stats,
  currentStreak,
  learnedWords,
  dueNow,
}: StatsOverviewProps) {
  const { totals, records } = stats;
  const week = persianWeek(stats.heatmap);
  const inHours = totals.studyMinutes >= 60;

  return (
    <Reveal>
      <section
        aria-label="خلاصه آمار"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
      >
        <article className="on-gold gold-field col-span-2 flex flex-col justify-between gap-5 rounded-3xl p-5 lg:row-span-2 lg:p-6">
          <div className="flex items-start justify-between gap-3">
            {currentStreak === 0 ? (
              <p className="text-lg font-black leading-relaxed">
                پشتکارت با مطالعه‌ی امروز شروع می‌شود
              </p>
            ) : (
              <p className="flex items-baseline gap-2.5">
                <span className="font-display text-6xl font-black leading-none tabular-nums lg:text-7xl">
                  <AnimatedNumber value={currentStreak} />
                </span>
                <span className="text-base font-bold">روز پشت سر هم</span>
              </p>
            )}
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          {week.length > 0 && <StreakWeek days={week} />}
          {records.longestStreak > 0 && (
            <p className="text-xs font-bold">
              {currentStreak >= records.longestStreak
                ? "این بهترین رکورد توست"
                : `بهترین رکوردت ${faNum(records.longestStreak)} روز بوده`}
            </p>
          )}
        </article>

        <article className="surface row-span-2 flex flex-col items-center justify-center rounded-3xl p-4 text-center">
          {totals.reviews === 0 ? (
            <p className="text-sm font-bold leading-relaxed text-foreground">
              دقتت بعد از اولین مرور اینجا می‌آید
            </p>
          ) : (
            <>
              <ScoreRing percent={stats.accuracy} label="دقت" />
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                درستی پاسخ‌ها در کل مرورها
              </p>
            </>
          )}
        </article>
        <CountCard
          icon={BookCheck}
          value={learnedWords}
          label="واژه‌ی یادگرفته"
          emptyLabel="با اولین جلسه پر می‌شود"
        />
        <CountCard
          icon={AlarmClock}
          value={dueNow}
          label="موعد مرور امروز"
          emptyLabel="چیزی عقب نیفتاده"
        />

        {stats.hasEvents && (
          <article className="surface col-span-2 rounded-3xl px-2 py-5 lg:col-span-4">
            <StatDiscs
              items={[
                { icon: Repeat2, value: totals.reviews, label: "مرور" },
                {
                  icon: Clock,
                  value: inHours
                    ? Math.round(totals.studyMinutes / 60)
                    : totals.studyMinutes,
                  label: inHours ? "ساعت مطالعه" : "دقیقه مطالعه",
                },
                {
                  icon: GraduationCap,
                  value: totals.sessions,
                  label: "جلسه",
                },
                {
                  icon: CalendarCheck,
                  value: totals.activeDays,
                  label: "روز فعال",
                },
              ]}
            />
          </article>
        )}
      </section>
    </Reveal>
  );
}
