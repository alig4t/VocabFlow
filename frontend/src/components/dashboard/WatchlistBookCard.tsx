import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { faNum, faPercent, faRelativeDate } from "../../lib/format";
import { cn } from "../../lib/utils";
import type { WatchlistBook } from "../../types";

interface WatchlistBookCardProps {
  book: WatchlistBook;
}

/**
 * A book in the learning list: cover, title and one bar that splits its words
 * into learned, not learned and unread. Opens the book; studying starts from
 * the hero, because `/study` serves the queue across every active plan.
 */
export function WatchlistBookCard({ book }: WatchlistBookCardProps) {
  const progress =
    book.totalWords > 0 ? (book.knownWords / book.totalWords) * 100 : 0;
  // Nothing left for this book at all — every word read AND every word settled
  // in long-term memory (stableWords caught up with totalWords). dueCount
  // alone can't tell: it's zero on days with no review due, even while future
  // reviews are still scheduled.
  const bookComplete =
    book.notReadWords === 0 &&
    book.totalWords > 0 &&
    book.stableWords >= book.totalWords;
  const status = bookComplete
    ? "همه مرورها انجام شد"
    : book.notReadWords === book.totalWords
      ? // Freshly added: nothing introduced yet, so there are no reviews either.
        "هنوز واژه‌ای برای مرور نداری"
      : book.notReadWords === 0
        ? // All words read, but some are still on their way to the 21-day
          // stable interval — reviews remain, just not due today.
          "مرورها هنوز در جریانه"
        : `حدود ${faNum(book.estimatedDays)} روز تا پایان`;

  const parts = [
    { label: "یادگرفته", value: book.knownWords, tone: "bg-primary" },
    { label: "یاد نگرفته", value: book.unknownWords, tone: "bg-foreground" },
    { label: "نخوانده", value: book.notReadWords, tone: "bg-foreground/15" },
  ];

  return (
    <Link
      to={`/library/${book.bookId}`}
      className="surface book-card flex h-full gap-4 rounded-3xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-5"
    >
      {book.coverImage ? (
        <img
          src={book.coverImage}
          alt=""
          loading="lazy"
          className="book-card-cover bg-muted object-cover"
        />
      ) : (
        <span
          className="book-card-cover flex items-center justify-center bg-ink text-ink-foreground"
          aria-hidden="true"
        >
          <BookOpen className="h-7 w-7" />
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3
            dir="auto"
            className="line-clamp-2 min-w-0 flex-1 text-right font-latin text-base font-bold leading-snug text-foreground sm:text-lg sm:leading-snug"
          >
            {book.title}
          </h3>
          <span className="shrink-0 font-display text-xl font-black tabular-nums text-foreground">
            {faPercent(progress)}
          </span>
        </div>

        <div className="mt-auto pt-3">
          <div
            className="flex h-2 gap-0.5 overflow-hidden rounded-full"
            aria-hidden="true"
          >
            {parts.map(
              (part) =>
                part.value > 0 && (
                  <span
                    key={part.label}
                    className={cn("rounded-full", part.tone)}
                    style={{ flex: `${part.value} 1 0%`, minWidth: "0.25rem" }}
                  />
                ),
            )}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {parts.map((part) => (
              <li key={part.label} className="flex items-center gap-1.5">
                <span
                  className={cn("h-2 w-2 rounded-full", part.tone)}
                  aria-hidden="true"
                />
                <span>
                  <span className="font-bold tabular-nums text-foreground">
                    {faNum(part.value)}
                  </span>{" "}
                  {part.label}
                </span>
              </li>
            ))}
            {book.hardWords > 0 && (
              <li>
                <span className="font-bold tabular-nums text-foreground">
                  {faNum(book.hardWords)}
                </span>{" "}
                سخت
              </li>
            )}
          </ul>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs leading-relaxed text-muted-foreground">
            {book.dueCount > 0 && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-accent-foreground">
                {faNum(book.dueCount)} آماده مرور
              </span>
            )}
            <span>{status}</span>
            <span>آخرین مطالعه: {faRelativeDate(book.lastStudiedAt)}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
