import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  BookText,
  Check,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { StartPlanDialog } from "@/components/library/StartPlanDialog";
import { useDiscoveryBooks } from "@/hooks/useDashboard";
import { useVolumes } from "@/hooks/useBooks";
import { usePlans } from "@/hooks/usePlans";
import { faNum } from "@/lib/format";
import { CATEGORY_META, getBookMeta, LEVEL_CLASS } from "@/lib/bookMeta";

export function BookDetailPage() {
  const { bookId = "" } = useParams();
  const navigate = useNavigate();

  const { data: books, isLoading, isError } = useDiscoveryBooks();
  const book = useMemo(
    () => books?.find((b) => b.id === bookId),
    [books, bookId],
  );
  const { data: volumes, isLoading: volumesLoading } = useVolumes(bookId);
  const { data: plans } = usePlans();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialVolumeId, setInitialVolumeId] = useState<string | undefined>(
    undefined,
  );

  const plannedVolumeIds = useMemo(
    () => new Set((plans ?? []).map((p) => p.volumeId)),
    [plans],
  );

  function openPlan(volumeId?: string) {
    setInitialVolumeId(volumeId);
    setDialogOpen(true);
  }

  if (isLoading) {
    return (
      <div dir="rtl" className="font-persian mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-56 rounded-3xl" />
        <Skeleton className="h-40 rounded-3xl" />
      </div>
    );
  }

  if (isError || !book) {
    return (
      <div dir="rtl" className="font-persian mx-auto max-w-4xl space-y-6">
        <Card className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <BookText
            className="h-10 w-10 text-muted-foreground opacity-40"
            aria-hidden="true"
          />
          <p className="text-base font-medium text-foreground">
            این کتاب پیدا نشد.
          </p>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate("/library")}
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            بازگشت به کتابخانه
          </Button>
        </Card>
      </div>
    );
  }

  const meta = getBookMeta(book.title);
  const category = CATEGORY_META[meta.category];
  const about = meta.about || book.description;

  return (
    <div dir="rtl" className="font-persian mx-auto max-w-4xl space-y-8">
      {/* Back */}
      <button
        type="button"
        onClick={() => navigate("/library")}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        بازگشت به کاوش کتاب‌ها
      </button>

      {/* Hero */}
      <Card className="overflow-hidden p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <div className="flex shrink-0 items-center justify-center self-stretch rounded-2xl bg-primary px-10 py-7 sm:self-start">
            {book.coverImage ? (
              <img
                src={book.coverImage}
                alt={book.title}
                className="h-52 w-36 rounded-md bg-muted object-cover"
              />
            ) : (
              <span className="flex h-52 w-36 items-center justify-center rounded-md bg-card text-foreground">
                <BookText className="h-12 w-12" aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              {category.title}
            </span>
            <h1
              dir="auto"
              className="mt-3 text-right font-latin text-3xl font-bold leading-tight text-foreground sm:text-4xl"
            >
              {book.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {meta.author !== "—" && (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  {meta.author}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <BookText className="h-4 w-4" aria-hidden="true" />
                {faNum(book.totalWords)} واژه
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${LEVEL_CLASS[meta.level]}`}
              >
                سطح: {meta.level}
              </span>
              {book.inWatchlist && (
                <Badge variant="success" className="gap-1">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  در حال یادگیری
                </Badge>
              )}
            </div>

            {about && (
              <p className="mt-4 text-[15px] leading-8 text-muted-foreground">
                {about}
              </p>
            )}

            <div className="mt-5">
              <Button
                variant="ink"
                size="lg"
                className="w-full gap-2 sm:w-auto"
                onClick={() => openPlan(undefined)}
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                افزودن به برنامه‌ی روزانه
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Volumes */}
      <section className="space-y-4">
        <SectionHeading hint="جلد دلخواهت را انتخاب کن و به برنامه‌ی روزانه اضافه کن.">
          جلدهای این کتاب
        </SectionHeading>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {volumesLoading
            ? [...Array(4)].map((_, i) => (
                <li key={i}>
                  <Skeleton className="h-64 rounded-3xl" />
                </li>
              ))
            : volumes?.map((v) => {
                const planned = plannedVolumeIds.has(v.id);
                const label = v.title ?? `جلد ${faNum(v.volumeNumber)}`;
                return (
                  <li key={v.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openPlan(v.id)}
                      className="surface book-card flex h-full w-full flex-col items-center gap-3 rounded-3xl p-4 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {v.coverImage ? (
                        <img
                          src={v.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-44 w-[7.75rem] max-w-full rounded-md bg-muted object-cover"
                        />
                      ) : (
                        <span
                          className="flex h-44 w-[7.75rem] max-w-full items-center justify-center rounded-md bg-primary font-display text-6xl font-black text-primary-foreground"
                          aria-hidden="true"
                        >
                          {faNum(v.volumeNumber)}
                        </span>
                      )}
                      <span className="w-full break-words text-sm font-bold leading-snug text-foreground">
                        {label}
                      </span>
                      {planned && (
                        <Badge variant="success" className="mt-auto gap-1">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          در برنامه
                        </Badge>
                      )}
                    </button>
                  </li>
                );
              })}
        </ul>
      </section>

      <StartPlanDialog
        book={book}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialVolumeId={initialVolumeId}
      />
    </div>
  );
}
