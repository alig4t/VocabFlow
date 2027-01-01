import { useNavigate } from "react-router-dom";
import { BookOpen, CheckCircle2, Play } from "lucide-react";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { faNum, faPercent, faRelativeDate, motivation } from "../../lib/format";
import { cn } from "../../lib/utils";
import type { WatchlistBook } from "../../types";

interface WatchlistBookCardProps {
  book: WatchlistBook;
}

/** One book statistic: numeral first, its name under it. */
function Metric({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="order-2 text-[11px] leading-tight text-muted-foreground">
        {label}
      </dt>
      <dd
        className={cn(
          "font-display text-lg font-bold leading-snug tabular-nums",
          className,
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * A book in the learning list, led by its cover.
 *
 * The cover leans like the sheets in the logo and straightens on hover; the
 * progress bar runs under it. Those two are what you pick a book by. The
 * analytics stay, folded underneath.
 */
export function WatchlistBookCard({ book }: WatchlistBookCardProps) {
  const navigate = useNavigate();
  const progress =
    book.totalWords > 0 ? (book.knownWords / book.totalWords) * 100 : 0;
  const mood = motivation(
    progress,
    book.notReadWords,
    book.stableWords,
    book.totalWords,
  );
  // Nothing left for this book at all — every word read AND every word settled
  // in long-term memory (stableWords caught up with totalWords). dueCount
  // alone can't tell: it's zero on days with no review due, even while future
  // reviews are still scheduled.
  const bookComplete =
    book.notReadWords === 0 &&
    book.totalWords > 0 &&
    book.stableWords >= book.totalWords;

  return (
    <article className="surface group flex flex-col gap-5 rounded-3xl p-5">
      <header className="flex items-start gap-5">
        {/* Cover, at a real book's 2:3 — big enough to recognise on a shelf. */}
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt=""
            loading="lazy"
            className="book-cover h-36 w-24 shrink-0 bg-muted object-cover"
          />
        ) : (
          <span
            className="book-cover flex h-36 w-24 shrink-0 items-center justify-center bg-accent text-accent-foreground"
            aria-hidden="true"
          >
            <BookOpen className="h-8 w-8" />
          </span>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <h3
            dir="auto"
            className="text-right font-latin text-lg font-bold leading-tight text-foreground"
          >
            {book.title}
          </h3>
          <p className={cn("text-xs font-medium", mood.tone)}>{mood.label}</p>
          {book.dueCount > 0 && (
            <p className="inline-flex items-center rounded-lg bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
              {faNum(book.dueCount)} واژه آماده مرور
            </p>
          )}
        </div>
      </header>

      <div className="space-y-2">
        <p className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {faNum(book.knownWords)} از {faNum(book.totalWords)} واژه
          </span>
          <span className="font-display text-2xl font-black leading-none tabular-nums text-foreground">
            {faPercent(progress)}
          </span>
        </p>
        <Progress
          value={progress}
          label={`پیشرفت ${faPercent(progress)}`}
          gradient={false}
        />
      </div>

      <dl className="grid grid-cols-4 gap-2 border-y border-border py-3">
        <Metric
          label="یادگرفته"
          className="text-mint"
          value={faNum(book.knownWords)}
        />
        <Metric
          label="یاد نگرفته"
          className="text-destructive"
          value={faNum(book.unknownWords)}
        />
        <Metric
          label="سخت"
          className="text-foreground"
          value={faNum(book.hardWords)}
        />
        <Metric
          label="نخوانده"
          className="text-muted-foreground"
          value={faNum(book.notReadWords)}
        />
      </dl>

      <footer className="mt-auto flex items-center justify-between gap-3">
        {/* A drawn dot, not "·" — beside Persian numerals a middot reads as ۰. */}
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          {bookComplete ? (
            <span>همه مرورها انجام شد</span>
          ) : book.notReadWords === book.totalWords ? (
            // Nothing has ever been introduced for this book (freshly added) —
            // "مرورها در جریانه" would falsely imply reviews existed. This
            // equivalence of notReadWords===totalWords and introducedWords===0
            // holds on both the offline and backend paths.
            <span>هنوز واژه‌ای برای مرور نداری</span>
          ) : book.notReadWords === 0 ? (
            // All words read, but some are still on their way to the 21-day
            // stable interval — reviews remain, just not due today.
            <span>مرورها هنوز در جریانه</span>
          ) : null}
          {bookComplete && (
            <span
              aria-hidden="true"
              className="h-1 w-1 shrink-0 rounded-full bg-current opacity-40"
            />
          )}
          <span>~{faNum(book.estimatedDays)} روز تا پایان</span>
          <span className="w-full">
            آخرین مطالعه: {faRelativeDate(book.lastStudiedAt)}
          </span>
        </span>

        <Button
          size="sm"
          variant={bookComplete ? "outline" : "default"}
          className="gap-1.5"
          disabled={bookComplete}
          /*
            The daily programme, not `/vocabulary/review`. Those are two
            independent tracks: `/study` drives the SM-2 schedule, while the
            free-review page only writes `manual_status` and would leave this
            card's counts untouched. "ادامه مطالعه" means carry on with today's
            plan. `/study` takes no book parameter — it serves the queue across
            every active plan.
          */
          onClick={() => navigate("/study")}
        >
          {bookComplete ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              کامل شد
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              ادامه مطالعه
            </>
          )}
        </Button>
      </footer>
    </article>
  );
}
