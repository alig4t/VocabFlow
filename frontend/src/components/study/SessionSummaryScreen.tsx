import { useLayoutEffect } from "react";
import { AlertTriangle, Clock, SkipForward, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroArt } from "@/components/dashboard/HeroArt";
import { ScoreRow } from "@/components/dashboard/ScoreRing";
import { StatDiscs } from "@/components/dashboard/StatDiscs";
import { faNum } from "@/lib/format";
import { scrollToTop } from "@/lib/scroll";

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

/** One sentence for the day, e.g. «امروز ۴۲ واژه را در ۱۲ دقیقه مرور کردی.» */
function describeDay(stats: SessionStats): string {
  const time =
    stats.durationSec >= 60
      ? ` در ${faNum(Math.round(stats.durationSec / 60))} دقیقه`
      : "";
  if (stats.reviewedCount > 0)
    return `امروز ${faNum(stats.reviewedCount)} واژه را${time} مرور کردی.`;
  if (stats.newCount > 0)
    return `امروز ${faNum(stats.newCount)} واژه‌ی جدید${time} خواندی.`;
  return "امروز به واژه‌ای پاسخ ندادی.";
}

export function SessionSummaryScreen({
  stats,
  onHome,
  saving,
  hardPracticeCount = 0,
  onPracticeHard,
}: SessionSummaryScreenProps) {
  const answered = stats.correctCount + stats.wrongCount;
  const studied = stats.reviewedCount > 0 || stats.newCount > 0;
  const inMinutes = stats.durationSec >= 60;

  // It replaces the card on the same route, so the last card's scroll remains.
  useLayoutEffect(() => scrollToTop(), []);

  return (
    <div dir="rtl" className="session-summary font-persian mx-auto max-w-md">
      <div className="on-gold gold-field rounded-t-3xl">
        <HeroArt
          mood={studied ? "done" : "reading"}
          complete={!saving && studied}
        />
      </div>

      <div className="session-sheet">
        <h1 className="text-2xl font-black leading-snug text-foreground">
          مطالعه امروز تمام شد!
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {describeDay(stats)}
        </p>

        {/* A session of only new-word reads has nothing to score. */}
        {answered > 0 && (
          <div className="mt-5">
            <ScoreRow
              correct={stats.correctCount}
              wrong={stats.wrongCount}
              correctLabel="درست"
              wrongLabel="نادرست"
            />
          </div>
        )}

        <div className="-mx-2 mt-6">
          <StatDiscs
            items={[
              { icon: Sparkles, value: stats.newCount, label: "واژه جدید" },
              { icon: AlertTriangle, value: stats.hardCount, label: "سخت" },
              { icon: SkipForward, value: stats.skippedCount, label: "رد شده" },
              {
                icon: Clock,
                value: inMinutes
                  ? Math.round(stats.durationSec / 60)
                  : stats.durationSec,
                label: inMinutes ? "دقیقه" : "ثانیه",
              },
            ]}
          />
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <Button onClick={onHome} className="h-12 w-full" disabled={saving}>
            بازگشت به خانه
          </Button>
          <Button
            onClick={onPracticeHard}
            variant="outline"
            className="h-12 w-full"
            disabled={saving || hardPracticeCount === 0}
          >
            تمرین واژه‌های سخت
          </Button>
        </div>
      </div>
    </div>
  );
}
