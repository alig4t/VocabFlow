import { useMemo } from "react";
import { Sprout, Leaf, TreeDeciduous, TrendingUp } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { MemoryWordHalo } from "./MemoryWordHalo";
import { PremiumContent } from "../subscription/PremiumGate";
import { AnimatedNumber } from "../ui/animated-number";
import { Reveal } from "../ui/reveal";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { faNum } from "../../lib/format";
import { cn } from "../../lib/utils";
import type { GrowthPoint, MemoryBreakdown } from "../../types";

interface MemoryOverviewProps {
  memory: MemoryBreakdown;
  growth: GrowthPoint[];
  /** The reader's own words, drifting around the brain at the top of the card. */
  words?: string[];
  /** Window the curve covers, for the caption. Defaults to the dashboard's 30. */
  growthDays?: number;
  /**
   * The dashboard's curve is reconstructed backwards and only approximate; the
   * statistics page replays `review_events` and is exact. Drops the hedge.
   */
  growthExact?: boolean;
  /** Numbers and trend only, without the brain. */
  compact?: boolean;
}

const BUCKETS = [
  {
    key: "fresh" as const,
    icon: Sprout,
    label: "تازه",
    hint: "تازه وارد چرخه مرور شده",
    bar: "bg-azure",
    tone: "text-azure",
  },
  {
    key: "learning" as const,
    icon: Leaf,
    label: "در حال یادگیری",
    hint: "هنوز به فاصله مرور بلند نرسیده",
    bar: "bg-foreground",
    tone: "text-foreground",
  },
  {
    key: "stable" as const,
    icon: TreeDeciduous,
    label: "پایدار",
    hint: "فاصله مرور بیش از ۲۱ روز",
    bar: "bg-primary",
    tone: "text-accent-foreground",
  },
];

/** Smoothed polyline for the 30-day stable-words curve (viewBox 100×32). */
function GrowthSparkline({ points }: { points: GrowthPoint[] }) {
  const { ref, entered } = useInViewOnce<SVGSVGElement>();
  const path = useMemo(() => {
    if (points.length < 2) return "";
    const values = points.map((p) => p.count);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * 100;
        const y = 30 - ((v - min) / span) * 28;
        return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");
  }, [points]);

  if (!path) return null;

  return (
    <svg
      ref={ref}
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className="h-16 w-full"
      aria-hidden="true"
    >
      <path
        d={`${path} L100,32 L0,32 Z`}
        fill="hsl(var(--primary))"
        fillOpacity={0.12}
      />
      <path
        d={path}
        fill="none"
        className="chart-growth-line stroke-primary"
        data-entered={entered}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * The SM-2 story of the user's memory: how many words sit in each strength
 * bucket, plus the 30-day trend of the "پایدار" set.
 *
 * The trend is reconstructed backwards from today's stable words (the schema
 * keeps no per-day history), so it is an approximation — accurate at "today"
 * and increasingly conservative the further back it goes.
 */
export function MemoryOverview({
  memory,
  growth,
  words,
  growthDays = 30,
  growthExact = false,
  compact = false,
}: MemoryOverviewProps) {
  const total = memory.total;
  const gained =
    growth.length > 1 ? growth[growth.length - 1].count - growth[0].count : 0;

  return (
    <Reveal className="h-full">
      <section className="ink-panel on-ink h-full rounded-3xl p-5 sm:p-7">
        <SectionHeading
          action={
            total > 0 && (
              <span className="text-sm text-muted-foreground">
                <span className="font-display text-base font-bold text-accent-foreground">
                  {faNum(Math.round((memory.stable / total) * 100))}٪
                </span>{" "}
                پایدار
              </span>
            )
          }
        >
          وضعیت حافظه
        </SectionHeading>

        <div className="mt-4 grid items-center gap-6 md:grid-cols-5">
          {!compact && (
            <div className="empty:hidden md:col-span-2">
              <PremiumContent hideWhenLocked>
                <MemoryWordHalo words={words} />
              </PremiumContent>
            </div>
          )}

          {total === 0 ? (
            <p className="py-4 text-center text-sm leading-relaxed text-muted-foreground md:col-span-full">
              هنوز واژه‌ای وارد چرخه مرور نشده — با شروع مطالعه امروز اینجا پر
              می‌شود.
            </p>
          ) : (
            <div
              className={cn(
                "min-w-0 space-y-5",
                compact ? "md:col-span-full" : "md:col-span-3",
              )}
            >
              <p className="flex items-baseline gap-2.5">
                <span className="font-display text-5xl font-black leading-none tabular-nums text-foreground sm:text-6xl">
                  <AnimatedNumber value={total} />
                </span>
                <span className="text-sm text-muted-foreground">
                  واژه در حافظه
                </span>
              </p>

              {/*
                One pill, flat segments: three lengths on a shared baseline
                compare more easily than three arcs, and the order follows a
                word's life — fresh, learning, stable.
              */}
              <div
                className="flex h-5 w-full gap-1 overflow-hidden"
                role="img"
                aria-label={`تازه ${memory.fresh}، در حال یادگیری ${memory.learning}، پایدار ${memory.stable}`}
              >
                {BUCKETS.map((b) => {
                  const value = memory[b.key];
                  if (value === 0) return null;
                  return (
                    <span
                      key={b.key}
                      className={cn("h-full rounded-full", b.bar)}
                      style={{ flex: `${value} 1 0%`, minWidth: "0.625rem" }}
                      title={`${b.label}: ${value}`}
                    />
                  );
                })}
              </div>

              <ul className="grid grid-cols-3 gap-3">
                {BUCKETS.map((b) => {
                  const Icon = b.icon;
                  const value = memory[b.key];
                  return (
                    <li key={b.key} className="min-w-0" title={b.hint}>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Icon
                          className={cn("h-4 w-4 shrink-0", b.tone)}
                          aria-hidden="true"
                        />
                        <span className="leading-tight">{b.label}</span>
                      </p>
                      {/*
                        An empty bucket says so in words; «۰ / ۰٪» is the shape
                        of a broken dashboard, not of an account that simply
                        hasn't got there yet.
                      */}
                      {value === 0 ? (
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          هنوز نرسیده
                        </p>
                      ) : (
                        <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
                          <span className="font-display text-2xl font-bold tabular-nums text-foreground">
                            <AnimatedNumber value={value} />
                          </span>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {faNum(Math.round((value / total) * 100))}٪
                          </span>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/*
                Skipped until a word has actually reached the stable interval —
                a curve pinned flat at zero looks like a broken chart.
              */}
              {memory.stable === 0 ? (
                <p className="surface-sunken rounded-2xl px-4 py-3 text-center text-xs leading-relaxed text-muted-foreground">
                  وقتی اولین واژه‌ها به فاصله مرور بلند برسند، روند رشدشان اینجا
                  رسم می‌شود.
                </p>
              ) : (
                <div className="space-y-2 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <TrendingUp
                      className="h-4 w-4 text-accent-foreground"
                      aria-hidden="true"
                    />
                    <span className="text-muted-foreground">
                      روند واژه‌های پایدار ({faNum(growthDays)} روز اخیر
                      {growthExact ? "" : " — تقریبی"})
                    </span>
                    <span
                      className={cn(
                        "ms-auto font-bold tabular-nums",
                        gained > 0
                          ? "text-accent-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {gained > 0 ? `${faNum(gained)}+` : faNum(gained)} واژه
                    </span>
                  </div>
                  <GrowthSparkline points={growth} />
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Reveal>
  );
}
