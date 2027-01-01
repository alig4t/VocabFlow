import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";
import { faNum } from "../../lib/format";
import type { ReviewQueueItem } from "../../types";

interface ContinueLearningProps {
  queue: ReviewQueueItem[];
}

/**
 * The review queue, broken down per book.
 *
 * Deliberately *not* a second gold hero: the daily-study panel above owns the
 * primary call to action, and two gold buttons pointing at `/study` left the page
 * with no single obvious next step. This one informs — which book is backing up
 * — and offers a secondary way in.
 */
export function ContinueLearning({ queue }: ContinueLearningProps) {
  const navigate = useNavigate();
  const totalDue = queue.reduce((s, q) => s + q.dueCount, 0);

  if (totalDue === 0) return null;

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-accent px-5 py-4 text-accent-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="min-w-0 space-y-2">
        <p className="text-base font-bold">
          <span className="font-display text-2xl tabular-nums">
            {faNum(totalDue)}
          </span>{" "}
          واژه آماده مرور است
        </p>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {queue.map((q) => (
            <li
              key={q.bookId}
              className="inline-flex max-w-full items-center gap-1.5"
            >
              <span className="font-bold tabular-nums">
                {faNum(q.dueCount)}
              </span>
              <span dir="auto" className="max-w-[14rem] truncate font-latin">
                {q.title}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Button
        variant="outline"
        className="shrink-0 gap-2 border-transparent font-semibold text-foreground"
        onClick={() => navigate("/study")}
      >
        رفتن به مرور
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Button>
    </section>
  );
}
