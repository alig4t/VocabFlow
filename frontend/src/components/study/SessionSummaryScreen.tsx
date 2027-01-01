import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  SkipForward,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatTile } from "@/components/dashboard/StatTile";

/**
 * Every count here is a number of WORDS, not of button presses — one outcome per
 * word however many times it came around in the session.
 *
 * By the time this reaches the summary screen it is usually the WHOLE DAY's
 * total (every visit to `/study` today summed together), not just the visit
 * that just ended — see `finish()` in `StudySessionPage`.
 */
export interface SessionStats {
  /** Words that got a real answer = `correctCount + wrongCount`. */
  reviewedCount: number;
  /** Words answered right without ever slipping. */
  correctCount: number;
  /**
   * Words that needed a second look ("بلد نیستم" at least once). Reading a
   * brand-new word for the first time ("خواندم") is NOT a mistake, even though
   * it sends AGAIN to the SM-2 scheduler — it counts in `newCount` instead.
   */
  wrongCount: number;
  /** Words answered "سخت" at least once (a subset of the answered words). */
  hardCount: number;
  /** Words skipped and never answered afterwards. */
  skippedCount: number;
  /** Brand-new words introduced (read) in this session. */
  newCount: number;
  durationSec: number;
}

interface SessionSummaryScreenProps {
  stats: SessionStats;
  onHome: () => void;
  /** True while the session record is still being saved. */
  saving?: boolean;
  hardPracticeCount?: number;
  onPracticeHard: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} ثانیه`;
  return `${m} دقیقه${s > 0 ? ` و ${s} ثانیه` : ""}`;
}

export function SessionSummaryScreen({
  stats,
  onHome,
  saving,
  hardPracticeCount = 0,
  onPracticeHard,
}: SessionSummaryScreenProps) {
  const answered = stats.correctCount + stats.wrongCount;
  const successPercent =
    answered > 0 ? Math.round((stats.correctCount / answered) * 100) : 0;

  return (
    <div
      dir="rtl"
      className="font-persian mx-auto max-w-2xl space-y-6 px-4 py-8 text-center"
    >
      <div className="space-y-2">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary"
          data-study-complete={
            !saving && (stats.reviewedCount > 0 || stats.newCount > 0)
          }
          aria-hidden="true"
        >
          {!saving && (stats.reviewedCount > 0 || stats.newCount > 0) ? (
            <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
          ) : (
            <Sparkles className="h-8 w-8 text-primary-foreground" />
          )}
        </div>
        <h1 className="text-3xl font-black text-foreground">
          مطالعه امروز تمام شد!
        </h1>
        <p className="text-sm text-muted-foreground">
          خلاصه‌ی کل مطالعه‌ی امروزت را ببینید.
        </p>
      </div>

      {/* Success ring */}
      <div className="surface rounded-3xl px-6 py-7">
        {/* A session of only new-word reads has nothing to score — show a dash
            instead of a discouraging 0٪. */}
        <div className="font-display text-6xl font-black tabular-nums text-foreground">
          {answered > 0 ? `${successPercent}٪` : "—"}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          {answered > 0 ? "درصد موفقیت" : "فقط واژه جدید خواندید"}
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${successPercent}%` }}
          />
        </div>
      </div>

      <div className="stat-grid grid-cols-2 text-start sm:grid-cols-3">
        <StatTile
          icon={CheckCircle2}
          label="درست"
          value={stats.correctCount}
          hint="واژه"
        />
        <StatTile
          icon={XCircle}
          label="نادرست"
          value={stats.wrongCount}
          hint="واژه"
        />
        <StatTile
          icon={AlertTriangle}
          label="سخت"
          value={stats.hardCount}
          hint="واژه"
        />
        <StatTile
          icon={SkipForward}
          label="رد شده"
          value={stats.skippedCount}
          hint="واژه"
        />
        <StatTile
          icon={Sparkles}
          label="واژه جدید (خوانده‌شده)"
          value={stats.newCount}
        />
        <StatTile
          icon={Clock}
          label="مدت"
          value={formatDuration(stats.durationSec)}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        مجموع واژگان مرورشده امروز:{" "}
        <span className="font-semibold text-foreground">
          {stats.reviewedCount}
        </span>{" "}
        واژه
      </p>

      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button onClick={onHome} className="w-full sm:w-auto" disabled={saving}>
          بازگشت به خانه
        </Button>
        <Button
          onClick={onPracticeHard}
          variant="outline"
          className="w-full sm:w-auto"
          disabled={saving || hardPracticeCount === 0}
        >
          تمرین واژه‌های سخت
        </Button>
      </div>
    </div>
  );
}
