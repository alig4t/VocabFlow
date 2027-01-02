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

/**
 * The headword's size follows its length: a short word fills the card, a phrase
 * or a list of meanings steps down so it stays readable without scrolling. One
 * long word also steps down, because it cannot wrap. `from` skips the largest
 * steps where the card has less room.
 */
const HEADWORD_SIZES = [
  "text-4xl leading-tight sm:text-5xl sm:leading-tight",
  "text-3xl leading-tight sm:text-4xl sm:leading-tight",
  "text-2xl leading-snug sm:text-3xl sm:leading-snug",
  "text-xl leading-relaxed sm:text-2xl sm:leading-relaxed",
];

function headwordSize(text: string, from: 0 | 1) {
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length));
  const byLength = [18, 36, 70].filter((limit) => text.length > limit).length;
  const byWord = [11, 15].filter((limit) => longestWord > limit).length;
  return HEADWORD_SIZES[Math.max(from, byLength, byWord)];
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

  // On the front the speaker gets a row of its own under the IPA; on the back,
  // where examples need the height, the two share one.
  const pronunciation = (stacked: boolean) => (
    <div
      dir="ltr"
      data-pronunciation={stacked ? "stacked" : "inline"}
      className={cn(
        "mt-2 flex max-w-full items-center justify-center",
        stacked ? "flex-col gap-4" : "gap-2.5",
      )}
    >
      {showPhonetics && phonetic && (
        <span className="min-w-0 max-w-full break-words font-ipa text-base text-muted-foreground">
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
                  "max-w-full break-words text-center font-bold",
                  frontContent.isEnglish ? "font-latin" : "rtl font-display",
                  headwordSize(frontContent.text, compact ? 1 : 0),
                )}
              >
                {frontContent.text}
              </p>
              {frontContent.isEnglish && pronunciation(true)}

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
                  "max-w-full break-words text-center font-bold",
                  backContent.isEnglish ? "font-latin" : "rtl font-display",
                  headwordSize(backContent.text, 1),
                )}
              >
                {backContent.text}
              </p>
              {backContent.isEnglish && pronunciation(false)}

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
