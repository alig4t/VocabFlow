import { useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { DiscoveryBookCard } from "@/components/library/DiscoveryBookCard";
import { RecommendedBookCard } from "@/components/library/RecommendedBookCard";
import { StartPlanDialog } from "@/components/library/StartPlanDialog";
import { useDiscoveryBooks } from "@/hooks/useDashboard";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  RECOMMENDED_TITLES,
  getBookMeta,
  type BookCategory,
} from "@/lib/bookMeta";
import type { DiscoveryBook } from "@/types";

/** One stage colour per track, so a category reads as a shelf of its own. */
const CATEGORY_STAGE = ["bg-tint-azure", "bg-tint-mint", "bg-tint-coral"];

export function LibraryPage() {
  const { data: books, isLoading, isError } = useDiscoveryBooks();
  const [dialogBook, setDialogBook] = useState<DiscoveryBook | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleStartPlan(book: DiscoveryBook) {
    setDialogBook(book);
    setDialogOpen(true);
  }

  // Recommended section is a curated entry point for undecided users; its
  // books are de-duplicated from the category lists so the page doesn't
  // repeat itself. While searching, recommendations fold back into their
  // normal categories so results stay predictable.
  const recommendedTitles = useMemo(
    () => new Set(RECOMMENDED_TITLES.map((r) => r.title)),
    [],
  );

  const recommended = useMemo(() => {
    if (query.trim()) return [];
    return RECOMMENDED_TITLES.map((r) => ({
      reason: r.reason,
      book: (books ?? []).find((b) => b.title === r.title),
    })).filter((r): r is { reason: string; book: DiscoveryBook } =>
      Boolean(r.book),
    );
  }, [books, query]);

  // Filter by title / author / description, then bucket into category sections.
  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtering = Boolean(q);
    const filtered = (books ?? []).filter((b) => {
      if (!filtering && recommendedTitles.has(b.title)) return false;
      if (!q) return true;
      const meta = getBookMeta(b.title);
      return (
        b.title.toLowerCase().includes(q) ||
        meta.author.toLowerCase().includes(q) ||
        (b.description ?? "").toLowerCase().includes(q) ||
        meta.about.toLowerCase().includes(q)
      );
    });
    const map = new Map<BookCategory, DiscoveryBook[]>();
    for (const b of filtered) {
      const cat = getBookMeta(b.title).category;
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(b);
    }
    return map;
  }, [books, query, recommendedTitles]);

  const totalShown = useMemo(
    () => [...grouped.values()].reduce((s, arr) => s + arr.length, 0),
    [grouped],
  );

  return (
    <div dir="rtl" className="font-persian mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="text-3xl font-black text-foreground sm:text-4xl">
          <span className="marker">کاوش کتاب‌ها</span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          کتاب‌ها را بر اساس دسته‌بندی کاوش کن و جلد دلخواهت را به برنامه‌ی
          روزانه اضافه کن.
        </p>
      </header>

      {/* Search — quiet, understated, elevates on focus */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی کتاب، نویسنده یا موضوع…"
          aria-label="جستجوی کتاب‌ها"
          className="h-14 w-full rounded-2xl border border-border bg-card pr-12 pl-12 text-sm text-foreground shadow-soft outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="پاک کردن جستجو"
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : isError || !books ? (
        <Card className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-destructive">
            خطا در بارگذاری کتاب‌ها.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            لطفاً بعداً دوباره تلاش کنید.
          </p>
        </Card>
      ) : recommended.length === 0 && totalShown === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <BookOpen
            className="h-10 w-10 text-muted-foreground opacity-40"
            aria-hidden="true"
          />
          <p className="text-base font-medium text-foreground">
            {query ? "کتابی با این جستجو پیدا نشد" : "کتابی موجود نیست"}
          </p>
        </Card>
      ) : (
        <div className="space-y-14">
          {recommended.length > 0 && (
            <section className="space-y-5" aria-label="کتاب‌های پیشنهادی">
              <SectionHeading hint="نمی‌دانی از کجا شروع کنی؟ این سه کتاب مسیرِ مطمئنی برای شروع هستند.">
                کتاب‌های پیشنهادی
              </SectionHeading>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {recommended.map(({ book, reason }) => (
                  <RecommendedBookCard
                    key={book.id}
                    book={book}
                    reason={reason}
                    onStartPlan={handleStartPlan}
                  />
                ))}
              </div>
            </section>
          )}
          {CATEGORY_ORDER.map((cat, section) => {
            const items = grouped.get(cat);
            if (!items || items.length === 0) return null;
            const info = CATEGORY_META[cat];
            return (
              <section key={cat} className="space-y-5">
                <SectionHeading hint={info.subtitle}>
                  {info.title}
                </SectionHeading>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((book) => (
                    <DiscoveryBookCard
                      key={book.id}
                      book={book}
                      onStartPlan={handleStartPlan}
                      stage={CATEGORY_STAGE[section % CATEGORY_STAGE.length]}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <StartPlanDialog
        book={dialogBook}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
