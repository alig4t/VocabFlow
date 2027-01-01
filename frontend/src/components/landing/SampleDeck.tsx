import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/** One real-looking card per learning track; tapping turns it over. */
export const SAMPLE_CARDS = [
  {
    track: "واژگان",
    eng: "reluctant",
    per: "بی‌میل، مردد",
    example: "She was reluctant to leave.",
    exampleFa: "دلش نمی‌آمد برود.",
  },
  {
    track: "افعال عبارتی",
    eng: "give up",
    per: "تسلیم شدن، دست کشیدن",
    example: "Don’t give up now.",
    exampleFa: "حالا تسلیم نشو.",
  },
  {
    track: "باهم‌آیی‌ها",
    eng: "make a decision",
    per: "تصمیم گرفتن",
    example: "We have to make a decision today.",
    exampleFa: "باید امروز تصمیم بگیریم.",
  },
] as const;

/** The product in one gesture: pick a track, read the card, turn it over. */
export function SampleDeck() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = SAMPLE_CARDS[index];

  return (
    <div className="flex flex-col items-center gap-9">
      <button
        type="button"
        className="today-deck today-deck-lg"
        onClick={() => setFlipped((value) => !value)}
        aria-label={
          flipped ? `${card.per}؛ برگشت به ${card.eng}` : `معنی ${card.eng}`
        }
      >
        <span className="today-deck-back" aria-hidden="true" />
        <span className="today-deck-mid" aria-hidden="true" />
        <span className="today-deck-top" data-face={flipped ? "back" : "front"}>
          <span
            key={`${index}-${flipped}`}
            className="card-turn flex h-full flex-col justify-between"
          >
            <span className="today-deck-label text-right">{card.track}</span>
            {flipped ? (
              <span className="space-y-3 text-center">
                <span className="block font-display text-2xl font-black leading-snug sm:text-3xl">
                  {card.per}
                </span>
                <span
                  dir="ltr"
                  className="block font-latin text-sm leading-snug sm:text-base"
                >
                  {card.example}
                </span>
                <span className="block text-xs opacity-75 sm:text-sm">
                  {card.exampleFa}
                </span>
              </span>
            ) : (
              <span
                dir="ltr"
                data-size={card.eng.length > 10 ? "md" : "lg"}
                className="today-deck-word block font-latin"
              >
                {card.eng}
              </span>
            )}
            <span className="today-deck-blank flex items-center justify-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {flipped ? "برگرد به واژه" : "معنی؟ کارت را برگردان"}
            </span>
          </span>
        </span>
      </button>

      <div
        role="group"
        aria-label="مسیر یادگیری"
        className="flex rounded-2xl bg-ink-raised p-1"
      >
        {SAMPLE_CARDS.map((item, i) => (
          <button
            key={item.track}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setFlipped(false);
            }}
            className={cn(
              "min-h-11 rounded-xl px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-5 sm:text-sm",
              i === index
                ? "bg-[hsl(var(--sheet))] font-bold text-[hsl(var(--sheet-fg))]"
                : "text-ink-muted hover:text-ink-foreground",
            )}
          >
            {item.track}
          </button>
        ))}
      </div>
    </div>
  );
}
