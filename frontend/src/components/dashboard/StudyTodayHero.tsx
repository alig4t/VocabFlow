import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { StudyDirectionSwitch } from "./StudyDirectionSwitch";
import { TodayDeck } from "./TodayDeck";
import { useStudyToday } from "@/hooks/useStudy";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { useAuthStore } from "@/store/authStore";
import { faNum, faPercent } from "@/lib/format";
import { isNative } from "@/lib/platform";

/** The study day turns over at 06:00, so "today" before that is still yesterday. */
const DAY_START_MS = 6 * 60 * 60 * 1000;
const todayFormatter = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Beyond this the ticks blur together, so each one stands for several words. */
const MAX_TICKS = 60;

/** Angles of the leaves fanned out behind the deck. */
const LEAVES = [-30, -6, 18, 42, 66];

/** One tick per word of today's queue; filled ticks are already answered. */
function ProgressRuler({
  reviewed,
  planned,
}: {
  reviewed: number;
  planned: number;
}) {
  const progress = Math.min(100, Math.max(0, (reviewed / planned) * 100));
  const ticks = Math.min(planned, MAX_TICKS);
  // Never draw a finished ruler for an unfinished day, or an empty one after
  // the first answer.
  const filled =
    reviewed >= planned
      ? ticks
      : Math.min(
          ticks - 1,
          Math.max(reviewed > 0 ? 1 : 0, Math.round((progress / 100) * ticks)),
        );

  return (
    <div className="dashboard-hero-progress">
      <div className="dashboard-hero-progress-caption" aria-hidden="true">
        <span>
          <strong>{faNum(reviewed)}</strong> از {faNum(planned)} واژه‌ی امروز
        </span>
        <strong>{faPercent(progress)}</strong>
      </div>
      <div
        className="hero-ruler"
        role="progressbar"
        aria-label="پیشرفت مطالعه امروز"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-valuetext={`${faNum(reviewed)} از ${faNum(planned)} واژه مرور شده`}
      >
        {Array.from({ length: ticks }, (_, i) => (
          <span
            key={i}
            data-filled={i < filled}
            data-next={i === filled}
            style={
              i < filled
                ? { animationDelay: `${240 + Math.min(i, 40) * 14}ms` }
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div
      className="dashboard-hero-main"
      aria-label="در حال بارگذاری مطالعه امروز"
      aria-busy="true"
    >
      <div className="dashboard-hero-copy">
        <Skeleton className="dashboard-hero-skeleton h-24 w-32 rounded-2xl sm:h-36 sm:w-56" />
        <Skeleton className="dashboard-hero-skeleton mt-4 h-6 w-36 sm:w-64" />
      </div>
      <Skeleton className="dashboard-hero-skeleton mx-3 h-48 w-36 rounded-3xl sm:mx-8 sm:h-64 sm:w-52" />
      <div className="dashboard-hero-controls">
        <Skeleton className="dashboard-hero-skeleton h-14 w-full rounded-2xl" />
        <Skeleton className="dashboard-hero-skeleton h-12 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/**
 * «امروز چه کار کنم؟» — the gold field running behind the merged navbar and the
 * transparent native status bar, with today's count on one side and the deck
 * it refers to on the other.
 */
export function StudyTodayHero() {
  const navigate = useNavigate();
  const userName = useAuthStore((s) => s.user?.name);
  const { data, isLoading, isError, refetch } = useStudyToday();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const switching = updateSettings.isPending;
  const meta = data?.meta;
  const remaining = (meta?.dueCount ?? 0) + (meta?.newCount ?? 0);
  const reviewed = meta?.reviewedToday ?? 0;
  const planned = remaining + reviewed;
  const done = remaining === 0;
  const hasPlans = !!meta?.hasPlans;
  const failed = isError && !data;
  const plan = meta?.plans.find((p) => p.currentLesson != null);
  const lessonLabel =
    plan && plan.currentLesson != null
      ? // FSI…PDI keeps an English title that starts with digits in order.
        `${plan.continueLesson ? "ادامه‌ی" : "شروع"} درس ${faNum(plan.currentLesson)} از \u2068${plan.bookTitle}\u2069`
      : meta?.plans.length
        ? "فقط مرورها باقی مانده‌اند"
        : null;
  const today = todayFormatter.format(new Date(Date.now() - DAY_START_MS));
  const direction = meta?.direction ?? settings?.studyDirection ?? "EN_TO_FA";

  return (
    <section
      dir="rtl"
      className="dashboard-today-hero page-bleed-under-nav on-gold gold-field"
      aria-label="مطالعه امروز"
    >
      <div className="gold-leaves" aria-hidden="true">
        {LEAVES.map((angle, i) => (
          <span
            key={angle}
            style={
              {
                "--leaf": `${angle}deg`,
                animationDelay: `${i * 70}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="dashboard-hero-inner">
        <p className="dashboard-hero-eyebrow">
          {/* The offline app has one unnamed local user. */}
          {userName && !isNative() ? `سلام ${userName}، ${today}` : today}
        </p>

        {isLoading ? (
          <HeroSkeleton />
        ) : (
          <div className="dashboard-hero-main">
            <div className="dashboard-hero-copy">
              <h2 className="dashboard-hero-heading ui-enter">
                {failed ? (
                  <>
                    برنامه امروز
                    <span>بارگذاری نشد.</span>
                  </>
                ) : !hasPlans ? (
                  <>
                    یک کتاب انتخاب کن
                    <span>و مطالعه را شروع کن.</span>
                  </>
                ) : done ? (
                  reviewed > 0 ? (
                    <>
                      مطالعه‌ی امروز تمام شد.
                      <span>تبریک میگم!</span>
                    </>
                  ) : (
                    <>
                      امروز، خیالت راحت.
                      <span>برای امروز کاری نمانده.</span>
                    </>
                  )
                ) : (
                  <>
                    <span
                      className="dashboard-hero-workload"
                      data-digits={String(remaining).length}
                    >
                      <AnimatedNumber value={remaining} />
                    </span>{" "}
                    <span className="dashboard-hero-workload-unit">
                      واژه برای امروز
                    </span>
                  </>
                )}
              </h2>
              {hasPlans && !done && !failed && (
                <dl className="dashboard-hero-queue">
                  <div>
                    <dt>مرور</dt>
                    <dd>{faNum(meta?.dueCount ?? 0)}</dd>
                  </div>
                  <div>
                    <dt>واژه جدید</dt>
                    <dd>{faNum(meta?.newCount ?? 0)}</dd>
                  </div>
                </dl>
              )}
              {(failed || !hasPlans) && (
                <p className="dashboard-hero-description">
                  {failed
                    ? "دوباره تلاش کن تا برنامه‌ات را ببینی."
                    : "از کتابخانه انتخاب کن؛ برنامه روزانه‌ات را ما می‌چینیم."}
                </p>
              )}
            </div>

            {!failed && (
              <TodayDeck
                word={data?.due[0] ?? data?.new[0]}
                direction={direction}
                done={hasPlans && done}
                celebrate={reviewed > 0}
              />
            )}

            <div className="dashboard-hero-controls">
              <Button
                className="dashboard-hero-cta"
                // The queue on screen still belongs to the previous direction.
                disabled={switching}
                onClick={() =>
                  failed
                    ? void refetch()
                    : navigate(
                        !hasPlans
                          ? "/library"
                          : done
                            ? "/statistics"
                            : "/study",
                      )
                }
              >
                {failed
                  ? "تلاش دوباره"
                  : !hasPlans
                    ? "انتخاب اولین کتاب"
                    : done
                      ? "مشاهده پیشرفت"
                      : reviewed > 0
                        ? "ادامه مطالعه"
                        : "شروع مطالعه"}
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </Button>
              {meta && hasPlans && !failed && (
                <StudyDirectionSwitch
                  value={settings?.studyDirection ?? meta.direction}
                  disabled={switching}
                  onChange={(studyDirection) =>
                    updateSettings.mutateAsync({ studyDirection })
                  }
                />
              )}
              {lessonLabel && hasPlans && !done && (
                <p className="dashboard-hero-lesson" title={lessonLabel}>
                  {lessonLabel}
                </p>
              )}
            </div>
          </div>
        )}

        {!isLoading &&
          !failed &&
          hasPlans &&
          (planned > 0 ? (
            <ProgressRuler reviewed={reviewed} planned={planned} />
          ) : (
            <p className="dashboard-hero-rest dashboard-hero-progress">
              <Check className="h-4 w-4 text-primary" aria-hidden="true" />
              برای امروز واژه‌ای باقی نمانده.
            </p>
          ))}
      </div>
      <div className="dashboard-hero-lip" aria-hidden="true" />
    </section>
  );
}
