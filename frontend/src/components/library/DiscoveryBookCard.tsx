import { useNavigate } from "react-router-dom";
import { BookText, Check, GraduationCap, Info } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { faNum } from "../../lib/format";
import { getBookMeta } from "../../lib/bookMeta";
import type { DiscoveryBook } from "../../types";

interface DiscoveryBookCardProps {
  book: DiscoveryBook;
  /** Open the "Start Learning Plan" dialog for this book. */
  onStartPlan: (book: DiscoveryBook) => void;
  /** Colour of the stage behind the cover; one per category. */
  stage?: string;
}

export function DiscoveryBookCard({
  book,
  onStartPlan,
  stage = "bg-tint-azure",
}: DiscoveryBookCardProps) {
  const navigate = useNavigate();
  const meta = getBookMeta(book.title);

  return (
    <Card className="group flex h-full flex-col gap-4 overflow-hidden rounded-[2rem] border-transparent p-5 pt-0">
      <header className="slant-stage -mx-5 flex items-start gap-4 px-5 pt-5">
        <span className={`slant-stage-fill ${stage}`} aria-hidden="true" />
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
            <BookText className="h-8 w-8" />
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <h3
            dir="auto"
            className="text-right font-latin text-lg font-bold leading-tight text-foreground"
          >
            {book.title}
          </h3>
          <p className="text-sm text-foreground/75">
            {faNum(book.totalWords)} واژه
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block whitespace-nowrap rounded-full bg-card px-2.5 py-1 text-[11px] font-bold text-foreground">
              {meta.level}
            </span>
            {book.inWatchlist && (
              <Badge variant="success" className="shrink-0 gap-1">
                <Check className="h-3 w-3" aria-hidden="true" />
                در حال یادگیری
              </Badge>
            )}
          </div>
        </div>
      </header>

      {book.description && (
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {book.description}
        </p>
      )}

      <footer className="mt-auto flex items-center gap-2 pt-1">
        <Button
          variant={book.inWatchlist ? "outline" : "ink"}
          className="flex-1 gap-1.5"
          onClick={() => onStartPlan(book)}
        >
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          {book.inWatchlist ? "مدیریت برنامه" : "برنامه یادگیری"}
        </Button>
        <Button
          variant="secondary"
          className="gap-1.5"
          onClick={() => navigate(`/library/${book.id}`)}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          توضیحات
        </Button>
      </footer>
    </Card>
  );
}
