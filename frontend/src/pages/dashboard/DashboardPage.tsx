import { useNavigate } from "react-router-dom";
import { Library, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { GlobalStats } from "@/components/dashboard/GlobalStats";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { StudyTodayHero } from "@/components/dashboard/StudyTodayHero";
import {
  TodayPracticeCard,
  TodayPracticeSkeleton,
} from "@/components/dashboard/TodayPracticeCard";
import { WatchlistBookCard } from "@/components/dashboard/WatchlistBookCard";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { MemoryOverview } from "@/components/dashboard/MemoryOverview";
import { UpcomingReviews } from "@/components/dashboard/UpcomingReviews";
import { HardWords } from "@/components/dashboard/HardWords";
import { cn } from "@/lib/utils";
import { useDashboard } from "@/hooks/useDashboard";
import { useStudyToday } from "@/hooks/useStudy";
import { PremiumContent } from "../../components/subscription/PremiumGate";

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-52 rounded-3xl lg:h-28" />
      <TodayPracticeSkeleton />
      <div className="grid gap-4 pt-5 lg:grid-cols-2">
        {[...Array(2)].map((_, i) => (
          <Skeleton key={i} className="h-44 rounded-3xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-3xl" />
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useDashboard();
  const study = useStudyToday();

  return (
    <div dir="rtl" className="dashboard-page relative font-persian">
      {/*
        ① امروز چه کار کنم؟ — the single primary action on the page. A
        full-bleed gold field merged with the navbar (Layout renders the bar
        inside <main> directly above it) and, on desktop, with the sidebar.
        Renders in every state (loading, no plans, done).
      */}
      <StudyTodayHero />

      {/*
        Sections are ordered as questions: how am I doing overall → what am I
        reading → what have I banked, what's coming → where am I stuck → history.
      */}
      <div className="relative z-[1] mx-auto mt-5 max-w-6xl space-y-9 sm:mt-8 sm:space-y-12">
        {isLoading || study.isLoading ? (
          <DashboardSkeleton />
        ) : isError || !data ? (
          <div className="surface rounded-3xl px-6 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              داشبورد بارگذاری نشد.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              اتصال خود را بررسی کنید و دوباره تلاش کنید.
            </p>
          </div>
        ) : (
          <>
            {/* ② وضعیتم چطور است؟ — then practice, which unlocks once today's
                session is finished */}
            <div className="space-y-4">
              <GlobalStats stats={data.stats} days={data.heatmap} />
              <TodayPracticeCard study={study} />
            </div>

            {/* ③ چه می‌خوانم؟ */}
            <Reveal>
              <section className="space-y-4">
                <SectionHeading
                  action={
                    data.watchlist.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2"
                        onClick={() => navigate("/library")}
                      >
                        <Compass className="h-4 w-4" aria-hidden="true" />
                        کتابخانه
                      </Button>
                    )
                  }
                >
                  کتاب‌های من
                </SectionHeading>

                {data.watchlist.length === 0 ? (
                  <div className="surface flex flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center">
                    <Library
                      className="h-10 w-10 text-accent-foreground"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-base font-bold text-foreground">
                        هنوز کتابی اضافه نکرده‌اید
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        از کتابخانه یک کتاب به لیست یادگیری خود اضافه کنید.
                      </p>
                    </div>
                    <Button
                      className="gap-2"
                      onClick={() => navigate("/library")}
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      رفتن به کتابخانه
                    </Button>
                  </div>
                ) : (
                  <ul
                    className={cn(
                      "grid gap-4",
                      data.watchlist.length > 1 && "lg:grid-cols-2",
                    )}
                  >
                    {data.watchlist.map((book) => (
                      <li key={book.id} className="min-w-0">
                        <WatchlistBookCard book={book} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>

            {/* ④ چه به یاد دارم و چه در راه است؟ */}
            <MemoryOverview
              memory={data.memory}
              growth={data.growth}
              words={data.hardWords.map((w) => w.eng)}
            />

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              <Reveal className="h-full">
                <section className="surface flex h-full flex-col gap-4 rounded-3xl p-5 sm:p-7">
                  <SectionHeading>مرورهای پیش رو</SectionHeading>
                  <UpcomingReviews days={data.upcoming} />
                </section>
              </Reveal>

              {/* ⑤ کجا گیر کرده‌ام؟ */}
              <Reveal className="h-full">
                <section className="surface flex h-full flex-col gap-4 rounded-3xl p-5 sm:p-7">
                  <SectionHeading>واژه‌های دردسرساز</SectionHeading>
                  <div className="flex-1">
                    <PremiumContent>
                      <HardWords words={data.hardWords} />
                    </PremiumContent>
                  </div>
                </section>
              </Reveal>

              {/* ⑥ سابقه‌ام چیست؟ */}
              <Reveal className="h-full lg:col-span-2 xl:col-span-1">
                <section className="surface h-full space-y-4 rounded-3xl p-5 sm:p-7">
                  <SectionHeading>فعالیت مطالعه</SectionHeading>
                  <div className="mx-auto max-w-lg">
                    <ActivityHeatmap days={data.heatmap} />
                  </div>
                </section>
              </Reveal>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
