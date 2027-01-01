import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  ArrowLeft,
  ShieldCheck,
  Brain,
  GalleryVerticalEnd,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { StudyToday } from "@/types";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/format";

function PracticeSection({
  children,
  loading = false,
}: {
  children: ReactNode;
  loading?: boolean;
}) {
  return (
    <section
      aria-busy={loading || undefined}
      aria-label={loading ? "در حال بارگذاری تمرین امروز" : "تمرین امروز"}
      role={loading ? "status" : undefined}
    >
      {children}
    </section>
  );
}

/** Mirrors the single locked row during initial dashboard loading. */
export function TodayPracticeSkeleton() {
  return (
    <PracticeSection loading>
      <Skeleton className="h-28 rounded-[2rem]" />
    </PracticeSection>
  );
}

function PracticeTitle({ title }: { title: string }) {
  if (title === "مرور واژه‌های سخت امروز") {
    return (
      <>
        مرور واژه‌های <span className="text-destructive">سخت</span> امروز
      </>
    );
  }
  if (title === "مرور مجدد واژگان جدید امروز") {
    return (
      <>
        مرور مجدد واژگان <span className="text-success">جدید</span> امروز
      </>
    );
  }
  return title;
}

/**
 * "تمرین: مرور مجدد واژگان جدید امروز" — the reward section on Home.
 *
 * Both practice choices share the dashboard's queue metadata and stay locked until
 * the whole queue is empty.
 */
export function TodayPracticeCard({
  study,
}: {
  study: {
    data?: StudyToday;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
  };
}) {
  const navigate = useNavigate();
  const { data, isLoading, isFetching, isError } = study;

  if (isLoading) return <TodayPracticeSkeleton />;
  if (isError || !data) return null;

  const { dueCount, newCount, introducedToday, hardTodayCount, hasPlans } =
    data.meta;
  const remaining = dueCount + newCount;

  // No practice without plans, or after an empty day with no practice words.
  if (!hasPlans) return null;

  const unlocked = remaining === 0;
  if (unlocked && introducedToday === 0 && !hardTodayCount) return null;

  if (!unlocked) {
    const lockedTitles = [
      ...(newCount > 0 || introducedToday > 0
        ? ["مرور مجدد واژگان جدید امروز"]
        : []),
      "مرور واژه‌های سخت امروز",
    ];

    // One quiet row: a promise for after the session, not a second thing to do.
    return (
      <PracticeSection>
        <div
          aria-disabled="true"
          className="flex flex-col gap-2.5 rounded-[2rem] border-2 border-dashed border-foreground/20 px-5 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6"
        >
          <p className="flex items-center gap-2.5 text-sm font-bold text-foreground">
            <Lock
              className="h-4 w-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            تمرین امروز
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            {lockedTitles.map((title) => (
              <li key={title}>
                <PracticeTitle title={title} />
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed text-muted-foreground sm:ms-auto sm:max-w-[16rem]">
            {introducedToday > 0 &&
              `${faNum(introducedToday)} واژه تا اینجا خوانده‌اید. `}
            با تمام‌کردن مطالعه امروز باز می‌شود.
          </p>
        </div>
      </PracticeSection>
    );
  }

  const choices = [
    ...(introducedToday > 0
      ? [
          {
            title: "مرور مجدد واژگان جدید امروز",
            description: "واژه‌هایی که امروز برای اولین بار خواندید",
            count: introducedToday,
            path: "/review-today",
            action: "شروع تمرین",
            icon: GalleryVerticalEnd,
          },
        ]
      : []),
    ...(hardTodayCount > 0
      ? [
          {
            title: "مرور واژه‌های سخت امروز",
            description: "واژه‌هایی که «سخت» یا «بلد نیستم» پاسخ دادید",
            count: hardTodayCount,
            path: "/review-hard-today",
            action: "تمرین واژه‌های سخت",
            icon: Brain,
          },
        ]
      : []),
  ];

  return (
    <PracticeSection>
      <div className={cn("grid gap-5", choices.length > 1 && "lg:grid-cols-2")}>
        {choices.map(
          ({ title, description, count, path, action, icon: Icon }) => (
            <div
              key={path}
              className={cn(
                "surface flex flex-col gap-5 rounded-[2rem] p-5 sm:p-6",
                choices.length === 1 &&
                  "sm:flex-row sm:items-center sm:justify-between",
              )}
            >
              <div className="flex min-w-0 items-center gap-5">
                {/* The count leads, on the deck's own gold sheet. */}
                <span
                  className="flex h-20 w-16 shrink-0 -rotate-3 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground"
                  aria-hidden="true"
                >
                  <span className="font-display text-3xl font-black leading-none tabular-nums">
                    {faNum(count)}
                  </span>
                  <span className="mt-1.5 text-[11px] font-medium">واژه</span>
                </span>

                <div className="min-w-0 space-y-1.5">
                  <h3 className="text-lg font-bold leading-snug text-foreground">
                    <PracticeTitle title={title} />
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    بدون اثر روی زمان‌بندی مرور
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                variant="ink"
                disabled={isFetching}
                className={cn(
                  "mt-auto w-full shrink-0 gap-2 text-base font-bold",
                  choices.length === 1 && "sm:mt-0 sm:w-auto",
                )}
                onClick={() => navigate(path)}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {action}
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          ),
        )}
      </div>
    </PracticeSection>
  );
}
