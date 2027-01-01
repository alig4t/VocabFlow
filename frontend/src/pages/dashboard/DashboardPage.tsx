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
import { ContinueLearning } from "@/components/dashboard/ContinueLearning";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { BookComparison } from "@/components/dashboard/BookComparison";
import { MemoryOverview } from "@/components/dashboard/MemoryOverview";
import { UpcomingReviews } from "@/components/dashboard/UpcomingReviews";
import { HardWords } from "@/components/dashboard/HardWords";
import { useDashboard } from "@/hooks/useDashboard";
import { useStudyToday } from "@/hooks/useStudy";
import { PremiumContent } from "../../components/subscription/PremiumGate";
import { DashboardSubscriptionBadge } from "../../components/subscription/DashboardSubscriptionBadge";

function DashboardSkeleton() {
  return (
    <div className="space-y-10">
      <div className="surface grid grid-cols-2 gap-6 rounded-3xl p-5 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-9 w-20" />
          </div>
        ))}
      </div>
      <TodayPracticeSkeleton />
      <Skeleton className="h-80 rounded-3xl" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useDashboard();
  const study = useStudyToday();

  return (
    <div dir="rtl" className="dashboard-page relative font-persian">
      <DashboardSubscriptionBadge />
      {/*
        ① امروز چه کار کنم؟ — the single primary action on the page. A
        full-bleed ink field merged with the navbar (Layout renders the bar
        inside <main> directly above it) and, on desktop, with the sidebar.
        Renders in every state (loading, no plans, done).
      */}
      <StudyTodayHero />

      {/*
        Sections are ordered as questions: how am I doing overall → what have I
        banked, what's coming → what am I reading → where am I stuck → history.
        The first strip straddles the hero's lower edge.
      */}
      <div className="relative z-[1] mx-auto -mt-[5.5rem] max-w-6xl space-y-10 sm:space-y-14">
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
            <div className="space-y-5">
              <GlobalStats stats={data.stats} />
              <TodayPracticeCard study={study} />
            </div>

            {/* ③ چه به یاد دارم و چه در راه است؟ */}
            <div className="grid gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <MemoryOverview
                  memory={data.memory}
                  growth={data.growth}
                  words={data.hardWords.map((w) => w.eng)}
                />
              </div>
              <Reveal className="h-full">
                <section className="surface flex h-full flex-col gap-5 rounded-3xl p-5 sm:p-7">
                  <SectionHeading>مرورهای پیش رو</SectionHeading>
                  <UpcomingReviews days={data.upcoming} />
                </section>
              </Reveal>
            </div>

            {/* ④ چه می‌خوانم؟ — with the per-book review queue as its lead-in */}
            <Reveal>
              <section className="space-y-5">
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

                <ContinueLearning queue={data.queue} />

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
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {data.watchlist.map((book) => (
                      <WatchlistBookCard key={book.id} book={book} />
                    ))}
                  </div>
                )}
              </section>
            </Reveal>

            {/* ⑤ کجا گیر کرده‌ام؟ */}
            <Reveal>
              <section className="space-y-5">
                <SectionHeading>واژه‌های دردسرساز</SectionHeading>
                <PremiumContent>
                  <HardWords words={data.hardWords} />
                </PremiumContent>
              </section>
            </Reveal>

            {/* ⑥ سابقه‌ام چیست؟ */}
            <Reveal>
              <section className="space-y-5">
                <SectionHeading>فعالیت مطالعه</SectionHeading>
                <div className="grid items-start gap-5 lg:grid-cols-3">
                  <div className="surface rounded-3xl p-4 sm:p-7 lg:col-span-2">
                    <ActivityHeatmap days={data.heatmap} />
                  </div>

                  <div className="surface space-y-5 rounded-3xl p-5 sm:p-7">
                    <h3 className="text-base font-bold text-foreground">
                      مقایسه کتاب‌ها
                    </h3>
                    <BookComparison books={data.watchlist} />
                  </div>
                </div>
              </section>
            </Reveal>
          </>
        )}
      </div>
    </div>
  );
}
