import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookText, Check, Loader2, GraduationCap } from "lucide-react";
import {
  Dialog,
  DialogBottomContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useVolumes } from "@/hooks/useBooks";
import { usePlans, useCreatePlan } from "@/hooks/usePlans";
import { useToast } from "@/components/ui/use-toast";
import { cn, getErrorMessage } from "@/lib/utils";
import { faNum } from "@/lib/format";
import type { DiscoveryBook } from "@/types";

const DAILY_OPTIONS = [10, 20, 30, 40, 50];

interface StartPlanDialogProps {
  book: DiscoveryBook | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pre-select this volume when the dialog opens (e.g. from the book detail page). */
  initialVolumeId?: string;
}

/**
 * Add a book VOLUME (not the whole book) to the learning plan and choose how
 * many new words to learn per day. Single-volume books skip volume selection.
 */
export function StartPlanDialog({
  book,
  open,
  onOpenChange,
  initialVolumeId,
}: StartPlanDialogProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: volumes, isLoading: volumesLoading } = useVolumes(
    book?.id ?? "",
  );
  const { data: plans } = usePlans();
  const createPlan = useCreatePlan();

  const [volumeId, setVolumeId] = useState<string>("");
  const [dailyNewWords, setDailyNewWords] = useState<number>(20);

  const plannedVolumeIds = useMemo(
    () => new Set((plans ?? []).map((p) => p.volumeId)),
    [plans],
  );

  // Reset selection each time the dialog opens for a new book. When the caller
  // pre-selects a volume (from the detail page), honour it instead of clearing.
  useEffect(() => {
    if (open) {
      setVolumeId(initialVolumeId ?? "");
      setDailyNewWords(20);
    }
  }, [open, book?.id, initialVolumeId]);

  // Auto-select when there is exactly one volume. Declared AFTER the reset
  // effect above: when `volumes` is already cache-warm both effects fire in
  // the same commit, in declaration order — if this ran first, the reset
  // effect would immediately clobber the auto-picked id back to '', leaving
  // single-volume books with no selectable volume and a permanently
  // disabled "شروع یادگیری" button.
  useEffect(() => {
    if (open && volumes && volumes.length === 1) setVolumeId(volumes[0].id);
  }, [open, volumes]);

  const singleVolume = volumes?.length === 1;
  const canConfirm = Boolean(volumeId) && !createPlan.isPending;
  const alreadyPlanned = volumeId ? plannedVolumeIds.has(volumeId) : false;

  function handleConfirm() {
    if (!volumeId) return;
    createPlan.mutate(
      { volumeId, dailyNewWords, dailyGoal: dailyNewWords * 3 },
      {
        onSuccess: () => {
          toast({
            title: alreadyPlanned
              ? "برنامه به‌روزرسانی شد"
              : "به برنامه‌ی یادگیری اضافه شد",
            description: `${dailyNewWords} واژه جدید در روز`,
            variant: "success",
          });
          onOpenChange(false);
          navigate("/study");
        },
        onError: (error) => {
          toast({
            title: "خطا",
            description: getErrorMessage(error, "عملیات ناموفق بود."),
            variant: "destructive",
          });
        },
      },
    );
  }

  return (
    // Start the entrance with the final content height. Replacing the loading
    // placeholder during a percentage-based slide changes its travel distance.
    // Keep the volumes query selected on close so the exit keeps its height too.
    <Dialog open={open && !volumesLoading} onOpenChange={onOpenChange}>
      <DialogBottomContent dir="rtl" className="font-persian">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            برنامه‌ی یادگیری
          </DialogTitle>
          <DialogDescription>{book?.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Volume picker */}
          {!singleVolume && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                جلد را انتخاب کنید
              </p>
              <div className="grid max-h-64 grid-cols-2 gap-y-2 gap-x-2 p-1.5 overflow-y-auto sm:grid-cols-3">
                {volumes?.map((v) => {
                  const planned = plannedVolumeIds.has(v.id);
                  const selected = volumeId === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setVolumeId(v.id)}
                      className={cn(
                        "group relative flex flex-col items-center gap-2 rounded-xl border p-2 text-center transition-colors",
                        selected
                          ? "border-primary bg-primary/5 ring-2 ring-primary"
                          : "border-border hover:border-primary/50 hover:bg-accent",
                      )}
                    >
                      {v.coverImage ? (
                        <img
                          src={v.coverImage}
                          alt={v.title ?? `جلد ${v.volumeNumber}`}
                          loading="lazy"
                          className="h-[215px] md:h-[180px] w-full rounded-lg object-cover ring-1 ring-border"
                        />
                      ) : (
                        <span className="flex h-34 w-full items-center justify-center rounded-lg bg-accent text-accent-foreground">
                          <BookText className="h-[215px] md:h-[180px] w-7" />
                        </span>
                      )}
                      <span className="text-xs font-medium leading-tight text-foreground">
                        {v.title ?? `جلد ${v.volumeNumber}`}
                      </span>
                      {planned && (
                        <span className="absolute right-1 top-1 rounded-full bg-green-500 p-0.5 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      {selected && (
                        <span className="absolute left-1 top-1 rounded-full bg-primary p-0.5 text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Daily new-words picker */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              هر روز چند واژه جدید؟
            </p>
            <div className="flex flex-wrap gap-2">
              {DAILY_OPTIONS.map((n) => (
                <button
                  key={n}
                  onClick={() => setDailyNewWords(n)}
                  className={cn(
                    "min-w-[3.5rem] rounded-lg border px-4 py-2 text-sm font-semibold tabular-nums transition-colors",
                    dailyNewWords === n
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border text-foreground hover:bg-accent",
                  )}
                >
                  {faNum(n)}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              واژگان جدید به‌تدریج و بر اساس این سقف روزانه وارد چرخه‌ی یادگیری
              می‌شوند.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 sm:flex-row">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="flex-1 gap-2"
          >
            {createPlan.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GraduationCap className="h-4 w-4" />
            )}
            {alreadyPlanned ? "به‌روزرسانی برنامه" : "شروع یادگیری"}
          </Button>
        </DialogFooter>
      </DialogBottomContent>
    </Dialog>
  );
}
