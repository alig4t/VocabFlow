import { useToast } from "@/components/ui/use-toast";
import type { ReviewMode } from "@/types";

const OPTIONS: { value: ReviewMode; label: string }[] = [
  { value: "EN_TO_FA", label: "انگلیسی به فارسی" },
  { value: "FA_TO_EN", label: "فارسی به انگلیسی" },
];

/**
 * Switches the daily programme's direction right where its workload is shown.
 * It sits above the numbers because it decides them: each direction has its own
 * queue and progress.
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

  async function select(direction: ReviewMode) {
    if (disabled || direction === value) return;
    try {
      // No success toast: the thumb and the numbers below already show it, and
      // on a phone the toast would cover this very control.
      await onChange(direction);
    } catch {
      toast({
        title: "جهت مطالعه تغییر نکرد",
        description: "اتصال را بررسی کنید و دوباره انتخاب کنید.",
        variant: "destructive",
      });
    }
  }

  return (
    <div
      role="group"
      aria-label="جهت مطالعه"
      className="dashboard-hero-direction"
      data-direction={value}
    >
      <span className="dashboard-hero-direction-thumb" aria-hidden="true" />
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          // Not `disabled`: that would drop keyboard focus mid-switch.
          aria-disabled={disabled}
          onClick={() => void select(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
