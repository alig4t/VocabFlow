import { useNavigate } from "react-router-dom";
import { ArrowLeft, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { HeroDoodle, type HeroDoodleName } from "./HeroDoodle";
import { StudyDirectionSwitch } from "./StudyDirectionSwitch";
import { useStudyToday } from "@/hooks/useStudy";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { faNum } from "@/lib/format";
import { isNative } from "@/lib/platform";

function DayProgress({
  reviewed,
  planned,
}: {
  reviewed: number;
  planned: number;
}) {
  const progress = Math.min(100, Math.max(0, (reviewed / planned) * 100));
  return (
    <div
      className="hero-progress"
      role="progressbar"
      aria-label="پیشرفت مطالعه امروز"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      aria-valuetext={`${faNum(reviewed)} از ${faNum(planned)} واژه مرور شده`}
    >
      <span className="hero-progress-label">
        <strong>{faNum(reviewed)}</strong> از {faNum(planned)}
      </span>
      <span className="hero-progress-track">
        <span style={{ width: `${progress}%` }} />
      </span>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div
      className="hero-layout"
      aria-label="در حال بارگذاری مطالعه امروز"
      aria-busy="true"
    >
      <div className="hero-art" />
      <div className="hero-sheet">
        <Skeleton className="mx-auto h-10 w-56 rounded-full" />
        <Skeleton className="mx-auto mt-4 h-4 w-40 rounded-full" />
        <Skeleton className="mt-7 h-14 w-full rounded-full" />
        <Skeleton className="mt-4 h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

/**
 * «امروز چه کار کنم؟» — a flat yellow field behind the merged navbar and the
 * transparent native status bar, with a character that follows the day: about
 * to read, reading, resting. The white sheet says what is left and holds the
 * day's progress and the one primary action.
 */
export function StudyTodayHero() {
  const navigate = useNavigate();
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
  const finished = hasPlans && done && !failed && reviewed > 0;
  const doodle: HeroDoodleName = failed
    ? "error"
    : !hasPlans
      ? "empty"
      : done
        ? "done"
        : reviewed > 0
          ? "reading"
          : "start";

  return (
    <section
      dir="rtl"
      className="dashboard-today-hero page-bleed-under-nav on-gold"
      data-native={isNative()}
      aria-label="مطالعه امروز"
    >
      <div className="hero-ground gold-field" aria-hidden="true" />
      <div className="dashboard-hero-inner">
        {isLoading ? (
          <HeroSkeleton />
        ) : (
          <div className="hero-layout">
            <HeroDoodle name={doodle} complete={finished} />

            <div className="hero-sheet">
              <h2 className="dashboard-hero-heading ui-enter">
                {failed ? (
                  <>برنامه بارگذاری نشد</>
                ) : !hasPlans ? (
                  <>اولین کتابت را انتخاب کن</>
                ) : done ? (
                  reviewed > 0 ? (
                    <>مطالعه‌ی امروز تمام شد</>
                  ) : (
                    <>امروز کاری نمانده</>
                  )
                ) : (
                  <>
                    <span className="dashboard-hero-workload">
                      <AnimatedNumber value={remaining} />
                    </span>{" "}
                    واژه برای امروز
                  </>
                )}
              </h2>
              <p className="dashboard-hero-description">
                {failed
                  ? "دوباره تلاش کن تا برنامه‌ات را ببینی."
                  : !hasPlans
                    ? "برنامه‌ی روزانه‌ات را ما می‌چینیم."
                    : done
                      ? reviewed > 0
                        ? "تبریک میگم! تا فردا خیالت راحت."
                        : "برای امروز واژه‌ای باقی نمانده."
                      : `${faNum(meta?.dueCount ?? 0)} مرور و ${faNum(meta?.newCount ?? 0)} واژه‌ی جدید`}
                {lessonLabel && hasPlans && !done && !failed && (
                  <span className="block">{lessonLabel}</span>
                )}
              </p>

              <div className="hero-actions">
                {hasPlans && !failed && planned > 0 && (
                  <DayProgress reviewed={reviewed} planned={planned} />
                )}
                <button
                  type="button"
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
                  {failed ? (
                    <RotateCw aria-hidden="true" />
                  ) : (
                    <ArrowLeft aria-hidden="true" />
                  )}
                </button>
              </div>

              {meta && hasPlans && !failed && (
                <StudyDirectionSwitch
                  value={settings?.studyDirection ?? meta.direction}
                  disabled={switching}
                  onChange={(studyDirection) =>
                    updateSettings.mutateAsync({ studyDirection })
                  }
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
