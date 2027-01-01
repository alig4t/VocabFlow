import { SquarePen } from "lucide-react";
import { cn } from "@/lib/utils";
import { collectExamples } from "@/lib/word-examples";
import { SpeakButton } from "./SpeakButton";
import { WordDescription } from "./WordDescription";
import type { Word, ReviewMode } from "@/types";

interface ReviewCardProps {
  word: Word;
  mode: ReviewMode;
  /** Controlled flip state (owned by the parent so the Space key can toggle it). */
  flipped: boolean;
  /** Toggle the flip state (show/hide the translation). */
  onToggle: () => void;
  /** Show the IPA phonetic transcription (user setting; default true). */
  showPhonetics?: boolean;
  /** Show example sentences on the back face (user setting; default true). */
  showExamples?: boolean;
  /** Respect the session's sound switch for word and example playback. */
  muted?: boolean;
  /** Use compact content spacing and a shorter card for free review. */
  compact?: boolean;
  /** Opens the word editor. Omit it when the user may not edit words. */
  onEdit?: () => void;
}

export function ReviewCard({
  word,
  mode,
  flipped,
  onToggle,
  showPhonetics = true,
  showExamples = true,
  muted = false,
  compact = false,
  onEdit,
}: ReviewCardProps) {
  const frontContent =
    mode === "EN_TO_FA"
      ? { text: word.eng, dir: "ltr" as const, isEnglish: true }
      : { text: word.per, dir: "rtl" as const, isEnglish: false };

  const backContent =
    mode === "EN_TO_FA"
      ? { text: word.per, dir: "rtl" as const, isEnglish: false }
      : { text: word.eng, dir: "ltr" as const, isEnglish: true };

  const phonetic = word.pronunciation;
  const pos = word.partOfSpeech;

  // Enough context without clutter. collectExamples also reaches into
  // phrases[].examples, which is the only example source many words have.
  const examples = collectExamples(word).slice(0, 3);

  const Pos = ({ className }: { className?: string }) =>
    pos ? (
      <span
        className={cn(
          "rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground/70",
          className,
        )}
      >
        {pos}
      </span>
    ) : null;

  // IPA and its speaker read as one unit, so they never wrap apart.
  const pronunciation = (
    <div
      dir="ltr"
      data-pronunciation
      className="mt-2 flex max-w-full items-center justify-center gap-2.5"
    >
      {showPhonetics && phonetic && (
        <span className="min-w-0 break-words font-ipa text-base text-muted-foreground">
          {phonetic}
        </span>
      )}
      <SpeakButton
        text={word.eng}
        audioUrl={word.pronunciationAudio}
        size="md"
        label="پخش مجدد تلفظ"
        disabled={muted}
        className="h-11 w-11"
      />
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto select-none">
      <div
        className="relative w-full"
        data-review-card
        data-flipped={flipped}
        style={{
          perspective: "1200px",
          height: compact
            ? "calc(clamp(300px, 60dvh, 420px) - 40px)"
            : "clamp(300px, 60dvh, 420px)",
        }}
      >
        <div
          className="relative w-full h-full"
          data-review-turn
          style={{
            transformStyle: "preserve-3d",
            transition: "transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* FRONT face */}
          <div
            data-review-face="front"
            aria-hidden={flipped}
            className={cn(
              "absolute inset-0 flex flex-col overflow-y-auto surface rounded-3xl",
              compact ? "p-4" : "p-6",
            )}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <div className="my-auto flex w-full flex-col items-center">
              <Pos className={compact ? "mb-2" : "mb-3"} />
              <p
                dir={frontContent.dir}
                className={cn(
                  "max-w-full break-words text-center font-bold leading-tight",
                  // A Persian prompt is often a whole phrase; it stays smaller
                  // than a single English headword.
                  frontContent.dir === "rtl"
                    ? "rtl font-display text-2xl leading-snug sm:text-3xl sm:leading-snug"
                    : cn(
                        "font-latin",
                        compact
                          ? "text-3xl sm:text-4xl"
                          : "text-4xl sm:text-5xl",
                      ),
                )}
              >
                {frontContent.text}
              </p>
              {frontContent.isEnglish && pronunciation}

              <button
                onClick={onToggle}
                className="mt-8 min-h-11 shrink-0 rounded-full bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {mode === "EN_TO_FA" ? "نمایش فارسی" : "نمایش انگلیسی"}
              </button>
            </div>
          </div>

          {/* BACK face — content centred; grows upward & scrolls as examples increase */}
          <div
            data-review-face="back"
            aria-hidden={!flipped}
            className={cn(
              "absolute inset-0 flex flex-col overflow-y-auto surface rounded-3xl",
              compact ? "p-4" : "p-6",
              // Sticky offsets count from inside the scroller's padding, which
              // would push the edit row down over the word.
              onEdit && "pt-0",
            )}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            {/* Stays in view while long examples scroll beneath it. Reversed so
                the control sits at the far corner but comes first in the tab
                order; the word type moves up here to cost no extra height. */}
            {onEdit && (
              <div
                className={cn(
                  "sticky top-0 z-10 flex shrink-0 flex-row-reverse items-center justify-between bg-card px-2 pt-2",
                  compact ? "-mx-4" : "-mx-6",
                )}
              >
                <button
                  type="button"
                  onClick={onEdit}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <SquarePen className="h-3.5 w-3.5" aria-hidden="true" />
                  ویرایش معنی
                </button>
                <span className="px-2">
                  <Pos />
                </span>
              </div>
            )}

            <div className="my-auto flex w-full flex-col items-center">
              {!onEdit && <Pos className={compact ? "mb-2" : "mb-3"} />}
              <p
                dir={backContent.dir}
                className={cn(
                  "max-w-full break-words text-center font-bold leading-tight",
                  backContent.dir === "rtl"
                    ? "rtl font-display text-3xl sm:text-4xl"
                    : "font-latin text-[1.75rem] sm:text-3xl",
                )}
              >
                {backContent.text}
              </p>
              {backContent.isEnglish && pronunciation}

              <WordDescription word={word} />

              {showExamples && examples.length > 0 && (
                <div className="mt-4 w-full max-w-md space-y-2">
                  {examples.map((ex, i) => (
                    <div
                      key={i}
                      className="surface-sunken rounded-2xl px-3 py-2.5"
                    >
                      <div dir="ltr" className="flex items-start gap-2">
                        <SpeakButton
                          text={ex.eng}
                          label="پخش تلفظ مثال"
                          disabled={muted}
                          className={cn("mt-0.5", compact && "h-11 w-11")}
                        />
                        <p
                          dir="ltr"
                          className="flex-1 text-start text-sm italic leading-relaxed text-foreground/90"
                        >
                          “{ex.eng}”
                        </p>
                      </div>
                      {ex.per && (
                        <p
                          dir="rtl"
                          className="rtl mt-1 text-start text-xs leading-relaxed text-muted-foreground"
                        >
                          {ex.per}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={onToggle}
                className="mt-5 min-h-11 shrink-0 rounded-full border border-border px-5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {mode === "EN_TO_FA" ? "نمایش انگلیسی" : "نمایش فارسی"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
