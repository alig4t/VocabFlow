import { ArrowLeftRight } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import type { ReviewMode } from "@/types";

const LANGUAGES: Record<ReviewMode, [from: string, to: string]> = {
  EN_TO_FA: ["انگلیسی", "فارسی"],
  FA_TO_EN: ["فارسی", "انگلیسی"],
};
const label = (mode: ReviewMode) => LANGUAGES[mode].join(" به ");

/**
 * Switches the daily programme's direction right where its workload is shown:
 * the two languages stand on either side of a swap mark, like in a translator,
 * and a tap makes them trade places. It decides the numbers on the sheet, because each direction has its own queue and progress.
 */
export function StudyDirectionSwitch({
  value,
  disabled,
  onChange,
}: {
  value: ReviewMode;
  disabled: boolean;
  onChange: (direction: ReviewMode) => Promise<unknown>;
}) {
  const { toast } = useToast();
  const [from, to] = LANGUAGES[value];
  const other: ReviewMode = value === "EN_TO_FA" ? "FA_TO_EN" : "EN_TO_FA";

  async function turn() {
    if (disabled) return;
    try {
      // No success toast: the label and the numbers below already show it, and
      // on a phone the toast would cover this very control.
      await onChange(other);
    } catch {
      toast({
        title: "جهت مطالعه تغییر نکرد",
        description: "اتصال را بررسی کنید و دوباره انتخاب کنید.",
        variant: "destructive",
      });
    }
  }

  return (
    <button
      type="button"
      className="dashboard-hero-direction"
      data-direction={value}
      aria-label={`جهت مطالعه: ${label(value)}. تغییر به ${label(other)}`}
      // Not `disabled`: that would drop keyboard focus mid-switch.
      aria-disabled={disabled}
      onClick={() => void turn()}
    >
      {/* Keyed, so each name slides in from the side it came from. */}
      <span key={`from-${from}`}>
        <small>از</small> {from}
      </span>
      <span className="hero-swap" aria-hidden="true">
        <ArrowLeftRight />
      </span>
      <span key={`to-${to}`}>
        <small>به</small> {to}
      </span>
    </button>
  );
}
