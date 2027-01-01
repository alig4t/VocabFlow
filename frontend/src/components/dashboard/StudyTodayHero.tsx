import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { StudyDirectionSwitch } from "./StudyDirectionSwitch";
import { BookTower } from "./BookTower";
import { useStudyToday } from "@/hooks/useStudy";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { useAuthStore } from "@/store/authStore";
import { faNum, faPercent } from "@/lib/format";
import { isNative } from "@/lib/platform";
import { cn } from "@/lib/utils";
import type { ReviewMode, Word } from "@/types";

/** The study day turns over at 06:00, so "today" before that is still yesterday. */
const DAY_START_MS = 6 * 60 * 60 * 1000;
const todayFormatter = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** The shelf the books stand on: today's queue, filled as it is answered. */
function ProgressShelf({
  reviewed,
  planned,
}: {
  reviewed: number;
  planned: number;
}) {
  const progress = Math.min(100, Math.max(0, (reviewed / planned) * 100));
  // Never draw a finished bar for an unfinished day, or an empty one after the
  // first answer.
  const filled =
    reviewed >= planned
      ? 100
      : Math.min(94, Math.max(reviewed > 0 ? 9 : 0, progress));
  const caption = (
    <>
      <span>
        <strong>{faNum(reviewed)}</strong> از {faNum(planned)} واژه‌ی امروز
      </span>
      <strong>{faPercent(progress)}</strong>
    </>
  );

  return (
    <div
      className="hero-shelf"
      role="progressbar"
      aria-label="پیشرفت مطالعه امروز"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      aria-valuetext={`${faNum(reviewed)} از ${faNum(planned)} واژه مرور شده`}
    >
      <span className="hero-shelf-row" aria-hidden="true">
        {caption}
      </span>
      {/* The same words in reverse colours, uncovered as the day goes on. */}
      <span
        className="hero-shelf-row hero-shelf-fill"
        style={{ clipPath: `inset(0 0 0 ${100 - filled}% round 0.75rem)` }}
        aria-hidden="true"
      >
        {caption}
      </span>
    </div>
  );
}

/** First sense only — a bubble has room for one meaning, not the whole entry. */
function firstSense(text: string): string {
  return text.split(/[،,؛;]/)[0].trim() || text;
}

/** The reader asks a real word from today's queue; the answer waits in /study. */
function WordBubble({
  word,
  direction,
}: {
  word: Word;
  direction: ReviewMode;
}) {
  const fromEnglish = direction === "EN_TO_FA";
  const text = fromEnglish ? word.eng : firstSense(word.per);
  return (
    <Link
      to="/study"
      className="hero-bubble"
      aria-label={`شروع مطالعه؛ یکی از واژه‌های امروز: ${text}`}
    >
      <span
        dir={fromEnglish ? "ltr" : "rtl"}
        data-long={text.length > 13}
        className={cn(
          "hero-bubble-word",
          fromEnglish ? "font-latin" : "font-display",
        )}
      >
        {text}
      </span>
      <span className="hero-bubble-ask">
        {fromEnglish ? "معنی‌اش یادت هست؟" : "به انگلیسی چه می‌شود؟"}
      </span>
    </Link>
  );
}

function HeroSkeleton() {
  return (
    <div aria-label="در حال بارگذاری مطالعه امروز" aria-busy="true">
      <div className="dashboard-hero-main">
        <div className="dashboard-hero-copy pb-6">
          <Skeleton className="dashboard-hero-skeleton h-24 w-28 rounded-3xl" />
          <Skeleton className="dashboard-hero-skeleton mt-4 h-6 w-32 rounded-full" />
          <Skeleton className="dashboard-hero-skeleton mt-4 h-16 w-40 max-w-full rounded-3xl" />
        </div>
        <BookTower progress={0} />
      </div>
      <Skeleton className="dashboard-hero-skeleton h-12 w-full rounded-2xl" />
      <div className="dashboard-hero-controls">
        <Skeleton className="dashboard-hero-skeleton h-[4.5rem] w-full rounded-3xl" />
        <Skeleton className="dashboard-hero-skeleton h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

/**
 * «امروز چه کار کنم؟» — a gold field cut on a slant, running behind the merged
 * navbar and the transparent native status bar. Today's count on one side; on
 * the other a reader on a pile of books that grows with the day's progress.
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
  const word = data?.due[0] ?? data?.new[0];
  const direction = meta?.direction ?? settings?.studyDirection ?? "EN_TO_FA";

  return (
    <section
      dir="rtl"
      className="dashboard-today-hero page-bleed-under-nav on-gold"
      aria-label="مطالعه امروز"
    >
      <div className="hero-ground gold-field" aria-hidden="true" />
      <div className="dashboard-hero-inner">
        <p className="dashboard-hero-eyebrow">
          {/* The offline app has one unnamed local user. */}
          {userName && !isNative() ? `سلام ${userName}، ${today}` : today}
        </p>

        {isLoading ? (
          <HeroSkeleton />
        ) : (
          <>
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
                      <dt>جدید</dt>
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
                {word && !failed && (
                  <WordBubble word={word} direction={direction} />
                )}
              </div>

              <BookTower
                progress={planned > 0 ? reviewed / planned : 0}
                done={hasPlans && done && !failed}
                celebrate={reviewed > 0}
              />
            </div>

            {failed || !hasPlans ? (
              <div className="hero-shelf hero-shelf-plain" aria-hidden="true" />
            ) : planned > 0 ? (
              <ProgressShelf reviewed={reviewed} planned={planned} />
            ) : (
              <p className="hero-shelf">
                <span className="hero-shelf-row !justify-start">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  برای امروز واژه‌ای باقی نمانده.
                </span>
              </p>
            )}

            <div className="dashboard-hero-controls">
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
                <span className="min-w-0 flex-1">
                  <span className="block">
                    {failed
                      ? "تلاش دوباره"
                      : !hasPlans
                        ? "انتخاب اولین کتاب"
                        : done
                          ? "مشاهده پیشرفت"
                          : reviewed > 0
                            ? "ادامه مطالعه"
                            : "شروع مطالعه"}
                  </span>
                  {lessonLabel && hasPlans && !done && !failed && (
                    <span className="dashboard-hero-lesson" title={lessonLabel}>
                      {lessonLabel}
                    </span>
                  )}
                </span>
                <span className="hero-chevrons" aria-hidden="true">
                  <ChevronLeft />
                  <ChevronLeft />
                  <ChevronLeft />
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
          </>
        )}
      </div>
    </section>
  );
}
