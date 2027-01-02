import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "../ui/animated-number";

export interface StatDisc {
  icon: LucideIcon;
  value: number;
  label: string;
}

/** Secondary numbers in one light row: an icon disc, the number, its unit. */
export function StatDiscs({ items }: { items: StatDisc[] }) {
  return (
    <ul className="flex justify-between">
      {items.map(({ icon: Icon, value, label }) => (
        <li key={label} className="min-w-0 flex-1 text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
          </span>
          <span className="mt-2 block font-display text-xl font-black leading-tight tabular-nums text-foreground">
            <AnimatedNumber value={value} />
          </span>
          <span className="block text-[11px] leading-snug text-muted-foreground">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
