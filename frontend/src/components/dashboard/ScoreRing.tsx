import type { ReactNode } from "react";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { AnimatedNumber } from "../ui/animated-number";

/** A percentage as a ring that fills once, with the number in its centre. */
export function ScoreRing({
  percent,
  label,
}: {
  percent: number;
  label: ReactNode;
}) {
  const { ref, entered } = useInViewOnce<HTMLDivElement>();
  return (
    <div ref={ref} className="score-ring" data-entered={entered}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle className="score-ring-track" cx="50" cy="50" r="44" />
        {/* A round cap would leave a dot at zero. */}
        {percent > 0 && (
          <circle
            className="score-ring-value"
            cx="50"
            cy="50"
            r="44"
            pathLength={100}
            strokeDasharray={`${Math.min(100, percent)} 100`}
          />
        )}
      </svg>
      <p className="font-display text-3xl font-black leading-tight tabular-nums text-foreground">
        <AnimatedNumber value={percent} percent />
      </p>
      <p className="text-[11px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}

/** How a session went: the ring, with right and wrong answers on its two sides. */
export function ScoreRow({
  correct,
  wrong,
  correctLabel,
  wrongLabel,
}: {
  correct: number;
  wrong: number;
  correctLabel: string;
  wrongLabel: string;
}) {
  const total = correct + wrong;
  const sides = [
    { label: correctLabel, value: correct, tone: "text-success" },
    { label: wrongLabel, value: wrong, tone: "text-destructive" },
  ].map(({ label, value, tone }) => (
    <p key={label} className="min-w-0 text-center">
      <span
        className={`block font-display text-3xl font-black leading-tight tabular-nums ${tone}`}
      >
        <AnimatedNumber value={value} />
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </p>
  ));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      {sides[0]}
      <ScoreRing
        percent={total > 0 ? Math.round((correct / total) * 100) : 0}
        label="موفقیت"
      />
      {sides[1]}
    </div>
  );
}
