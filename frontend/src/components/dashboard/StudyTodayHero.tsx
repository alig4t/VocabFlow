import { useNavigate } from "react-router-dom";
import { ArrowLeft, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { HeroSun } from "./HeroSun";
import { StudyDirectionSwitch } from "./StudyDirectionSwitch";
import { useStudyToday } from "@/hooks/useStudy";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { faNum } from "@/lib/format";
import { isNative } from "@/lib/platform";

/** With no number to show, the disc teaches a word that fits the moment. */
const DISC_WORDS = {
  done: { fa: "آفرین", en: "well done" },
  rest: { fa: "استراحت", en: "rest" },
  empty: { fa: "سلام", en: "hello" },
  error: { fa: "ای وای", en: "oops" },
} as const;

function HeroSkeleton() {
  return (
    <div
      className="hero-layout"
      aria-label="در حال بارگذاری مطالعه امروز"
      aria-busy="true"
    >
      <HeroSun />
      <div className="hero-sheet">
        <Skeleton className="h-10 w-56 rounded-full" />
        <Skeleton className="mt-4 h-4 w-40 rounded-full" />
        <div className="hero-controls">
          <Skeleton className="h-16 w-full rounded-full" />
          <Skeleton className="mt-3 h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * «امروز چه کار کنم؟» — a flat yellow sky behind the merged navbar and the
 * transparent native status bar, with the study day as a rising sun: the words
 * left on its disc, the progress in its rays. Beside it (under it on a phone)
 * stand the lesson, the one primary action and the direction.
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
  const finished = hasPlans && done && !failed && reviewed > 0;
  const word = failed
    ? DISC_WORDS.error
    : !hasPlans
      ? DISC_WORDS.empty
      : !done
        ? null
        : reviewed > 0
          ? DISC_WORDS.done
          : DISC_WORDS.rest;
  const heading = failed
    ? "برنامه بارگذاری نشد"
    : !hasPlans
      ? "اولین کتابت را انتخاب کن"
      : done
        ? reviewed > 0
          ? "مطالعه‌ی امروز تمام شد"
          : "امروز کاری نمانده"
        : plan?.currentLesson != null
          ? `${plan.continueLesson ? "ادامه‌ی" : "شروع"} درس ${faNum(plan.currentLesson)}`
          : meta?.plans.length
            ? "فقط مرورها مانده‌اند"
            : "واژه‌های امروز";
  const description = failed
    ? "دوباره تلاش کن تا برنامه‌ات را ببینی."
    : !hasPlans
      ? "برنامه‌ی روزانه‌ات را ما می‌چینیم."
      : done
        ? reviewed > 0
          ? "تبریک میگم! تا فردا خیالت راحت."
          : "برای امروز واژه‌ای باقی نمانده."
        : [
            meta?.dueCount && `${faNum(meta.dueCount)} مرور`,
            meta?.newCount && `${faNum(meta.newCount)} واژه‌ی جدید`,
          ]
            .filter(Boolean)
            .join(" و ");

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
            <HeroSun
              reviewed={reviewed}
              planned={hasPlans && !failed ? planned : 0}
              complete={finished}
            >
              {word ? (
                <p key={word.en} className="hero-disc-word" aria-hidden="true">
                  {word.fa}
                  <span dir="ltr">{word.en}</span>
                </p>
              ) : (
                <p className="hero-disc-count">
                  <span className="dashboard-hero-workload">
                    <AnimatedNumber value={remaining} />
                  </span>{" "}
                  <span>
                    {reviewed > 0
                      ? `واژه مانده از ${faNum(planned)}`
                      : "واژه برای امروز"}
                  </span>
                </p>
              )}
            </HeroSun>

            <div className="hero-sheet">
              <h2 className="dashboard-hero-heading ui-enter">{heading}</h2>
              <p className="dashboard-hero-description">
                {word === null && plan && (
                  <bdi className="hero-book">{plan.bookTitle}</bdi>
                )}
                {description}
              </p>

              <div className="hero-controls">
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
                  <span className="hero-cta-nub" aria-hidden="true">
                    {failed ? <RotateCw /> : <ArrowLeft />}
                  </span>
                </button>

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
          </div>
        )}
      </div>
    </section>
  );
}
