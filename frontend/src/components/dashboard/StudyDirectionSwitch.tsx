import { ArrowLeftRight } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import type { ReviewMode } from "@/types";

const LABELS: Record<ReviewMode, string> = {
  EN_TO_FA: "انگلیسی به فارسی",
  FA_TO_EN: "فارسی به انگلیسی",
};

/**
 * Switches the daily programme's direction right where its workload is shown:
 * it names the current one, and a tap turns it around. It decides the numbers
 * on the sheet, because each direction has its own queue and progress.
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
      aria-label={`جهت مطالعه: ${LABELS[value]}. تغییر به ${LABELS[other]}`}
      // Not `disabled`: that would drop keyboard focus mid-switch.
      aria-disabled={disabled}
      onClick={() => void turn()}
    >
      {LABELS[value]}
      <ArrowLeftRight aria-hidden="true" />
    </button>
  );
}
